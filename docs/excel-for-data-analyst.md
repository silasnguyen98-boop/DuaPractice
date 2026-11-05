# Excel for Data Analyst

Nguồn nội dung: `docs/Script series Excel (1).docx` (25 bài), không phải bản `Script series Excel.docx` chỉ có bài phân số.

- Khóa học: `theory/excel`; URL `/theory/excel`; bài `excel-01` đến `excel-25`.
- Bốn chuyên mục: nền tảng (01–06), làm sạch và công thức (07–14), Pivot Table và báo cáo (15–21), Power Query và kết nối (22–25).
- Giữ heading, danh sách và 16 ảnh nhúng từ tài liệu; bỏ các dòng yêu cầu chèn ảnh chưa có hình.
- Mỗi bài có bài tập, kết quả đối chiếu, tiến độ và hỗ trợ chỉnh nội dung từ trang admin như các khóa tự học khác.
- Có minh họa tương tác cho định dạng phân số và dashboard bằng danh sách chọn.

## Biên tập kỹ thuật

`src/excelLessons.json` được tạo bằng `python3 scripts/import-excel-series.py`; thay đổi biên tập nằm trong `scripts/excel-series-edits.json` để lần nhập lại không làm mất sửa chữa.

Các điểm đã sửa: tham chiếu VLOOKUP bị mất dấu `$` và tên cột; định dạng thu nhỏ theo triệu; nhận diện phân số thành ngày; phân biệt trùng nội bộ với trùng giữa hai danh sách; COUNT/COUNTA và AVERAGE thay cho ví dụ SQL trong bài tổng hợp. Bài SQLite dùng Power Query ODBC. Hai bài Power BI dùng Desktop → report → publish/pin, thay cho quy trình upload workbook local đã cũ. Nguồn kiểm tra Microsoft được lưu cùng nội dung bài.

## File thực hành

Tạo lại bằng `python3 scripts/build-excel-practice.py`:

- `public/downloads/excel-data-analyst-practice.xlsx`: Readme, Sales, Products, Monthly, Fractions; ba Excel Table nguồn.
- `public/downloads/excel-data-analyst.db`: SQLite tương ứng cho bài 23; chỉ có dữ liệu giả lập.

Sales có 6 dòng; doanh thu Bắc 600, Nam 1050, tổng 1650 VND. Bảng Products có 3 khóa duy nhất. Workbook có ngày Excel thật và các ví dụ phân số với công thức cùng kết quả được lưu để đối chiếu.

`node scripts/build-ranking-catalog.mjs` cập nhật catalog ghi danh, thư viện, XP và bài học chỉnh sửa được. Lệnh build chuẩn đã chạy bước này.

## Kiểm tra

- `node --test server/excel-course.test.mjs` (Node hỗ trợ `node:sqlite`).
- `npx playwright test tests/excel.spec.ts`.
- `npm run build`.

## Ảnh chụp giao diện và cách đọc

Mỗi bài có mục tiêu ngắn, phần mở đầu dễ đọc và một mục thao tác chính gồm ba bước được đánh số. Đã bỏ toàn bộ 37 hình SVG mô phỏng và thay bằng 42 ảnh chụp giao diện thật từ Microsoft Support, Microsoft Learn và Excel Easy. Giữ nguyên 16 ảnh nhúng của tài liệu gốc. Ảnh nguồn được lưu nguyên byte, không vẽ lại hoặc đổi màu; chú thích tiếng Việt giải thích thao tác và nêu rõ dữ liệu trong ảnh là ví dụ của nguồn.

Danh sách ảnh, URL bài gốc, URL ảnh gốc và checksum nằm trong `scripts/excel-screenshots.json`. `python3 scripts/fetch-excel-screenshots.py` kiểm tra hoặc khôi phục đúng ảnh gốc; nếu nguồn đổi checksum cần xem lại trước khi thay. Bản build dùng file ảnh đã có trong `public/images/excel/screenshots`, không tải ảnh từ ngoài khi người học mở bài.

Người học có thể mở ảnh, tăng/giảm cỡ từ 50% đến 300%, kéo ngang và đóng bằng Esc. Ảnh nhỏ giữ kích thước gốc khi mới mở để tránh làm mờ; nút + cho phép đọc lớn hơn khi cần. Nguồn ảnh được lưu trong manifest nội bộ; giao diện bài học chỉ hiển thị chú thích thao tác, không hiển thị dòng nguồn dưới ảnh.

Phần mở đầu, mục tiêu, bước thao tác và vị trí chèn ảnh nằm trong `scripts/excel-series-edits.json` qua `goals`, `sectionEdits`, `illustrations`. Chạy `python3 scripts/import-excel-series.py` rồi `node scripts/build-ranking-catalog.mjs` để đồng bộ; nhập lại không mất các sửa đổi này.

Nguồn tiêu biểu: [VLOOKUP · Microsoft Support](https://support.microsoft.com/en-us/excel/functions/vlookup-function), [Merge trong Excel · Microsoft Support](https://support.microsoft.com/en-us/excel/merge-queries-power-query), [ODBC · Microsoft Learn](https://learn.microsoft.com/en-us/power-query/connectors/odbc), [di chuyển cột · Excel Easy](https://www.excel-easy.com/examples/move-columns.html). Các ảnh có thể dùng phiên bản hoặc ngôn ngữ giao diện khác; đọc chú thích và đối chiếu tên menu tương ứng.
