# Current asset prices and retrospective correction — 2026-11-07

The user explicitly changed the policy: all existing seeds, plants and animals now use the current catalog prices, including assets acquired before repricing. This supersedes the historical-price preservation described in earlier garden/DUA release notes. Wallets and quantities are not converted. `returnPolicyVersion=2` updates crop payouts, pet sale payouts and cost bases across every garden and clears obsolete seed price cohorts. Growth times and inventory counts stay unchanged. UI seed previews and optimistic planting use catalog payouts; existing plant panels show the server payout. Removed the inconsistent compound-interest preview.

Production releases: `dua-datalab:garden-current-price-20261107`, `dua-datalab-auth:garden-current-price-20261107`. Immutable structured `garden_asset_sales` receipts now record species, references, gross, fee and net for future sales/harvests.

## Compensation

Authorized scope: sales/harvests today after the first price update. Source window 2026-11-07 00:57:07.476–15:03:49.776 Vietnam time. No sales occurred between the final pre-cutover snapshot and backend startup at 15:03:56.780. New-policy sales have receipts and are excluded.

Compared signed ledger entries, lesson claims, garden study rewards, histories and the historical snapshots throughout the day and the final pre-cutover snapshot. Snapshot inventories reconcile exactly to 897 historical assets disposed of during the window. Used exact species compositions and quantities to resolve mixed harvests; did not assume identical payment amounts identify the species. For example, 37,000 raw units could describe a historical owl or two current-price ducks; inventory evidence identified the latter, with no credit. Mixed cases are recorded in `scripts/finalize-garden-repricing.py`.

Applied 258 idempotent source-event corrections to 27 wallets: 376,202,114 minor units = 37,620,211.4 DUA (displayed as 37,620,211 DUA). Only positive differences were added; existing payments were retained. Every historical asset cohort reconciles exactly to corrected quantities. Lesson/study rewards were excluded. All 4,811 existing wallets/assets were checked/repriced; only these 27 wallets gained compensation. Run timestamp 2026-11-07 15:16:12.039 Vietnam.

Plan SHA-256: `189df0003f763c086daa40eb4650152d700c532b6c818fe8246e5bc34ea412f4`.

Audit tables: `garden_price_correction_runs`, `garden_price_corrections`. Credits use `garden-price-correction:20261107:<original-event>` keys. Atomic transaction updates wallets and signed ledger together. Replays with the same plan do nothing; changed plans or missing original payments are rejected. SQLite quick_check=ok; ledger credits and correction records both total exactly 376,202,114 minor units.

Backups: `/data/backups/before-garden-current-price-20261107.sqlite` and `/data/backups/before-garden-price-compensation-20261107.sqlite`. Never restore a backup just to roll back UI, as it would discard legitimate newer user activity.

Reports: `reports/garden-repricing-2026-11-07/` contains Excel (summary and 258 transaction details), CSV, Markdown and a JSON audit summary. DUA display is whole-number formatting; the Excel workbook retains precise underlying accounting values.

Validation: TypeScript/Vite passed; two UI price-consistency checks passed; return-policy, bulk planting/harvesting/sales and animal regressions passed; economy migration integration and compensation replay/rollback/catalog guard tests passed. Production assets and health verified.
