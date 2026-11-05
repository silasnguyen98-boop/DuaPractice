# Python cơ bản — 158 bài cho người bắt đầu từ số 0

Đường dẫn `/practice/python`, course `practice/python`, miễn phí với tài khoản đã ghi danh. 8 bài làm quen mới đứng trước bộ 150 bài cũ. Giữ nguyên tất cả 150 ID cũ; không xóa bản nháp hay hoàn thành cũ. Danh mục XP được build lại để nhận diện 8 ID mới.

## Lộ trình và cách dẫn bài

17 nhóm: Làm quen; In kết quả và biến; Kiểu dữ liệu; Toán tử; List; Tuple/set; Chuỗi; Điều kiện; Nhập/xuất; Dict; Vòng lặp; Hàm có sẵn; Tự viết hàm; Comprehension; Lỗi; Thư viện/tệp; Tổng hợp.

8 bài đầu đi từ chạy một dòng, sửa nội dung, đọc dấu nháy, gán biến, phân biệt số/chữ đến tính từ biến và tự viết chương trình. `result` và `None` chỉ được giới thiệu ở bước 7, có giải thích riêng. Dữ liệu `input()` được mô phỏng bằng stdin, không bắt người mới đọc `input = lambda ...` trong ô code.

Chuyển hoán đổi/gán nhiều biến sang Tuple; chuyển bài dict.items và any/all có comprehension về sau vòng lặp/hàm; chuyển đọc hai số kết hợp split/int sang Tổng hợp. Mỗi bài có đề rõ, phần kiến thức, ví dụ, gợi ý mở dần từng bước. Lỗi thường gặp có giải thích tiếng Việt và phần xem traceback gốc. Các lớp Data Analyst, Thinking, Visualization dùng cơ chế chấm cũ và được giữ riêng.

## Chấm bài

`src/pythonBasicGrader.py` chạy trong cùng Pyodide 0.27.7 trên trình duyệt. Mỗi lần chấm dùng namespace mới và thư mục tạm riêng. Không so khớp code với lời giải.

135 bài có dữ liệu bổ sung: tiền/số lượng thay đổi, biên điều kiện, chuỗi rỗng, số âm, list rỗng/phần tử lặp, khóa dict có/không có, input mô phỏng, ngày qua cuối tháng và dữ liệu CSV/JSON khác. Các bài hàm có thêm lời gọi khác, kiểm tra return và mặc định an toàn. Các bài gán hằng đầu tiên vẫn được chấm theo đúng giá trị cụ thể của đề.

Bộ chấm dùng AST chỉ để thay khối khởi tạo các biến đầu vào được cung cấp bằng fixture khác; không thay biểu thức xử lý hoặc hoán đổi tính từ biến. Có thể bỏ khối khởi tạo và xử lý từ các biến được cung cấp. Các yêu cầu cú pháp chỉ áp dụng khi đó là kỹ năng được đề nêu: print, for/while, comprehension, try/finally và open cho bài tệp. Đây là kiểm tra học tập phía trình duyệt, không phải cơ chế chống gian lận bảo mật.

So sánh kết quả giữ phân biệt bool với số; tuple được chuẩn hóa sang list, dict không phụ thuộc thứ tự khóa. Phần hiển thị cũng kiểm tra đúng biến kết quả, cho phép in thêm các dòng debug trước kết quả cuối. Góp ý ở dữ liệu mẫu nêu kết quả mong đợi/thực tế; dữ liệu bổ sung nhắc người học tính từ đầu vào thay vì nhập hằng.

## Bảo trì và kiểm chứng

- Nội dung chính: `src/pythonBasicLessons.json`; kiểu và thứ tự nhóm: `src/lessons.ts`.
- Cập nhật lộ trình, giải thích, fixture từ nội dung: `python3 scripts/upgrade-python-basic.py` (có thể chạy lại; giữ ID và dựng lại metadata).
- Kiểm chứng CPython với đúng bộ chấm trình duyệt: `python3 scripts/check-python-basic.py`. Kiểm tra 158 lời giải, starter chưa hoàn thành, stub nhập sẵn kết quả và các cách xử lý hợp lệ không chép khối dữ liệu.
- Browser: `npx playwright test tests/python-basic.spec.ts`; có bài chạy toàn bộ 158 đáp án trong Pyodide thật, bài thử chép cứng, input mô phỏng, lỗi, desktop/mobile và khôi phục bản nháp cũ. Có thể đặt `PYODIDE_TEST_ASSETS` đến bản cache Pyodide 0.27.7 để dùng cùng engine qua route CDN mà không tải lại tài nguyên.
- API/XP: `node --test server/python-beginner-progression.test.mjs server/leaderboard.test.mjs server/ranking-period.test.mjs`.
- Chạy `npm run build` để đồng bộ danh mục; build cả web và auth khi triển khai.
