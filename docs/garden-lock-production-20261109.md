# Garden farming mode production — 2026-11-09

Web image dua-datalab:garden-lock-20261109 (50e1f25c01bc), auth dua-datalab-auth:garden-lock-20261109 (f1248a144774), both also production. Rollback tags before-garden-lock-20261109 preserve the prior Data Squad release. Delta images avoid a full rebuild on a nearly full disk.

Default farming mode locks user panning and pet movement. Explicit walking unlocks exploration; farming returns to the field. Interacting with controls cancels old movement; modal pauses cannot resume camera follow. Mode buttons have icons, descriptive text and active styling. World width stays contained. Data Squad names updated to Power BI, Insight, Storyteller, Data Prep and Oracle, retaining stable IDs and existing ownership/vaults. No direct production database edits or live purchases performed.

Verification: Vite build and TypeScript passed; 34 backend tests passed. Demo browser checks cover locked wheel/pet on arrival, walk unlock, return/relock and mobile page fit. Public production health OK, both services healthy, public HTML references all 26 expected entry assets. Existing database backup before-data-squad-20261109.sqlite.gz retained; no new database migration introduced by this release.

## Correction: map panning remains available

User clarified that only the pet should be locked during farming. Removed overflow/touch-action restrictions on the map. Farming keeps the pet stationary and camera follow off, while users can scroll/drag to other plots. Updated helper text to “Bé đứng yên”. Browser demo verified wheel scrolling changes viewport without moving pet, and both modes retain map scrolling. Web-only release dua-datalab:free-map-20261109; rollback before-free-map-20261109. Auth/data unchanged.
