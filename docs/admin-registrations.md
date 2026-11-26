# Không gian admin và đăng ký

Bản local 05/11/2026. Menu chia thành Điều hành, Học tập, Cộng đồng & thông báo, Ưu đãi & quà tặng, Hệ thống. Tổng quan đứng đầu; bỏ các thẻ truy cập nhanh lặp menu. Ghi danh và Chờ duyệt nằm trong một mục Đăng ký, gồm danh sách đăng ký, chờ duyệt quyền học, quyền học theo lớp. Link cũ `tab=pending` vẫn mở được; danh sách quyền học chuyển sang `tab=enrollments&view=access`.

Danh sách đăng ký `/api/admin/registrations` dùng đăng ký thực trong `course_enrollments`, phân trang 25 dòng. Bộ lọc khóa, trạng thái xử lý, thời gian theo giờ Việt Nam, tìm tên/email/SĐT và tab Online có phí (khóa `classes/` có chính sách paid). Hôm nay và tuần này tính theo giờ Việt Nam, tuần bắt đầu thứ Hai. Bộ đếm Tất cả/Online theo các bộ lọc đang chọn, trước bộ lọc tab. Quyền tặng tạm thời vẫn xem trong mục Quyền học theo lớp.

Trạng thái theo dõi riêng: Mới, Đã phản hồi, Đã liên hệ, Đã đóng tiền, Đã tặng, Đã onboard, Hủy. Bảng `enrollment_followups` lưu trạng thái, ghi chú nội bộ tối đa 4.000 ký tự, số tiền thực nhận và phiên bản. Đổi trạng thái không tự duyệt, thu hồi quyền học, gửi email hoặc thông báo. Hủy là trạng thái chăm sóc; thu hồi quyền là thao tác riêng. Số tiền mặc định Chưa ghi nhận; không suy ra thanh toán từ học phí, quyền học hay trạng thái. Mã REF lấy từ dữ liệu referral đang có.

Hộp chi tiết hiển thị thông tin người học cung cấp, mã giới thiệu đầy đủ, chỉnh ghi chú/số tiền/trạng thái và liên kết tới quản lý quyền học. API yêu cầu admin, kiểm tra origin cho PATCH, kiểm tra lại phiên sau đọc body; xung đột phiên bản trả 409, giữ draft trong hộp. Thao tác được ghi vào nhật ký admin, không ghi toàn văn ghi chú trong nhật ký. Xóa đăng ký xóa followup bằng khóa ngoại cascade.

Preview riêng dùng `LOCAL_PREVIEW_ADMIN=1 LOCAL_PREVIEW_REGISTRATIONS=1 LOCAL_PREVIEW_PORT=3002` trong `scripts/preview-course-local.mjs`, dữ liệu RAM do `scripts/seed-registration-preview.mjs` tạo. Không lấy danh sách thật, không chạy mail worker, không thay production. Web build xem tại cổng 4174.

Kiểm tra: `server/admin-registrations.test.mjs`, `server/delete-enrollment.test.mjs`; UI `tests/admin-registrations.spec.ts`, quyền học cũ `tests/admin-enrollment-layout.spec.ts` ở desktop/mobile.

## Phát hành đầy đủ - 05/11/2026

Theo yêu cầu đưa toàn bộ code ứng dụng mới lên production, đã phát hành web/auth tại `https://duaedu.net` bằng image `dua-datalab:admin-complete-20261105` và `dua-datalab-auth:admin-complete-20261105`. Giao diện admin, API đăng ký, ghi chú, số tiền thực nhận và nhật ký mới hiện đã thuộc bản production. Các ghi chú “chỉ local” phía trên mô tả giai đoạn xem thử trước khi được duyệt.

Bản quay lui: `dua-datalab:before-admin-complete-20261105`, `dua-datalab-auth:before-admin-complete-20261105`. Snapshot nhất quán lưu tại `/data/backups/before-admin-complete-20261105-1793872330347.sqlite`. Migration mới được kiểm tra trên bản sao tạo bằng SQLite backup API: giữ số lượng users/enrollments/progress/feedback/notifications, khóa ngoại hợp lệ, followup khởi tạo rỗng. Không chạy script seed trên production.

Xác nhận 7 kiểm thử backend đạt; các kiểm thử giao diện đăng ký, duyệt quyền học, phản hồi, hướng dẫn SQL và 6 trường hợp trình soạn code desktop/mobile đã đạt trên image phát hành. Test trình soạn dùng click/chọn tất cả/nhập bằng bàn phím thay cho sửa trực tiếp DOM contenteditable. Sau phát hành web/auth healthy; quick_check ok, không có lỗi khóa ngoại, bảng followup ban đầu rỗng. Health và API health thành công; API admin chặn anonymous bằng 401, cấu hình đăng nhập còn hoạt động. CSS admin qua HTTPS có hash khớp image và chứa bố cục mới. Không tạo bản ghi hay tài khoản thử trên production.
