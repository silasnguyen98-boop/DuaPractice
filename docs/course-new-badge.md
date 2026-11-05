# Nhãn Mới trên lớp học

Thẻ lớp hiển thị “Mới” từ ngày mở đến trước thời điểm đủ 7 × 24 giờ. Ngày tương lai và lớp chưa có ngày mở không hiện nhãn. Nhãn tự ẩn cả khi người học giữ trang đang mở; không dựa vào ngày cập nhật nội dung, đăng nhập hay ghi danh.

`src/courseLaunchDates.json` lưu ngày mở theo course ID, gồm timezone Việt Nam UTC+7. Ba lớp tư duy mới dùng ngày 28/10/2026. Những lớp bổ sung khác trong bản phát hành hiện tại được khởi tạo ngày 29/10/2026. Khi phát hành lớp tiếp theo, thêm ID và ngày mở thực tế vào file này; sửa bài cũ không đổi ngày mở. Không lấy ngày khai giảng Zoom làm ngày phát hành lớp.

Component dùng chung `CourseNewBadge` hiển thị trên thẻ thư viện học tập/thực hành, chứng chỉ, E-learning và lớp Zoom. Những lớp đang cập nhật hoặc case chưa mở trong thư viện không có nhãn. Nhãn độc lập với học phí, nhãn Phổ biến và trạng thái ghi danh.

Kiểm tra: `node --test server/course-launch.test.mjs` cho ranh giới ngày mở/hết 7 ngày và ngày thiếu/sai; test badge trong `tests/thinking-foundations.spec.ts` kiểm tra ba lớp tư duy, lớp cũ và tự ẩn sau khi tua thời gian rồi tải lại.
