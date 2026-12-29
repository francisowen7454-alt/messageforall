import React, { useState } from 'react';
import { Bell, ExternalLink, Lock, MailOpen, Music, RefreshCw, X } from 'lucide-react';
import { WaxSealButton } from './WaxSealButton';
import { CHARM_BY_ID, MOODS, safeExternalUrl } from '../lib/constants';
import type { CapsuleBead, CapsuleConfig, CapsuleEntry, EntryKind } from '../types/capsule';

interface VaultViewProps {
  config: CapsuleConfig;
  beads: CapsuleBead[];
  entries: CapsuleEntry[];
  isUnlocked: boolean;
  isCheckingUnlock: boolean;
  openedIds: string[];
  reminderEnabled: boolean;
  onRefreshUnlock: () => void;
  onToggleReminder: () => void;
  onTestAlert: () => void;
  onOpenEntry: (entry: CapsuleEntry) => void;
  onOpenCompose: () => void;
}

const FILTERS: { id: 'all' | EntryKind; label: string }[] = [
  { id: 'all', label: 'All keepsakes' },
  { id: 'note', label: 'Notes' },
  { id: 'song', label: 'Songs' },
  { id: 'memory', label: 'Memories' },
];

export const VaultView: React.FC<VaultViewProps> = ({
  config,
  beads,
  entries,
  isUnlocked,
  isCheckingUnlock,
  openedIds,
  reminderEnabled,
  onRefreshUnlock,
  onToggleReminder,
  onTestAlert,
  onOpenEntry,
  onOpenCompose,
}) => {
  const [filter, setFilter] = useState<'all' | EntryKind>('all');
  const [activeEntry, setActiveEntry] = useState<CapsuleEntry | null>(null);
  const [sealingEntry, setSealingEntry] = useState<CapsuleEntry | null>(null);

  const visibleEntries = entries.filter((item) => (filter === 'all' ? true : item.kind === filter));
  const songUrl = activeEntry ? safeExternalUrl(activeEntry.songUrl) : null;

  const handleSelectEntry = (entry: CapsuleEntry) => {
    if (!openedIds.includes(entry.entryId)) {
      setSealingEntry(entry);
      return;
    }
    setActiveEntry(entry);
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#f5f7fc]">
            T20 Vault
          </h2>
          <p className="mt-2 text-sm text-[#9ea8c2]">
            <span>{beads.length} {beads.length === 1 ? 'keepsake' : 'keepsakes'} sealed inside</span>
            <span aria-hidden="true" className="mx-2 text-white/25">·</span>
            <span>
              {isUnlocked
                ? 'Unsealed — each device opens independently'
                : `Strictly sealed until January 1, ${config.seasonYear}`}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isUnlocked && (
            <button
              type="button"
              disabled={isCheckingUnlock}
              onClick={onRefreshUnlock}
              className="min-h-[44px] px-4 rounded-xl border border-white/12 bg-white/4 text-sm font-medium text-[#d6ddf0] hover:border-white/30 flex items-center gap-2 transition-colors whitespace-nowrap disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 shrink-0 ${isCheckingUnlock ? 'animate-spin' : ''}`} />
              <span>{isCheckingUnlock ? 'Checking...' : 'Check unlock'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCompose}
            className="min-h-[44px] px-5 rounded-xl bg-[#e5c98f] text-[#141926] text-sm font-semibold hover:bg-[#efd8a8] transition-colors whitespace-nowrap"
          >
            Leave a note
          </button>
        </div>
      </div>

      {/* January 1 notification reminder strip */}
      <div className="mt-8 rounded-2xl border border-white/10 bg-[#121726]/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-semibold text-[#f3f5fa] flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#e5c98f] shrink-0" />
            <span>January 1st unlock notification</span>
          </h3>
          <p className="mt-1 text-sm text-[#9ea8c2]">
            {reminderEnabled
              ? `Alert is active — T20 Vault will notify you when January 1, ${config.seasonYear} arrives.`
              : `Get alerted right here and in your browser when January 1, ${config.seasonYear} arrives.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onTestAlert}
            className="min-h-[42px] px-4 rounded-xl border border-white/12 text-xs font-medium text-[#cfd6e8] hover:text-white hover:border-white/30 transition-colors whitespace-nowrap"
          >
            Test alert
          </button>
          <button
            type="button"
            onClick={onToggleReminder}
            className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              reminderEnabled
                ? 'border border-[#e5c98f] bg-[#e5c98f]/15 text-[#f4e4bf]'
                : 'bg-[#e5c98f] text-[#141926] hover:bg-[#efd8a8]'
            }`}
          >
            {reminderEnabled ? 'Alert enabled' : 'Notify me Jan 1'}
          </button>
        </div>
      </div>

      {/* Sealed state view — server enforces lock until January 1 */}
      {!isUnlocked ? (
        <div className="mt-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {beads.length === 0 ? (
              <div className="col-span-full rounded-3xl border border-white/10 bg-[#111625]/70 py-16 px-6 text-center">
                <p className="font-display text-3xl text-[#e2e7f4]">No sealed charms yet</p>
                <p className="mt-2 text-sm text-[#9ea8c2]">
                  Be the first to drop a note or song inside {config.displayName}.
                </p>
              </div>
            ) : (
              beads.map((bead, idx) => {
                const charm = CHARM_BY_ID[bead.style] || CHARM_BY_ID['love-letter'];
                return (
                  <div
                    key={bead.entryId}
                    className="rounded-2xl border border-white/10 bg-[#111625]/80 p-5 flex flex-col items-center text-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-[#0b0e17] flex items-center justify-center mb-4">
                      <img
                        src={charm.image}
                        alt={charm.label}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 object-contain charm-blend"
                      />
                    </div>
                    <p className="text-sm font-medium text-[#f0f3fa]">{charm.label}</p>
                    <p className="mt-1 text-xs text-[#8e98b4] font-mono tabular-nums">
                      Sealed #{String(idx + 1).padStart(2, '0')}
                    </p>
                    <p className="mt-3 text-xs text-[#b5bfd6] flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-[#e5c98f]" />
                      <span>{bead.anonymous ? 'Anonymous' : bead.senderInitial ? `From ${bead.senderInitial}.` : 'Locked'}</span>
                    </p>
                  </div>
                );
              })
            )}
          </div>
          <p className="mt-6 text-center text-xs text-[#8d98b5]">
            Messages stay cryptographically locked on the server until January 1, {config.seasonYear}. When they open, each person unseals every charm independently on their own device.
          </p>
        </div>
      ) : (
        /* Unlocked readable keepsake letters — each device tracks its own opened state */
        <div className="mt-8">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`min-h-[40px] px-4 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  filter === f.id
                    ? 'bg-[#e5c98f] text-[#141926]'
                    : 'bg-white/5 text-[#b5bfd6] hover:text-white hover:bg-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {visibleEntries.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#111625]/70 py-16 px-6 text-center">
              <p className="font-display text-3xl text-[#e2e7f4]">No messages in this view yet</p>
              <p className="mt-2 text-sm text-[#9ea8c2]">
                Switch filters above or add a new keepsake to {config.displayName}.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleEntries.map((entry) => {
                const charm = CHARM_BY_ID[entry.style] || CHARM_BY_ID['love-letter'];
                const moodLabel = MOODS.find((m) => m.id === entry.mood)?.label || entry.mood;
                const isOpenedHere = openedIds.includes(entry.entryId);

                return (
                  <button
                    key={entry.entryId}
                    type="button"
                    onClick={() => handleSelectEntry(entry)}
                    className="text-left group rounded-2xl border border-white/10 bg-[#111625]/88 p-6 hover:border-[#e5c98f]/50 transition-all flex flex-col justify-between min-h-[210px]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#0b0e17] flex items-center justify-center shrink-0 overflow-hidden">
                          <img
                            src={charm.image}
                            alt={charm.label}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 object-contain charm-blend group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <span className="text-xs flex items-center gap-1 whitespace-nowrap">
                          {isOpenedHere ? (
                            <span className="text-[#9ea8c2] flex items-center gap-1">
                              <MailOpen className="h-3.5 w-3.5" />
                              <span>Opened</span>
                            </span>
                          ) : (
                            <span className="text-[#e5c98f] flex items-center gap-1">
                              <Lock className="h-3.5 w-3.5" />
                              <span>Sealed</span>
                            </span>
                          )}
                        </span>
                      </div>

                      {isOpenedHere ? (
                        <>
                          {entry.kind === 'song' && entry.songTitle && (
                            <p className="mt-4 text-xs text-[#e5c98f] flex items-center gap-1.5 truncate">
                              <Music className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {entry.songTitle}
                                {entry.songArtist ? ` · ${entry.songArtist}` : ''}
                              </span>
                            </p>
                          )}
                          <p className="mt-3 font-display text-2xl leading-snug text-[#f3f5fa] line-clamp-3">
                            “{entry.message}”
                          </p>
                        </>
                      ) : (
                        <p className="mt-5 font-display italic text-2xl leading-snug text-[#8d98b5]">
                          Tap to break the seal and read
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/8 flex items-center justify-between gap-3 text-xs text-[#9ea8c2]">
                      <span className="truncate">
                        {entry.anonymous ? 'Anonymous' : entry.senderName || 'A friend'}
                      </span>
                      <span className="shrink-0">{moodLabel}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Hold-to-break gold wax seal ceremony for unopened letters */}
      {sealingEntry && (
        <WaxSealButton
          charmImage={(CHARM_BY_ID[sealingEntry.style] || CHARM_BY_ID['love-letter']).image}
          charmLabel={(CHARM_BY_ID[sealingEntry.style] || CHARM_BY_ID['love-letter']).label}
          senderText={sealingEntry.anonymous ? 'Anonymous' : sealingEntry.senderName || 'A friend'}
          onBreakSeal={() => {
            const target = sealingEntry;
            setSealingEntry(null);
            onOpenEntry(target);
            setActiveEntry(target);
          }}
          onCancel={() => setSealingEntry(null)}
        />
      )}

      {/* Letter reader modal */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-sheet-up relative w-full max-w-lg rounded-3xl border border-[#e5c98f]/30 bg-[#121726] p-7 sm:p-9 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveEntry(null)}
              aria-label="Close letter"
              className="absolute top-4 right-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#9ea8c2] hover:text-white hover:bg-white/8"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-[#0b0e17] flex items-center justify-center mb-4">
                <img
                  src={(CHARM_BY_ID[activeEntry.style] || CHARM_BY_ID['love-letter']).image}
                  alt={(CHARM_BY_ID[activeEntry.style] || CHARM_BY_ID['love-letter']).label}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 object-contain charm-blend"
                />
              </div>

              <p className="text-xs text-[#9ea8c2]">
                <span>{activeEntry.kind === 'song' ? 'Song dedication' : activeEntry.kind === 'memory' ? 'Memory' : 'Sealed note'}</span>
                <span aria-hidden="true" className="mx-2 text-white/25">·</span>
                <span>{MOODS.find((m) => m.id === activeEntry.mood)?.label}</span>
              </p>

              <p className="mt-6 font-display text-2xl sm:text-3xl leading-relaxed text-[#f7f4eb] whitespace-pre-wrap">
                {activeEntry.message}
              </p>

              {activeEntry.kind === 'song' && activeEntry.songTitle && (
                <div className="mt-6 w-full rounded-2xl border border-white/10 bg-[#0b0e17] p-4 flex items-center justify-between gap-3 text-left">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#f3f5fa] truncate">{activeEntry.songTitle}</p>
                    <p className="text-xs text-[#9ea8c2] truncate">{activeEntry.songArtist || 'Dedicated track'}</p>
                  </div>
                  {songUrl && (
                    <a
                      href={songUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#e5c98f] text-[#141926] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:bg-[#efd8a8]"
                    >
                      <span>Listen</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              <p className="mt-6 text-sm font-medium text-[#e5c98f]">
                — {activeEntry.anonymous ? 'Anonymous' : activeEntry.senderName || 'A friend'}
              </p>
              <p className="mt-2 text-xs text-[#8d98b5]">
                Opened only on your device · Still sealed for others
              </p>

              <div className="mt-8 w-full pt-5 border-t border-white/10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setActiveEntry(null)}
                  className="min-h-[42px] px-8 rounded-xl bg-white/8 text-white text-sm font-medium hover:bg-white/14 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
