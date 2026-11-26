# Production release: maps, navbar, quests, keeper — 2026-11-09

Deployed web and auth through compose.production.yaml. Final images: `dua-datalab:maps-quests-20261109` (bc8e0201a1d2) and `dua-datalab-auth:maps-quests-20261109` (cb755cbd9a4f), also tagged production. Previous images retained as `dua-datalab:before-maps-quests-20261109` and `dua-datalab-auth:before-maps-quests-20261109`.

Consistent SQLite backup `/data/before-maps-quests-20261109.sqlite.gz` in auth data volume: 63,961,568 bytes; created through node:sqlite backup with RAM staging; gzip integrity verified. No data volumes removed.

Included all recent demo changes: 2400×1700 farm exploration with selected pet, click/keyboard/directional movement, camera follow/recenter and manual pan; ground-only navigation and aligned flat plot grid; compact player/world HUD; collapsible discoverable tools with first-use hint; bottom menu in farm and tea room ordered tea/missions/shop/rankings/maps; map-preserving shared shop and default-wealth ranking popups; previous-page button in shop; Tiệm Trà Dứa branding and canonical /tiem-tra-dua URL; meaningful daily/weekly mission currency and revised mission UI; keeper ground anchor, scale, interaction animation and speech positioning.

Only backend runtime delta is server/garden-progression.mjs. Legacy material keys retained; :dua-v2 bonuses top up eligible current-period tasks once. Daily mission total 40,000 DUA, weekly bonuses 25,000 and 30,000; independent existing lesson rewards remain. No schema migration required.

Legacy /pet-room and /pet-room/ use relative 302 redirects preserving query arguments. Relative Location explicitly prevents proxy-internal http/:8080 redirects. Browser client canonicalization preserves hash. Temporary redirect avoids pinning a permanent redirect in clients during release/rollback.

Validation: TypeScript and Vite build passed; 80 combined mission/payment/room/social/pet tests and 4 study/progression tests passed, plus farm ground/path/route regression checks. Release-image RAM smoke verified authoritative 30-minute +10,000 DUA payout and idempotent retry. nginx -t passed. Previously documented flower-growth expectation fails equally with the prior production reward module (4 vs 3), unrelated to this release.

Post-deploy: both containers running healthy; public health returns ok. Garden and tea HTML entry assets match the release. All 68 changed web assets and backend module SHA256 verified; final nginx hash 7ba0276ed7bdeb9486bfc0e1ad5496b4229a0120f6231c1b63c2b073baacba26 verified. Public old-route redirect resolves correctly over HTTPS with query retained. No real user purchases, gifts, study durations or rewards were created as smoke tests.

Rollback: retag retained before-maps-quests images as production and recreate auth/web with compose.production.yaml --no-build --no-deps. Preserve database and awarded balances/event keys; restore database backup only for a separately authorized data recovery.
