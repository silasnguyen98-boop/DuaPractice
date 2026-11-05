# Không gian quản trị DataLab

Admin có 8 mục, dùng chung đăng nhập và kiểm tra quyền admin ở mỗi API:

- **Tổng quan**: tổng tài khoản, lớp học, yêu cầu chờ duyệt, người học có tiến độ cập nhật trong 7 ngày, lớp nhiều người được học và thao tác quản trị gần đây.
- **Lớp học**: cả Học tập và Thực hành; sửa tên, mô tả, nhãn, cấp độ, thứ tự, nhóm Học tập, graphic theo bộ có sẵn, ẩn/hiện. Học phí và chế độ ghi danh lưu riêng, để mỗi thao tác có kết quả rõ ràng.
- **Chờ duyệt**: danh sách yêu cầu của tất cả lớp tại `/admin?tab=pending`, hiện tên, email, lớp và thời điểm đăng ký; ưu tiên yêu cầu cũ trước, tìm kiếm và phân trang. Bộ lọc lớp chỉ liệt kê lớp có người chờ duyệt, kèm loại lớp và số yêu cầu; lớp đang chọn vẫn giữ khi đã xử lý hết. Tìm kiếm và phân trang áp dụng trong lớp đã chọn, số bên cạnh lớp là tổng chờ duyệt độc lập với từ khóa tìm kiếm. Duyệt hoặc từ chối từng yêu cầu; một người đăng ký nhiều lớp được hiển thị riêng từng lớp. Số chờ duyệt trên menu và liên kết Tổng quan được cập nhật sau xử lý.
- **Ghi danh**: lọc lớp/trạng thái, tìm người học, duyệt, từ chối và thu hồi quyền. Liên kết sang cài đặt đúng lớp.
- **Tài nguyên**: thêm/sửa/xóa dataset, cheatsheet, sách, hướng dẫn và tài liệu khác. Nhập tên, mô tả, nguồn/tác giả, link xem và/hoặc tải bên ngoài, thứ tự và trạng thái công khai. Tài nguyên ẩn chỉ admin xem được. Link mở tab mới; chỉ nhận URL HTTP/HTTPS không kèm thông tin đăng nhập. Có tìm kiếm, phân loại và phân trang. Thao tác được ghi nhật ký.
- **Thông báo**: soạn tiêu đề, nội dung và link xem thêm tùy chọn. Lưu bản nháp chỉ admin xem; bấm Gửi cho mọi người để công khai trên chuông. Sửa nội dung đã gửi không tạo thêm lượt chưa đọc. Có xóa/thu hồi với xác nhận và nhật ký quản trị.
- **Người dùng**: tìm theo tên/email, phân quyền Khách/Học viên/Quản trị viên, xem các lớp và tiến độ, khóa/mở tài khoản. Khóa tài khoản xóa phiên hiện tại và chặn đăng nhập lại; giữ nguyên tài khoản, ghi danh và tiến độ. Không tự khóa tài khoản đang dùng; không để mất quản trị viên hoạt động cuối cùng.
- **Quản trị & nhật ký**: phiên quản trị và lịch sử sửa lớp, chính sách, ghi danh, quyền, khóa/mở tài khoản. Có phân trang; chỉ admin đọc được.

Không có trình chỉnh sửa bài học hoặc bài tập trong admin.

Hạng hiển thị cạnh tên tài khoản: role `guest` là **Free** (Guest — Free), `student` là **Pro** (học viên), `admin` giữ nhãn **Admin**. Admin có thể đổi guest/student trong mục Người dùng; đổi nhãn hiển thị không tự đổi role hay ghi danh. **Plus** dành cho gói đăng ký bổ sung sau, hiện chưa gán hoặc bán gói này. Nhãn xuất hiện trong menu tài khoản, danh sách người dùng, hồ sơ, ghi danh và hàng chờ duyệt.

## Metadata và tương thích

`scripts/build-ranking-catalog.mjs` tạo `server/theory-catalog.json` và `server/practice-catalog.json` từ catalog frontend. Database giữ metadata của cả hai trong bảng `theory_courses` hiện có để bảo toàn tùy chỉnh cũ. Giá trị mặc định chưa được chỉnh dùng mô tả hiện hành từ catalog; sửa qua admin đặt `updated_at` và giữ mô tả tùy chỉnh.

Các cột `group_id`, `graphic`, `users.disabled` và bảng `admin_events` được thêm bằng migration không xóa dữ liệu. Nhật ký chỉ ghi các thao tác thành công qua API quản trị từ lúc tính năng được triển khai; không tạo lịch sử giả cho thay đổi trước đó hoặc thay đổi qua CLI.

API quản lý lớp: `GET/PATCH /api/admin/courses`. Endpoint cũ `/api/admin/theory-courses` vẫn tương thích. URL cũ `tab=theory-courses` và `tab=account` mở mục mới tương ứng.

Public catalog bổ sung `practiceCards`; bộ lọc ẩn/hiện, thứ tự, minh họa và metadata được áp dụng cho cả hai thư viện. Ẩn lớp chỉ thay đổi việc khám phá trong thư viện, không thu hồi quyền học.

## Kiểm chứng

- `server/admin-workspace.test.mjs`: lưu qua restart, phiên khóa, bảo vệ admin cuối cùng, metadata Thực hành, nguồn dữ liệu tiến độ và nhật ký, kiểm tra quyền/origin.
- `server/pending-enrollments.test.mjs`: hàng chờ nhiều lớp, tìm kiếm, phân trang, phân quyền và duyệt riêng từng ghi danh; `tests/admin-pending.spec.ts` kiểm tra desktop/mobile, lỗi lưu và cập nhật số yêu cầu.
- Các bài kiểm thử auth, course-access và course-enrollments: hồi quy đăng nhập, quyền và ghi danh.
- `tests/admin-workspace.spec.ts`: luồng chỉnh lớp, học phí, audit, hồ sơ và khóa người dùng trên desktop/mobile.
- `tests/admin.spec.ts`: quyền vào trang, đăng xuất, tìm/đổi quyền và điều hướng.

Trước triển khai migration, tạo snapshot SQLite nhất quán trong volume `/data/admin-backups/` bằng `VACUUM INTO`, rồi đối chiếu số tài khoản, ghi danh và bản ghi tiến độ sau khi dịch vụ healthy.

### Xóa ghi danh khỏi lớp

Admin có nút Xóa trong Chờ duyệt và Ghi danh lớp học, kèm xác nhận tên/email và lớp. `DELETE /api/admin/enrollments` nhận `{course,userId}`, kiểm tra phiên admin hiện tại và origin. Chỉ xóa bản ghi của cặp tài khoản/lớp đó (gồm thông tin liên hệ đi kèm), giữ tài khoản, tiến độ và các lớp khác. Quyền học lớp bị thu hồi; người học có thể ghi danh lại theo chính sách hiện tại. Xóa và sự kiện `enrollment.deleted` được lưu trong một transaction. Yêu cầu không tồn tại trả 404. Danh sách và thống kê được tải lại sau thành công.

Kiểm tra: Node 24 chạy `node --test server/delete-enrollment.test.mjs`; `npx playwright test tests/delete-enrollment.spec.ts` kiểm tra hủy/xác nhận, lỗi rồi thử lại ở hai màn hình quản trị.

### Chỉnh sửa nội dung tự học

Mở `/admin?tab=lesson-content` (Nội dung tự học), chọn lớp và bài, sửa trực tiếp trong một vùng soạn thảo toàn bài rồi bấm **Lưu nội dung bài học**. Tiêu đề, đoạn văn và code nằm liền nhau; không tách tab hoặc ô nhập. Enter để xuống dòng; Ctrl/Cmd + Z để hoàn tác; có nút làm lại và xem trước. Từ quản lý lớp cũng có link mở editor của đúng lớp. Nút Xem bài học mở tab mới để kiểm tra. Bản sửa được lưu theo mã lớp/bài trong bảng `lesson_content_edits` của volume SQLite; build lại không ghi đè. Giữ nguyên ID, thứ tự bài, ghi danh và tiến độ. Đây là chỉnh sửa các trường văn bản hiện có, không phải trình thêm/xóa bài hay chỉnh mã các minh họa tương tác.

API admin chỉ dành cho admin, kiểm tra origin khi lưu, whitelist đường dẫn trường từ nội dung nguồn, kiểm tra phiên bản để tránh ghi đè giữa hai phiên, ghi nhật ký `lesson.updated`. Khi báo xung đột dùng Tải lại nội dung rồi chỉnh lại. API trang học kiểm tra quyền lớp và gói tài khoản. Danh mục nguồn `server/lesson-content-catalog.json` được sinh từ nguồn bài học trong bước build, không chứa các bản sửa runtime.

Kiểm tra: `node --test server/lesson-content.test.mjs` (Node 22.13+), `npx playwright test tests/admin-lesson-content.spec.ts`.
