# Bộ vật nuôi đồng bộ, tháng 10/2026

Dùng skill imagegen với công cụ image_gen tích hợp. Ảnh tham chiếu: `public/images/garden/animals-cute-v4.png`. Giữ bộ gà, thỏ, vịt cũ; heo, cừu, mèo, cá và bò mới cùng nét chibi vẽ mềm, màu kem ấm, viền nâu, mắt bóng và má hồng.

## Tệp

- `public/images/garden/animals-matching-v5.png`: atlas gốc 18 hình, 6 loài × 3 giai đoạn.
- `public/images/garden/animals-matching-v5-packed.png`: atlas đã tách từng sprite, giữ alpha và đóng gói có khoảng trống để không lẫn hình bên cạnh.
- `src/gardenMatchingFrames.json`: tọa độ sprite.
- `public/images/garden/cow-walk-v5.png`: 12 tư thế bò nguyên con, 3 giai đoạn × 4 tư thế bước đi.
- `public/images/garden/cow-walk-v5-packed.png`: các tư thế được đặt trong khung cùng kích thước cho từng vòng đi bộ.
- `src/gardenCowWalkFrames.json`: tọa độ các tư thế bò.
- `scripts/pack-garden-animals.mjs`: tách sprite bằng alpha và đóng gói; không vẽ lại hay thay màu hình.

Bò đổi tư thế nguyên con bằng opacity rời rạc, không cắt chân/thân từ ảnh. Đổi hướng giữ scaleX ở ±1; không có khung bóp ngang. Heo/cừu/mèo và cá dùng atlas vẽ mềm thay cho hình SVG phẳng trước đó.

## Prompt 1: atlas các loài

Use case: style-transfer. Create ONE production sprite atlas matching the supplied existing farm animals EXACTLY in illustration style: soft warm shaded painterly chibi, creamy highlights, brown thin outlines, round glossy chocolate eyes, pink blush, hand painted soft gradients. NOT flat vector clipart. Transparent background. Atlas 3 columns by 6 rows equal cells, clear padding around every cell, no objects touching cell borders, no text, no scenery or ground shadows. Every subject faces LEFT in the same three-quarter side view as reference. Columns: baby, juvenile, adult. Rows top to bottom: (1) pink pig, (2) fluffy cream sheep with brown face, (3) cream orange charcoal calico cat, (4) brown-and-cream dairy cow matching reference cow, (5) goldfish seen gently from above/side swimming left, (6) white orange koi fish similarly seen from above/side. For the cow specifically show complete anatomically coherent four legs, hooves beneath body fully attached, no disconnected parts. Reference image only supplies the art style; generate all 18 specified sprites. Uniform 3 x 6 grid with each sprite centered in its own equal rectangle; no overlaps between cells. The new animals must feel from the same asset pack as the reference chicken, rabbit, duck, cow. Save actual alpha transparency.

## Prompt 2: tư thế bò đi bộ

Use case: stylized-concept. Production transparent sprite sheet, COW WALK CYCLE matching exactly the soft hand-painted chibi cows in the reference image (brown and cream baby calf, black cream juvenile and adult). Layout: exactly 4 equal-width columns x 3 equal-height rows, each cell fully isolated with generous transparent padding; no touching between cells, no background, no labels, no shadows. Row1 baby calf; row2 juvenile cow; row3 adult cow. Four columns form a coherent 4-frame walking cycle: near front foot forward/hind back; neutral passing pose; opposite foot forward/hind back; neutral opposing passing. ALL cows face LEFT, same three-quarter side view, same size, head, torso, expression and location within the row across every frame; ONLY the four complete connected legs change pose. Hooves planted at consistent baseline, all legs attached well beneath overlapping belly, no broken seams. Rounded glossy eyes, blush cheeks, thin warm brown outline, softly shaded dimensional cream fur, painted dark brown patches, tiny pink muzzle. Match reference style exactly, never flat vector art. Precisely 12 separate cow sprites, full bodies, transparent alpha.

## Hồ cá

Dùng chính hồ trong `world-cute-v4.png`. Lớp cá neo theo phần trăm trên toàn bản đồ, có lớp cầu gỗ/lá sen phía trước cá; không tạo nền nước, bờ hồ, tiêu đề hay thẻ hồ thứ hai. Hồ vẫn đồng bộ vị trí khi bản đồ co giãn hoặc cuộn ngang trên điện thoại.
