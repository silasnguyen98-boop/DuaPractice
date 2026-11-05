# Thông báo khi đóng web

Trong chuông thông báo, người đã đăng nhập có mục **Nhận thông báo khi đóng web**. Chỉ hỏi quyền khi bấm **Bật thông báo**; không tự hiện yêu cầu quyền khi truy cập trang. Sau khi bật có **Gửi thử** (tối đa một lần/phút) và **Tắt** theo thiết bị. iPhone/iPad chưa chạy ở chế độ standalone thấy hướng dẫn thêm web vào màn hình chính; cần iOS/iPadOS 16.4+. Quyền đã bị chặn được hướng dẫn mở lại trong cài đặt trình duyệt.

Push gửi cho thông báo mới trong chuông (gồm thông báo admin công bố, quyền học, huy hiệu, trao thưởng) và tin nhắn riêng admin/học viên. Không gửi từng tin chat thế giới hoặc tin ghim. Với thông báo quan trọng ở chat thế giới, admin đăng thêm trong mục quản trị Thông báo; nhóm người nhận được giữ như chuông hiện tại. Không tự gửi lại lịch sử cho người mới bật, không gửi lại khi sửa bản đã công bố. Không thêm email tự động trong tính năng này.

Tin nhắn riêng có nội dung push chung, không đưa nội dung trò chuyện lên màn hình khóa. Bấm thông báo mở trang chủ cùng chuông hoặc tab Tin nhắn riêng tương ứng. Quyền, chế độ Không làm phiền, mạng và cách trình duyệt chạy nền ảnh hưởng việc nhận; không cam kết giao đến thiết bị. API gửi thử chỉ xác nhận đã xếp hàng.

## Backend

`server/push-notifications.mjs` tạo bảng `push_settings`, `push_subscriptions`, `push_outbox` và trigger trên công bố thông báo/tin inbox mới. VAPID được tạo một lần và giữ trong SQLite auth volume; private key không được gửi tới web hoặc ghi log. Backup database phải giữ bảng này để không mất khóa. Không cần tài khoản dịch vụ push riêng. Thư viện `web-push` ký VAPID và mã hóa payload; endpoint chỉ nhận HTTPS của các nhà cung cấp trình duyệt được cho phép, có kiểm tra khóa và giới hạn body.

Subscription thuộc user và phiên đăng nhập cụ thể, tối đa 10 trình duyệt/tài khoản. Logout/xóa phiên tự cascade subscription và hàng đợi; phiên hết hạn hoặc tài khoản bị khóa không nhận push. Người chuyển tài khoản phải bấm bật lại; không tự gán quyền nhận cho tài khoản khác. Một lần bật trên máy tính không bật cho điện thoại.

Hàng đợi ghi cùng transaction của sự kiện nên giữ qua restart. Worker chạy mỗi 15 giây, tối đa 30 mục/lượt, có lease và retry tối đa 5 lần cho lỗi tạm thời, bỏ mục quá 24 giờ. Endpoint 404/410 bị xóa. Trước khi gửi kiểm tra lại session, role, audience, người nhận và trạng thái đã đọc/xóa. Giống các dịch vụ push, retry sau mất kết nối có thể tạo giao trùng; tag giúp gộp hiển thị. Không ghi nội dung, endpoint hoặc khóa vào log lỗi.

- `GET /api/push`: public VAPID key, yêu cầu đăng nhập.
- `POST /api/push/status`: trạng thái endpoint thuộc đúng user/session.
- `POST /api/push/subscription`: đăng ký endpoint; yêu cầu Origin cùng trang.
- `DELETE /api/push/subscription`: tắt endpoint thuộc tài khoản hiện tại.
- `POST /api/push/test`: xếp hàng gửi thử tới đúng endpoint của user/session hiện tại.

`public/push-sw.js` được phục vụ qua `/push-worker` (không có đuôi `.js`, tránh quy tắc cache tĩnh của proxy/CDN); đăng ký với `updateViaCache: none`. Worker chỉ nhận push và xử lý bấm thông báo, không chặn fetch hoặc cache web. Manifest và icon riêng hỗ trợ cài Home Screen. Nginx phục vụ service worker và manifest với no-cache, giữ nguyên bảo vệ bundle và API hiện tại.

## Kiểm thử

Node 24: `node --test server/push-notifications.test.mjs server/push-service-worker.test.mjs server/notifications.test.mjs server/inbox.test.mjs server/world-chat.test.mjs`.

UI: `npx playwright test tests/push-notifications.spec.ts --workers=1`.

Các kiểm thử dùng sender/API giả, không gửi thông báo tới học viên. Cần người dùng tự bật và dùng Gửi thử trên thiết bị thật để xác nhận giao nhận đầu cuối qua dịch vụ push/OS.

## Production 04/11/2026

Đã triển khai tại `https://duaedu.net`. Web/auth/SQL sandbox healthy; API health thành công. Hash module auth và service worker/manifest qua HTTPS khớp bản local; manifest trả `application/manifest+json`. Lượt kiểm tra đầu phát hiện CDN cache `/push-sw.js` 4 giờ dù origin no-cache; đã chuyển URL đăng ký sang `/push-worker` để tránh quy tắc cache file JS của proxy. Bốn UI tests chạy lại trên bundle production với API giả lập đều qua; không tạo subscription hoặc gửi thông báo thật khi kiểm thử.

Backend tests: 20 ca ở lượt tích hợp (push, service worker, thông báo, inbox, chat), sau khi bổ sung ca rate limit và chạy lại trên image phát hành có 9 ca push/service worker đều qua. Build TypeScript/Vite thành công. Thử migration trên snapshot production giữ nguyên số tài khoản, phiên, tiến độ và khóa ngoại hợp lệ; không xếp hàng lịch sử. Sau triển khai: 1 bộ khóa, 0 subscription, 0 mục chờ ở thời điểm kiểm tra; giữ mail Zoom tự động.

Image phát hành: `dua-datalab:web-push-20261104`, `dua-datalab-auth:web-push-20261104`. Quay lui: `dua-datalab:before-web-push-20261104`, `dua-datalab-auth:before-web-push-20261104`. Bản sao SQLite trong volume: `/data/before-web-push-20261104.sqlite` và `/data/after-web-push-20261104.sqlite` (bản sau có khóa VAPID, cần giữ bí mật). Quay lui image không cần khôi phục database hoặc xóa bảng mới.

Bản web cuối bổ sung `/push-worker`: HTTPS trả `application/javascript`, `Cache-Control: no-cache`, `cf-cache-status: DYNAMIC`, hash khớp source. Đã cài worker thật trong browser tạm (scope `/`) mà không yêu cầu quyền hoặc tạo subscription. Luồng bật/gửi thử/tắt được chạy lại trên bundle production cuối cùng và qua. Các bước này vẫn không thay thế phép thử giao nhận trên thiết bị thật đã được người dùng cấp quyền.

## Phục hồi quyền thông báo

Khi `requestPermission()` trả `default` (hộp xin quyền bị bỏ qua/thu gọn), giao diện cũ chỉ hiện “Bạn chưa cho phép…” nên không chỉ ra bước tiếp theo. Đã thêm hướng dẫn mở quyền theo Chrome/Edge, Firefox, Safari và iOS; nút “Kiểm tra quyền và bật lại” đọc quyền hiện tại, không gọi xin quyền lại nếu đã bị chặn hoặc đã cấp. Người dùng vẫn phải tự chọn Cho phép trong trình duyệt/OS; web không thể thay quyền này thay người dùng.

Trang nhúng trong iframe được hướng dẫn mở tab riêng thay vì gọi xin quyền trong iframe. Giới hạn chờ cho hộp quyền, đăng ký worker, worker sẵn sàng và đăng ký push để tránh nút “Đang bật…” chờ vô hạn. Không cập nhật trạng thái từ refresh khi đang bật để tránh ghi đè kết quả.

Đã phát hành bản phục hồi quyền lên production bằng image `dua-datalab:push-permission-20261104`; quay lui `dua-datalab:before-push-permission-20261104`. Chỉ đổi web, không đổi backend, khóa VAPID hoặc subscription. 7 UI tests local qua, gồm trạng thái `default`, `denied`, phục hồi sau khi cấp quyền và iframe. Các quyền trình duyệt trong test là giả lập; không thể tự đổi quyền trên thiết bị thật của người dùng.

## Hướng dẫn dành cho người mới

Giao diện mặc định đổi thành “Đừng bỏ lỡ tin nhắn”, giải thích lợi ích trong một câu và hướng dẫn “Bấm nút bên dưới, rồi chọn Cho phép”. Khi cần mở quyền thủ công, dùng hướng dẫn 3 màn ngắn (Bước 1/3, 2/3, 3/3), mỗi màn một việc và nút Tiếp theo/Quay lại. Chrome/Edge có hình minh họa thanh địa chỉ và dòng Thông báo → Cho phép; hình được ghi rõ là minh họa. Kết thúc bằng “Tôi đã cho phép”. Safari/iPhone dùng nội dung riêng theo đúng vị trí cài đặt. Không dồn tất cả trường hợp và thuật ngữ kỹ thuật lên một màn.

Giữ nguyên yêu cầu đồng ý của trình duyệt, đăng ký theo thiết bị và backend. Rút gọn lời nhắc thành công/lỗi; lỗi DOMException không hiển thị nguyên thông báo kỹ thuật tiếng Anh.

Bản hướng dẫn từng bước đã triển khai lên production: image `dua-datalab:push-simple-20261104`, quay lui `dua-datalab:before-push-simple-20261104`. Build thành công, 7 UI tests trên domain production với API giả lập đều qua. Đã xem ảnh màn bước 1 và bước 3 để xác nhận lời hướng dẫn ngắn, hình minh họa và nút bấm nằm trọn trong khung; web healthy. Không đổi backend hoặc dữ liệu đăng ký.
