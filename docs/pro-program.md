# Số người tham gia chương trình EduLab Pro

`GET /api/pro-program/stats` đếm tài khoản hiện có với `role='student'`, không tính Admin/Free. API công khai chỉ trả `participantMilestone`, không trả thông tin cá nhân hoặc số lượng chính xác. Phản hồi không được cache.

Các mốc làm tròn xuống: 10, 20, 50, 100, 200, 500, 1.000, 2.000, 5.000… Ví dụ 12 tài khoản Pro hiển thị “10+ bạn đã tham gia!”. Dưới 10 hoặc không tải được dữ liệu thì ẩn dòng này. Trang nâng cấp lấy dữ liệu mới khi được mở.

Kiểm tra: `node --test server/pro-program.test.mjs` (Node 24) và `npx playwright test tests/upgrade.spec.ts --workers=1`. Build và triển khai cả web/auth.

## Link nhận quà do admin xuất bản

Trang `/upgrade` chỉ so sánh gói tài khoản, không có form claim công khai. Admin vào `/admin?tab=pro-claims` (**Link nhận quà**), nhập tên chương trình, gói Plus/Pro, thời hạn Pro, số lượt nhận và mã giới thiệu tùy chọn. Bấm **Tạo link nháp**, kiểm tra rồi **Xuất bản**. Sao chép đường dẫn `/claim/<token>` để gửi riêng cho người nhận. Bản nháp không nhận claim; admin có thể đóng link đã xuất bản để ngừng nhận yêu cầu mới.

Người nhận mở đúng link, đăng nhập tài khoản và nhập mã giới thiệu nếu chương trình có mã. Mã không hiển thị trên trang nhận. Không có danh sách link công khai; token được sinh ngẫu nhiên 192 bit. Trang claim đặt `noindex, nofollow`.

Claim giữ chỗ trong số lượng của chương trình nhưng chưa nâng gói. Mỗi tài khoản một claim trên mỗi link; gửi lặp không tốn thêm lượt. Chỗ đã giữ hoặc được duyệt tính vào số lượng; từ chối trả lại chỗ. Hết lượt sẽ chặn claim tiếp theo. Kiểm tra lượt nhận và ghi claim trong cùng transaction SQLite để chống vượt giới hạn. Người đã có gói tương đương/cao hơn không tạo yêu cầu mới.

Admin duyệt ở phần **Yêu cầu nhận quà**, với nút **Duyệt lên Plus/Pro** theo cấu hình link. Pro dùng thời hạn 1, 3, 6 hoặc 12 tháng tính từ ngày duyệt; Plus giữ chính sách hiện tại không tự hết hạn. Duyệt lặp không gia hạn thêm; không hạ gói hiện có. Sau khi duyệt có thông báo riêng và nhật ký quản trị. Các yêu cầu từ luồng cũ vẫn xem/duyệt tại mục **Yêu cầu Pro từ luồng cũ**; endpoint POST cũ trả 410 để ngăn tạo yêu cầu công khai mới.

Dữ liệu: `gift_campaigns`, `gift_claims`; giữ nguyên `pro_claims` cũ. API quản trị: `/api/admin/gift-campaigns`, `/api/admin/gift-campaigns/:id`, `/api/admin/gift-claims`, `/api/admin/gift-claims/:id`. API người nhận: `GET/POST /api/gift-campaigns/:token`. Trường gói/số lượng thuộc cấu hình máy chủ; client không được tự thay đổi. Tất cả ghi dữ liệu yêu cầu đúng origin; duyệt/publish kiểm tra admin hiện tại.

Kiểm thử: `server/gift-campaigns.test.mjs`, `server/pro-claims.test.mjs`, `tests/pro-claims.spec.ts`. Triển khai cả web/auth và sao lưu SQLite trước khi cập nhật.
