# Học theo lộ trình

`/roadmap` chọn lộ trình; `?track=sql` và `?track=python` hiển thị từng level gồm các thẻ lớp nối bằng mũi tên. Desktop xếp ngang, điện thoại xếp dọc. Bản đồ Data Analyst cũ giữ tại `?track=data-analyst`.

SQL có ba chặng: Học nền tảng (tự học → thực hành → hướng dẫn thi chứng chỉ), Học nâng cao (tự học → thực hành → chứng chỉ nâng cao), Học thực chiến (SQL Product → Marketing → Retail Banking). Python cũng chia nền tảng, nâng cao, thực chiến từ các lớp hiện có; không tạo chứng chỉ Python chưa có.

Tên lớp, nội dung, quyền truy cập và tiến độ lấy từ thư viện hiện có. Tiến độ lọc bài hợp lệ, không đếm trùng. Tiến độ chứng chỉ chỉ phản ánh bài ôn tập, không xác nhận đã vượt qua kỳ thi bên ngoài. Không tự ghi danh, khóa level, cấp quyền hoặc phát thưởng.

## Quản trị

`/admin?tab=learning-paths` cho phép thêm, sửa, xóa, ẩn/hiện lộ trình; thêm và sắp xếp level; chọn loại ô và lớp có sẵn; sắp xếp các ô. Thứ tự ô quyết định hướng đi của mũi tên. Lộ trình mới mặc định ẩn.

API `GET /api/learning/paths` trả cấu hình công khai đã lọc lớp ẩn/admin/upcoming. API quản trị `/api/admin/learning-paths` yêu cầu tài khoản admin kiểm tra từ DB, bảo vệ cùng origin khi ghi, kiểm tra tài nguyên và cấu trúc, chống ghi đè bằng revision, ghi audit tạo/sửa/xóa.

Cấu hình lưu SQLite trong `learning_paths`. `server/learning-path-defaults.json` chỉ được seed lần đầu qua migration marker, không tái tạo lộ trình admin đã xóa. Kiểm thử backend kiểm tra khởi động lại, phân quyền, xung đột và dữ liệu không hợp lệ.

## Local preview

Build bằng `npm run build`, dùng Node 24+ chạy `node scripts/preview-learning-paths-local.mjs`. Mặc định bind loopback cổng 4186; SQLite RAM chỉ dùng cho preview, khởi động lại xóa thay đổi thử.

Link tạm: https://measurements-girls-susan-sims.trycloudflare.com/roadmap?preview=student

Quản trị thử: https://measurements-girls-susan-sims.trycloudflare.com/admin?tab=learning-paths&preview=admin

`preview=free`, `preview=student`, `preview=admin` chọn tài khoản giả và được lưu cookie trong preview. Không đăng nhập hay ghi vào production. Phiên bản này chưa triển khai production.

Giao diện chọn lộ trình ngày 17/11: thẻ theo kích thước thư viện (ba cột desktop, một cột điện thoại), dùng CourseCoverGraphic cùng phong cách lớp Tự học; điểm khác là đường nối ba mốc trên bìa và tên ba chặng dưới mô tả. Tiêu đề và khoảng cách trang được thu gọn.

Số người tham gia hiển thị trên thẻ và đầu trang chi tiết: đếm DISTINCT user_id có ít nhất một ghi danh approved trong các lớp đang hiển thị của lộ trình. Không tính admin, tài khoản vô hiệu hóa, ghi danh pending/rejected; không nhân số người theo số lớp. Đây là số người đã ghi danh các lớp thuộc lộ trình, không phải số người đăng ký một chương trình riêng hay đang online. Preview RAM hiển thị số liệu thử, không lấy số thật production.

Cụm avatar dùng chung CourseParticipants với Tự học: tối đa ba ảnh HTTPS hợp lệ, chồng ảnh, ẩn ảnh lỗi và fallback biểu tượng khi không có ảnh. Mỗi thẻ lớp lấy số người/ảnh từ publicCourseCommunity hiện có. Lộ trình lấy ảnh từ người đã ghi danh các lớp hiển thị, gom theo người trước khi chọn ba ảnh; không trả email hay ID tài khoản.

Thiết kế theo mẫu Tự học: cả thẻ lộ trình và thẻ lớp dùng ảnh nhỏ bên trái, tên/mô tả/tiến độ bên phải; chân thẻ riêng chứa avatar và nút học. Mũi tên giữa các lớp được giữ lại. Hỗ trợ sáng/tối trên trang lộ trình mới; bản đồ Data Analyst cũ không đổi chế độ hiển thị.

Thẻ ngoài bỏ hàng LV1/LV2/LV3, dùng nút màu cam ở chân thẻ để phân biệt với nút học của từng lớp. Các level bên trong lộ trình được giữ nguyên.

Tiến độ và bản nháp dùng chung LearningProgress theo course/lesson, không có bản sao theo lộ trình. Nút tiếp tục ưu tiên bài hợp lệ được cập nhật gần nhất nếu chưa hoàn thành, đồng nhất với thư viện; nếu bài gần nhất đã xong thì chọn bài chưa xong đầu tiên. Đã xác minh local theo cả hai chiều (thư viện → lộ trình 4/36, lộ trình → thư viện 5/36, tải lại vẫn 5/36) và kiểm thử bài đang dở ở giữa lớp.
