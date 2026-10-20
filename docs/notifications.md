# Chuông thông báo

Chuông nằm cạnh menu tài khoản trên navbar và header admin. Thông báo chung hiển thị theo nhóm người nhận; thông báo duyệt ghi danh chỉ hiển thị cho đúng học viên được duyệt. Bản nháp không xuất hiện trên API công khai. Trang Cộng đồng có nút **Xem thông báo** để mở cùng chuông.

Admin vào `/admin?tab=notifications`, soạn tiêu đề (160 ký tự), nội dung (5.000 ký tự), link HTTP/HTTPS tùy chọn rồi **Lưu bản nháp** hoặc **Gửi cho mọi người**. Lỗi gửi giữ lại bản nháp để thử lại; gửi lại cùng thông báo đã công khai không tạo thêm thông báo. Nội dung là văn bản thuần. Chỉnh thông báo đã gửi cập nhật nội dung hiện có; không tăng lượt chưa đọc. Xóa cần xác nhận và gỡ thông báo khỏi chuông.

Chuông lấy cập nhật mỗi 30 giây khi trang hiển thị, khi quay lại cửa sổ và khi bấm mở. Nút **Đánh dấu tất cả đã đọc** lưu theo tài khoản trên server; khách lưu trên trình duyệt. Đọc trên tài khoản này không ảnh hưởng tài khoản khác. Đây là thông báo trong website, không cần quyền thông báo của trình duyệt.

SQLite thêm `notifications`, `notification_reads` và `notification_clock`. Đồng hồ công bố tăng đơn điệu để thông báo mới luôn chưa đọc, kể cả khi xóa thông báo cũ hoặc gửi bản nháp được tạo trước đó. Giữ nguyên dữ liệu tài khoản, ghi danh, tài nguyên và tiến độ. Sao lưu SQLite trước triển khai migration.

API công khai: `GET /api/notifications?page=1&seenAt=0`. `seenAt` chỉ áp dụng cho khách, không ghi đè dấu đọc của tài khoản đã đăng nhập. API đọc tài khoản: `POST /api/notifications/read`, kiểm tra session/origin, không nhận userId từ client. API admin: `GET/POST /api/admin/notifications`, `PATCH/DELETE /api/admin/notifications/:id`, `POST /api/admin/notifications/:id/publish`. Có phân trang 20 mục và nhật ký thao tác.

Kiểm thử: `server/notifications.test.mjs` (quyền, draft/public, idempotency, URL, read cursor, pagination, restart); `tests/notifications.spec.ts` (admin soạn/gửi/thử lại/sửa/xóa, badge, đọc theo tài khoản/khách, link, desktop/mobile).

Bảng chuông có tab Tất cả / Chưa đọc (`filter=unread` lọc trên server trước phân trang), nhóm Hôm nay / Hôm qua / Trước đó theo múi giờ Việt Nam. Bảng xem nhanh hiện tối đa 6 thông báo; Xem lịch sử thông báo mở danh sách đầy đủ và phân trang trong cùng bảng. Nội dung hiển thị trực tiếp, trạng thái chưa đọc có nền xanh và chấm xanh.

Admin chọn một nhóm người nhận: Tất cả / Free / VIP / Pro / Admin. Các thông báo cũ mặc định Tất cả qua migration thêm cột audience. API lấy nhóm từ role tài khoản trong database: guest → Free, student → Pro, admin → Admin; khách chưa đăng nhập chỉ xem Tất cả. VIP được dành sẵn cho tính năng hạng trả phí tương lai, hiện chưa có người nhận. Không cho phép query client đổi nhóm; danh sách, tổng số và số chưa đọc đều được lọc trước phân trang.

Số người đã đọc trong admin dựa trên bảng notification_views, khóa duy nhất (notification_id, user_id). Trình duyệt đăng nhập ghi nhận khi một phần thông báo xuất hiện trong bảng mở ít nhất 1 giây, tab đang hiển thị. Endpoint POST /api/notifications/:id/view yêu cầu session, same-origin và quyền xem đúng nhóm. Số đo chỉ trả về admin; không đếm khách, không suy diễn dữ liệu quá khứ từ read cursor, không tăng khi đánh dấu tất cả đã đọc. Xem thông báo không tự thay đổi trạng thái chưa đọc.

Admin có trường Nội dung nút CTA (tối đa 60 ký tự), lưu dưới cta_label trong SQLite và ctaLabel trên API. Để trống hoặc thông báo cũ mặc định Xem thêm. Chỉ hiển thị CTA khi có URL hợp lệ, kể cả trong lịch sử. Có thể cập nhật chữ CTA trên thông báo đã gửi mà không tạo lượt chưa đọc mới.

## Thông báo khi duyệt ghi danh

Khi admin chuyển ghi danh sang `approved`, hệ thống lưu một thông báo riêng “Ghi danh đã được duyệt”, nêu tên lớp và nút Vào học dẫn tới đúng route của lớp. Chỉ gửi khi trạng thái thực sự chuyển sang approved; bấm duyệt lại không gửi trùng. Khi chuyển chính sách lớp sang mở, các yêu cầu pending được tự duyệt cũng nhận thông báo riêng. Ghi danh vào lớp vốn mở không tạo thông báo duyệt.

Thông báo và cập nhật quyền học nằm trong cùng transaction: nếu không ghi được thông báo thì không duyệt dở dang. Cột `recipient_user_id` nullable tham chiếu users; dữ liệu thông báo cũ giữ nguyên. Lọc người nhận áp dụng cho danh sách, tổng số, chưa đọc và API ghi nhận lượt xem. Thông báo hệ thống riêng không xuất hiện trong trình soạn thông báo chung và không thể đổi thành thông báo công khai qua các API sửa/gửi lại/xóa thông báo chung.

Chuông làm mới khi mở, quay lại tab, có sự kiện cập nhật ghi danh và mỗi 30 giây khi tab hiển thị. Link nội bộ Vào học mở trong cùng tab; các link ngoài vẫn mở tab mới. Thông báo được tạo từ các lần duyệt sau triển khai, không gửi bù hàng loạt cho ghi danh đã duyệt trong quá khứ.

Kiểm thử bổ sung: `server/enrollment-notifications.test.mjs` kiểm tra riêng tư, idempotency, restart, migration và rollback; `tests/enrollment-notifications.spec.ts` kiểm tra badge, trạng thái đọc và vào lớp trên desktop/mobile.

## Thông báo chờ duyệt ghi danh

Khi tạo một ghi danh mới ở trạng thái pending, hệ thống tạo thông báo cá nhân “Đã nhận yêu cầu ghi danh” trong cùng transaction. Nội dung nêu tên lớp, hướng dẫn gửi tên lớp/email đã ghi danh và CTA Facebook của DUA Edu. Gửi lại hoặc bổ sung liên hệ cho cùng ghi danh pending không tạo bản sao. Không gửi bù cho yêu cầu cũ khi triển khai.

Frontend tự mở popup hướng dẫn sau phản hồi pending và làm mới chuông qua `datalab-notifications-changed`. Popup có tên lớp/email của người gửi. Các nơi từng hiển thị hướng dẫn dài chuyển thành nút “Hướng dẫn duyệt ghi danh” để mở lại popup. Ghi danh mở học ngay không bật popup chờ duyệt.

## Tự đánh dấu đã đọc theo từng thông báo

Với tài khoản đăng nhập, chuông dùng `POST /api/notifications/:id/view` khi một thông báo hiện trong khung ít nhất một giây (tab đang hiển thị), hoặc ngay khi nhấn vào thông báo/liên kết hay đưa focus vào. Badge và chấm chưa đọc cập nhật sau phản hồi thành công. API danh sách, bộ lọc chưa đọc và tổng chưa đọc tính cả các mục trong `notification_views`; không đẩy cursor đọc tất cả khi chỉ xem một mục. Các lượt xem đã lưu trước đây cũng được coi là đã đọc. Nút đánh dấu tất cả vẫn giữ nguyên; khách chưa đăng nhập tiếp tục dùng cursor cục bộ trên trình duyệt.
