# Scene interaction release — 2026-11-09

Production web updated to `dua-datalab:scene-menu-20261109` (26d6be44d80c), also tagged production. Previous web retained as `dua-datalab:before-scene-menu-20261109`. Backend runtime unchanged; only local backend test-file differences were detected.

Included: in-world peer action menu with mobile edge clamping, off-camera hiding and corrected button spacing; compact persistent RPS consent/selection/result flow and local money animation; server-anchored gift invitation countdown and collapsed history; pineapple details on bear, otter and Secret shared pet art.

Consistent read-only SQLite backup created via node:sqlite backup to RAM, compressed to `/data/before-scene-menu-20261109.sqlite.gz` and gzip integrity verified. No live payment tests performed. TypeScript and Vite build passed. Synthetic browser checks passed for scene menu desktop/mobile, movement anchoring, chat transition, Escape, off-camera visibility, button separation, RPS win/loss/draw wallets, and gift countdown with client clock +24 hours.

Production API health returned ok; pet-room entry matches local release assets; all 64 changed web files verified by SHA256. Old hashed assets retained for existing browser tabs. Rollback: retag previous web image to production and recreate only web with compose.production.yaml.
