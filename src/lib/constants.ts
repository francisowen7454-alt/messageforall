import type { CapsuleBead, CapsuleConfig, CapsuleEntry, CharmMeta, EntryMood, SkinMeta } from '../types/capsule';

export const DEFAULT_CAPSULE_SLUG = 'rndcpnvy';
export const DEFAULT_USER_NAME = 'T20 Vault';
export const DEFAULT_SEASON_YEAR = 2027;
export const DEFAULT_UNLOCK_ISO = '2027-01-01T00:00:00Z';

export const BACKDROP_IMAGE = '/src/assets/images/capsule_midnight_backdrop_1798564826808.jpg';

export const CHARMS: CharmMeta[] = [
  {
    id: 'love-letter',
    label: 'Love letter',
    subtitle: 'Sealed porcelain envelope',
    image: '/src/assets/images/charm_love_letter_1798564828172.jpg',
    accent: '#e5c98f',
  },
  {
    id: 'hug',
    label: 'Warm hug',
    subtitle: 'Intertwined gold & pearl',
    image: '/src/assets/images/charm_hug_1798564828879.jpg',
    accent: '#e8d8be',
  },
  {
    id: 'star',
    label: 'North star',
    subtitle: 'Eight-point pearl star',
    image: '/src/assets/images/charm_star_1798564828349.jpg',
    accent: '#d6e2f5',
  },
  {
    id: 'vinyl',
    label: 'Midnight vinyl',
    subtitle: 'Obsidian record & gold core',
    image: '/src/assets/images/charm_vinyl_1798564829657.jpg',
    accent: '#d8b46c',
  },
  {
    id: 'moon',
    label: 'Crescent pearl',
    subtitle: 'Brushed silver moon charm',
    image: '/src/assets/images/charm_moon_1798564829509.jpg',
    accent: '#c9d4ea',
  },
];

export const CHARM_BY_ID: Record<CharmMeta['id'], CharmMeta> = CHARMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CharmMeta['id'], CharmMeta>
);

export const SKINS: SkinMeta[] = [
  {
    id: 'midnight',
    label: 'Midnight',
    swatch: '#1c243a',
    vesselBg: 'radial-gradient(120% 90% at 32% 18%, rgba(164,185,232,0.22) 0%, rgba(22,30,52,0.72) 45%, rgba(8,11,20,0.92) 100%)',
    rimHighlight: 'rgba(205, 220, 250, 0.34)',
    beltBg: 'linear-gradient(90deg, #6b768e 0%, #dbe3f2 24%, #8d97ad 50%, #eef2fa 78%, #636d83 100%)',
    beltText: '#141926',
    glow: 'radial-gradient(circle, rgba(160,185,240,0.22) 0%, rgba(229,201,143,0.08) 42%, transparent 72%)',
    backdropTint: 'rgba(11, 14, 23, 0.38)',
  },
  {
    id: 'champagne',
    label: 'Champagne',
    swatch: '#b89a64',
    vesselBg: 'radial-gradient(120% 90% at 32% 18%, rgba(242,216,162,0.26) 0%, rgba(56,44,28,0.72) 48%, rgba(20,15,10,0.92) 100%)',
    rimHighlight: 'rgba(242, 218, 170, 0.42)',
    beltBg: 'linear-gradient(90deg, #8b6f3f 0%, #f0d8a8 26%, #a68750 52%, #f8e8c6 78%, #7a6035 100%)',
    beltText: '#231a0d',
    glow: 'radial-gradient(circle, rgba(229,201,143,0.28) 0%, rgba(166,135,80,0.10) 45%, transparent 72%)',
    backdropTint: 'rgba(24, 18, 10, 0.44)',
  },
  {
    id: 'silver',
    label: 'Frosted Silver',
    swatch: '#a9b4c9',
    vesselBg: 'radial-gradient(120% 90% at 32% 18%, rgba(232,240,255,0.28) 0%, rgba(62,72,94,0.68) 48%, rgba(18,22,32,0.90) 100%)',
    rimHighlight: 'rgba(235, 241, 252, 0.48)',
    beltBg: 'linear-gradient(90deg, #838da1 0%, #f2f5fb 25%, #9aa4b8 50%, #ffffff 78%, #788296 100%)',
    beltText: '#141926',
    glow: 'radial-gradient(circle, rgba(220,232,255,0.24) 0%, rgba(140,156,190,0.08) 45%, transparent 72%)',
    backdropTint: 'rgba(15, 20, 32, 0.36)',
  },
  {
    id: 'rose',
    label: 'Velvet Rose',
    swatch: '#9c6670',
    vesselBg: 'radial-gradient(120% 90% at 32% 18%, rgba(235,180,192,0.24) 0%, rgba(62,32,40,0.74) 48%, rgba(20,10,14,0.92) 100%)',
    rimHighlight: 'rgba(240, 198, 208, 0.38)',
    beltBg: 'linear-gradient(90deg, #7a4f57 0%, #edd0d5 26%, #96646d 52%, #f7e4e7 78%, #6c444b 100%)',
    beltText: '#261217',
    glow: 'radial-gradient(circle, rgba(225,160,175,0.22) 0%, rgba(229,201,143,0.08) 45%, transparent 72%)',
    backdropTint: 'rgba(24, 10, 16, 0.44)',
  },
  {
    id: 'pine',
    label: 'Winter Pine',
    swatch: '#2d4b42',
    vesselBg: 'radial-gradient(120% 90% at 32% 18%, rgba(164,212,194,0.20) 0%, rgba(22,46,38,0.74) 48%, rgba(8,16,14,0.92) 100%)',
    rimHighlight: 'rgba(182, 224, 208, 0.34)',
    beltBg: 'linear-gradient(90deg, #5e786e 0%, #d8e8e2 26%, #7d968c 52%, #eef6f3 78%, #506960 100%)',
    beltText: '#0f1f1a',
    glow: 'radial-gradient(circle, rgba(145,205,182,0.20) 0%, rgba(229,201,143,0.08) 45%, transparent 72%)',
    backdropTint: 'rgba(8, 18, 15, 0.44)',
  },
];

export const SKIN_BY_ID: Record<SkinMeta['id'], SkinMeta> = SKINS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SkinMeta['id'], SkinMeta>
);

export const MOODS: { id: EntryMood; label: string }[] = [
  { id: 'grateful', label: 'Grateful' },
  { id: 'hopeful', label: 'Hopeful' },
  { id: 'loving', label: 'Affectionate' },
  { id: 'nostalgic', label: 'Nostalgic' },
  { id: 'funny', label: 'Lighthearted' },
];

export const DEFAULT_CAPSULE_CONFIG: CapsuleConfig = {
  slug: DEFAULT_CAPSULE_SLUG,
  displayName: DEFAULT_USER_NAME,
  ownerId: 'local-default',
  seasonYear: DEFAULT_SEASON_YEAR,
  unlockAt: DEFAULT_UNLOCK_ISO,
  skin: 'midnight',
  promptText: 'Leave a note, favorite song, or wish inside T20 Vault to unseal on January 1, 2027.',
  accepting: true,
  earlyUnlock: false,
  messageCount: 4,
  isCloud: false,
};

// Mirrors the 4 initial sealed charm granules present in capsule rndcpnvy
export const INITIAL_BEADS: CapsuleBead[] = [
  {
    entryId: 'ent_seed_love_letter',
    style: 'love-letter',
    slot: 1,
    senderInitial: '',
    anonymous: false,
  },
  {
    entryId: 'ent_seed_hug_one',
    style: 'hug',
    slot: 1,
    senderInitial: '',
    anonymous: false,
  },
  {
    entryId: 'ent_seed_hug_two',
    style: 'hug',
    slot: 1,
    senderInitial: '',
    anonymous: false,
  },
  {
    entryId: 'ent_seed_star_one',
    style: 'star',
    slot: 1,
    senderInitial: '',
    anonymous: false,
  },
];

// Corresponding sealed placeholder notes for the local rndcpnvy preview capsule
// (explicitly labeled as sealed archive placeholders until replaced or opened)
export const INITIAL_LOCAL_ENTRIES: CapsuleEntry[] = [
  {
    entryId: 'ent_seed_love_letter',
    capsuleId: DEFAULT_CAPSULE_SLUG,
    authorId: 'archive',
    style: 'love-letter',
    kind: 'note',
    message: 'Sealed keepsake from the original rndcpnvy capsule. May 2027 bring calm mornings, honest laughter, and everything you quietly hoped for this year.',
    senderName: 'A sealed sender',
    anonymous: false,
    songTitle: '',
    songArtist: '',
    songUrl: '',
    mood: 'loving',
    isOpened: false,
    createdAtMs: 1798500000000,
  },
  {
    entryId: 'ent_seed_hug_one',
    capsuleId: DEFAULT_CAPSULE_SLUG,
    authorId: 'archive',
    style: 'hug',
    kind: 'note',
    message: 'Sending you the biggest warm hug straight into the new year. Thank you for always making every room softer and brighter just by being in it.',
    senderName: 'Close circle',
    anonymous: false,
    songTitle: '',
    songArtist: '',
    songUrl: '',
    mood: 'grateful',
    isOpened: false,
    createdAtMs: 1798512000000,
  },
  {
    entryId: 'ent_seed_hug_two',
    capsuleId: DEFAULT_CAPSULE_SLUG,
    authorId: 'archive',
    style: 'hug',
    kind: 'memory',
    message: 'Holding onto every late-night talk and spontaneous laugh from 2026. Here is to making even louder, happier memories together next year.',
    senderName: 'Secret admirer',
    anonymous: true,
    songTitle: '',
    songArtist: '',
    songUrl: '',
    mood: 'nostalgic',
    isOpened: false,
    createdAtMs: 1798524000000,
  },
  {
    entryId: 'ent_seed_star_one',
    capsuleId: DEFAULT_CAPSULE_SLUG,
    authorId: 'archive',
    style: 'star',
    kind: 'song',
    message: 'Wishing you bright skies and bold new beginnings in 2027. Press play whenever you want a reminder of how far you have come.',
    senderName: 'Night sky note',
    anonymous: false,
    songTitle: 'Apocalypse',
    songArtist: 'Cigarettes After Sex',
    songUrl: 'https://open.spotify.com/search/Cigarettes%20After%20Sex%20Apocalypse',
    mood: 'hopeful',
    isOpened: false,
    createdAtMs: 1798536000000,
  },
];

export const SLUG_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;

export function makeEntryId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `ent_${Date.now().toString(36)}_${rand}`;
}

export function makeCapsuleSlug(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function safeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractInitial(name: string, anonymous: boolean): string {
  if (anonymous) return '';
  const clean = name.trim();
  if (!clean) return '';
  return clean.slice(0, 1).toUpperCase();
}
