# HIBRA ADMIN — Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Master Source of Truth & Identity Architecture
- **Single Authorized Owner**: `hibrahimnsitaofficial@gmail.com` (verified Google Sign-In token: `request.auth.token.email == 'hibrahimnsitaofficial@gmail.com' && request.auth.token.email_verified == true`).
- **Immutable Owner Lock**: `/system/owner_lock` stores `{ ownerUid, ownerEmail: 'hibrahimnsitaofficial@gmail.com', lockedAt: request.time }`. Once created atomically alongside `/admins/{uid}` in a single `writeBatch`, `/system/owner_lock` CANNOT be updated or deleted by any client.
- **Admin Binding**: `/admins/{uid}` must match `uid == request.auth.uid`, `email == 'hibrahimnsitaofficial@gmail.com'`, `role == 'owner'`, and `existsAfter(/databases/$(database)/documents/system/owner_lock)` on initial atomic claim.

## 2. Data Invariants
1. **Owner-Only Privilege**: Any document in `/system`, `/admins`, `/media_assets`, `/contact_messages`, `/analytics_daily`, and `/backups` is strictly unreadable and unmodifiable by unauthenticated visitors or any Google account whose verified email or bound UID does not match `/system/owner_lock` and `/admins/{uid}`.
2. **Draft Isolation (Projects & Publications)**:
   - Visitors may `get` or `list` `/projects/{projectId}` ONLY when `resource.data.publishStatus == 'published'`.
   - Visitors may `get` or `list` `/publications/{pubId}` ONLY when `resource.data.status == 'published'`.
   - Drafts (`publishStatus == 'draft'` or `status == 'draft'`) can ONLY be read, listed, created, updated, or deleted by the locked owner.
3. **Contact Inbox Isolation (`/contact_messages`)**:
   - Visitors may ONLY `create` a valid message with `status == 'unread'`, `recipientEmail == 'hibrahimnsitaofficial@gmail.com'`, `submittedAt == request.time`, bounded string lengths, valid email regex, and NO ghost fields.
   - Visitors and non-owner authenticated accounts can NEVER `get`, `list`, `update`, or `delete` any contact message.
4. **Analytics Isolation & Integrity (`/analytics_daily/{dateKey}`)**:
   - Date keys must match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` and equal `incoming().dateKey`.
   - Visitors can only `create` (with `totalVisits == 1`) or `update` (incrementing `totalVisits` by `+1`, `pageCounts`, `sourceCounts`, `updatedAt == request.time`, preserving `dateKey` and `ownerEmail == 'hibrahimnsitaofficial@gmail.com'`).
   - Only the locked owner can `get`, `list`, or `delete` analytics records.
5. **Strict Schema & Volumetric Bounds**:
   - Every string and list has explicit `.size()` bounds.
   - Every document ID path variable is guarded by `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
   - Every timestamp (`createdAt`, `updatedAt`, `submittedAt`, `lockedAt`, `claimedAt`) is bound to `request.time`.
   - Every `update` validates the full incoming entity AND strictly constrains `incoming().diff(existing()).affectedKeys().hasOnly(...)`.

## 3. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unverified Email Spoofing**: Auth token has `email: "hibrahimnsitaofficial@gmail.com"` with `email_verified: false` reading `/contact_messages`.
2. **Wrong Google Account**: Auth token has verified `email: "attacker@gmail.com"` attempting to claim `/system/owner_lock` or write `/site_content/profile`.
3. **Owner Lock Hijack (Update/Overwrite)**: Locked owner or attacker attempting to `update` or `delete` `/system/owner_lock` once claimed.
4. **Ghost Field / Shadow Update**: Payload on `/projects/hibra-voice-studio` includes an extra field `isVerified: true` not in `keys().hasOnly(...)`.
5. **Visitor Reading Draft Publication**: Unauthenticated visitor or non-owner user attempting to `get` or `list` `/publications/draft-article` where `status == 'draft'`.
6. **Visitor Reading Contact PII**: Unauthenticated visitor or non-owner user attempting to `get` or `list` `/contact_messages`.
7. **Forged Contact Status / Ghost Field**: Visitor submitting `/contact_messages` with `status: "read"` or extra `adminNote: "bypass"`.
8. **ID Poisoning**: Creating `/projects/../../../etc/passwd` or a 300-character document ID.
9. **Oversized Media Payload (Denial of Wallet)**: Creating `/media_assets/big` with `src.size() > 480000` or `sizeBytes > 360000`.
10. **Client-Spoofed Timestamp**: Creating `/publications/post-1` with `updatedAt` set to a client-chosen past date instead of `request.time`.
11. **Analytics Counter Tampering**: Visitor updating `/analytics_daily/2026-12-02` with `totalVisits: 999999` (delta != 1) or altering `ownerEmail`.
12. **Privilege Escalation on Admin Record**: Non-owner writing `/admins/fake_uid` without matching `hibrahimnsitaofficial@gmail.com`, `email_verified == true`, and atomic `/system/owner_lock`.
