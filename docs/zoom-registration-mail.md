# Xác nhận đăng ký lớp Zoom

Một đăng ký mới thuộc `classes/` tạo thông báo cá nhân “Đã nhận đăng ký lớp Zoom”, CTA liên hệ Facebook DUA Edu và một job trong `zoom_enrollment_emails`. Tất cả nằm cùng transaction với ghi danh. Gửi lại hoặc bổ sung Zalo/lịch rảnh cho ghi danh hiện có không tạo bản trùng. Không gửi bù cho đăng ký có trước triển khai.

Email được chuẩn bị để gửi tới chính người đăng ký, từ DUA Edu - DataLab <noreply@duaedu.net>, Reply-To là datalab@duaedu.net. Có bản text/HTML, tên lớp, email đăng ký, học phí lúc đăng ký và CTA Facebook DUA Edu; không hiển thị hai dòng lịch/thời gian dự kiến. Hướng dẫn nhắn fanpage DUA Edu kèm tên lớp/email để nhận hướng dẫn thanh toán học phí, xác nhận lịch học và hoàn tất ghi danh. Có tin nhắn mẫu để học viên sao chép gửi page. Không chứa link phòng Zoom. Xem bản mẫu `zoom-registration-email-preview.html` hoặc `.txt` (dùng địa chỉ giả lập).

Đã BẬT gửi tự động trên production ngày 29/10/2026 theo yêu cầu rõ ràng của người dùng sau khi xem thư thử. `ZOOM_ENROLLMENT_MAIL_ENABLED=true` trong compose. Chỉ gửi job có học phí được chốt cùng lượt ghi danh: `tuitionCapturedAt` phải khớp `enrolled_at`, kèm loại phí và số tiền hợp lệ. Không dùng giá hiện tại làm giá lịch sử. Khi tắt, worker không gửi, không tạo SMTP transport và không tăng attempts.

Khi được bật, worker chạy lúc khởi động và mỗi 30 giây, tối đa 10 job mỗi lượt. Job lưu qua restart, lease 5 phút và message ID cố định; lỗi SMTP thử lại tối đa 10 lần theo thời gian tăng dần. Không chọn tài khoản bị khóa, ghi danh bị gỡ/từ chối hoặc job thuộc lần ghi danh cũ. SMTP lỗi không làm mất đăng ký; lỗi lưu job hoặc thông báo rollback cả đăng ký. SMTP không bảo đảm exactly-once nếu tiến trình dừng ngay sau lúc máy chủ mail chấp nhận, nhưng message ID giữ ổn định cho lần thử lại.

Kiểm thử: server/zoom-enrollment-mail.test.mjs, tests/zoom-registration-notification.spec.ts, cùng hồi quy welcome mail, lớp Zoom và thông báo ghi danh.


## Thử mẫu mới ngày 29/10/2026

Người dùng yêu cầu gửi thử trước tới silasnguyen98@gmail.com. Đã gửi một thư được SMTP chấp nhận, dùng lớp DA09 tháng 11/2026 làm ví dụ; tiêu đề có nhãn `[TEST]`. Message-ID: `<zoom-enrollment-test-f2145c9e-f8cd-4d34-8460-a9763b118e7e@duaedu.net>`. SMTP chấp nhận không khẳng định vị trí Inbox. Hai lần thử đầu bị từ chối tại RCPT TO do địa chỉ From datalab không thuộc tài khoản SMTP; chưa truyền nội dung. Đổi From sang noreply (khớp hộp thư SMTP), giữ Reply-To datalab, rồi SMTP chấp nhận đúng một người nhận.

Lệnh thử riêng: `node --env-file=.env.auth.local scripts/send-zoom-enrollment-test.mjs <email-test> classes/binh-dan-hoc-data-2026-11`. Script không đăng nhập, ghi danh, sửa database hay chạy hàng đợi. Chưa bật `ZOOM_ENROLLMENT_MAIL_ENABLED`, chưa gửi tới học viên và chưa triển khai mẫu mới vào worker production; chờ người dùng xem thư thử trước. Sáu kiểm tra queue, retry, không gửi khi tắt và mẫu text/HTML đều qua.

## Bổ sung học phí vào thư thử ngày 29/10/2026

Theo phản hồi người dùng, bỏ hai dòng “Lịch dự kiến” và “Thời gian học” khỏi cả text/HTML, thêm “Học phí”. Payload ghi danh mới lưu giá đang áp dụng (bao gồm ưu đãi và giá admin chỉnh) cùng giao dịch ghi danh, để retry không tự đổi mức phí đã ghi nhận. Job cũ chưa có giá dùng chính sách hiện tại khi gửi. Không gửi mẫu thiếu học phí hoặc có số tiền không hợp lệ.

Script gửi thử đọc chính sách live từ `/api/learning/courses` trước khi tạo thư. Đã gửi lại đúng một thư tới silasnguyen98@gmail.com, DA09, học phí 3.500.000 VNĐ; SMTP đã chấp nhận. Message-ID: `<zoom-enrollment-test-746656fa-a5df-4582-bac3-7e2488dd16a8@duaedu.net>`. Chín kiểm tra Zoom mail và kiểm tra class-pricing đều qua. Chưa bật worker hay gửi tới học viên; các thay đổi mẫu/payload chưa được triển khai vào production trong bước thử này.


## Bật tự động và giữ đúng học phí lúc đăng ký — 29/10/2026

Payload được tạo cùng transaction ghi danh gồm `pricing`, `priceVnd` và `tuitionCapturedAt=enrolled_at`. Giá lấy từ policy thực tế (kể cả admin chỉnh) và `applyClassOffer` tại thời điểm ghi danh. Worker chỉ đọc payload đã lưu, không tính lại giá khi gửi hoặc retry. Nhãn trong thư là “Học phí lúc đăng ký”. Các job không có snapshot hợp lệ bị bỏ qua khi chọn hàng đợi, không tăng attempts và không chặn job mới hợp lệ.

Production có 7 job cũ chưa lưu giá, đều pending/attempts=0; giữ lại để đối chiếu, không tự gán giá hôm nay hoặc gửi giá chưa xác định. Chưa khôi phục giá lịch sử cho các job này. Người dùng đã được thông báo phạm vi trước khi bật.

Đã triển khai image auth mới và cờ true; xác nhận SMTP cấu hình đủ, sender noreply khớp tài khoản SMTP, hash store/mail khớp local, health web/API trả 200. 11 kiểm tra Zoom mail và 3 kiểm tra class-pricing qua; kiểm tra trực tiếp image bằng database tạm/sender giả xác nhận đổi giá sau đăng ký vẫn gửi giá đã chốt. Không tạo đăng ký giả hay gửi thư cho tài khoản thật khi kiểm tra.

Image quay lui: `dua-datalab-auth:before-zoom-auto-20261029`; backup SQLite nhất quán tại `/data/before-zoom-auto-20261029.sqlite` trong volume. Nếu quay lui image cũ, tắt cờ gửi trước vì image cũ chưa có cơ chế giữ job thiếu học phí. Không khôi phục toàn bộ database lên dữ liệu đang hoạt động chỉ để quay lui mã.
