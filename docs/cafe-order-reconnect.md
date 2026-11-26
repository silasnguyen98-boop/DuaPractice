# Cafe order reconnect persistence — 2026-11-09

Local/demo fix; not production. Paid cafe receipts were durable but active drink/seat state existed only in the in-memory player map. Losing the final stream/lease removed the player, and reconnect never restored the valid paid receipt. Client effect cleanup/pagehide also used the same leave call as intentional departure.

Orders now have nullable ended_at and a separate cafe_order_presence table for current seating (original receipt table/seat remain immutable for idempotent request validation). Fresh join/connect restores the latest non-ended, unexpired receipt and remembers current placement. Original expiry is retained; restoration performs no wallet debit. If the old chair is occupied, another free chair in that table is selected. If the table is full, the guest retains the drink in the lobby and may choose another empty chair without buying again. Returning seated guests can re-enter at lobby capacity if their table has a free chair. Standing saves a null placement, so a network reconnect does not forcibly reseat someone who stood up.

Temporary disconnect, reload and connection effect cleanup preserve the receipt. Explicit link navigation out of pet-room sends exit:true; the final known client/lease ending marks outstanding receipts ended. Other active tabs keep their shared order. Expired or explicitly ended receipts remain replay-safe but cannot restore an active drink. Buying a new item ends earlier active receipts. The client retries connection on the browser online event. All recovery remains authenticated to the receipt owner and existing server seat/capacity validation applies.

Migration only adds schema; historical unexpired receipts without an ended marker are eligible for recovery. It cannot infer intentional departures that occurred before this change.

Validation: 27 cafe order/room tests passed, including reconnect/restart, exact expiry, no repeat debit, original receipt replay, moved/standing placement, occupied/full tables, explicit final exit and multiple tabs. Strengthened occupied-chair test passed. TypeScript/build passed. Synthetic HTTPS browser switched offline→online, reloaded, verified identical order/expiry and a single debit, then clicked Rời quán and verified the order stayed ended even on receipt replay. Production accounts/data untouched.

Production update: deployed on 2026-11-09. See [release record](cafe-production-20261109.md).
