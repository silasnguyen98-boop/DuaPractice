# Garden farm artwork

Generated with OpenAI's built-in image generation tool, October 2026. The reference supplied by the user guided the visual style and composition. UI, resource counts, plants, and actions are live application elements placed over the environment.

Assets:

- `public/images/garden/farm-world-v1.webp`: original illustrated environment, 1672 × 941, WebP quality 90.
- `public/images/garden/flower-atlas-v1.webp`: transparent 2 × 2 plant atlas, 1254 × 1254, WebP quality 94. Daisy, sunflower, rose, orchid in reading order.

Only format conversion was performed after generation. Growing plants use the existing code-native SVG system; mature flowers use the atlas. No generated buttons or text are embedded in the environment.

## Final environment prompt

Use case: stylized-concept. Asset type: production background artwork for a playable browser farming game, landscape 16:9, high resolution. Use the attached farming-game screenshot as a STYLE and COMPOSITION reference only. Create a new original richly illustrated cozy farm environment with the same level of polished painterly detail, charming 2.5D casual game aesthetic, saturated fresh greens and warm sunlight, softly shaded tactile materials. A welcoming small cream cottage with terracotta tiled roof and flowering vines at the upper left; large leafy trees frame left and upper corners; a little bench and wooden picket fence on left edge; distant blue lake, layered mountains and a tiny village across the lake at upper middle; a small flower cart beside the right side; foreground bottom/right a curved turquoise pond with a white duck, stepping stones, wooden dock and lush flowers. CRITICAL PLAYABLE COMPOSITION: reserve a broad clear grassy lawn across the middle and lower-middle (roughly x 25%-77%, y 45%-83%) for real interactive soil tiles to be overlaid by code. Keep this lawn detailed with subtle grass texture but no flowers, objects, planted crops or dirt plots obstructing its center. Keep the top 15% visually calm sky so actual HTML inventory HUD remains readable. Cottage and scenery only around the perimeter, central grass is open. Camera slightly elevated three-quarter view with coherent perspective. No UI of any kind, no buttons, panels, icons, avatars, HUD, progress bars, text, lettering, logo, watermark, or signs with writing. Not a screenshot/mockup: just the original seamless full-bleed game environment illustration.

## Final flower prompt

Use case: stylized-concept. Asset type: production transparent sprite atlas for a cozy farming browser game. Create one SQUARE image with a precisely aligned 2 by 2 GRID of FOUR standalone mature flowering plants. Every grid cell has identical dimensions and ample transparent margin, with its flower centered in the cell and stem base at 86% of that cell height. TOP LEFT: white-petal daisy plant with golden center and lush rounded green leaves. TOP RIGHT: golden sunflower with rich brown center and thick juicy green leaves. BOTTOM LEFT: a small bush of three pink roses with glossy rounded green leaves. BOTTOM RIGHT: elegant lavender-purple orchid with a few blooms and luscious leaves. Professional casual farm-game 2.5D hand-painted assets, adorable plump shapes, soft volumetric shading, rich vibrant colors, warm sunlight from upper left, detailed high-quality render, consistent scale and artistic treatment across all four cells. Each complete plant has stems and leaves ending at the same baseline. True fully transparent background everywhere other than the plants. No pots, no soil, no ground, no shadows extending outside cell, no panels, no grid lines, no text, no labels, no logos. All four plants fully contained within separate equal grid cells, no overlap or touching cell borders. This is a usable game sprite atlas, not a concept sheet with writing.

## Application previews

Screenshots use the Playwright garden fixture (three plots, with mature daisy and sunflower plants). All displayed controls remain functional in the application.

- [Desktop](screenshots/garden-farm-desktop.webp)
- [Mobile](screenshots/garden-farm-mobile.webp)
