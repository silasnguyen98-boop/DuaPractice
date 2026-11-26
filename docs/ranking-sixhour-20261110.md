# Six-hour ranking snapshots — 2026-11-10

Supersedes the half-hour schedule in ranking-halfhour-20261110.md. Rankings now use four shared slots at 00:00, 06:00, 12:00 and 18:00 in Asia/Ho_Chi_Minh. Backend captures and client refresh timers already consume shared/ranking-schedule.mjs. Ranking copy now describes the six-hour schedule; the shared snapshot note includes a countdown and the next update time.

Existing rank movement remains relative to the preceding snapshot. Personal learning XP remains live, while leaderboard scores and ranks stay frozen until the next slot. Existing snapshot rows are preserved; when a preceding six-hour snapshot is unavailable, movement is unavailable until a baseline exists.

Validation: 25 backend tests passed under Node 24, including all four Vietnam boundaries, frozen ranks, live personal XP and HTTP routes. TypeScript build passed. Seven browser tests passed, covering 1440/390/320px layouts, countdown text, rank movement and automatic refresh at all four boundaries. No production deployment performed.
