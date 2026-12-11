# Security Specification: Sistem Pendataan Klien Nawasena

## 1. Data Invariants
1. Every document in `clients/{clientId}`, `staff_members/{staffId}`, and `workspace_settings/{settingId}` MUST belong to a verified authenticated user (`ownerId == request.auth.uid`) or be accessed by a verified administrator (`arsaindonesianawasena@gmail.com` with `email_verified == true` or registered in `admins/{uid}`).
2. All document IDs (`clientId`, `staffId`, `settingId`) MUST match `^[a-zA-Z0-9_\\-]+$` and be at most 128 characters.
3. Unverified email tokens (`email_verified != true`) and unauthenticated callers MUST be rejected on all reads and writes.
4. `ownerId` and `createdAt` MUST remain immutable after document creation (`incoming().ownerId == existing().ownerId`, `incoming().createdAt == existing().createdAt`).
5. All timestamps (`createdAt`, `updatedAt`) MUST match `request.time`.
6. Every string field MUST enforce `.size()` bounds and arrays (`foto_tindakan`, `kontak_keluarga`) MUST enforce `.size() <= MAX`.
7. Unknown/shadow fields MUST be rejected via strict `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)` checks.

## 2. Dirty Dozen Attack Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated read of `/clients/cl-1`.
2. Unauthenticated list of `/clients`.
3. Unverified email (`email_verified: false`) attempting create on `/clients/cl-1`.
4. Spoofed `ownerId` (setting `ownerId` to another user's UID on create).
5. Cross-tenant PII read (`get` on `/clients/cl-other` owned by another UID by a non-admin).
6. Cross-tenant query (`list` on `/clients` without matching `ownerId` by a non-admin).
7. Shadow/Ghost field injection (`isAdmin: true` or `extraField: "hack"` in `create` or `update`).
8. Invalid `clientId` path poisoning (e.g. 200-char ID or invalid characters).
9. Oversized string DoS (`nama_klien` > 200 chars or `keterangan_perawatan` > 2000 chars).
10. Unbounded array injection (`foto_tindakan` with 25 elements or `kontak_keluarga` with 15 elements).
11. Timestamp tampering (`createdAt` or `updatedAt` set to a fake client string instead of `request.time`).
12. `ownerId` / `createdAt` mutation attempt during `update`.
