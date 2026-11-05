# Chat thế giới

Widget dùng chung ở góc phải trên các trang, dành cho người đã đăng nhập. Kết nối SSE vẫn mở khi thu gọn widget để nhận tin và đếm online. Một tài khoản có nhiều tab chỉ được tính một người; đóng hết tab hoặc mất kết nối sẽ rời danh sách. Heartbeat mỗi 15 giây kiểm tra lại phiên đăng nhập. Số online là số tài khoản đang kết nối chat, không gồm khách chưa đăng nhập.

GET /api/world-chat/stream gửi các sự kiện history, presence, heartbeat và message. POST /api/world-chat/messages nhận {text, replyToId?}, kiểm tra phiên đăng nhập và Origin, yêu cầu kết nối đang hoạt động, giới hạn 500 ký tự và khoảng cách gửi 1,5 giây. Tên và khung avatar lấy từ phiên đăng nhập trên máy chủ. React hiển thị nội dung dưới dạng văn bản.

Nút Trả lời gắn @tên và trích đoạn tin gốc vào tin mới. Máy chủ tra replyToId trong SQLite và tự lấy tên, nội dung gốc để tránh giả mạo trích dẫn. Tin nhắn được lưu trong bảng `world_chat_messages`, không tự xóa theo thời gian hoặc số lượng và giữ qua tải lại trang, phòng trống, khởi động lại máy chủ. Lịch sử trả đầy đủ tin đã lưu. Chỉ admin được xóa tin; tin đã xóa không thể được trả lời tiếp. Tin ghim cũ được đưa vào bảng tin nhắn khi nâng cấp.

Máy chủ giữ kết nối, thời điểm gửi gần nhất và lịch sử tin thường trong RAM; chỉ các tin admin ghim được lưu vào database, không ghi nội dung chat vào log. Trình duyệt hiển thị tối đa 200 tin. Mỗi kết nối nhận sự kiện history chứa tối đa 200 tin trong 15 phút gần nhất; tải lại trang hoặc kết nối lại sẽ khôi phục các tin này, gồm avatar và trích dẫn. Lịch sử khôi phục không tăng bộ đếm chưa đọc. Khi khởi động lại máy chủ, mọi người tự kết nối lại.

Phạm vi hiện tại là một tiến trình auth server. Nếu triển khai nhiều replica/process, cần bổ sung kênh pub/sub và presence dùng chung để mọi người ở các replica khác nhau thấy nhau. Proxy cần hỗ trợ response streaming. Endpoint trả X-Accel-Buffering: no và gửi heartbeat để giữ kết nối. Với hai lớp Nginx, lớp trong tiêu thụ header này, vì vậy location /api/world-chat/stream phải dùng cả proxy_buffering off và add_header X-Accel-Buffering no always để lớp ngoài cũng tắt buffering. Kiểm tra bằng phiên thử đã đăng nhập qua domain công khai: sự kiện presence phải tới ngay và heartbeat tiếp tục tới mỗi 15 giây. Chỉ kiểm tra HTTP 200/401 không xác minh được streaming.

Kiểm thử: node --test server/world-chat.test.mjs và npx playwright test tests/world-chat.spec.ts.

Nút biểu cảm cạnh ô nhập mở 24 emoji thông dụng. Chọn emoji để chèn tại vị trí con trỏ hoặc thay phần đang chọn, có thể gửi riêng hoặc kèm văn bản/reply. Escape hoặc bấm ra ngoài sẽ đóng bảng chọn. Emoji vẫn tính trong giới hạn 500 ký tự UTF-16 như tin nhắn thường.

Link http://, https:// và www. trong nội dung tin nhắn tự chuyển thành liên kết mở tab mới. Dấu câu ở cuối câu được giữ ngoài link; nội dung HTML vẫn chỉ là văn bản. Không tạo liên kết cho các giao thức thực thi như javascript: hoặc data:.


## Tin ghim của admin

Admin có nút **Ghim** dưới mỗi tin nhắn chưa ghim. Mọi người thấy mục Tin đã ghim và số lượng ở phía trên lịch sử chat. Nội dung mặc định thu gọn; nhấn Hiện/Ẩn trên dòng tiêu đề để mở hoặc thu lại, dành thêm chiều cao cho tin thường. Lựa chọn được giữ khi đóng/mở box chat trong cùng phiên trang. Mọi tin nhắn đều không bị giới hạn thời gian hoặc số lượng; giữ nguyên khi tải lại trang, phòng trống và restart auth server. Admin chọn **Xóa tin ghim** để xóa tin đó khỏi database và lịch sử hiện tại. Người dùng thường không có nút quản lý và API cũng kiểm tra role admin từ phiên đăng nhập, cùng Origin.

Bảng SQLite `world_chat_pins` lưu snapshot tin gốc (`id`, `payload`, `pinned_at`, `pinned_by`) trong cùng database auth được mount volume. Không lưu nội dung từ body quản trị thay cho snapshot gốc. Ghim lặp một tin là idempotent.

- `PUT /api/world-chat/pins/:id`: ghim một tin còn trong lịch sử hoặc đã ghim; chỉ admin.
- `DELETE /api/world-chat/messages/:id`: xóa tin khỏi phần ghim và lịch sử; chỉ admin.
- `DELETE /api/world-chat/pins/:id`: bỏ ghim, giữ tin trong lịch sử nếu còn; chỉ admin.
- SSE `history` có thêm `pins`; `pins` phát snapshot ghim mới; `message-deleted` chứa `{id}` để gỡ tin khỏi các tab đang kết nối.

Kiểm thử server bao gồm quyền, Origin, chống giả snapshot, giữ tin sau 16 phút, sau 201 tin thường, qua restart, trả lời tin ghim cũ và xóa bền vững. Kiểm thử trình duyệt bao gồm admin/người dùng thường, reload và các thao tác ghim/xóa trên mobile.

## Ảnh do admin gửi

Admin dùng nút Đính kèm ảnh để chọn PNG/JPEG/WebP, xem trước, bỏ ảnh hoặc gửi ảnh riêng/kèm chú thích. File gốc tối đa 10 MB; trình duyệt thu nhỏ cạnh dài xuống tối đa 1600 px và chuyển WebP (tối đa 700 KB), phù hợp giới hạn request của proxy. Khi gửi thất bại, ảnh và chú thích được giữ để thử lại. Người dùng đã đăng nhập xem ảnh và mở ảnh đầy đủ trong tab mới; chỉ admin có quyền gửi ảnh ở cả UI và API.

`POST /api/world-chat/messages` nhận thêm `attachment` dạng data URL base64 cho ba định dạng raster được hỗ trợ, kiểm tra role, Origin, dung lượng và chữ ký định dạng. Message SSE chỉ chứa URL ảnh cùng origin `/api/world-chat/images/:id`, không phát base64 cho các kết nối. Endpoint ảnh yêu cầu đăng nhập, trả đúng Content-Type và không cache. Ảnh lưu trong bảng `world_chat_images`, dùng ID tin nhắn. Ảnh được giữ qua thời gian và restart, chỉ bị xóa khi admin xóa tin. Reply tới ảnh không có chú thích dùng nhãn `[Ảnh]`.

Admin cũng có thể copy ảnh từ bên ngoài rồi Ctrl+V (hoặc Cmd+V) trong khung soạn chat để đưa ảnh vào bản xem trước. Dán ảnh dùng chung xử lý thu nhỏ, giới hạn dung lượng và quyền gửi với nút đính kèm. Chú thích đang soạn được giữ; dán văn bản hoạt động như trước. Chỉ nhận dữ liệu ảnh thật từ clipboard, không tự tải ảnh từ URL/HTML được copy.

## Cảm xúc tin nhắn

Mỗi tin thường và tin ghim có nút Thả cảm xúc với 👍 ❤️ 😂 😮 😢 🎉. Mỗi tài khoản chọn một cảm xúc cho mỗi tin; chọn loại khác để thay thế, bấm lại loại đang chọn để bỏ. Các chip hiển thị số lượt và đánh dấu lựa chọn của chính người xem. Cập nhật realtime qua SSE, đồng bộ cả các tab của cùng tài khoản và hai bản hiển thị tin thường/tin ghim. Thay đổi cảm xúc không kéo người đang đọc về cuối cuộc chat.

`PUT /api/world-chat/messages/:id/reaction` nhận `{emoji}` hoặc `{emoji:null}`. Server lấy người dùng từ session, kiểm tra Origin, emoji và tin còn khả dụng; gửi lại cùng lựa chọn không tăng lượt. Sự kiện `reactions` trả tổng lượt và phiên bản cập nhật, chỉ gửi `myReaction` cho các kết nối của người thao tác. History và pins được cá nhân hóa để khôi phục lựa chọn khi kết nối lại. Client bỏ qua cập nhật phiên bản cũ.

Lựa chọn lưu trong `world_chat_reactions`, phiên bản trong `world_chat_reaction_versions`. Cảm xúc của mọi tin nhắn được giữ qua thời gian và khởi động lại máy chủ. Xóa tin cũng xóa cảm xúc. Không phát danh sách ID người thả cảm xúc cho người xem.

Kiểm tra backend: `server/world-chat.test.mjs`, `server/world-chat-reactions.test.mjs`. Kiểm tra giao diện: `tests/world-chat.spec.ts`, `tests/world-chat-reactions.spec.ts` trên desktop/mobile.
