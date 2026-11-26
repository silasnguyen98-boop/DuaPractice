# Production 06/11/2026 — Hồ sơ và quyền admin BXH đội

Người dùng đã chốt triển khai sau giai đoạn giữ local.

- Menu tài khoản bỏ Plus miễn phí, khu mua sắm, khu vườn và liên kết việc học riêng.
- Việc học của tôi chuyển vào /profile#courses với thẻ tiến độ, tiếp tục học và danh sách bài. /my-learning cũ mở đúng tab này.
- Admin xem số thành viên, số người kiếm XP và danh sách xếp hạng cả hai đội; gồm người 0 XP ở cuối. Người dùng thường chỉ thấy dữ liệu đội mình, khách không thấy roster.

Images: dua-datalab:profile-admin-20261106, dua-datalab-auth:profile-admin-20261106.
Rollback: dua-datalab:before-profile-admin-20261106, dua-datalab-auth:before-profile-admin-20261106.
SQLite backup: /data/backups/before-profile-admin-20261106.sqlite.

Build TypeScript/Vite đạt. Backend đấu đội 15 tests đạt; UI admin desktop/mobile 2 tests đạt; hồ sơ 3 tests đạt. Sau triển khai, web/auth healthy, /api/health ok, kiểm tra backend production xác nhận admin có roster đầy đủ hai đội và khách không nhận quân số/roster. Ba kiểm tra hồ sơ desktop/mobile/link cũ cũng đạt trên bundle production với API fixture trình duyệt.
