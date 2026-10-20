# Pro có thời hạn

Trong Admin → Người dùng, chọn quyền Pro và thời hạn 1, 3, 6 tháng hoặc 1 năm rồi Lưu quyền. Server ghi `pro_granted_at`, `pro_expires_at`, `pro_duration_months` trong users và thông tin lần cấp trong nhật ký `user.role`. Ngày/giờ hiển thị theo Việt Nam. Cấp lại Pro khi đang là Pro cũng tính lại từ thời điểm lưu, không cộng vào hạn cũ. API cũ không gửi durationMonths mặc định 12 tháng; giá trị được gửi phải là số 1/3/6/12, chỉ admin được cấp.

Hạn tính theo tháng lịch tại UTC+7, giữ giờ cấp và chặn ngày ở cuối tháng (31/1 + 1 tháng → 28/2 hoặc 29/2). Tại `expires_at <= now`, role student chuyển thành guest. Server kiểm tra trước mỗi request và có worker mỗi phút, kiểm tra khi khởi động lại. Kiểm tra session và quyền lớp ở store cũng áp dụng hết hạn, nên phiên đăng nhập cũ không giữ quyền Pro. Frontend làm mới session khi tới hạn, khi quay lại tab và mỗi phút.

Không xóa tài khoản, ghi danh hay tiến độ. Sau khi hết hạn, quyền học các lớp chỉ dành cho Pro bị chặn; nâng lại Pro có thể tiếp tục các ghi danh đã duyệt. Admin không bị ảnh hưởng. Các trường ngày cấp/hết hạn vẫn còn sau khi tự hết hạn để admin đối chiếu; chuyển quyền thủ công sang Free/Admin xóa thông tin gói hiện tại, nhật ký quản trị vẫn giữ lần cấp.

Migration thêm cột nullable và index. Pro cũ không có mốc thời gian giữ quyền, hiển thị “Pro cũ · Chưa thiết lập thời hạn”; admin có thể chọn thời hạn và cấp lại. Không suy đoán ngày cấp cũ hoặc tự áp hạn hàng loạt.

Kiểm thử: server/pro-membership.test.mjs (tháng lịch/cuối tháng, đúng thời điểm hết hạn, restart, quyền API và dữ liệu cũ); tests/pro-membership.spec.ts (cấp/gia hạn, chọn gói, ngày cấp/hạn trên desktop/mobile).

## Thông báo khi cấp Pro

Mỗi lần admin cấp hoặc cấp lại Pro qua `updateUserRole`, hệ thống tạo thông báo cá nhân trong cùng transaction với quyền và thời hạn. Nội dung có thời hạn gói, ngày bắt đầu/kết thúc theo giờ Việt Nam, CTA “Khám phá lớp học” tới `/theory`. Các lệnh cấp Pro qua `server/set-role.mjs` cũng đi qua luồng này; helper `setRole` cấp thấp vẫn dùng cho bootstrap/dữ liệu kiểm thử. Không tạo khi đổi Free/Admin, đọc session hay tải lại trang, và không gửi bù Pro cũ. Nếu tạo thông báo lỗi, cả lần cấp bị rollback.

Thông báo chỉ thuộc người được cấp, không xuất hiện trong trình soạn thông báo chung. Chuông có icon vương miện và làm mới khi role phiên thay đổi; tự đánh dấu đã đọc như các thông báo khác. Kiểm thử: `server/pro-notifications.test.mjs`, `tests/pro-notifications.spec.ts`.

## Người dùng xem gói đang sử dụng

Avatar → Hồ sơ của tôi → Gói tài khoản. `ProfileMembership` hiển thị Free/Pro/Admin, số ngày Pro còn lại, ngày cấp/hết hạn theo giờ Việt Nam và thời hạn gói. Pro cũ không có ngày hiển thị “Chưa thiết lập thời hạn”. Free có mốc Pro đã hết hạn được nhắc ngày kết thúc, không hiển thị quyền lợi Pro đang hoạt động. Admin có quyền Pro nhưng không gán ngày hay thời hạn giả. Liên kết `/upgrade` mở đầy đủ quyền lợi; E-learning vẫn cần duyệt và đáp ứng điều kiện lớp. AuthProvider làm mới trạng thái khi gói hết hạn. Kiểm thử `tests/profile-membership.spec.ts` kiểm tra năm trạng thái và chiều rộng điện thoại.
