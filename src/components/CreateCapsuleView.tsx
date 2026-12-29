import React, { useState } from 'react';
import { makeCapsuleSlug, SKINS, SLUG_REGEX } from '../lib/constants';
import type { CapsuleSkin } from '../types/capsule';

interface CreateCapsuleViewProps {
  onCreate: (payload: {
    slug: string;
    displayName: string;
    seasonYear: number;
    unlockAt: string;
    skin: CapsuleSkin;
    promptText: string;
  }) => Promise<void>;
}

export const CreateCapsuleView: React.FC<CreateCapsuleViewProps> = ({ onCreate }) => {
  const [displayName, setDisplayName] = useState('T20 Vault');
  const [slug, setSlug] = useState(() => makeCapsuleSlug());
  const [skin, setSkin] = useState<CapsuleSkin>('midnight');
  const [unlockChoice, setUnlockChoice] = useState<string>('2027-01-01T00:00:00Z');
  const [promptText, setPromptText] = useState('Drop a secret wish, favorite song, or memory into T20 Vault before January 1.');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanSlug = slug.trim().toLowerCase();
    if (!displayName.trim()) {
      setError('Enter a name for the vault.');
      return;
    }
    if (!SLUG_REGEX.test(cleanSlug)) {
      setError('Share code must be 3–32 characters using only letters, numbers, dashes, or underscores.');
      return;
    }
    setSubmitting(true);
    try {
      const unlockAt =
        unlockChoice === 'now'
          ? new Date(Date.now() - 60_000).toISOString()
          : unlockChoice;
      const seasonYear =
        unlockChoice === 'now' ? new Date().getFullYear() : Number(unlockChoice.slice(0, 4));
      await onCreate({
        slug: cleanSlug,
        displayName: displayName.trim(),
        seasonYear,
        unlockAt,
        skin,
        promptText: promptText.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create vault right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-2xl px-5 sm:px-8 py-12 sm:py-16">
      <div className="pb-8 border-b border-white/10">
        <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#f5f7fc]">
          Create a T20 Vault
        </h2>
        <p className="mt-2 text-sm text-[#9ea8c2]">
          Free, shared across all devices, and requires zero login. Every note stays strictly locked on the server until the opening date.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-10 rounded-3xl border border-white/10 bg-[#111625]/85 p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="new-name" className="block text-sm font-medium text-[#dce2f0] mb-2">
              Vault name
            </label>
            <input
              id="new-name"
              type="text"
              maxLength={60}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="T20 Vault"
              className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#0b0e17] px-4 text-sm text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="new-slug" className="block text-sm font-medium text-[#dce2f0] mb-2">
              Share code
            </label>
            <div className="flex gap-2">
              <input
                id="new-slug"
                type="text"
                maxLength={32}
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#0b0e17] px-3.5 font-mono text-sm text-white focus:border-[#e5c98f] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSlug(makeCapsuleSlug())}
                className="min-h-[46px] px-3.5 rounded-xl border border-white/12 text-xs font-medium text-[#cfd6e8] hover:border-white/30 whitespace-nowrap"
              >
                New
              </button>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="new-prompt" className="block text-sm font-medium text-[#dce2f0] mb-2">
            Invitation prompt
          </label>
          <textarea
            id="new-prompt"
            rows={2}
            maxLength={160}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            className="w-full rounded-xl border border-white/12 bg-[#0b0e17] px-4 py-3 text-sm text-white focus:border-[#e5c98f] focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#dce2f0] mb-3">
            Choose a vault finish
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {SKINS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSkin(s.id)}
                className={`min-h-[46px] px-2 py-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                  skin === s.id
                    ? 'border-[#e5c98f] bg-[#e5c98f]/12'
                    : 'border-white/10 bg-[#0b0e17] hover:border-white/25'
                }`}
              >
                <span className="h-5 w-5 rounded-full border border-white/25" style={{ backgroundColor: s.swatch }} />
                <span className="text-[11px] font-medium text-[#d4dcf0] whitespace-nowrap">{s.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="new-year" className="block text-sm font-medium text-[#dce2f0] mb-2">
            Opening date
          </label>
          <select
            id="new-year"
            value={unlockChoice}
            onChange={(e) => setUnlockChoice(e.target.value)}
            className="w-full min-h-[46px] rounded-xl border border-white/12 bg-[#0b0e17] px-4 text-sm text-white focus:border-[#e5c98f] focus:outline-none"
          >
            <option value="2027-01-01T00:00:00Z">January 1, 2027</option>
            <option value="2028-01-01T00:00:00Z">January 1, 2028</option>
            <option value="2030-01-01T00:00:00Z">January 1, 2030</option>
            <option value="now">Open immediately (test vault)</option>
          </select>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] rounded-xl bg-[#e5c98f] text-[#141926] text-sm font-semibold hover:bg-[#efd8a8] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Publishing T20 Vault...' : 'Create shared T20 Vault'}
        </button>
      </form>
    </section>
  );
};
