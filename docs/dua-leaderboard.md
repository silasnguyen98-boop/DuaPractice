# Level, XP and DUA

The overall `/leaderboard` now ranks learning progress by **Level descending, then total XP descending**. Equal Level/XP share a rank; name and ID stabilize display order. The viewer is returned even outside the top 100.

- Knowledge/certification lesson: 10 XP.
- Practice exercise: 20 XP.
- Each valid completed course/lesson pair counts once. Unknown or retired catalog IDs and incomplete lessons do not count; repeating a lesson does not add XP.
- Each level advance requires 100, 150, 200, 250… XP, increasing by 50 each time. Total thresholds are Level 2: 100, Level 3: 250, Level 4: 450, Level 5: 700. Garden uses the same rules and learning history. The page shows the whole learning journey, without weekly Level resets.
- DUA is game currency earned in Garden and spent on seeds, land, decorations and animals. Wallet balances and coin movement records are retained; DUA, harvests, attendance and purchases do not affect learning ranks or XP.
- Existing valid completions are counted automatically. Historical garden XP that included game bonuses is recalculated from learning history; existing currency, items and already-issued gifts are not removed.

`src/experienceRules.json` is shared by the browser and backend. The shared curve is in `src/experienceCurve.mjs`; the auth Docker image must include both files. API fields include `level`, `xp`, backward-compatible `points` (same XP), `metric: "level-xp"`, and `unit: "XP"`. Existing API period/subject filters still restrict eligible lesson history; the primary page requests the all-time board. Class practice boards use 20 XP per completed exercise.
