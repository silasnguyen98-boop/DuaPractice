# Mầm Nhỏ — starter pet

Implemented on local/synthetic demo 2026-11-08. Not deployed to production.

New users without a hatched companion see Mầm Nhỏ and “Nhận bé & vào quán” from both the navigation gate and direct cafe URL. Logged-out users are asked to log in. The CTA POSTs /api/shop/starter-pet then opens the cafe. Starter is permanent, species sprout, distinct from Dứa & Friends; no wallet debit or blind-box pull. The starter_pets table has a user primary key and unique card ID. Claim checks account availability within BEGIN IMMEDIATE, is idempotent, and equips only when the user has no hatched companion. Existing active pets are preserved. Normal session/origin guards protect the route.

Starter appears in the owner collection via a union in createBlindBox.collection, supports normal selection and bank operations, and is excluded from BlindBoxShop's pull counts. CompanionArt adds a green sprout character with leaf crown and supports existing animation and back view. Collection shows a starter label and a permanent link to discover Dứa & Friends. Cafe utilities also link to the set. Insufficient funds in BlindBoxShop show missing DUA and a link to learning. No new odds, paid-only advantage or temporary pet expiration introduced.

Validation: 12 starter/bank tests passed; TypeScript and Vite build passed. HTTPS demo browser verified a fresh fake user on mobile claims without wallet debit, enters cafe, retries without duplicate, and sees Mầm Nhỏ plus discovery CTA in collection. No real accounts or production data used.

Demo entry for a new synthetic visitor: /__preview/starter (preview server only; not a production route).

Production update 2026-11-08: deployed with pet-vaults-20261108 release. See docs/pet-levels.md for validation, backup and rollback images. This supersedes the earlier local-only status.
