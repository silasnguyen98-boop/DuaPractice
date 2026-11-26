# Navigation and farm mission rewards — 2026-11-09

Demo only; not deployed.

Shared bottom menu order: Tiệm Trà Dứa → Nhiệm vụ → Cửa hàng → BXH → Bản đồ. Tea-room version marks the current map, opens garden missions on demand and goes back to the garden from Maps. The farm retains its garden selector. World navbar actions use SPA navigation. Explicit travel out of the tea room ends the cafe visit; opening a popup keeps the visit/table/order. Chat and camera controls are offset above the new navbar.

Cửa hàng opens shared ShopPopup with the actual Tiệm Dứa catalog and purchase logic. Embedded ShopPage hides global navigation and page-back link, keeps category changes in component state, and never edits the map URL. Busy purchase requests prevent closing the host modal. Shared GardenPanel chrome is imported independently so direct tea-room entry has styled modal controls without first loading the farm CSS.

BXH links to /leaderboard#wealth. LeaderboardPage understands that hash on first load and hash changes; Ctrl/new-tab follows the same destination. React transition keeps the existing farm mounted while the first lazy-loaded leaderboard module downloads. The reported redirect/logout was not reproduced on the demo; the complete loading-screen replacement on the first cold navigation is now avoided. Cold-module browser regression passed.

Daily mission rewards: one theory lesson 5,000 DUA +2 water; two practice lessons 10,000 +1 rose seed; 30 minutes authoritative active study 10,000; completing those three daily steps grants another 15,000 (40,000 total). Weekly: five practice lessons 25,000 +2 fertilizer; 180 active study minutes 30,000 +2 rose seeds. Existing per-lesson payouts and time/material milestones remain separate. No XP is awarded by these missions.

Original mission event keys and material grants remain unchanged. New :dua-v2 reward keys grant only the additional currency once inside the existing transaction. The old 1-DUA study reward is deducted from the top-up, avoiding duplicate money. Previously completed current-period missions receive the missing bonus once; historical days/weeks are not replayed. Time is still based on server-validated heartbeat/enrollment/origin rules; no client-supplied duration is accepted.

Mission dialog prioritizes daily total/progress, explicit rewards and learning links. Dứa conversation collapses by default. Daily/weekly progress remains based on Vietnam time; awards are automatic.

Validation: 3 new reward tests passed (exactly-once daily payout, legacy top-up without duplicate materials, weekly reset/no unfinished awards); 4 relevant progression/heartbeat/enrollment tests passed. Existing flower-growth test fails 4 vs 3 with both the old production progression module and this change; reproduced in RAM with the old module to confirm unrelated baseline. TypeScript and Vite build passed. Browser QA passed exact menu order, popup categories retaining URL, mission total, cold wealth leaderboard navigation, tea-room navbar, mobile chat clearance and standalone cold shop opening. Synthetic data only; production untouched.

Follow-up: BXH in both bottom navbars now opens RankingPopup (default personal/wealth) rather than navigating away. Embedded LeaderboardPage hides page navigation; scope/round choices in embedded TeamLeaderboard stay local and do not rewrite the map URL. Closing restores the existing map/visit; no cafe leave request is sent. Public standalone leaderboard and hash deep links still work. Browser QA passed farm and tea, default wealth, team/personal tab changes without URL change, mobile bounds, close and absence of cafe exit calls; no JS errors. Build passed. Demo only.

Production update: all changes above deployed on 2026-11-09. See [release record](maps-quests-production-20261109.md).
