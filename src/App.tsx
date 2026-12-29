import { useCallback, useEffect, useState } from 'react';
import { Bell, Check, Link2, RotateCw, Share2, Volume2, VolumeX, X } from 'lucide-react';
import { CapsuleVessel } from './components/CapsuleVessel';
import { ComposeModal } from './components/ComposeModal';
import { ConstellationSky } from './components/ConstellationSky';
import { CountdownClock } from './components/CountdownClock';
import { CreateCapsuleView } from './components/CreateCapsuleView';
import { CustomizeView } from './components/CustomizeView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { VaultView } from './components/VaultView';
import { playDropChime, playShakeChime, playUnsealChime } from './lib/audio';
import {
  createSharedVault,
  fetchSharedEntriesIfUnlocked,
  fetchSharedVault,
  loadLocalCapsule,
  loadOpenedIdsForDevice,
  markEntryOpenedForDevice,
  saveLocalCapsule,
  submitSharedVaultEntry,
  subscribeSharedBeads,
  type NewEntryInput,
} from './lib/capsuleService';
import {
  BACKDROP_IMAGE,
  DEFAULT_CAPSULE_SLUG,
  SKIN_BY_ID,
  SLUG_REGEX,
} from './lib/constants';
import { testConnection } from './lib/firebase';
import type { CapsuleBead, CapsuleConfig, CapsuleEntry, CapsuleSkin } from './types/capsule';

type ViewTab = 'capsule' | 'vault' | 'customize' | 'create';

const REMINDER_KEY = 't20_vault_jan1_reminder_v1';

function readInitialSlug(): string {
  if (typeof window === 'undefined') return DEFAULT_CAPSULE_SLUG;
  const params = new URLSearchParams(window.location.search);
  const candidate = (params.get('c') || '').trim().toLowerCase();
  return SLUG_REGEX.test(candidate) ? candidate : DEFAULT_CAPSULE_SLUG;
}

function readReminderPref(): boolean {
  try {
    return window.localStorage.getItem(REMINDER_KEY) === '1';
  } catch {
    return false;
  }
}

function sendBrowserNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, { body });
    } catch {
      // Embedded preview frames may block native Notification constructor
    }
  }
}

function CapsuleApp() {
  const [slug, setSlug] = useState<string>(() => readInitialSlug());
  const [activeTab, setActiveTab] = useState<ViewTab>('capsule');

  const [config, setConfig] = useState<CapsuleConfig>(() => loadLocalCapsule(readInitialSlug()));
  const [beads, setBeads] = useState<CapsuleBead[]>([]);
  const [entries, setEntries] = useState<CapsuleEntry[]>([]);
  const [serverUnlocked, setServerUnlocked] = useState(false);
  const [isCheckingUnlock, setIsCheckingUnlock] = useState(false);
  const [openedIds, setOpenedIds] = useState<string[]>(() =>
    loadOpenedIdsForDevice(readInitialSlug())
  );

  const [isShaking, setIsShaking] = useState(false);
  const [shakeSeed, setShakeSeed] = useState(1);
  const [shootingKey, setShootingKey] = useState(0);
  const [newlyDroppedId, setNewlyDroppedId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [composeOpen, setComposeOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [reminderEnabled, setReminderEnabled] = useState<boolean>(() => readReminderPref());
  const [unlockAlert, setUnlockAlert] = useState<{ title: string; body: string } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    testConnection();
  }, []);

  // Load shared cloud vault config + real-time public charm listener + server-locked entry check
  const checkEntriesUnlock = useCallback(async (targetSlug: string) => {
    setIsCheckingUnlock(true);
    try {
      const result = await fetchSharedEntriesIfUnlocked(targetSlug);
      setServerUnlocked(result.unlocked);
      setEntries(result.entries);
      return result.unlocked;
    } catch {
      return false;
    } finally {
      setIsCheckingUnlock(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setOpenedIds(loadOpenedIdsForDevice(slug));
    setEntries([]);
    setServerUnlocked(false);

    // Fetch shared vault config (falls back cleanly to default T20 Vault shell before 1st note)
    fetchSharedVault(slug)
      .then((cloud) => {
        if (!active) return;
        if (cloud) {
          setConfig(cloud);
        } else {
          setConfig(loadLocalCapsule(slug));
        }
      })
      .catch(() => {
        if (active) setConfig(loadLocalCapsule(slug));
      });

    // Live cross-device listener for public visual charms tumbling inside the vessel
    const unsubBeads = subscribeSharedBeads(slug, (liveBeads) => {
      if (!active) return;
      setBeads(liveBeads);
      setConfig((prev) => ({ ...prev, messageCount: liveBeads.length }));
    });

    // Attempt reading entries (Firestore strictly enforces server-time lock until January 1!)
    checkEntriesUnlock(slug);

    return () => {
      active = false;
      unsubBeads();
    };
  }, [slug, checkEntriesUnlock]);

  const switchCapsule = useCallback((nextSlug: string) => {
    setSlug(nextSlug);
    setActiveTab('capsule');
    const url = new URL(window.location.href);
    url.searchParams.set('c', nextSlug);
    window.history.replaceState({}, '', url.toString());
  }, []);

  const skinMeta = SKIN_BY_ID[config.skin] || SKIN_BY_ID.midnight;

  const triggerUnlockNotification = useCallback(
    (isTest = false) => {
      const title = isTest
        ? `Test Alert · ${config.displayName} (${config.seasonYear})`
        : `${config.displayName} is now open!`;
      const body = isTest
        ? `This is how you’ll be notified on January 1, ${config.seasonYear} when ${config.displayName} unlocks.`
        : `January 1, ${config.seasonYear} is here — ${beads.length} sealed keepsakes are ready to unseal independently on your device.`;
      setUnlockAlert({ title, body });
      if (soundEnabled) playUnsealChime();
      sendBrowserNotification(title, body);
    },
    [beads.length, config.displayName, config.seasonYear, soundEnabled]
  );

  const handleToggleReminder = async () => {
    if (reminderEnabled) {
      setReminderEnabled(false);
      try {
        window.localStorage.setItem(REMINDER_KEY, '0');
      } catch {
        // Ignore storage issues
      }
      showToast('January 1st alert turned off');
      return;
    }

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Fall back smoothly to in-app alert
      }
    }

    setReminderEnabled(true);
    try {
      window.localStorage.setItem(REMINDER_KEY, '1');
    } catch {
      // Ignore storage issues
    }
    showToast(`Alert set for January 1, ${config.seasonYear}`);
  };

  const handleUnlockReached = useCallback(() => {
    checkEntriesUnlock(slug).then((opened) => {
      if (opened && reminderEnabled) {
        triggerUnlockNotification(false);
      }
    });
  }, [slug, checkEntriesUnlock, reminderEnabled, triggerUnlockNotification]);

  const handleManualCheckUnlock = async () => {
    const opened = await checkEntriesUnlock(slug);
    if (opened) {
      if (soundEnabled) playUnsealChime();
      showToast('Vault unsealed! Open any charm on your device.');
    } else {
      showToast(`Still locked by server clock until January 1, ${config.seasonYear}`);
    }
  };

  const notificationStatus = (() => {
    if (!reminderEnabled) {
      return `Get alerted on January 1, ${config.seasonYear} when ${config.displayName} opens.`;
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      return `Browser and in-app alerts are active for January 1, ${config.seasonYear}.`;
    }
    return `In-app alert is active for January 1, ${config.seasonYear} while ${config.displayName} is open.`;
  })();

  const handleShake = () => {
    setIsShaking(false);
    setShootingKey((k) => k + 1);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      setShakeSeed((s) => s + 1);
      if (soundEnabled) playShakeChime();
      window.setTimeout(() => setIsShaking(false), 680);
    });
  };

  const buildShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('c', config.slug);
    return url.toString();
  };

  const handleCopyShareLink = async () => {
    const shareText = buildShareUrl();
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      showToast('T20 Vault link copied');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast(`Share code: ${config.slug}`);
    }
  };

  const handleCopyWhatsAppInvite = async () => {
    const invite = `Leave a sealed message, song, or memory inside ${config.displayName}! It stays locked until January 1, ${config.seasonYear}, and everyone opens it independently on their own phone: ${buildShareUrl()}`;
    try {
      await navigator.clipboard.writeText(invite);
      showToast('WhatsApp invite message copied');
    } catch {
      showToast('Could not copy automatically — use Share link');
    }
  };

  const handleSubmitEntry = async (input: NewEntryInput) => {
    setIsSubmitting(true);
    try {
      const { entry, bead } = await submitSharedVaultEntry(config, input);
      setBeads((prev) =>
        prev.some((b) => b.entryId === bead.entryId) ? prev : [...prev, bead]
      );
      if (serverUnlocked) {
        setEntries((prev) => [entry, ...prev]);
      }
      setConfig((prev) => ({ ...prev, isCloud: true, messageCount: prev.messageCount + 1 }));
      setNewlyDroppedId(bead.entryId);
      setShootingKey((k) => k + 1);

      setActiveTab('capsule');
      if (soundEnabled) playDropChime();
      showToast(`Sealed charm saved to ${config.displayName} for everyone`);
      window.setTimeout(() => setNewlyDroppedId(null), 1100);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEntry = (entry: CapsuleEntry) => {
    if (soundEnabled) playUnsealChime();
    const nextOpened = markEntryOpenedForDevice(config.slug, entry.entryId);
    setOpenedIds(nextOpened);
  };

  const handleSaveSettings = async (updates: Partial<CapsuleConfig>) => {
    const nextCfg = { ...config, ...updates };
    saveLocalCapsule(nextCfg);
    setConfig(nextCfg);
    showToast('Display preferences saved on this device');
  };

  const handleCreateCapsule = async (payload: {
    slug: string;
    displayName: string;
    seasonYear: number;
    unlockAt: string;
    skin: CapsuleSkin;
    promptText: string;
  }) => {
    const created = await createSharedVault(payload);
    setConfig(created);
    setBeads([]);
    setEntries([]);
    switchCapsule(created.slug);
    showToast(`Shared ${created.displayName} created — copy the link to share!`);
  };

  const navItems: { id: ViewTab; label: string }[] = [
    { id: 'capsule', label: 'Vault' },
    { id: 'vault', label: 'Messages' },
    { id: 'customize', label: 'Customize' },
    { id: 'create', label: 'Create' },
  ];

  return (
    <div className="relative min-h-screen bg-[#0b0e17] text-[#f3f5fa] flex flex-col overflow-x-hidden">
      {/* Full-bleed atmospheric backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <img
          src={BACKDROP_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-80"
        />
        <div
          className="absolute inset-0 transition-colors duration-700"
          style={{ backgroundColor: skinMeta.backdropTint }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0e17]/65 via-transparent to-[#0b0e17]" />
      </div>

      {/* Living constellation sky linked to every sealed message */}
      <ConstellationSky
        beads={beads}
        shootingKey={shootingKey}
        highlightPulse={isShaking}
      />

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0b0e17]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('capsule')}
            className="font-display text-2xl font-semibold tracking-tight text-[#f5f7fc] whitespace-nowrap shrink-0 cursor-pointer"
          >
            T20 Vault
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#b5bfd6]">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
                  activeTab === item.id
                    ? 'text-[#f5f7fc] border-[#e5c98f]'
                    : 'border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            disabled={!config.accepting}
            onClick={() => setComposeOpen(true)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#e5c98f] text-[#141926] text-xs font-semibold hover:bg-[#efd8a8] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            Leave a note
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 pb-24 md:pb-12">
        {/* In-app January 1st Unlock Notification Banner */}
        {unlockAlert && (
          <div className="mx-auto max-w-3xl px-5 sm:px-8 pt-6">
            <div
              role="alert"
              className="animate-sheet-up rounded-2xl border border-[#e5c98f]/50 bg-[#151b2c]/95 backdrop-blur-md p-5 flex items-start justify-between gap-4 shadow-2xl"
            >
              <div className="flex items-start gap-3">
                <Bell className="h-5 w-5 text-[#e5c98f] mt-0.5 shrink-0" />
                <div>
                  <p className="font-display text-2xl font-semibold text-[#f7f4eb] leading-tight">
                    {unlockAlert.title}
                  </p>
                  <p className="mt-1 text-sm text-[#c4cde2]">{unlockAlert.body}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUnlockAlert(null)}
                aria-label="Dismiss notification"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#9ea8c2] hover:text-white hover:bg-white/8 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'capsule' && (
          <section className="mx-auto max-w-5xl px-5 sm:px-8 pt-8 sm:pt-12 pb-12 flex flex-col items-center text-center">
            <h1 className="font-display text-[clamp(2.65rem,5.2vw,4.35rem)] font-semibold leading-[1.06] tracking-tight text-[#f7f5ee]">
              {config.displayName}
            </h1>

            <p className="mt-3 text-sm text-[#b2bdd6] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
              <span className="tabular-nums">
                {beads.length} {beads.length === 1 ? 'message' : 'messages'}
              </span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span>Opens January 1, {config.seasonYear}</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="font-mono text-xs text-[#9ea8c2]">{config.slug}</span>
            </p>

            <div className="mt-5">
              <CountdownClock
                unlockAtIso={config.unlockAt}
                seasonYear={config.seasonYear}
                onUnlockReached={handleUnlockReached}
              />
            </div>

            {/* Focal Anchor: Interactive Glass Time Capsule */}
            <div className="mt-6 sm:mt-8 relative">
              <CapsuleVessel
                skin={config.skin}
                seasonYear={config.seasonYear}
                beads={beads}
                isShaking={isShaking}
                shakeSeed={shakeSeed}
                newlyDroppedId={newlyDroppedId}
                onShake={handleShake}
              />
            </div>

            {/* Primary CTA & Quiet Utility Actions */}
            <div className="mt-4 flex flex-col items-center gap-4 w-full max-w-md">
              <button
                type="button"
                disabled={!config.accepting}
                onClick={() => setComposeOpen(true)}
                className="w-full min-h-[50px] px-7 rounded-2xl bg-[#e5c98f] text-[#141926] text-sm font-semibold hover:bg-[#efd8a8] active:scale-[0.985] disabled:opacity-50 transition-all shadow-[0_14px_38px_-10px_rgba(229,201,143,0.45)] whitespace-nowrap"
              >
                {config.accepting
                  ? `Leave a message in ${config.displayName}`
                  : `${config.displayName} is currently closed`}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#c4cde2]">
                <button
                  type="button"
                  onClick={handleShake}
                  className="min-h-[40px] flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
                >
                  <RotateCw className="h-4 w-4 text-[#e5c98f]" />
                  <span>Shake</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleReminder}
                  className={`min-h-[40px] flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    reminderEnabled ? 'text-[#f4e4bf]' : 'hover:text-white'
                  }`}
                >
                  <Bell className={`h-4 w-4 ${reminderEnabled ? 'text-[#e5c98f]' : ''}`} />
                  <span>{reminderEnabled ? 'Jan 1 alert on' : 'Notify Jan 1'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="min-h-[40px] flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
                >
                  {copied ? <Check className="h-4 w-4 text-[#e5c98f]" /> : <Link2 className="h-4 w-4 text-[#e5c98f]" />}
                  <span>{copied ? 'Copied' : 'Share link'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyWhatsAppInvite}
                  className="min-h-[40px] flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
                >
                  <Share2 className="h-4 w-4 text-[#e5c98f]" />
                  <span>WhatsApp invite</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  aria-label={soundEnabled ? 'Mute glass chimes' : 'Enable glass chimes'}
                  className="min-h-[40px] flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  <span>{soundEnabled ? 'Sound on' : 'Muted'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('create')}
                className="text-sm text-[#9ea8c2] underline underline-offset-4 decoration-white/25 hover:text-white hover:decoration-white/60 transition-colors"
              >
                Create another T20 Vault
              </button>
            </div>
          </section>
        )}

        {activeTab === 'vault' && (
          <VaultView
            config={config}
            beads={beads}
            entries={entries}
            isUnlocked={serverUnlocked}
            isCheckingUnlock={isCheckingUnlock}
            openedIds={openedIds}
            reminderEnabled={reminderEnabled}
            onRefreshUnlock={handleManualCheckUnlock}
            onToggleReminder={handleToggleReminder}
            onTestAlert={() => triggerUnlockNotification(true)}
            onOpenEntry={handleOpenEntry}
            onOpenCompose={() => setComposeOpen(true)}
          />
        )}

        {activeTab === 'customize' && (
          <CustomizeView
            config={config}
            beads={beads}
            reminderEnabled={reminderEnabled}
            notificationStatus={notificationStatus}
            onSaveSettings={handleSaveSettings}
            onToggleReminder={handleToggleReminder}
            onTestAlert={() => triggerUnlockNotification(true)}
            onCopyWhatsAppInvite={handleCopyWhatsAppInvite}
          />
        )}

        {activeTab === 'create' && (
          <CreateCapsuleView onCreate={handleCreateCapsule} />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#0b0e17]/92 backdrop-blur-md grid grid-cols-4 h-16"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center text-xs font-medium transition-colors whitespace-nowrap ${
                active ? 'text-[#e5c98f]' : 'text-[#9ea8c2]'
              }`}
            >
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Compose Message Modal */}
      <ComposeModal
        open={composeOpen}
        recipientName={config.displayName}
        seasonYear={config.seasonYear}
        promptText={config.promptText}
        isSubmitting={isSubmitting}
        onClose={() => setComposeOpen(false)}
        onSubmit={handleSubmitEntry}
      />

      {/* Quiet Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl border border-[#e5c98f]/35 bg-[#121828]/95 backdrop-blur-md px-5 py-3 text-sm text-[#f5f7fc] shadow-2xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Subtle Footer */}
      <footer className="hidden md:block relative z-10 border-t border-white/6 py-6 text-center text-xs text-[#7f8aa6]">
        <span>{config.displayName}</span>
        <span aria-hidden="true" className="mx-2 text-white/20">·</span>
        <span>Opens January 1, {config.seasonYear}</span>
        <span aria-hidden="true" className="mx-2 text-white/20">·</span>
        <span className="font-mono">{config.slug}</span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CapsuleApp />
    </ErrorBoundary>
  );
}
