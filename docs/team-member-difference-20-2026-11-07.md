# Team member gap — 2026-11-07

Corrected the roster balance rule to permit a difference of up to 20 members. Joining is allowed when the chosen team currently leads by at most 19; blocked at 20 to prevent a 21-person gap. The API join guard and all `canJoin` responses share the same constant. Existing round capacity (including unlimited), membership, XP, payouts and team choice remain unchanged.

Boundary tests cover both sides: accept 20, reject 21, expose matching popup availability, reopen when the other team catches up, and enforce the limit during live rounds.

Backend-only release: `dua-datalab-auth:team-difference-20-20261107`.

Validation: all 24 team-battle tests passed; production module reports maximum gap 20 and API health passed.
