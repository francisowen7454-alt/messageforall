import React, { useState } from 'react';
import { EyeOff, Music, PenLine, Sparkles, X } from 'lucide-react';
import { CHARMS, MOODS, safeExternalUrl } from '../lib/constants';
import type { NewEntryInput } from '../lib/capsuleService';
import type { CharmStyle, EntryKind, EntryMood } from '../types/capsule';

interface ComposeModalProps {
  open: boolean;
  recipientName: string;
  seasonYear: number;
  promptText: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (input: NewEntryInput) => Promise<void>;
}

const KINDS: { id: EntryKind; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'note', label: 'Note', icon: PenLine },
  { id: 'song', label: 'Song', icon: Music },
  { id: 'memory', label: 'Memory', icon: Sparkles },
];

export const ComposeModal: React.FC<ComposeModalProps> = ({
  open,
  recipientName,
  seasonYear,
  promptText,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [kind, setKind] = useState<EntryKind>('note');
  const [style, setStyle] = useState<CharmStyle>('love-letter');
  const [mood, setMood] = useState<EntryMood>('grateful');
  const [message, setMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');
  const [songUrl, setSongUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!message.trim()) {
      setError(`Write a short message for ${recipientName} before sealing your charm.`);
      return;
    }

    if (kind === 'song' && !songTitle.trim()) {
      setError('Add a song title so your dedication can be remembered.');
      return;
    }

    if (kind === 'song' && songUrl.trim() && !safeExternalUrl(songUrl)) {
      setError('Enter a valid http:// or https:// song link, or leave it blank.');
      return;
    }

    try {
      await onSubmit({
        style,
        kind,
        message: message.trim(),
        senderName: anonymous ? '' : senderName.trim() || 'A friend',
        anonymous,
        songTitle: kind === 'song' ? songTitle.trim() : '',
        songArtist: kind === 'song' ? songArtist.trim() : '',
        songUrl: kind === 'song' ? songUrl.trim() : '',
        mood,
        taggedTo: [],
      });
      setMessage('');
      setSongTitle('');
      setSongArtist('');
      setSongUrl('');
      setError(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to seal your message right now.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compose-title"
    >
      <div className="animate-sheet-up relative w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/12 bg-[#111625] text-[#f3f5fa] shadow-2xl">
        {/* Sheet header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/8 bg-[#111625]/95 backdrop-blur-md px-6 py-5">
          <div className="min-w-0">
            <h2 id="compose-title" className="font-display text-3xl font-semibold text-[#f5f7fc] leading-tight">
              Leave a message in {recipientName}
            </h2>
            <p className="mt-1 text-xs text-[#9ea8c2]">
              Sealed until {seasonYear} · Drops straight inside the capsule
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composer"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#9ea8c2] hover:text-white hover:bg-white/6 transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
          {promptText && (
            <p className="text-sm text-[#c4cde2] italic font-display text-xl leading-snug">
              “{promptText}”
            </p>
          )}

          {/* Kind segmented control */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/5 border border-white/8">
            {KINDS.map((item) => {
              const Icon = item.icon;
              const active = kind === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setKind(item.id)}
                  className={`min-h-[42px] flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#e5c98f] text-[#141926]'
                      : 'text-[#b5bfd6] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Charm selector */}
          <div>
            <label className="block text-sm font-medium text-[#dce2f0] mb-3">
              Choose a keepsake charm
            </label>
            <div className="grid grid-cols-5 gap-2.5">
              {CHARMS.map((charm) => {
                const selected = style === charm.id;
                return (
                  <button
                    key={charm.id}
                    type="button"
                    onClick={() => setStyle(charm.id)}
                    aria-label={charm.label}
                    aria-pressed={selected}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 transition-all border ${
                      selected
                        ? 'border-[#e5c98f] bg-[#e5c98f]/12'
                        : 'border-white/8 bg-[#0b0e17] hover:border-white/25'
                    }`}
                  >
                    <div className="w-12 h-12 flex items-center justify-center overflow-hidden rounded-full bg-[#0b0e17]">
                      <img
                        src={charm.image}
                        alt={charm.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain charm-blend"
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[#cfd6e8] leading-tight text-center truncate w-full">
                      {charm.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional song dedication inputs */}
          {kind === 'song' && (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0d111d] p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="song-title" className="block text-xs text-[#9ea8c2] mb-1.5">
                    Song title
                  </label>
                  <input
                    id="song-title"
                    type="text"
                    maxLength={120}
                    value={songTitle}
                    onChange={(e) => setSongTitle(e.target.value)}
                    placeholder="e.g. Golden Hour"
                    className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#141a2b] px-3.5 text-sm text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="song-artist" className="block text-xs text-[#9ea8c2] mb-1.5">
                    Artist
                  </label>
                  <input
                    id="song-artist"
                    type="text"
                    maxLength={120}
                    value={songArtist}
                    onChange={(e) => setSongArtist(e.target.value)}
                    placeholder="e.g. JVKE"
                    className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#141a2b] px-3.5 text-sm text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="song-url" className="block text-xs text-[#9ea8c2] mb-1.5">
                  Spotify, YouTube, or Apple Music link (optional)
                </label>
                <input
                  id="song-url"
                  type="url"
                  maxLength={300}
                  value={songUrl}
                  onChange={(e) => setSongUrl(e.target.value)}
                  placeholder="https://open.spotify.com/..."
                  className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#141a2b] px-3.5 text-sm text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Message textarea */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="capsule-message" className="text-sm font-medium text-[#dce2f0]">
                {kind === 'memory'
                  ? 'A favorite moment from this year'
                  : kind === 'song'
                  ? 'Why this song reminds you of them'
                  : `Your sealed note for ${recipientName}`}
              </label>
              <span className="font-mono text-xs text-[#8d98b5] tabular-nums">
                {message.length}/1200
              </span>
            </div>
            <textarea
              id="capsule-message"
              rows={4}
              maxLength={1200}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Write something warm, honest, or unforgettable to open in ${recipientName} on January 1, ${seasonYear}...`}
              className="w-full rounded-2xl border border-white/10 bg-[#0d111d] px-4 py-3 text-sm leading-relaxed text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none resize-none"
            />
          </div>

          {/* Mood selector buttons */}
          <div>
            <label className="block text-sm font-medium text-[#dce2f0] mb-2">
              Tone
            </label>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    mood === m.id
                      ? 'border-[#e5c98f] bg-[#e5c98f]/15 text-[#f4e4bf]'
                      : 'border-white/10 bg-white/3 text-[#b5bfd6] hover:text-white hover:border-white/25'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sender name + Anonymous toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <label htmlFor="sender-name" className="block text-xs text-[#9ea8c2] mb-1.5">
                Signed by
              </label>
              <input
                id="sender-name"
                type="text"
                maxLength={60}
                disabled={anonymous}
                value={anonymous ? '' : senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={anonymous ? 'Hidden as anonymous' : 'Your name or nickname'}
                className="w-full min-h-[44px] rounded-xl border border-white/10 bg-[#0d111d] px-3.5 text-sm text-white placeholder-[#69748f] focus:border-[#e5c98f] focus:outline-none disabled:opacity-50"
              />
            </div>

            <button
              type="button"
              onClick={() => setAnonymous((prev) => !prev)}
              aria-pressed={anonymous}
              className={`min-h-[44px] px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                anonymous
                  ? 'border-[#e5c98f] bg-[#e5c98f]/15 text-[#f4e4bf]'
                  : 'border-white/10 bg-white/4 text-[#c4cde2] hover:border-white/25'
              }`}
            >
              <EyeOff className="h-4 w-4 shrink-0" />
              <span>Anonymous</span>
            </button>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-200">
              {error}
            </p>
          )}

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/8">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-5 rounded-xl text-sm font-medium text-[#b5bfd6] hover:text-white transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[46px] px-6 rounded-xl bg-[#e5c98f] text-[#141926] text-sm font-semibold hover:bg-[#efd8a8] disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {isSubmitting ? 'Sealing charm...' : 'Seal and drop in capsule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
