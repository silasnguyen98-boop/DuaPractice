# Café production release — 2026-11-09

Deployed auth and web using compose.production.yaml, without rebuilding unrelated services.

Included: gifting drinks/snacks with recipient consent before charging the giver; independent listening/microphone controls; paid-order recovery after disconnect; visible exit control; spending feedback; garden companion and starter grant; smoother cafe movement; seated-pet alignment.

Release images: `dua-datalab:cafe-treats-20261109` (c7feb353b7c2) and `dua-datalab-auth:cafe-treats-20261109` (74c0b08a275d), also tagged production. Previous images retained as `dua-datalab:before-cafe-treats-20261109` and `dua-datalab-auth:before-cafe-treats-20261109`.

Consistent SQLite backup: `/data/before-cafe-treats-20261109.sqlite.gz` in the auth data volume (55,865,264 bytes); gzip integrity verified. Removed only dangling images older than seven days to recover disk space. No volumes or tagged rollback images removed.

Validation: 77 tests passed across treats, orders, room, duels, social, starter pet and pet bank; TypeScript and Vite build passed. Release-image synthetic payment smoke passed in RAM. Both production containers healthy; public API health and pet-room page successful; unauthenticated gift GET/POST return 401. SQLite migration tables/column verified read-only. Checksums match all 66 changed web files and three changed backend files. No live user payment or gift was created during verification.

Deploy contains only runtime changes; synthetic demo consent automation is excluded. TURN remains unconfigured, so some restrictive networks may still prevent voice connections.
