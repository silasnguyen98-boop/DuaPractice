# Mã quà tặng

Admin vào `/admin?tab=promo-codes` để tạo mã 8 ký tự hoặc để hệ thống tự sinh. Có ba loại quà: gói Plus, gói Pro, hoặc quyền học một lớp cụ thể (tự học, thực hành, chứng chỉ, E-learning). Không tặng lớp Zoom hoặc lớp đang chỉ mở cho admin. Mã cũ mặc định tiếp tục tặng Plus.

Mỗi mã chọn thời gian sử dụng quà: 7 ngày, 14 ngày, 1 tháng, 3 tháng; hạn chót nhập mã tùy chọn theo giờ Việt Nam; và tổng số lượt nhận từ 1 đến 100.000. Hạn nhập mã khác với hạn sử dụng quà: hết hạn nhập chỉ chặn nhận mới, không thu hồi quà đã cấp. Tháng tính theo lịch Việt Nam và chặn ở ngày cuối tháng nếu cần. Mỗi tài khoản chỉ nhận một lần cho mỗi mã. Admin có thể thay đổi tổng lượt (không dưới số đã nhận), tạm dừng, mở lại, xóa mã và xem lịch sử nhận. Loại quà và thời gian sử dụng cố định sau khi tạo; tạo mã mới để đổi điều kiện.

Người dùng vào `/gifts` từ menu tài khoản → Nhập mã nhận quà. `/gifts?code=DUAPLUS7` điền sẵn mã. Bấm Kiểm tra mã để xem loại quà, thời gian sử dụng, hạn nhập và lượt còn lại; bấm Nhận quà mới kích hoạt. Preview không giữ chỗ. Sau khi nhận lớp có link vào lớp. Tài khoản đang có Pro hoặc Plus vẫn nhập mã được; máy chủ quyết định mã nào phù hợp.

Plus có hạn được cộng thời gian; mã Plus không hạ gói Pro hoặc thay đổi Plus không giới hạn. Pro có hạn được cộng thời gian; người có Plus được nâng lên Pro trong thời gian quà và khôi phục Plus còn hiệu lực sau khi Pro hết hạn. Mã Pro không thay đổi quyền admin hoặc Pro không giới hạn. Tặng lớp không đổi role; chỉ lớp được chỉ định có quyền học trong thời gian quà, không mở các lớp khác. Mã lớp tiếp theo cộng từ hạn quyền học hiện tại. Ghi danh đã được duyệt trước đó giữ nguyên khi quà hết hạn.

SQLite bổ sung `reward_type` (mặc định `plus`), `course_id`, `valid_until` vào `promo_codes`. `promo_course_grants` lưu quyền học có hạn độc lập với `course_enrollments`; `promo_pro_fallback` giữ quyền Plus không giới hạn khi nhận Pro có hạn. API ghi danh kết hợp quyền tặng lớp còn hiệu lực và đánh dấu `giftAccess`. Quyền này được kiểm tra ở API nội dung, tiến độ, thực thi và cổng truy cập giao diện; hết hạn không thể tiếp tục gọi API học lớp đó bằng quà.

Cấp quà, lịch sử nhận và trừ lượt nằm trong transaction `BEGIN IMMEDIATE`. Gửi lại yêu cầu thành công trả biên nhận cũ, không cộng thời gian hoặc số lượt. Kiểm tra hạn mã và số lượt tại bước nhận. Sửa/xóa dùng phiên bản `updatedAt`. Xóa mã giữ quà đã cấp, lịch sử và nhật ký; không tái sử dụng chuỗi mã. Đăng nhập bắt buộc, ghi kiểm tra Origin và Sec-Fetch-Site; quản lý chỉ dành cho admin; giới hạn 20 lần thử mã mỗi phút. Không phát quà thật khi kiểm thử hoặc triển khai.

API: `GET/POST /api/admin/promo-codes`, `PATCH/DELETE /api/admin/promo-codes/:id`, `GET /api/admin/promo-codes/:id/redemptions`, `POST /api/promo-codes/preview`, `POST /api/promo-codes/redeem`. Danh sách quản trị trả thêm `courses` để chọn lớp hợp lệ.

Kiểm thử: Node 24 chạy `node --test server/promo-codes.test.mjs`; Playwright chạy `npx playwright test tests/promo-codes.spec.ts`.

Mỗi mã trong trang quản trị hiển thị link đầy đủ `/gifts?code=...`, nút **Sao chép link** và nút **Sao chép mã** riêng. Người nhận mở link sẽ tự kiểm tra mã và thấy thông tin quà cùng nút **Nhận quà**, không cần nhập hoặc bấm kiểm tra mã. Nếu chưa đăng nhập, đăng nhập Google giữ nguyên đường dẫn và mã để tiếp tục nhận quà. Mở link chỉ xem quà; chỉ xác nhận Nhận quà mới cấp quyền và trừ lượt. Mã lỗi/hết hạn/hết lượt hiển thị lý do ngay.

Số học viên, ảnh đại diện và danh sách học viên của lớp tính cả quyền tặng lớp còn hiệu lực. Mỗi tài khoản chỉ được tính một lần trong mỗi lớp dù có cả ghi danh thường và quà tặng. Khi quà hết hạn, hệ thống dùng lại trạng thái ghi danh thường nếu có; không biến quà có hạn thành quyền học vĩnh viễn.
