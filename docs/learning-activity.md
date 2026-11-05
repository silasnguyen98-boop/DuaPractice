# Thông báo hoạt động học tập

Thư viện `/theory` và `/practice` hiển thị thông báo nhỏ cho mọi người xem, kể cả khách chưa đăng nhập. Dữ liệu lấy từ `/api/learning/activity`: ghi danh mới và hoàn thành toàn bộ bài hợp lệ trong một khóa. Không tạo sự kiện từ số người tham gia hiển thị, không nhập lại hoạt động lịch sử và không phát lại khi người dùng lưu tiến độ đã hoàn thành.

Bảng `learning_activity` lưu mỗi loại hoạt động một lần cho mỗi người/khóa. Chỉ khóa công khai đang hiển thị và người dùng không bị vô hiệu hóa mới được xuất hiện. API trả tên hiển thị, ảnh, tên khóa, đường dẫn và thời gian; không trả email, điện thoại hoặc ID nội bộ. Ghi danh chờ duyệt cũng là đăng ký thật; thông báo không khẳng định đã được duyệt. Khóa hoàn thành phải có đủ các bài trong ranking catalog.

Client kiểm tra mỗi 20 giây khi tab đang hiện. Chỉ lấy hoạt động trong 10 phút gần nhất, giữ cursor trong sessionStorage để không phát lại khi tải trang. Mỗi thông báo hiện 7 giây, nghỉ 20 giây; tối đa 5 thông báo trong một phiên tab. Tạm dừng khi tab ẩn hoặc đang mở dialog. Khi người xem rê chuột hoặc dùng bàn phím vào thông báo, không tự đóng giữa lúc tương tác. Có nút đóng. Không có dữ liệu thật hoặc mất kết nối thì không hiện thông báo.

Kiểm tra: Node 24 `node --test server/learning-activity.test.mjs server/class-enrollments.test.mjs`; Playwright `tests/learning-activity.spec.ts` kiểm tra khách, hai loại sự kiện, tự ẩn, đóng, chống phát lại, trường hợp không có sự kiện và vị trí trên desktop/mobile.
