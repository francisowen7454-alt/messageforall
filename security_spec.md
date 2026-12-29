# Security Specification — Keepsake Capsule (`coure mio`)

## 1. Data Invariants
1. **Default-Deny Root**: Every unmatched Firestore path denies read and write access.
2. **Capsule Ownership Integrity**: Only the authenticated, verified user whose UID equals `ownerId` may mutate capsule settings (`displayName`, `skin`, `promptText`, `accepting`, `earlyUnlock`, `unlockAt`) or delete their capsule.
3. **Immutable Identity & Temporal Anchors**: `ownerId`, `slug`, `authorId`, `capsuleId`, `entryId`, and `createdAt` cannot be modified after creation. All `createdAt` and `updatedAt` fields must equal `request.time`.
4. **Public/Private Split (Pillar 6)**: Secret message bodies, sender names, and song dedications reside strictly in `/capsules/{capsuleId}/entries/{entryId}`, readable only by the capsule owner or the entry author. Public glass-capsule display uses `/capsules/{capsuleId}/beads/{entryId}` containing only non-sensitive charm style and optional initial.
5. **Atomic Pair Guarantee (Pillar 7)**: Creating an `entry` requires the paired `bead` to exist in the same batch (`existsAfter`), and creating a `bead` requires the paired `entry` to exist in the same batch.
6. **Zero Shadow Fields & Bounded Sizes**: Every write passes a standalone `isValid[Entity]` helper verifying exact allowed keys (`hasAll` + `hasOnly`), strict types, enum allowlists, and character length bounds.
7. **Secure List Queries (Pillar 8)**: Listing `/capsules` requires `resource.data.ownerId == request.auth.uid`. Listing `/capsules/{capsuleId}/entries` requires the requester to be the capsule owner (or matching `resource.data.authorId == request.auth.uid`).

## 2. The Dirty Dozen Adversarial Payloads
1. **Spoofed Capsule Owner**: Verified user attempts to create `/capsules/hijack` with `ownerId: "other-uid"`. -> Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Owner updates `/capsules/rndcpnvy` injecting `isAdmin: true`. -> Expected: `PERMISSION_DENIED`.
3. **Oversized Display Name**: User creates capsule with 200-char `displayName`. -> Expected: `PERMISSION_DENIED`.
4. **ID Poisoning**: User writes `/capsules/!bad$$id` containing disallowed characters. -> Expected: `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: User creates entry with backdated `createdAt: "2020-01-01"`. -> Expected: `PERMISSION_DENIED`.
6. **Orphaned Entry**: User writes `entries/e1` without writing paired `beads/e1` atomically. -> Expected: `PERMISSION_DENIED`.
7. **Unauthenticated Entry Write**: Anonymous client attempts to create `entries/e1`. -> Expected: `PERMISSION_DENIED`.
8. **Cross-Owner Entry Read**: Non-owner attempts to read another friend's secret `entries/e1`. -> Expected: `PERMISSION_DENIED`.
9. **Closed Capsule Write**: Friend submits an entry to a capsule where `accepting == false`. -> Expected: `PERMISSION_DENIED`.
10. **Invalid Charm Style**: Client submits `style: "diamond-hack"` outside enum. -> Expected: `PERMISSION_DENIED`.
11. **Blanket Capsule List**: User queries all `/capsules` without `where('ownerId', '==', uid)`. -> Expected: `PERMISSION_DENIED`.
12. **Profile Impersonation**: User A attempts to read or write `/users/userB/profile/info`. -> Expected: `PERMISSION_DENIED`.
