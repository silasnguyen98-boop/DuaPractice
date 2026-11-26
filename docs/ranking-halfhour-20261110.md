# Half-hour ranking snapshots — 2026-11-10

Shared ranking schedule changes from six hours to 30 minutes, aligned to minute 00/30 in Asia/Ho_Chi_Minh. Existing shared snapshots and RAM cache stay immutable within a slot; scheduled captures, team/arena consumers and client refresh timers use the shared interval. Point/rank pairs and movement comparisons come from the same snapshot. Retention remains three slots. No production database writes or deployment performed for this change.

Study leaderboard responses additionally include personalProgress: live all-time XP/level, XP in the requested period and pending XP relative to the frozen personal score. Only valid catalog completions count. The extra query reads only the requesting eligible user's indexed learning_progress rows; it does not recalculate global ranks. No personalized data is stored in shared snapshots. Disabled/admin accounts receive no personalProgress.

Leaderboard personal progress card explicitly says latest personal XP. Ranking tables retain frozen points/levels/ranks. Pending XP notice explains that additional XP will join the next update and displays that time in Vietnam time. Completion events refresh the visible response, and scheduled refresh remains at slot boundaries. Snapshot notes and team/practice/streak descriptions use the new schedule.

Validation: 27 backend tests passed (daily rankings, ranking periods, experience, weekly rewards), TypeScript and Vite build passed. Added coverage for fresh XP versus frozen scores/ranks, viewer isolation, next-slot absorption, and all 48 half-hour boundaries. Browser QA against synthetic demo checks real API timing plus browser-mocked pending state, fresh personal XP separate from frozen table, mobile width and no runtime errors.

Production update: deployed on 10 November 2026; see [release record](chat-rank-production-20261110.md).
