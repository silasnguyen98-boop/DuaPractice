# Cafe seated pet alignment — 2026-11-08

Local/demo fix, not production. Seated players were using the walking anchor: translateY(-82%) included 17px of bottom padding, leaving feet above the chair cushion. Seated layout now removes that padding and anchors the bottom of the sprite to the cushion: +9px for upper chairs and +1px for lower chairs. These account for the front/rear chair cushion heights and the sprite's transparent padding. Lower chairs keep their back-facing pet view. Ground drop shadow is removed while seated; breathing scales about the feet so the pet stays in contact with the seat.

Validation: Vite build passed. Real browser with a fake starter pet and one fake drink order measured feet/cushion contact for all six seats on desktop 1280 and mobile 390 after the movement/camera animation settled. All gaps within 5px; correct front/back view confirmed. No server coordinates, financial behavior or production service changed.

Production update: deployed on 2026-11-09. See [release record](cafe-production-20261109.md).
