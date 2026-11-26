# Mở lời giải bằng Plus hoặc DUA

- Free: lời giải ẩn; có thể mua quyền mở **một bài với 5.000 DUA**. Quyền mua gắn với tài khoản, dùng lại sau khi đăng nhập hoặc khởi động lại và không hết hạn cùng Plus.
- Một lần mua mở mọi phần lời giải trong cùng bài, kể cả ví dụ và bài tập tự kiểm tra. Không tự mở bài khác hoặc cấp quyền vào lớp chưa được ghi danh.
- Plus đang hiệu lực, Pro và admin xem trực tiếp, không trừ DUA. Việc mở bằng gói tài khoản không được chuyển thành quyền mua vĩnh viễn miễn phí.
- Nút mua ghi rõ số DUA và cần người học chọn mua. Server kiểm tra phiên, quyền học, số dư và phần đã mua trước khi trừ. Entitlement, số dư, phiên bản ví và lịch sử chi được lưu trong cùng transaction; thử lại không bị trừ thêm.
- Áp dụng cho Python/SQL thực hành, Excel, Google Sheets, DA101, thống kê, toán ứng dụng, ví dụ tính từng bước ML, CV/portfolio, phỏng vấn và phần tự kiểm tra của các khóa kiến thức ngành.

## Dữ liệu và API

`scripts/build-answer-catalog.mjs` được gọi trong `npm run build`, tạo:

- `server/answer-content-catalog.json`: nguồn đầy đủ cho server, gồm các cập nhật nội dung bài học khi trả lời yêu cầu.
- `server/public-answer-modules.json`: các module công khai đã loại phần lời giải; Vite chỉ đưa bản này vào ứng dụng. Mã đáp án Python/SQL, kết quả ví dụ, phần lời giải bằng chữ và các bước phân tích được tải qua API khi có quyền.

`GET /api/learning/answers?course=…&lesson=…` kiểm tra quyền; tài khoản chưa mở không nhận trường `content`. `POST /api/learning/answers` nhận `{course,lesson,confirmed:true}` để mua. Giá do server ấn định. Bảng `answer_unlocks` có khóa `(user_id,course,lesson)`.

Không để đường API chỉnh sửa bài học làm lộ phần đáp án cho người học. Bản sửa lời giải vẫn được áp dụng cho nội dung có quyền mở. Người quản trị tiếp tục chỉnh sửa trong trang quản trị.

Chấm SQL cơ bản dùng kết quả kỳ vọng đã tính sẵn từ các bộ dữ liệu thử, không gửi mã SQL lời giải. Chấm toán ứng dụng dùng `POST /api/learning/answer-check`, chỉ trả đúng/sai, không trả đáp án số hoặc kết luận đúng. Python tiếp tục dùng các bộ kiểm thử, không cần tải mã lời giải. Các ví dụ giảng dạy, đề bài, dữ liệu và gợi ý học tập thông thường được giữ nguyên.

## Local preview

```sh
npm run build
node scripts/preview-answers-local.mjs
```

Dùng Node 24. Mở `http://localhost:4177/practice/sql`. Thanh **LOCAL DEMO** đổi giữa Free, Plus, Pro và Free không đủ DUA; có liên kết SQL, Excel, thống kê. Tất cả tài khoản, số dư và lịch sử nằm trong database bộ nhớ; không dùng dữ liệu production hoặc gửi email. Khởi động lại để reset giao dịch demo.

```sh
node --test server/answer-access.test.mjs
node node_modules/@playwright/test/cli.js test --config playwright.answers.config.ts
```

Kiểm thử trình duyệt dùng server riêng ở cổng 4178.
