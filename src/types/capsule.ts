export type CharmStyle = 'love-letter' | 'hug' | 'star' | 'vinyl' | 'moon';

export type CapsuleSkin = 'midnight' | 'silver' | 'rose' | 'pine' | 'champagne';

export type EntryKind = 'note' | 'song' | 'memory';

export type EntryMood = 'grateful' | 'hopeful' | 'funny' | 'nostalgic' | 'loving';

export interface CapsuleConfig {
  slug: string;
  displayName: string;
  ownerId: string;
  seasonYear: number;
  unlockAt: string;
  skin: CapsuleSkin;
  promptText: string;
  accepting: boolean;
  earlyUnlock: boolean;
  messageCount: number;
  members?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
  isCloud?: boolean;
}

export interface CapsuleBead {
  entryId: string;
  style: CharmStyle;
  slot: number;
  senderInitial: string;
  anonymous: boolean;
  taggedTo?: string[];
  createdAt?: unknown;
}

export interface CapsuleEntry {
  entryId: string;
  capsuleId: string;
  authorId: string;
  style: CharmStyle;
  kind: EntryKind;
  message: string;
  senderName: string;
  anonymous: boolean;
  songTitle: string;
  songArtist: string;
  songUrl: string;
  mood: EntryMood;
  isOpened: boolean;
  taggedTo?: string[];
  createdAt?: unknown;
  createdAtMs?: number;
}

export interface CharmMeta {
  id: CharmStyle;
  label: string;
  subtitle: string;
  image: string;
  accent: string;
}

export interface SkinMeta {
  id: CapsuleSkin;
  label: string;
  swatch: string;
  vesselBg: string;
  rimHighlight: string;
  beltBg: string;
  beltText: string;
  glow: string;
  backdropTint: string;
}
