# Lưu bài, ghi chú riêng và điều hướng đầu bài

Thanh công cụ dùng chung nằm ở đầu nội dung của lớp lý thuyết, thực hành và chứng chỉ đã ghi danh. Có Bài trước/Bài tiếp, vị trí bài, Lưu bài, Ghi chú và Bài đã lưu. Không hiển thị lại trong thẻ tiến độ ở sidebar. Trang lời mở đầu không có công cụ cho một bài cụ thể; đầu/cuối khóa khóa hướng không còn bài. Trong lúc chạy/chấm code, khóa các thao tác điều hướng này.

Lưu bài là đánh dấu để học lại, tách khỏi 5 sao đánh giá mức độ dễ hiểu. Bài đã lưu liệt kê các bài được đánh dấu hoặc có ghi chú trong lớp, 20 bài mỗi trang. Link đi thẳng về bài tương ứng. Ghi chú riêng tối đa 10.000 ký tự, chỉ người viết đọc được. Không chuyển ghi chú cho admin, không tạo notification. Form lưu theo yêu cầu; bản nháp được giữ theo user/course/lesson trên thiết bị và khôi phục nếu tải lại hoặc lỗi mạng.

`GET/PUT /api/learning/lesson-study` dùng SQLite `lesson_study`, khóa user/course/lesson. GET chỉ trả dữ liệu người đăng nhập; PUT kiểm tra quyền học, nguồn yêu cầu và revision. Bookmark và note cập nhật độc lập, tránh làm mất nội dung của nhau. Nếu sửa ở hai nơi, trả 409 và giữ bản nháp để đối chiếu bản đã lưu. Ghi chú/tình trạng lưu bài tồn tại độc lập với hoàn thành và XP.

Kiểm tra: `server/lesson-study.test.mjs`, `tests/lesson-study-tools.spec.ts`.

# Trò chơi

Thu hoạch tất cả đã có: chỉ lấy cây chín ở vườn đang mở. Bán tất cả thú cưng trưởng thành nằm trong cửa hàng, mục Động vật. Trước khi bán, hiển thị số lượng/tổng DUA và yêu cầu xác nhận. Gửi danh sách ID đã xác nhận, không lấy thú cưng vừa trưởng thành sau đó. Server kiểm tra toàn bộ trước khi bán trong transaction hiện có, dùng version chống xử lý lặp; giữ thú cưng còn bé và vật nuôi ở vườn khác. Đổi vườn sẽ đóng xác nhận cũ.

Kiểm tra: `server/garden-bulk-sale.test.mjs`, các trường hợp bulk sale/harvest trong `tests/garden.spec.ts`.
