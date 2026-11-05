# Inbox admin và user

Khung chat ở góc phải phía dưới xuất hiện khi đăng nhập, gồm cả trang quản trị. Chọn tab **Tin nhắn riêng** để user nhắn với admin, hoặc admin tìm tên/email và chọn user để nhắn. Tab **Thế giới** giữ chat chung. Số tin riêng chưa đọc hiển thị trên tab và cộng vào thông báo khi thu gọn; tin riêng chỉ đánh dấu đã đọc khi đang mở hội thoại ở tab Tin nhắn riêng.

- User gửi và đọc tin trong một hội thoại riêng với đội ngũ admin.
- Admin tìm user theo tên/email (tối đa 50 kết quả), chủ động gửi tin hoặc trả lời hội thoại có sẵn. Mọi admin cùng xem được hội thoại hỗ trợ; trạng thái đã đọc được lưu riêng cho từng admin.
- Không hỗ trợ user nhắn user hoặc admin nhắn admin. API kiểm tra quyền dựa trên phiên đăng nhập, không tin role/người gửi từ client.
- Tin nhắn văn bản tối đa 2.000 ký tự; mỗi người gửi cách nhau tối thiểu một giây. Nội dung được hiển thị dưới dạng văn bản.
- Tin được lưu trong SQLite qua bảng `inbox_messages`; `inbox_reads` lưu mốc đã đọc. Tự tạo bảng khi auth server khởi động; dùng cùng cơ chế sao lưu database hiện có.
- Mỗi lần lấy 50 tin, có thể xem thêm lịch sử. Hội thoại mở cập nhật mỗi 4 giây; danh sách mỗi 5 giây, số chưa đọc khi đóng mỗi 15 giây. Chỉ đánh dấu đã đọc khi hội thoại mở và tab hiển thị.

API yêu cầu đăng nhập: `GET /api/inbox?q=...`, `GET /api/inbox/:userId/messages?before=...`, `POST /api/inbox/:userId/messages` với `{text}`, `POST /api/inbox/:userId/read` với `{lastId}`. Các POST yêu cầu Origin trùng với ứng dụng.

Kiểm thử: `node --test server/inbox.test.mjs` (Node 24), `npx playwright test tests/inbox.spec.ts`.

## Hội thoại riêng đầy đủ

- Danh sách admin hiển thị avatar, tin gần nhất, ngày nhắn và số tin chưa đọc; tìm bằng tên/email. Khung nhắn dùng cùng phong cách với chat Thế giới.
- Cả hai bên chèn emoji, trả lời một tin trong cùng hội thoại, nhấn liên kết và thả/đổi/bỏ sáu cảm xúc. Mỗi tài khoản có một cảm xúc trên mỗi tin.
- Admin gửi hoặc dán ảnh PNG/JPEG/WebP. Trình duyệt nén WebP tối đa 1.600 px và 700 KB; API kiểm tra loại/kích thước ảnh. Ảnh lưu trong SQLite và chỉ admin hoặc user của hội thoại đọc được, không có URL ảnh công khai.
- Admin ghim/bỏ ghim tối đa năm tin mỗi hội thoại và xóa tin nhắn. Tin ghim được tải độc lập với 50 tin gần nhất; xóa tin cũng xóa ảnh và cảm xúc.
- Tin riêng tiếp tục lưu lâu dài; không áp dụng thời hạn 15 phút của chat Thế giới.
- Cột `reply_to`, `pinned` được thêm an toàn khi auth khởi động; giữ nguyên tin cũ. Bảng `inbox_images`, `inbox_reactions` dùng khóa ngoại để dọn dữ liệu khi xóa tin.
- API bổ sung: `PUT /api/inbox/:userId/messages/:id/reaction` với `{emoji}` (hoặc `null`), `PUT .../:id/pin` với `{pinned}`, `DELETE .../:id`, `GET .../:id/image`. Gửi tin nhận thêm `replyToId`, `attachment` (data URL); lấy tin trả thêm `pins`. Tất cả API kiểm tra quyền hội thoại, các thao tác ghi kiểm tra same-origin.
- Kiểm thử UI: `npx playwright test tests/inbox.spec.ts tests/inbox-rich.spec.ts`.

Ảnh trong cả Tin nhắn riêng và Thế giới mở bằng popup ngay trên trang, không dẫn sang URL API hay mở tab mới. Đóng bằng nút X, phím Esc hoặc bấm nền tối; khi đóng trả focus về ảnh đã bấm. Popup khóa cuộn nền và giới hạn kích thước ảnh theo màn hình.

Danh sách admin mặc định chỉ gồm người đã có tin nhắn trong hội thoại (kể cả tin đầu tiên do admin gửi). Người chưa có hội thoại chỉ xuất hiện khi tìm tên/email; kết quả ghi rõ “Chưa có hội thoại · Nhắn tin mới”. Truy vấn chỉ có khoảng trắng được coi như chưa tìm kiếm.
