# Xuất ảnh BXH cho social

Chỉ admin thấy nút **Xuất ảnh BXH** ở đầu trang, cạnh **Quy tắc xếp hạng**, trên Top chăm học và Top Tài Phiệt. Tài khoản Free, Plus, Pro và khách không có nút. Top chuyên cần chưa có xuất ảnh.

Ảnh lấy Top 10 của bảng và kỳ đang chọn (tuần này, tuần trước, tổng), cùng logo chữ DUA Edu, mốc tuần theo giờ Việt Nam, điểm XP/DUA, tổng người tham gia và thông tin quà Top 1 với bảng tuần. Admin được xem trước, chọn bài đăng 4:5 (1080 × 1350) hoặc story 9:16 (1080 × 1920) rồi tải PNG. Bảng rỗng không cho xuất ảnh.

Canvas tạo ảnh trong trình duyệt, không thêm API hoặc tải dữ liệu đặc quyền. Avatar tải với CORS và giới hạn chờ; ảnh lỗi hoặc không cho CORS được thay bằng chữ cái tên để vẫn tải PNG được. Các hạng giữ nguyên dữ liệu API, bao gồm đồng hạng. Tên dài tự thu nhỏ trước khi rút gọn.

Kiểm thử `tests/leaderboard-share.spec.ts` xác minh quyền hiển thị, xem trước hai bảng và kích thước thực trong file PNG ở cả hai khổ.

Poster dùng nền kem, khối Top 1 xanh đậm chuyển sắc nhẹ với điểm nhấn vàng, avatar viền vàng và hai hàng hạng 2–3 có nền riêng. Quà tuần nằm trong dải màu kem vàng với biểu tượng vòng nguyệt quế. Bố cục tập trung dữ liệu: tiêu đề và kỳ xếp hạng, một vùng nhấn cho người dẫn đầu, các vị trí tiếp theo theo hàng có avatar, tên và điểm. Giữ nền kem sáng và xanh lá của Tiệm Dứa, dùng các đường tròn trang trí nhẹ ở ngoài vùng chữ. Ghi thời điểm xuất theo giờ Việt Nam. Avatar được tải cho cả Top 10 với timeout và chữ cái thay thế nếu lỗi.

Bản concept Tiệm Dứa (đã triển khai production ngày 16/11/2026): mái hiên sọc xanh kem, bảng Top 1 viền gỗ, mascot dứa vẽ trực tiếp trên canvas, vương miện và lá trang trí avatar, huy chương hạng 2–3 và xu ở dải quà. Không thêm nội dung chữ; giữ bố cục và dữ liệu hiện có.
