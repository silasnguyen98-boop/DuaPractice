# DUA leaderboard

The overall `/leaderboard` ranks by total earned DUA Coins, rather than lesson XP. Garden level XP and classroom practice leaderboards retain their own progress metrics.

- Harvest and study/mission coin rewards add ranking points.
- Buying seeds, decorations or land spends wallet coins without reducing earned ranking points.
- Calendar periods sum positive coin movements in `[start, end)` using Vietnam time. Previous week/month show ten scorers and the viewer's own position; ties share a rank.
- The signed `garden_coin_events` ledger is written in the same transaction as the garden state, so rejected or repeated requests cannot add points.
- Existing gardens receive one opening ledger entry, dated `0`, using their existing wallet balance. This preserves a baseline in the all-time board without inventing historical earning dates. Coins spent before this ledger existed cannot be recovered from the old state and are not estimated.
- API points use `metric: "dua-earned"` and `unit: "DUA"`. Completion counts remain informational; subject filters apply to those counts, while DUA is account-wide.

Deploy the web and auth images together. The auth process creates the additive ledger table and idempotent opening entries on startup. Garden data remains in the existing auth volume.
