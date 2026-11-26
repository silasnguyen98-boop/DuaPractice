# Quỹ đấu đội 1.000.000 DUA và chỉnh quỹ admin — production

Quỹ mặc định trở lại 1.000.000 DUA hiển thị (10.000.000 đơn vị kế toán). Mỗi trận có prize_pool riêng; API, popup, BXH, trang trận, luật hòa và thanh toán cùng lấy giá trị đã lưu. Các đoạn 100.000/50.000 và nội dung “chia đều” cũ đã thay bằng dữ liệu và chia theo hạng XP.

Admin → Đấu đội: có ô Quỹ thưởng (DUA) khi tạo trận và ô sửa/lưu theo từng trận trong bảng. Cho sửa đến trước giờ kết thúc, không sửa trận đã kết thúc/chốt. PATCH chỉ dành admin, kiểm tra origin, số nguyên DUA hợp lệ và expectedPrizePool chống ghi đè thay đổi mới của admin khác. Mọi lần sửa ghi admin_events. Các mốc 50/30/20 và điều kiện XP giữ nguyên.

Migration thêm cột prize_pool trong transaction: trận chưa chốt dùng quỹ 1.000.000 DUA; trận đã chốt giữ quỹ lịch sử 100.000 DUA của phiên bản trước. Không cấp bù hay trừ lại ví. Khởi động lại không reset giá admin đã lưu.

Kiểm tra: 24 test backend đạt (quỹ tùy chỉnh, chia thắng/hòa đúng quỹ đã lưu, không trả lặp, khóa sau kết thúc, phân quyền/origin/stale, migration lịch sử); 2 UI tests tạo/sửa quỹ và hiển thị public đạt. TypeScript kiểm tra và Vite build đạt.

Production: dua-datalab:team-prize-admin-20261107, dua-datalab-auth:team-prize-admin-20261107. Backup /data/backups/before-team-prize-admin-final-20261107.sqlite; baseline /data/backups/team-prize-admin-baseline-20261107.json. Đối chiếu khi triển khai: 4.777 ví và DUA tích lũy giữ nguyên, 22 thành viên/XP giữ nguyên, SQLite quick_check=ok, quỹ trận đang chạy đúng 1.000.000 DUA. Snapshot /tmp/dua-release-team-prize-admin-20261107. Image trước đó giữ ở tag before-team-prize-admin-20261107.

Kiểm tra public sau phát hành: quỹ trận live trả đúng 10.000.000 đơn vị kế toán = 1.000.000 DUA, frontend asset trùng build mới, web/auth healthy, PATCH sửa quỹ không có session trả 401.
