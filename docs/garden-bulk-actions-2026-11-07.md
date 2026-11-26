# Garden bulk actions — 2026-11-07

Compact centered toolbox with four equally sized single-plot tools and two bulk actions. Toolbox sits above roaming pets. Tested at 1440, 390 and 320 pixels.

- Plant all: choose one unlocked species available in the active garden. Consume owned seeds only, fill empty plots in order, stop at seed/plot count. No automatic purchases.
- Harvest all: collect mature plants in the active garden; growing plants and other gardens remain unchanged.
- Service fee: 5% of current catalog seed value for planting, or actual promised harvest payouts for harvesting. Round the total fee up to whole DUA. Deduct planting fees from balance; deduct harvesting fees from proceeds. Single-plot tools and manually queued planting remain free.
- Show count, value, fee and debit/net proceeds in a confirmation dialog. Server computes the same quote, requires its confirmation, enforces version guards and commits fee/inventory/payout atomically. Failed or repeated requests cannot charge twice.

Validation: TypeScript build and Vite build passed. Eleven browser checks passed for compact seed picker, bulk confirmations/cancellation, insufficient funds, effects and responsive toolbox. Eight backend test files passed covering bulk fees, replay/rollback, harvesting, queued planting, prices/returns, purchases, animals and garden boundaries.

Release images: `dua-datalab:garden-bulk-20261107`, `dua-datalab-auth:garden-bulk-20261107`. No schema or balance migration.
