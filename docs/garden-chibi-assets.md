# Chibi Garden artwork

Created with the built-in OpenAI image generation tool (not the fallback CLI). Original generated PNGs were inspected, then converted to WebP while preserving transparency. No compositing or pixel edits were applied.

Project assets:

- `public/images/garden/chibi-world-v1.webp` — 1672 × 941, full-width environment.
- `public/images/garden/chibi-flowers-v1.webp` — 1254 × 1254 transparent atlas: daisy, sunflower, rose, orchid.
- `public/images/garden/chibi-animals-v1.webp` — 1254 × 1254 transparent atlas: chicken, rabbit, duck, cow.

Each atlas is an equal 2 × 2 grid. Actual resources, flowers, purchased animals and interactions remain application elements. The environment does not contain baked-in UI or owned animals.

## Final flowers prompt

Use case: stylized-concept. Asset type: transparent production sprite atlas for DUA Garden, a cozy chibi farming browser game. Create a square image with a precisely aligned 2 by 2 grid of FOUR standalone flowering plants, one centered in each equal square cell. Top left white daisy with golden center. Top right golden sunflower with chocolate brown center. Bottom left pink rose bush. Bottom right lavender purple orchid. Style: extremely cute chibi toy-like 2.5D game art, oversized rounded flower heads, short thick stems, two or three plump rounded mint-green leaves, tiny happy face on the flower center where appropriate, subtle rosy cheeks, soft pastel colors, warm creamy highlights, smooth clay-like shading, clean soft outlines, clearly readable at 80 pixels. Uniform rendering, camera and light, playful and adorable rather than realistic botanical details. All roots end at 88 percent of each cell height, all flowers fully inside their own cell with at least 8 percent transparent side margin. True transparent background, including between cells. No soil, pots, ground, backdrop, panels, UI, text, labels, grid lines, watermarks. This is four usable game sprites, not a screenshot.

## Final animals prompt

Use case: stylized-concept. Asset type: transparent production sprite atlas for DUA Garden, a cozy chibi farming browser game. Create a square image with a precisely aligned 2 by 2 grid of FOUR standalone chibi farm animals, centered in equal square cells. Top left: plump cream chicken with tiny coral comb and orange feet. Top right: fluffy white rabbit with long rounded pink ears. Bottom left: butter-yellow duckling with orange beak. Bottom right: baby cream-and-chocolate dairy cow with tiny horns. Style: extremely cute chibi toy-like 2.5D game art, oversized rounded heads and tiny rounded bodies, big sparkling dark eyes, gentle smiling mouths, rosy cheeks, smooth soft clay-like shading, clean soft outlines, warm creamy highlights and gentle pastel colors. Three-quarter side view facing RIGHT, full bodies with tiny visible feet touching a shared baseline at 88 percent of each cell height. No pose suggesting floating or flying. Consistent camera, scale, light and rendering across all four. Very legible at 60 pixels. Each animal contained in its cell with at least 8 percent clear transparent margin, no overlap. True transparent background, including between cells. No ground, floor, shadows outside the character, text, labels, grid lines, UI, panels, logos or watermarks. Four production game sprites, not a screenshot.

## Final world prompt

Use case: stylized-concept. Asset type: production full-screen environment background for a cozy chibi farming browser game, wide landscape 16:9. Create a new original very cute chibi farm garden world: soft rounded miniature cream cottage with a peach terracotta roof at the FAR upper left perimeter, puffy round mint and lime trees framing the outer edges, a low little wooden fence at far edges, a tiny curving pond in the far bottom right corner, pastel blue sky at top 15 percent, a few soft distant hills. Style: toy-like 2.5D chibi game art, rounded chunky shapes, soft smooth clay shading, warm creamy light, fresh gentle pastel greens, adorable and calm, no realistic fine botanical texture. CRITICAL layout for an actual playable game: the entire central 80 percent of the picture and lower middle must remain a broad, quiet, open lawn with very subtle grass texture. Objects occupy only the perimeter. Do not draw any flower beds, crops, planted flowers, dirt plots, characters, animals, people, interface panels, buttons, signs, writing or HUD. Actual interactive plants and animals will be overlaid in code. No text, lettering, logos or watermarks. This is a usable full-bleed game environment, not a UI mockup.

