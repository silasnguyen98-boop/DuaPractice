# Nông trại mobile: chừa vùng chơi riêng — 16/11/2026

Phản hồi sau bản sửa mobile trước: các nút vẫn chồng/che ô đất, khó chơi. Thay vì chỉ giữ nút trong màn hình, bố cục mới dành riêng hàng HUD, vùng cuộn ruộng và các hàng điều khiển dưới. Điện thoại dọc có HUD 112px, thanh chăm/dạo/dụng cụ 64px, thanh điểm đến 72px; ruộng chiếm phần còn lại. Điện thoại ngang dùng HUD 60px và gộp điều khiển/điểm đến vào một thanh dưới 72px.

Thẻ người chơi thu gọn; chọn vườn vẫn qua nút Bản đồ; tiến độ cấp độ vẫn mở được bằng thẻ người chơi. Chat nằm trong hàng tài nguyên. Gợi ý nổi dài không hiển thị trên mobile. Chọn dụng cụ mở bảng phía trên tay nắm, chọn xong đóng như trước. Chế độ dạo giữ thao tác bấm đất để đi, có nút về chỗ pet; pad hướng trên màn hình nhỏ được bỏ để không che ruộng. Tất cả nút kiểm tra có vùng chạm tối thiểu 44px.

`src/farmMobileViewport.mjs` đưa camera về khu ô đất khi vào/đổi kích thước màn hình, kể cả khi không có pet. Không recenter khi kéo tay hoặc pet di chuyển. Module theo dõi mount/unmount và resize, dọn observer của vườn cũ. Source tích hợp qua import trong GardenPage.tsx; CSS ở GardenExplore.css. TypeScript build và kiểm tra cú pháp JS đạt.

`check-farm-mobile-play-local.mjs`: kiểm tra 320×568, 360×640, 390×844, 430×932, 568×320, 844×390. Đo giao nhau từng cặp nút, nút không nằm trên vùng ruộng, elementFromPoint xác nhận nhận chạm, 44px targets, farming/walking (cả nút recenter), pan không tự nhảy về, gieo và tưới bằng tap qua API fixture. Đạt trên production không chèn CSS/JS. Log `/tmp/farm-play-production.log`. Kiểm tra hồi quy navbar, desktop, dụng cụ và kho: `/tmp/farm-play-regression.log`, đạt. Không ghi tài khoản, DUA hoặc cây thật.

Production web `dua-datalab:farm-mobile-play-20261116` (`7721803aa90a`) kế thừa image `934d1c128c3b`. Chỉ thêm CSS `/assets/farm-mobile-play-20261116-v2.css`, module `/assets/farm-mobile-viewport-20261116.js` và link trong HTML. Độ ưu tiên CSS có scope html body để không bị stylesheet lazy ghi đè; lượt production đã kiểm tra đúng thứ tự tải thực. Giữ các bản sửa shop/navbar trước đó. CSS và module public khớp nguồn. Auth/SQL không restart.

Gói `/tmp/farm-mobile-play-release-20261116`. Rollback: `dua-datalab:before-farm-mobile-play-20261116`.
