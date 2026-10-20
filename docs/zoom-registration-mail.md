# Xác nhận đăng ký lớp Zoom

Một đăng ký mới thuộc `classes/` tạo thông báo cá nhân “Đã nhận đăng ký lớp Zoom”, CTA liên hệ Facebook DUA Edu và một job trong `zoom_enrollment_emails`. Tất cả nằm cùng transaction với ghi danh. Gửi lại hoặc bổ sung Zalo/lịch rảnh cho ghi danh hiện có không tạo bản trùng. Không gửi bù cho đăng ký có trước triển khai.

Email được chuẩn bị để gửi tới chính người đăng ký, từ DUA Edu - DataLab <datalab@duaedu.net>. Có bản text/HTML, tên lớp, lịch/thời gian dự kiến, email đăng ký và CTA Facebook DUA Edu. Hướng dẫn nhắn tên lớp/email để tư vấn lịch, học phí và hoàn tất ghi danh. Không chứa link phòng Zoom. Xem bản mẫu `zoom-registration-email-preview.html` hoặc `.txt` (dùng địa chỉ giả lập).

Gửi email đang TẮT: factory chỉ tạo sender khi `ZOOM_ENROLLMENT_MAIL_ENABLED=true`; compose production cố định giá trị false. Chỉ bật sau khi người dùng xác nhận phạm vi người nhận và dữ liệu trong email, do automatic approval review đã từ chối triển khai gửi mail. Khi tắt, worker không gửi, không tạo SMTP transport và không tăng attempts; đăng ký vẫn nhận thông báo và job được giữ trong hệ thống.

Khi được bật, worker chạy lúc khởi động và mỗi 30 giây, tối đa 10 job mỗi lượt. Job lưu qua restart, lease 5 phút và message ID cố định; lỗi SMTP thử lại tối đa 10 lần theo thời gian tăng dần. Không chọn tài khoản bị khóa, ghi danh bị gỡ/từ chối hoặc job thuộc lần ghi danh cũ. SMTP lỗi không làm mất đăng ký; lỗi lưu job hoặc thông báo rollback cả đăng ký. SMTP không bảo đảm exactly-once nếu tiến trình dừng ngay sau lúc máy chủ mail chấp nhận, nhưng message ID giữ ổn định cho lần thử lại.

Kiểm thử: server/zoom-enrollment-mail.test.mjs, tests/zoom-registration-notification.spec.ts, cùng hồi quy welcome mail, lớp Zoom và thông báo ghi danh.
