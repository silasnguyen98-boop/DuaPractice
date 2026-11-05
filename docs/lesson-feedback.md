# Đánh giá mức độ dễ hiểu của bài tự học

Áp dụng các bài `theory/`, qua component dùng chung `TheoryProgress`. Hoàn thành ghi tiến độ trước, giữ nguyên bài hiện tại và hiện khung đánh giá 1-5 sao. Người học có thể góp ý tối đa 2.000 ký tự, chọn lý do khi đánh giá 1-3 sao, bấm “Gửi & sang bài tiếp” hoặc “Bỏ qua” để học tiếp. Chỉ chuyển bài khi gửi thành công; nếu lỗi thì giữ nguyên nội dung đang góp ý. Bài cuối dùng nút “Gửi đánh giá”. Đánh giá là tùy chọn, không ảnh hưởng hoàn thành hay XP. Không dùng popup. Bài cuối không tự chuyển trang. Người đã đánh giá có thể sửa; bỏ qua được nhớ trong phiên trình duyệt và có nút mở lại.

`GET/POST /api/learning/lesson-feedback` chỉ đọc/ghi đánh giá của người đang đăng nhập. POST xác nhận mã khóa/bài thuộc danh mục tự học và tiến độ đã hoàn thành trên server. Tiến độ chưa đồng bộ trả 409, giữ bản nháp của form để gửi lại. Mỗi user/course/lesson có một bản ghi duy nhất trong SQLite `lesson_feedback`; thay đổi đưa trạng thái về `new`.

Admin mở `/admin?tab=lesson-feedback`. `GET /api/admin/lesson-feedback` có phân trang 20 dòng, lọc `status=new|resolved`, `course`, `low=true` (1-3 sao), điểm trung bình theo bộ lọc. `PATCH` cập nhật trạng thái và ghi người/thời điểm xử lý. Nội dung hiển thị dưới dạng văn bản; chỉ admin được đọc danh sách và xử lý.

Chỉ lần đầu một đánh giá có góp ý bằng chữ hoặc tag `Lỗi kỹ thuật` mới tạo thông báo audience admin. Đánh giá chỉ có sao, hoặc lý do khác không kèm chữ, chỉ nằm trong dashboard. Không tạo tin nhắn riêng; sửa đi sửa lại không tạo thêm thông báo. Các thông báo gửi theo cơ chế notification/push hiện có.

Kiểm tra: `server/lesson-feedback.test.mjs` (Node 24) và `tests/lesson-feedback.spec.ts` (Playwright). Cần cập nhật cả frontend và backend khi triển khai; bảng được tạo tự động khi auth server khởi động.
