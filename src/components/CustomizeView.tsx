import React, { useEffect, useState } from 'react';
import { Bell, Check, Share2 } from 'lucide-react';
import { CapsuleVessel } from './CapsuleVessel';
import { SKINS } from '../lib/constants';
import type { CapsuleBead, CapsuleConfig, CapsuleSkin } from '../types/capsule';

interface CustomizeViewProps {
  config: CapsuleConfig;
  beads: CapsuleBead[];
  reminderEnabled: boolean;
  notificationStatus: string;
  onSaveSettings: (updates: Partial<CapsuleConfig>) => Promise<void>;
  onToggleReminder: () => void;
  onTestAlert: () => void;
  onCopyWhatsAppInvite: () => void;
}

export const CustomizeView: React.FC<CustomizeViewProps> = ({
  config,
  beads,
  reminderEnabled,
  notificationStatus,
  onSaveSettings,
  onToggleReminder,
  onTestAlert,
  onCopyWhatsAppInvite,
}) => {
  const [displayName, setDisplayName] = useState(config.displayName);
  const [promptText, setPromptText] = useState(config.promptText);
  const [skin, setSkin] = useState<CapsuleSkin>(config.skin);
  const [seasonYear, setSeasonYear] = useState(config.seasonYear);
  const [accepting, setAccepting] = useState(config.accepting);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [shakeSeed, setShakeSeed] = useState(1);

  useEffect(() => {
    setDisplayName(config.displayName);
    setPromptText(config.promptText);
    setSkin(config.skin);
    setSeasonYear(config.seasonYear);
    setAccepting(config.accepting);
  }, [config]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        displayName: displayName.trim() || 'T20 Vault',
        promptText: promptText.trim(),
        skin,
        seasonYear,
        unlockAt: `${seasonYear}-01-01T00:00:00Z`,
        accepting,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-5xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="pb-8 border-b border-white/10">
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#f5f7fc]">
          Customize T20 Vault
        </h2>
        <p className="mt-2 text-sm text-[#9ea8c2]">
          Personalize the vessel finish, welcome note, and January 1st alert for {config.displayName}. Free to use with no login required.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-10 items-start">
        <div className="space-y-8">
          {/* Edit settings form */}
          <form onSubmit={handleSave} className="rounded-3xl border border-white/10 bg-[#111625]/85 p-6 sm:p-8 space-y-6">
            <div>
              <label htmlFor="owner-name" className="block text-sm font-medium text-[#dce2f0] mb-2">
                Vault name
              </label>
              <input
                id="owner-name"
                type="text"
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#0b0e17] px-4 text-sm text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="welcome-prompt" className="text-sm font-medium text-[#dce2f0]">
                  Prompt shown to friends
                </label>
                <span className="font-mono text-xs text-[#8d98b5] tabular-nums">
                  {promptText.length}/160
                </span>
              </div>
              <textarea
                id="welcome-prompt"
                rows={3}
                maxLength={160}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                className="w-full rounded-xl border border-white/12 bg-[#0b0e17] px-4 py-3 text-sm text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#dce2f0] mb-3">
                Glass finish
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {SKINS.map((s) => {
                  const active = skin === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSkin(s.id)}
                      className={`min-h-[46px] px-3 py-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                        active
                          ? 'border-[#e5c98f] bg-[#e5c98f]/12'
                          : 'border-white/10 bg-[#0b0e17] hover:border-white/25'
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-white/25"
                        style={{ backgroundColor: s.swatch }}
                      />
                      <span className="text-[11px] font-medium text-[#d4dcf0] whitespace-nowrap">
                        {s.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label htmlFor="unlock-year" className="block text-sm font-medium text-[#dce2f0] mb-2">
                  Unseal date
                </label>
                <select
                  id="unlock-year"
                  value={seasonYear}
                  onChange={(e) => setSeasonYear(Number(e.target.value))}
                  className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#0b0e17] px-4 text-sm text-white focus:border-[#e5c98f] focus:outline-none"
                >
                  <option value={2027}>January 1, 2027</option>
                  <option value={2028}>January 1, 2028</option>
                  <option value={2030}>January 1, 2030</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setAccepting((prev) => !prev)}
                aria-pressed={accepting}
                className={`min-h-[46px] px-4 rounded-xl border text-sm font-medium transition-colors ${
                  accepting
                    ? 'border-[#e5c98f]/60 bg-[#e5c98f]/12 text-[#f4e4bf]'
                    : 'border-white/12 bg-[#0b0e17] text-[#9ea8c2]'
                }`}
              >
                {accepting ? 'Accepting new notes' : 'Submissions paused'}
              </button>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[46px] px-6 rounded-xl bg-[#e5c98f] text-[#141926] text-sm font-semibold hover:bg-[#efd8a8] disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                {saving ? 'Saving...' : 'Save changes'}
              </button>
              {savedNotice && (
                <span className="text-sm text-[#e5c98f] flex items-center gap-1.5">
                  <Check className="h-4 w-4" />
                  <span>Saved</span>
                </span>
              )}
            </div>
          </form>

          {/* January 1st Alert & Share */}
          <div className="rounded-3xl border border-white/10 bg-[#111625]/85 p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#f5f7fc] flex items-center gap-2">
                  <Bell className="h-5 w-5 text-[#e5c98f]" />
                  <span>January 1st alert</span>
                </h3>
                <p className="mt-1 text-sm text-[#9ea8c2]">
                  {notificationStatus}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onTestAlert}
                  className="min-h-[42px] px-4 rounded-xl border border-white/12 text-xs font-medium text-[#cfd6e8] hover:text-white hover:border-white/30 whitespace-nowrap"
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
                  {reminderEnabled ? 'Alert enabled' : 'Enable alert'}
                </button>
              </div>
            </div>

            <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#f5f7fc] flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-[#e5c98f]" />
                  <span>Share invite link</span>
                </h3>
                <p className="mt-1 text-sm text-[#9ea8c2]">
                  Copy a ready-to-send message so anyone can open T20 Vault and read independently on their own device.
                </p>
              </div>
              <button
                type="button"
                onClick={onCopyWhatsAppInvite}
                className="min-h-[44px] px-5 rounded-xl border border-[#e5c98f]/50 text-[#f0dca9] text-sm font-medium hover:bg-[#e5c98f]/10 transition-colors whitespace-nowrap shrink-0"
              >
                Copy invite text
              </button>
            </div>
          </div>
        </div>

        {/* Live preview column */}
        <div className="flex flex-col items-center rounded-3xl border border-white/10 bg-[#0d111e]/85 p-6">
          <p className="text-xs text-[#9ea8c2] mb-3">Live preview</p>
          <CapsuleVessel
            skin={skin}
            seasonYear={seasonYear}
            beads={beads}
            isShaking={false}
            shakeSeed={shakeSeed}
            newlyDroppedId={null}
            onShake={() => setShakeSeed((s) => s + 1)}
            compact
          />
          <p className="mt-2 font-display text-2xl font-semibold text-[#f3f5fa] text-center">
            {displayName.trim() || 'T20 Vault'}
          </p>
        </div>
      </div>
    </section>
  );
};
