# Production 06/11/2026 — toàn bộ tính năng mới

Theo yêu cầu triển khai toàn bộ code mới, bao gồm đấu đội, BXH đội, popup chọn đội/kết quả, nhiệm vụ hàng ngày và sự kiện, Threads 150 suất, phần thưởng nhiệm vụ x20 và nút “Ghé tiệm Dứa” tại /missions.

Đội thắng theo XP trung bình của người có XP > 0. Quỹ đội thắng chia theo hạng: Top 10 50%, hạng 11–30 30%, hạng 31+ 20%; trong mốc chia theo tỷ lệ XP. Chỉ thành viên đạt minXp được thưởng. Mốc trống hoặc vượt mức thưởng mốc trên chuyển dư lên Top 10. Hòa: mỗi đội có 500.000 DUA. Giữ kết quả đã chốt. BXH chỉ trả danh sách đóng góp và quân số cho đội của người xem.

Images: dua-datalab:full-gaming-20261106 và dua-datalab-auth:full-gaming-20261106.
Rollback images: dua-datalab:before-full-gaming-20261106 và dua-datalab-auth:before-full-gaming-20261106.
SQLite backup nhất quán: /data/backups/before-full-gaming-20261106.sqlite.

Kiểm tra: TypeScript/Vite build thành công; 31 backend tests; 26 UI tests đấu đội/BXH/popup; nút cửa hàng desktop 1440 và mobile 390. Migration trên bản sao dữ liệu bảo toàn các bảng users, course_enrollments, lesson_feedback, notifications; integrity và foreign keys hợp lệ. Kiểm tra payout với 1.000 đội hình khác nhau, bảo toàn quỹ và thưởng không tăng khi XP giảm.

Chỉ recreate auth/web bằng compose.production.yaml, SQL sandbox giữ nguyên. Không chạy script gửi email/thưởng một lần; không đưa dữ liệu demo lên production.
