# Mail chào mừng

Tài khoản mới tạo qua Google login được ghi một job trong `welcome_emails`, cùng transaction với user/session. Tài khoản có sẵn không nhận mail hàng loạt; đăng nhập lại không tạo job mới. Người gửi cố định `DUA Edu - DataLab <noreply@duaedu.net>`; thư trả lời được chuyển tới `datalab@duaedu.net`. Địa chỉ From tách biệt với tài khoản xác thực SMTP; máy chủ SMTP phải cho phép gửi từ noreply. Email có bản HTML, plain text và link ba khóa miễn phí có nhiều ghi danh đã duyệt nhất tại thời điểm gửi. Chỉ chọn khóa đang hiển thị, học phí free; thay đổi học phí hoặc ẩn khóa sẽ tự loại khỏi gợi ý. Tên mỗi khóa là link vào học; mail chỉ giữ một nút chính Vào DataLab, fanpage dùng link chữ. Mail mời theo dõi fanpage https://www.facebook.com/dua.edu/ để cập nhật bài học, lịch mở lớp và chia sẻ về phân tích dữ liệu; hỗ trợ cũng dẫn về fanpage này.

Auth worker xử lý tối đa 10 job mỗi 30 giây. Nếu thiếu SMTP, job giữ nguyên; lỗi gửi không chặn đăng nhập. Retry tăng từ 1 phút đến tối đa 24 giờ, tối đa 10 lần. Job có lease 5 phút, lưu trạng thái gửi qua restart; người bị vô hiệu hóa không được gửi. Không log mật khẩu, nội dung SMTP hoặc địa chỉ người nhận. Không backfill người dùng cũ.

SMTP không cung cấp bảo đảm exactly-once: nếu máy chủ đã nhận mail nhưng kết nối mất trước khi ghi nhận thành công, một lần thử lại có thể gửi trùng. Message-ID giữ ổn định cho cùng job; gửi thành công bình thường chỉ một lần. Job hết 10 lần thử giữ lại để kiểm tra, không tự xóa.

Cấu hình riêng tại `.env.auth.local` (không commit):

```
SMTP_HOST=mail.privateemail.com
SMTP_PORT=465
SMTP_USER=datalab@duaedu.net
SMTP_PASS=<mật khẩu hộp thư>
```

Port 465 dùng TLS trực tiếp; 587 bắt buộc STARTTLS. Không bỏ kiểm tra chứng chỉ. Hướng dẫn Namecheap: https://www.namecheap.com/support/knowledgebase/article.aspx/1179/2175/general-private-email-configuration-for-mail-clients-and-mobile-devices/
Transport Nodemailer: https://nodemailer.com/smtp

Sau khi cập nhật cấu hình, recreate auth để nạp biến môi trường:

```
docker compose -f compose.production.yaml up -d --no-deps --wait auth
```

Gửi một mail thật, theo lệnh thủ công rõ người nhận, không tạo user hoặc sửa job:

```
docker compose -f compose.production.yaml exec -T auth node server/welcome-mail.mjs silasnguyen98@gmail.com
```

Dòng “SMTP accepted” chỉ xác nhận SMTP nhận thư, không khẳng định thư vào Inbox. Xem `status`, `attempts`, `sent_at`, `message_id` trong `welcome_emails` để kiểm tra worker. Test dùng database tạm và mailer giả, không gửi mail thật:

```
node --test server/welcome-mail.test.mjs server/auth.test.mjs
```
