# DUA spending feedback

Local/demo only, 2026-11-08. No production deployment in this change.

Successful spending displays a short top-layer feedback card with the exact DUA debit, reason, animated remaining balance and coin particles. Navigation wallet numbers also tween to their new balance. The feedback uses a manual Popover so it remains visible above purchase dialogs; it is noninteractive, does not take focus, and dismisses after 4.2 seconds. Reduced-motion users receive static numbers and no particles. Screen readers hear the final balance, not every animation frame. Amounts retain the supported decimal digit.

Explicit receipts cover blind box, universe messages, shop purchases, cafe orders and pet deposits (labeled transfer into the vault). Existing garden-change events cover other net wallet deductions after a baseline is known. Duplicate garden versions/receipt IDs are ignored. Initial loading, rewards, unsuccessful purchases and unchanged/replayed balances do not produce a spending animation. No financial rules, amounts or server writes changed.

RPS observes pending→active after consent; it refreshes the existing garden endpoint once, then reports the confirmed stake and refreshes wallet UI. No new background polling or balance requests for ordinary purchases; the existing navigation load supplies the shared baseline.

Validation: TypeScript and Vite build passed. Real-browser synthetic mobile QA confirmed a 200,000 DUA blind-box purchase, top-layer visibility over the purchase modal, correct deduction/balance, automatic dismissal, duplicate garden event suppression and a 100 DUA pet deposit using the transfer label. Production accounts and wallets untouched.

Final verification: purchase feedback uses the validated product/order price rather than a possibly stale wallet difference, and idempotent responses are skipped. Fractional 100.1 DUA pet transfer displays −100,1 DUA correctly. Final TypeScript/build and repeated synthetic mobile purchase/transfer checks passed. RPS browser QA also confirmed −5,000 DUA for the inviter on recipient consent, followed by a completed match. Local/demo only.

Production update: deployed on 2026-11-09. See [release record](cafe-production-20261109.md).
