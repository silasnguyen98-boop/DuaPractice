# E-learning

Nội dung được chuyển từ dự án Dua Data ngày 19/10/2026: 3 khóa đã công bố, 23 chương, 120 bài. Giữ ID bài học, thứ tự chương/bài, video YouTube và tài liệu đi kèm. Dự án nguồn không bị chỉnh sửa. Không nhập tài khoản hoặc ghi danh cũ; người học ghi danh bằng tài khoản EduLab hiện có.

- `/elearning`: danh sách khóa học; `/elearning/:slug`: nội dung khóa. Hỗ trợ URL cũ `/elearning?course=:slug` trên tên miền EduLab.
- Các khóa xuất hiện cuối thư viện tự học và trong mục E-learning. Link Power BI dẫn về nội dung nội bộ.
- `src/elearningCatalog.json` chỉ chứa thông tin giới thiệu và tên/ID bài. Nội dung, video, tài liệu nằm trong `server/elearning-content.json`, không import vào bundle web.
- Tài khoản `student` (Pro) và `admin` ghi danh là được vào học ngay, không cần admin duyệt. Các ghi danh E-learning đang chờ của Pro/Admin còn hiệu lực tự chuyển sang approved, giữ nguyên ngày ghi danh và tiến độ. Free/khách nhận CTA Nâng cấp. API ghi danh và store đều kiểm tra role, kể cả khi chính sách lớp bị đổi sang open.
- `GET /api/elearning/courses/:slug` yêu cầu role Pro/Admin và ghi danh approved, trả `Cache-Control: private, no-store`. Quyền được kiểm tra lại mỗi lần tải; tài khoản mất Pro không đọc được nội dung hoặc ghi tiến độ.
- Tiến độ dùng SQLite `learning_progress` hiện có, lưu theo ID gốc và hiển thị trong Việc học của tôi. Không thêm schema. Danh mục ghi danh/XP được sinh từ `learningCourses` khi build; build cả web và auth khi triển khai.

Kiểm tra API bằng Node 24: `node --test server/elearning.test.mjs server/pro-enrollment.test.mjs`. Kiểm tra giao diện: `npx playwright test tests/elearning.spec.ts tests/pro-enrollment.spec.ts tests/upgrade.spec.ts --workers=1`.

## Xem trước lớp học

`GET /api/elearning/courses/:slug/preview` công khai danh sách chương/bài và chỉ gửi nội dung các bài có `isPreview=true` theo cờ `is_preview` trong database nguồn. Hiện có 17 video mở: 7 Power BI UI/UX, 4 SQL, 6 Power BI vỡ lòng. Bài khóa chỉ trả tên, ID, loại bài và thời lượng; video, mô tả, text, tài liệu bị xóa khỏi phản hồi. Tài liệu chung của khóa cũng không được gửi qua API xem trước.

Trang xem trước có ảnh bìa gốc lưu tại `public/images/elearning/`, nhãn bài mở/khóa và trình phát video trong hộp thoại. Khách không cần đăng nhập để xem bài mở. Xem thử không tạo ghi danh và không lưu tiến độ. Học đầy đủ yêu cầu Pro/Admin và ghi danh; ghi danh được mở quyền ngay, không qua bước duyệt thủ công.

## Trình phát trong lớp

Video xem trước và video đã duyệt dùng chung `ElearningVideoPlayer`, theo cách của Dua Data: YouTube IFrame API với `controls=0`, `disablekb=1`, `fs=0`; khung video có `pointer-events:none`, `inert`, `tabindex=-1`. Các thao tác phát/dừng, tua, âm thanh và toàn màn hình thuộc giao diện EduLab. Chuột phải được ngăn trong trình phát. Đóng xem trước hoặc chuyển bài sẽ hủy player cũ.

Cách này hạn chế thao tác mở YouTube từ giao diện phát, không phải DRM hay cơ chế giấu tuyệt đối ID/URL nguồn video.

## Bố cục trang học

Khóa đã được duyệt mở giao diện học tập toàn màn hình, tương tự Dua Data: thanh tiêu đề tối, video lớn bên trái, thông tin và tài liệu bên dưới; chương/bài và tiến độ nằm trong cột phải có cuộn riêng. Trên màn hình ≤900px, danh sách bài nằm trong hộp thoại mở bằng nút Nội dung, có giữ focus và đóng bằng Escape. Chuyển bài cuộn vùng học về đầu; tiến độ và trình phát riêng được giữ nguyên. Trang danh sách và xem trước vẫn dùng thanh điều hướng chung.

Chương trình lớp Zoom: danh sách E-learning hiển thị khối quà tặng toàn bộ lớp E-learning trị giá 2.500.000 VNĐ cho người tham gia lớp Zoom sắp tới. CTA “Ghi danh lớp học Zoom” dẫn tới `/courses`. Khối này xuất hiện cả trong thư viện học tập có danh sách E-learning, không thay đổi quyền học từng lớp.

Trang `/theory` sử dụng `ElearningCourseCards variant="library"`: section, lưới và thẻ ngang theo thư viện tự học, cover nhỏ, mô tả gọn, điều kiện ghi danh, CTA xem trước/ghi danh; Pro ghi danh xong có thể vào học ngay. Liên kết “Xem tất cả” mở `/elearning`. Trang E-learning riêng tiếp tục có cover lớn, combo vỡ lòng và chương trình quà tặng Zoom. Bộ lọc môn/tìm kiếm vẫn áp dụng với thẻ gọn.

E-learning chỉ dành cho Pro (`student`) và admin; Plus chỉ có quyền xem trước công khai. Kể cả tài khoản Plus có ghi danh approved cũ cũng không được đọc nội dung đầy đủ, ghi tiến độ hoặc được duyệt ghi danh mới. Bảng quyền lợi và nhãn khóa học dùng cùng quy tắc này.
