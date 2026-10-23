# Cửa hàng trong ảnh nền nông trại

- Chế độ: built-in `image_gen`, chỉnh sửa ảnh (`precise-object-edit`).
- Ảnh gốc: `public/images/garden/world-cute-v4.png`.
- Ảnh dùng trong dự án: `public/images/garden/world-shop-v5.png` (1672 × 941).
- Chỉ thay ngôi nhà góc trái thành cửa hàng có mái hiên và quầy nông sản; không có chữ trên mái. Giữ vùng bấm mở cửa hàng trên tòa nhà. Background và lớp cây chuyển động dùng chung ảnh mới để khớp cảnh.

## Prompt

Use case: precise-object-edit. Asset type: existing cute 2D farming game background. Input image is the EDIT TARGET, not merely a style reference. Edit ONLY the small cottage in the upper-left corner, currently within approximately x=72..314, y=124..325 of this 1672x941 image. Turn that exact cottage into a charming clearly recognizable tiny farm shop: keep its orange pitched roof, cream walls, footprint, scale, perspective and location; replace the left wall window with a small open wooden produce counter displaying a few rounded baskets of seeds, carrots and apples, topped by a short green-and-cream striped fabric awning attached beneath the roof eave. Keep the brown door on the right wall accessible. Draw the added details in exactly the existing cute softly painted cartoon style, rounded brown outlines, soft warm shading, simple readable shapes. NO text, NO letters, NO logos, NO DUA Market sign anywhere. This is a tightly localized asset edit: preserve ALL pixels and geometry outside that upper-left building region as closely as possible. Do NOT change, move, resize or redraw the pond, dock, trees, fence, grass tufts, clouds, sky, open lawn or any other elements. Keep the exact original full-canvas framing and 1672:941 aspect ratio; do not zoom, crop, pan or rearrange the scene. Return the COMPLETE edited background image, opaque, not a standalone store sprite.

