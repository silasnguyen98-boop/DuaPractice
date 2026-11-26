# Sửa bố cục nông trại và navbar mobile — 16/11/2026

Tái hiện trên asset production với tài khoản và API fixture: ở màn hình hẹp, HUD flex xuống dòng không đều; mở menu làm header cao thêm và đẩy cảnh vườn xuống trong khi dụng cụ vẫn fixed theo màn hình. Lớp HUD có thể nổi lên trên nội dung menu. Chiều cao mặc định của cảnh không khớp navbar hai hàng ở tablet khi chưa có pet.

Sửa `src/NavigationMobile.css` và `src/GardenExplore.css`:

- Navbar trang thông thường giữ khung 61px trên mobile; nội dung menu mở phía trên trang, cuộn được khi màn hình ngắn. Không cố định chiều cao navbar có dòng ngữ cảnh khóa học để giữ nguyên bố cục dòng đó.
- Tách stacking context của cảnh vườn để HUD/dụng cụ không che menu navbar. Cảnh vườn chiếm phần còn lại của viewport bằng flex, cả khi chưa có pet.
- HUD mobile dùng grid: người chơi và nút thao tác ở hàng đầu, tài nguyên ở hàng tiếp theo. Khống chế chiều rộng chuỗi số; các nút chính có vùng chạm 44px.
- Thu gọn tay nắm dụng cụ và giới hạn bảng mở theo viewport; thanh điểm đến 5 cột không tràn. Khi màn hình ngắn, các nút chăm/dạo vườn nằm ngang, ẩn gợi ý dài và thu gọn nút chat để tránh che dụng cụ.

Kiểm tra `scripts/check-farm-mobile-local.mjs`: 320×568, 390×844, 430×932, 768×844, 844×390, 1440×1000; không tràn ngang, dock nằm trong màn hình, menu không đẩy gốc cảnh, link menu nhận click trên HUD, dụng cụ/kho đồ vừa màn hình; navbar thư viện thực hành và trạng thái khách, Escape đóng menu; không pageerror. Toàn bộ API được chặn bằng fixture, không ghi dữ liệu thật. Chạy trước và sau phát hành; lượt production không chèn CSS. Log `/tmp/farm-mobile-production.log`.

Production image web `dua-datalab:farm-navbar-mobile-20261116` (`f2ce3dbfe8c0`) kế thừa `fe01a09eb76f`. Chỉ thêm `/assets/farm-navbar-mobile-20261116.css` và link vào HTML; giữ stylesheet sửa nút bán thú trước đó. CSS public khớp bản phát hành, kiểm tra browser production đạt. Không triển khai các thay đổi khác trong workspace. Auth/SQL không restart.

Gói `/tmp/farm-navbar-mobile-release-20261116`. Rollback: `dua-datalab:before-farm-navbar-mobile-20261116`.
