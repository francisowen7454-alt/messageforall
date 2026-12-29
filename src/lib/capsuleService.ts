import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  DEFAULT_CAPSULE_CONFIG,
  DEFAULT_CAPSULE_SLUG,
  INITIAL_BEADS,
  INITIAL_LOCAL_ENTRIES,
  extractInitial,
  makeEntryId,
} from './constants';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  CapsuleBead,
  CapsuleConfig,
  CapsuleEntry,
  CapsuleSkin,
  CharmStyle,
  EntryKind,
  EntryMood,
} from '../types/capsule';

const LOCAL_CAPSULES_KEY = 't20_vault_capsules_v1';
const LOCAL_ENTRIES_KEY = 't20_vault_entries_v1';
const LOCAL_BEADS_KEY = 't20_vault_beads_v1';
const LOCAL_OPENED_BY_DEVICE_KEY = 't20_vault_opened_device_v1';

export interface NewEntryInput {
  style: CharmStyle;
  kind: EntryKind;
  message: string;
  senderName: string;
  anonymous: boolean;
  songTitle: string;
  songArtist: string;
  songUrl: string;
  mood: EntryMood;
  taggedTo?: string[];
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota failures gracefully
  }
}

// ---------- Per-Device Independent Opened State ----------
export function loadOpenedIdsForDevice(slug: string): string[] {
  const map = readJson<Record<string, string[]>>(LOCAL_OPENED_BY_DEVICE_KEY, {});
  return map[slug] || [];
}

export function markEntryOpenedForDevice(slug: string, entryId: string): string[] {
  const map = readJson<Record<string, string[]>>(LOCAL_OPENED_BY_DEVICE_KEY, {});
  const current = map[slug] || [];
  const next = current.includes(entryId) ? current : [...current, entryId];
  map[slug] = next;
  writeJson(LOCAL_OPENED_BY_DEVICE_KEY, map);
  return next;
}

// ---------- Local Preferences / Offline Fallbacks ----------
export function loadLocalCapsule(slug: string): CapsuleConfig {
  const map = readJson<Record<string, CapsuleConfig>>(LOCAL_CAPSULES_KEY, {});
  if (map[slug]) return map[slug];
  if (slug === DEFAULT_CAPSULE_SLUG) return DEFAULT_CAPSULE_CONFIG;
  return {
    ...DEFAULT_CAPSULE_CONFIG,
    slug,
    displayName: 'T20 Vault',
    messageCount: 0,
    isCloud: false,
  };
}

export function saveLocalCapsule(config: CapsuleConfig): void {
  const map = readJson<Record<string, CapsuleConfig>>(LOCAL_CAPSULES_KEY, {});
  map[config.slug] = { ...config };
  writeJson(LOCAL_CAPSULES_KEY, map);
}

export function loadLocalBeads(slug: string): CapsuleBead[] {
  const map = readJson<Record<string, CapsuleBead[]>>(LOCAL_BEADS_KEY, {});
  if (map[slug]) return map[slug];
  if (slug === DEFAULT_CAPSULE_SLUG) return INITIAL_BEADS;
  return [];
}

export function loadLocalEntries(slug: string): CapsuleEntry[] {
  const map = readJson<Record<string, CapsuleEntry[]>>(LOCAL_ENTRIES_KEY, {});
  if (map[slug]) return map[slug];
  if (slug === DEFAULT_CAPSULE_SLUG) return INITIAL_LOCAL_ENTRIES;
  return [];
}

export function deleteLocalEntry(slug: string, entryId: string): {
  entries: CapsuleEntry[];
  beads: CapsuleBead[];
  config: CapsuleConfig;
} {
  const entriesMap = readJson<Record<string, CapsuleEntry[]>>(LOCAL_ENTRIES_KEY, {});
  const beadsMap = readJson<Record<string, CapsuleBead[]>>(LOCAL_BEADS_KEY, {});
  const currentEntries = entriesMap[slug] ?? (slug === DEFAULT_CAPSULE_SLUG ? INITIAL_LOCAL_ENTRIES : []);
  const currentBeads = beadsMap[slug] ?? (slug === DEFAULT_CAPSULE_SLUG ? INITIAL_BEADS : []);
  const nextEntries = currentEntries.filter((item) => item.entryId !== entryId);
  const nextBeads = currentBeads.filter((item) => item.entryId !== entryId);
  entriesMap[slug] = nextEntries;
  beadsMap[slug] = nextBeads;
  writeJson(LOCAL_ENTRIES_KEY, entriesMap);
  writeJson(LOCAL_BEADS_KEY, beadsMap);

  const cfg = loadLocalCapsule(slug);
  const nextCfg: CapsuleConfig = { ...cfg, messageCount: nextBeads.length };
  saveLocalCapsule(nextCfg);
  return { entries: nextEntries, beads: nextBeads, config: nextCfg };
}

// ---------- Login-Free Shared Cloud Operations (Firestore) ----------

export async function fetchSharedVault(slug: string): Promise<CapsuleConfig | null> {
  const path = `capsules/${slug}`;
  try {
    const snap = await getDoc(doc(db, 'capsules', slug));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      slug: String(data.slug || slug),
      displayName: String(data.displayName || 'T20 Vault'),
      ownerId: 'shared',
      seasonYear: Number(data.seasonYear || 2027),
      unlockAt: String(data.unlockAt || '2027-01-01T00:00:00Z'),
      skin: (data.skin as CapsuleSkin) || 'midnight',
      promptText: String(data.promptText || ''),
      accepting: Boolean(data.accepting),
      earlyUnlock: false,
      messageCount: Number(data.messageCount || 0),
      isCloud: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeSharedBeads(
  slug: string,
  onData: (beads: CapsuleBead[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = `capsules/${slug}/beads`;
  const q = query(
    collection(db, 'capsules', slug, 'beads'),
    orderBy('createdAt', 'asc'),
    limit(120)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as CapsuleBead));
    },
    (error) => {
      console.error(`Beads listener error at ${path}:`, error);
      onError?.(error);
    }
  );
}

/**
 * Fetches immutable sealed entries from Firestore.
 * Firestore security rules STRICTLY reject this read with permission-denied
 * until the Google server clock reaches the vault's unlockTimestamp!
 */
export async function fetchSharedEntriesIfUnlocked(slug: string): Promise<{
  unlocked: boolean;
  entries: CapsuleEntry[];
}> {
  const q = query(
    collection(db, 'capsules', slug, 'entries'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  try {
    const snap = await getDocs(q);
    const entries = snap.docs.map((d) => {
      const data = d.data() as CapsuleEntry & { createdAt?: { toMillis?: () => number } };
      return {
        ...data,
        authorId: 'shared',
        isOpened: false,
        createdAtMs:
          typeof data.createdAt === 'object' &&
          data.createdAt &&
          'toMillis' in data.createdAt &&
          typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now(),
      };
    });
    return { unlocked: true, entries };
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('insufficient')) {
      // Expected before January 1st — strictly sealed on the server!
      return { unlocked: false, entries: [] };
    }
    throw error;
  }
}

export async function createSharedVault(payload: {
  slug: string;
  displayName: string;
  seasonYear: number;
  unlockAt: string;
  skin: CapsuleSkin;
  promptText: string;
}): Promise<CapsuleConfig> {
  const cleanSlug = payload.slug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const cleanName = payload.displayName.trim().slice(0, 60) || 'T20 Vault';
  const cleanPrompt = payload.promptText.trim().slice(0, 160);
  const unlockDate = new Date(payload.unlockAt);
  const validDate = Number.isNaN(unlockDate.getTime())
    ? new Date('2027-01-01T00:00:00Z')
    : unlockDate;
  const path = `capsules/${cleanSlug}`;

  try {
    const now = serverTimestamp();
    await setDoc(doc(db, 'capsules', cleanSlug), {
      slug: cleanSlug,
      displayName: cleanName,
      seasonYear: payload.seasonYear,
      unlockAt: validDate.toISOString(),
      unlockTimestamp: Timestamp.fromDate(validDate),
      skin: payload.skin,
      promptText: cleanPrompt,
      accepting: true,
      messageCount: 0,
      createdAt: now,
      updatedAt: now,
    });

    return {
      slug: cleanSlug,
      displayName: cleanName,
      ownerId: 'shared',
      seasonYear: payload.seasonYear,
      unlockAt: validDate.toISOString(),
      skin: payload.skin,
      promptText: cleanPrompt,
      accepting: true,
      earlyUnlock: false,
      messageCount: 0,
      isCloud: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Atomically submits a sealed message + public visual charm to the shared cloud vault.
 * If the vault doc does not exist yet in Firestore (e.g. very first message sent to rndcpnvy),
 * it creates the vault document + entry + bead together in the exact same atomic batch!
 */
export async function submitSharedVaultEntry(
  config: CapsuleConfig,
  input: NewEntryInput
): Promise<{ entry: CapsuleEntry; bead: CapsuleBead; createdParent: boolean }> {
  const slug = config.slug;
  const entryId = makeEntryId();
  const cleanMessage = input.message.trim().slice(0, 1200);
  const cleanSender = input.anonymous ? '' : input.senderName.trim().slice(0, 60);
  const cleanSongTitle = input.kind === 'song' ? input.songTitle.trim().slice(0, 120) : '';
  const cleanSongArtist = input.kind === 'song' ? input.songArtist.trim().slice(0, 120) : '';
  const cleanSongUrl = input.kind === 'song' ? input.songUrl.trim().slice(0, 300) : '';
  const initial = extractInitial(cleanSender, input.anonymous);
  const slot = Math.floor(Math.random() * 5) + 1;
  const path = `capsules/${slug}/entries/${entryId}`;

  try {
    const parentRef = doc(db, 'capsules', slug);
    const parentSnap = await getDoc(parentRef);
    const batch = writeBatch(db);
    const ts = serverTimestamp();

    let createdParent = false;
    if (!parentSnap.exists()) {
      createdParent = true;
      const unlockDate = new Date(config.unlockAt);
      const validDate = Number.isNaN(unlockDate.getTime())
        ? new Date('2027-01-01T00:00:00Z')
        : unlockDate;
      batch.set(parentRef, {
        slug,
        displayName: config.displayName.trim().slice(0, 60) || 'T20 Vault',
        seasonYear: config.seasonYear,
        unlockAt: validDate.toISOString(),
        unlockTimestamp: Timestamp.fromDate(validDate),
        skin: config.skin,
        promptText: config.promptText.trim().slice(0, 160),
        accepting: true,
        messageCount: 1,
        createdAt: ts,
        updatedAt: ts,
      });
    } else {
      batch.update(parentRef, {
        messageCount: increment(1),
        updatedAt: ts,
      });
    }

    batch.set(doc(db, 'capsules', slug, 'entries', entryId), {
      entryId,
      capsuleId: slug,
      style: input.style,
      kind: input.kind,
      message: cleanMessage,
      senderName: cleanSender,
      anonymous: input.anonymous,
      songTitle: cleanSongTitle,
      songArtist: cleanSongArtist,
      songUrl: cleanSongUrl,
      mood: input.mood,
      createdAt: ts,
    });

    batch.set(doc(db, 'capsules', slug, 'beads', entryId), {
      entryId,
      style: input.style,
      slot,
      senderInitial: initial,
      anonymous: input.anonymous,
      createdAt: ts,
    });

    await batch.commit();

    return {
      createdParent,
      entry: {
        entryId,
        capsuleId: slug,
        authorId: 'shared',
        style: input.style,
        kind: input.kind,
        message: cleanMessage,
        senderName: cleanSender,
        anonymous: input.anonymous,
        songTitle: cleanSongTitle,
        songArtist: cleanSongArtist,
        songUrl: cleanSongUrl,
        mood: input.mood,
        isOpened: false,
        createdAtMs: Date.now(),
      },
      bead: {
        entryId,
        style: input.style,
        slot,
        senderInitial: initial,
        anonymous: input.anonymous,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
