# Production release 2026-11-08

Deployed current workspace to https://duaedu.net. Friends and direct messages deferred.

Images: dua-datalab:cafe-20261108 (5027fc80bb70), dua-datalab-auth:cafe-20261108 (baaae70a81f4), also tagged production. Rollback images: both before-cafe-20261108 tags. Only auth and web recreated; SQL sandbox unchanged.

SQLite backups in production auth volume: /data/backups/before-cafe-20261108.sqlite and /data/backups/before-cafe-final-20261108.sqlite. Migration tested on isolated backup: integrity ok, no foreign key violations, existing tables unchanged except shop_products and shop_catalog_updates. New cafe, bank, companion and universe tables added. Live post-release integrity ok; users and shop orders identical, three new coin events occurred during live traffic.

Validation: full npm run build passed; nginx config test passed; production web and auth healthy; /health and /api/health successful; served JS matches dist; anonymous pet room API returns 401; shop API confirms 366 messages, 3/day, universe 50,000 DUA and blind box 200,000 DUA. Prior local tests cover paid seating, receipt retries, private table chat and WebRTC mesh. TURN remains unconfigured, so some networks may prevent voice connections.

Deployment fixes: include blindBoxCatalog.json in auth image; disable nginx buffering for pet-room SSE.

Disk cleanup: removed ~2.4 GB unused Docker build cache older than 24h and ~680 MB obsolete temporary release source copies (checked no SQLite files). Preserved database volumes, backups and rollback images. ~1.5 GB available after release; system journal ~3.1 GB retained because automatic review rejected vacuuming it. Docker image storage and temporary build directories remain main candidates for a separately reviewed retention policy.
