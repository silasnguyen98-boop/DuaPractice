# Navbar mobile and six-hour rankings production — 10 November 2026

Deployed web dua-datalab:nav-rank-20261110 (9bda5e277908) and auth dua-datalab-auth:nav-rank-20261110 (d00e39b68f65), both tagged production. Previous production images preserved as before-nav-rank-20261110. Release extends the preceding chat-rank production images: 65 changed/new web files and only shared/ranking-schedule.mjs on the backend. Build package: /tmp/nav-rank-release-20261110. Existing nginx configuration, auth volume and SQL service retained.

Includes compact mobile navbar with labeled expandable destinations, accessible sign-in, larger touch targets, and rankings at 00:00/06:00/12:00/18:00 Vietnam time with countdown. Live personal XP remains separate from frozen ranks. No database migration or direct business-data edit.

Validation: prior 25 backend tests, seven ranking browser tests, eight navbar browser tests and TypeScript passed. Final Vite release build passed. Image smoke verified six-hour schedule boundaries and backend imports. Web/auth healthy; nginx configuration passes inside the production network. Public https://duaedu.net/api/health returns {"ok":true}; public HTML matches release index-AwmDdlhO.js. Two read-only production browser checks passed at 320px/390px. All 65 deployed web files and backend schedule match release SHA256. An initial public health request timed out while Compose waited for auth readiness; the subsequent request passed after both services started.

The disk was nearly full. Removed only regenerated npm download caches in /tmp/dua-node24-cache/_cacache and /tmp/da-node-cache/_cacache; no images, data volumes or backups removed. Docker build-cache prune older than 24 hours reclaimed zero bytes.

Rollback uses the before-nav-rank-20261110 tags for web/auth and recreates only those two services. No database restore is needed for this code-only release. This release supersedes local-only status in ranking-sixhour-20261110.md and navbar-mobile-20261110.md.
