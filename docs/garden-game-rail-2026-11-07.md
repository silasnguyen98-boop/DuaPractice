# Garden tool rail — 2026-11-07

Replaced the centered toolbox with a compact right-side vertical game rail: wood frame, individually colored raised tool buttons, gold selected outline and seed-count badge. Bulk actions retain the 5% fee notice and existing confirmation dialogs. Long instructions appear as desktop hover/focus tips.

Moved the rail out of the field content stacking context so roaming pets cannot cover it. It stays anchored to the viewport during horizontal panning, with compact spacing on phones and scroll support on short landscape viewports.

Frontend-only release, image `dua-datalab:garden-game-rail-20261107`. No pricing, fees or transaction changes.

Validation: Vite build passed; vertical placement, animal-layer hit testing and bulk confirmation passed at 1440, 390 and 320 pixels; harvest interaction/effects passed on desktop and mobile.
