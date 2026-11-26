# Sửa nội dung bị chìm trong dark mode — production

Nguyên nhân: quy tắc dark mode đổi chữ trong bài học sang màu sáng, nhưng các callout và hình minh họa có nền sáng riêng vẫn giữ nguyên. ThemeLessonContent.css ghép nền/chữ đồng bộ theo từng loại khối, chỉ trong html[data-theme=dark][data-dark-content=true] .unified-classroom[data-course].

Đã bổ sung cho Google Sheets (mục tiêu, chuẩn bị, công thức, nút tải file, ghi chú, mô phỏng), Excel, thống kê/công thức toán, ML (luồng, bảng, chỉ số), AI (sơ đồ tương tác, tài liệu, dashboard) và phần giới thiệu/bài tập Toán ứng dụng. Canvas mô phỏng Google Sheets, ảnh chụp và SVG có bảng màu riêng giữ nền sáng với chữ tối phù hợp. Các vùng khác ngoài học tập không thay đổi.

Kiểm tra tự động phát hiện chữ sáng/nền sáng và chữ tối/nền tối ở các bài đại diện; Google Sheets desktop/mobile đo độ tương phản ít nhất 4,5:1 cho mục tiêu, chuẩn bị, công thức và các ô bảng. Kiểm tra tắt dark mode trả lại nền sáng cũ. TypeScript kiểm tra và Vite build đạt. Đã triển khai production ngày 07/11/2026.

Kết quả cuối: 26 trường hợp giao diện đạt qua các lượt kiểm tra (24 đạt trong lượt diện rộng; bài Toán cuối khóa được sửa thêm blockquote và đạt lượt kiểm tra lại, cùng mẫu bài toán đầu khóa). Bao gồm 14 lớp, mẫu bài cuối khóa có tương tác, Google Sheets 1440/390px và 3 kiểm tra phạm vi dark mode. Logs /tmp/lesson-dark-surfaces-verified-ui.log và /tmp/lesson-dark-math-verified.log. Build cuối /tmp/lesson-dark-surfaces-final-build.log đạt. Demo local đã cập nhật; production đã cập nhật ngày 07/11/2026.
