# Pet levels and vault capacity

Local/demo implementation 2026-11-08. Not production.

Mầm Nhỏ (sprout) has a permanent 10,000 DUA principal cap. Other species start at Lv.1 with 50,000 DUA; each additional owned copy upgrades that species by one level and adds 25,000 DUA capacity. Existing paid pulls count, including copies opened before this feature. Legacy pets participate in the same species group. Blind-box pull receipts remain intact and probabilities/price unchanged.

Bank pets are grouped by species with a stable earliest-owned representative and owned alias IDs. Level is derived server-side from owned receipts, not accepted from the client. Principal, accrued interest, carried fractional units and hourly lot clocks across old duplicate vaults are combined. Settlement writes combined accrued interest to the representative and clears only alias interest balances; lots and historical receipts are retained. Historical alias IDs still work for withdrawal, claims and idempotent retry. Existing principal above the new cap stays accessible and continues earning; new deposits are denied until within capacity. Interest is separate and does not consume principal capacity. Withdrawals do not reduce level.

UI shows level, capacity, next-upgrade gain and available deposit room. Deposit maximum is min(wallet, remaining capacity); full vault deposit button is disabled. Duplicate reveal explains level increase instead of describing another independent pet. Backend checks actual principal and cap atomically before inserting each lot.

Validation: 19 bank/starter/blind-box tests passed, including exact caps, forged levels, shared duplicate capacity, old over-cap balances/interest/rounding, retries and withdrawals.

TypeScript and Vite build passed. Public synthetic HTTPS browser QA passed on mobile: claim free pet, deposit exactly 10,000 DUA via UI, full deposit button disabled, forged-cap request rejected with 409, paid Lv.1 card displays 50,000 DUA. Production unchanged.

## Secret — 2026-11-08

Catalog-marked Secret (currently unicorn / Kỳ Lân Tinh Tú) starts at 1,000,000 DUA capacity, gains 500,000 DUA per additional copy and earns 0.5% hourly simple interest (2× normal). Normal remains 0.25%. Per-pet secret/rate/upgrade fields are computed from the server catalog. Fractional accounting keeps denominator 400 and doubles each matured lot's numerator, preserving existing remainder units and retry behavior. UI displays a Secret ×2 badge, actual hourly rate, upgrade gain and correct deposit preview. Blind-box duplicate result uses the Secret capacity schedule.

21 bank/starter/blind-box tests passed, including Secret exact cap, alias top-up after upgrade, 24-hour simple interest, retries, hourly boundaries and 200-hour accumulation of one minor unit's fractional interest. Not production.

## Production release — 2026-11-08

Deployed on user request: web `dua-datalab:pet-vaults-20261108` (785e767e1324), backend `dua-datalab-auth:pet-vaults-20261108` (e55872c8c162), both tagged production. Includes starter pet, shared species levels/caps, Secret 0.5% hourly interest and chibi gardener mascot at attendance/shop/garden. 21 relevant tests passed, TypeScript and builds passed; release image RAM smoke passed. Production web/auth healthy, HTTPS API health ok, frontend build assets and mascot hashes match, unauthenticated starter POST returns 401, starter schema exists. No live claim, deposit or real-wallet test performed. Consistent backup `/data/before-pet-vaults-20261108.sqlite.gz`; previous images retained as `before-pet-vaults-20261108` tags. Existing principals above cap remain accessible.
