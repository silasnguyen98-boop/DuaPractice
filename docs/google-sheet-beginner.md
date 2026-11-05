# Google Sheet cho Data Analyst (Cơ bản)

Khóa `theory/google-sheets` vẫn giữ 14 lesson ID `sheets-01`–`sheets-14`, URL và tiến độ hiện có. Chỉ đổi tên khóa và biên tập lại phần học cho người mới.

Nội dung chính trong `src/sheetsBeginnerLessons.json`; dữ liệu mẫu và kiểu bài trong `src/sheetsLessons.ts`. Bài 1 dùng ba số tự nhập và SUM; bài 2 mới bắt đầu file 6 đơn Orders và Products. Công thức mẫu dùng vùng 2–7, đơn vị nghìn đồng, tên hàm tiếng Anh và dấu phẩy. Cột revenue dùng IF từng dòng và kéo xuống; tháng dùng DATE/YEAR/MONTH từng dòng. Bộ mẫu gốc không đổi.

Mỗi bài có mục tiêu, điều cần chuẩn bị, phần giải thích ngắn, bước thao tác khi cần và kết quả đối chiếu. Kiến thức mở rộng được gắn `optional` và đặt trong details mặc định đóng: ARRAYFORMULA, INDEX MATCH/XLOOKUP, QUERY tổng hợp, nhiều điều kiện và xử lý báo cáo chưa có đơn. Không đòi SQL ở bài QUERY nhập môn.

`SheetsWalkthrough.tsx` có 14 ví dụ tương ứng với lộ trình mới; bài đầu là SUM, tra cứu dùng VLOOKUP trước, thống kê lọc riêng rồi mới AVERAGE. Hướng dẫn nhập CSV được đặt trong phần chuẩn bị có thể thu gọn; mặc định mở ở bài 2.

Catalog được tạo lại bằng script build hiện có. Migration metadata thư viện chỉ đổi tên/mô tả mặc định đã biết, giữ nội dung tùy chỉnh của admin, ghi danh và tiến độ.

Kiểm tra: `server/sheets-beginner.test.mjs`, `tests/sheets-beginner.spec.ts`, `npm run build`.
