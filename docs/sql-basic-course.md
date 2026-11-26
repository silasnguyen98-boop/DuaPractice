# SQL Cơ bản — 128 bài thực hành

Nội dung thay thế hoàn toàn phần thực hành SQL cũ tại `/practice/sql`, gồm 128 mã bài dạng `sql-basic-<nhóm>-<số>`. Không còn nhóm Trung cấp/Marketing/HR trong thực hành. Các bài hướng dẫn chứng chỉ và phần lý thuyết SQL có dữ liệu riêng, không thuộc phạm vi thay thế.

| Nhóm | Bài |
| --- | ---: |
| Làm quen từ số 0 | 8 |
| SELECT & FROM | 8 |
| WHERE & Operators | 12 |
| LIKE & NULL | 8 |
| ORDER BY | 9 |
| String Functions | 10 |
| Numeric & Date Functions | 10 |
| CASE WHEN & NULL Handling | 11 |
| Aggregate Functions | 10 |
| GROUP BY & HAVING | 11 |
| JOIN Fundamentals | 13 |
| Subquery Basics | 8 |
| Mixed SQL Practice | 10 |

## Dữ liệu và chấm bài

Dùng dữ liệu bán hàng mô phỏng: Customers, Orders, Products, OrderItems, Regions. Mỗi bài chỉ hiển thị và tạo các bảng cần dùng. Revenue, Price, Cost, UnitPrice theo VND; Discount là tỷ lệ. Revenue là doanh thu ở mức đầu đơn, không tự trừ Discount thêm lần nữa. Các bài doanh thu Paid nêu rõ trạng thái. "Chưa từng đặt/mua hàng" ở bài không có bất kỳ Orders nào được diễn giải rõ, bao gồm Cancelled/Pending là đã có đơn.

Mỗi bài có đề, mục tiêu nhóm, gợi ý, mã mẫu và lời giải chạy được. Chấm trên 4 fixture: mẫu, dữ liệu thay đổi có đồng hạng/NULL/nhiều chi tiết, không có Orders/OrderItems, và tất cả bảng rỗng. Kiểm tra đúng tên/thứ tự cột và toàn bộ dòng, giữ số lần lặp; chỉ yêu cầu thứ tự khi đề đã nêu. Không so khớp code với lời giải.

Có ID khách không khớp, CustomerID NULL và khu vực không có khách để luyện LEFT/RIGHT/FULL JOIN. Các dòng này là dữ liệu đối soát có chủ đích; lab không áp foreign key. Fixture khác thay ID, giá trị, thêm giá 0 và ngày cuối tháng để tránh lời giải hardcode hoặc nhầm SUM đầu đơn sau JOIN.

## Phạm vi cú pháp

Engine vẫn là SQLite từ sql.js. Khóa có lớp tương thích giới hạn với một số cú pháp SQL Server được yêu cầu:

- TOP n, TOP (n), DISTINCT TOP n chuyển thành LIMIT theo phạm vi SELECT, hỗ trợ truy vấn lồng nhau. Số nguyên 0–100000. Không hỗ trợ TOP PERCENT, WITH TIES, TOP cùng LIMIT hoặc UNION/INTERSECT/EXCEPT cùng cấp.
- LEFT/RIGHT là hàm lấy ký tự, riêng từ khóa JOIN giữ nguyên. Độ dài không âm; RIGHT(...,0) là chuỗi rỗng. Lấy theo Unicode code point.
- CONCAT hỗ trợ 2–8 đối số, NULL xem như chuỗi rỗng. ISNULL hỗ trợ hai đối số. COALESCE và NULLIF là hàm native SQLite.
- YEAR/MONTH, DATEADD/DATEDIFF dùng ngày hợp lệ YYYY-MM-DD, năm 1000–9999, phần ngày day/month/year. DATEADD kẹp về ngày cuối tháng nếu ngày đích không tồn tại. DATEDIFF đếm ranh giới lịch, kể cả chiều âm. Khóa không hỗ trợ time/datetime, timezone hoặc toàn bộ API SQL Server.
- ROUND, ABS, SUBSTRING (vị trí dương), TRIM, REPLACE, LOWER/UPPER, LENGTH dùng SQLite. LOWER/UPPER và LIKE theo hành vi ASCII mặc định SQLite; không mô phỏng collation SQL Server.

Bộ chuyển dùng token, giữ chuỗi literal, quoted identifier và comment. Không thay thế từ khóa bên trong giá trị chuỗi. Engine hỗ trợ RIGHT/FULL OUTER JOIN native; không đảo bảng bằng regex. Chỉ cho truy vấn đọc, database tái tạo mỗi lần chạy và mỗi fixture; cấm sửa dữ liệu bằng PRAGMA query_only.

## Tiến độ và XP

Giữ khóa lưu tiến độ `practice/sql` nhưng dùng ID bài hoàn toàn mới. Mã bài cũ không tự hoàn thành bài mới. Link có lesson cũ mở bài hợp lệ gần nhất hoặc bài đầu. Không xóa lịch sử code/tiến độ trong database. Danh mục XP hiện tại tính 128 bài hiện tại; XP từ các bài đã gỡ không còn thuộc danh mục tính điểm. Các khóa Python không đổi.

Build lại cả frontend và auth để đồng bộ danh mục `server/ranking-catalog.json`.

## Bảo trì và kiểm chứng

- Nội dung/fixture: `python3 scripts/generate-sql-basic.py` tạo `src/sqlBasicLessons.json`, `src/sqlBasicData.json`, `src/sqlLessons.ts`.
- Build/lint: `npm run build`, `npm run lint`.
- Engine, 128 đáp án × 4 fixture, starter chưa giải, kết quả kinh doanh đối chiếu độc lập, TOP lồng nhau, hàm ngày, JOIN và giao diện: `npx playwright test tests/sql-basic.spec.ts tests/practice-library.spec.ts`.
- API/XP (Node 22.13+ có node:sqlite, production Node 24): `node --test server/progress.test.mjs server/leaderboard.test.mjs server/ranking-period.test.mjs`.

Nguồn API đối chiếu: [SQLite SELECT/JOIN](https://www.sqlite.org/lang_select.html), [Microsoft DATEADD](https://learn.microsoft.com/en-us/sql/t-sql/functions/dateadd-transact-sql), [Microsoft DATEDIFF](https://learn.microsoft.com/en-us/sql/t-sql/functions/datediff-transact-sql). Nội dung bài và dataset được soạn riêng, không sao chép bài tập từ các nguồn này.

## Cập nhật cho người bắt đầu từ số 0 — 27/10/2026

Thêm 8 bài `sql-basic-intro-01` đến `08`: đọc bảng/dòng/cột, chọn một cột, thêm cột, đổi bảng, sửa cột bị nhầm và tự viết truy vấn. Mỗi bài có giải thích ngắn, ví dụ, mã khởi đầu chạy được nhưng chưa giải xong bài. Hướng dẫn không yêu cầu cài phần mềm.

Giữ nguyên ID, lời giải, dữ liệu và điều kiện chấm của 120 bài cũ để bảo toàn tiến độ. Chuyển hai bài TOP ở SELECT vào phần sắp xếp; chuyển sắp xếp dùng CASE về phần CASE; chuyển tổng doanh thu theo khu vực dùng JOIN về phần JOIN. Tổng cộng 13 nhóm, 128 bài. Tên và số thứ tự hiển thị được cập nhật; link theo ID cũ vẫn dùng được.

Mỗi bài có phần “Hiểu trước khi viết”, ví dụ cú pháp và hướng dẫn theo hàm thực sự dùng trong bài. Mã khởi đầu đọc một cột từ bảng nguồn thay cho SELECT 1; bản nháp đã lưu vẫn được ưu tiên. Chạy build catalog trước khi build cả web và auth để API nhận diện 8 ID mới và tính XP cho các bài hoàn thành mới.

Nội dung nhập môn nằm ở `scripts/sql-basic-beginner-content.py`, được generator chính gọi trước khi xuất JSON/TypeScript. Khi đổi bài, chạy lại kiểm thử đáp án trên cả 4 fixture và kiểm tra starter chưa được chấm hoàn thành.

## Hướng dẫn gọn trên nền trắng - bản local 05/11/2026

Tab Hướng dẫn của Thực chiến SQL cơ bản chỉ giữ “Gợi ý cho bài này” và “Cú pháp cần dùng”. Bỏ mục “Cách đọc một câu lệnh SQL”, khối “Cách bắt đầu” và các phần giải thích/ví dụ chung lặp theo chương. `sqlBasicGuidance.ts` chọn cú pháp thực sự dùng trong từng bài, tránh liệt kê các hàm chưa liên quan; gợi ý nhập môn, sắp xếp, xử lý chữ và số/ngày được diễn đạt lại theo thao tác cụ thể.

`SqlBasicHints.css` tạo nền trắng, chữ tối cả ở light/dark mode, chỉ áp dụng vùng hướng dẫn lớp SQL cơ bản. Không đổi giao diện SQL nâng cao, trình soạn code, đề bài, đáp án hoặc bộ chấm. Kiểm thử `tests/sql-basic-guidance.spec.ts` bao phủ nội dung 128 bài, các bài đại diện ở hai theme và hai kích thước màn hình. Bản xem thử dùng web local cổng 4174; chưa triển khai production.

## Phát hành hướng dẫn nền trắng - 05/11/2026

Đã đưa riêng bản hướng dẫn SQL lên `https://duaedu.net`, image `dua-datalab:sql-guide-white-20261105`; quay lui bằng `dua-datalab:before-sql-guide-white-20261105`. Chỉ cập nhật service web. Backend và dữ liệu giữ nguyên.

Context phát hành riêng tại `/tmp/dua-sql-guide-release-20261105` giữ AdminPage, AdminWorkspace và adminActivityModel của bản production trước thay đổi đăng ký. Bản admin Đăng ký mới tiếp tục nằm ở local, không thuộc lần phát hành này. Bản nguồn hiện tại vẫn chứa các thay đổi admin local, nên không build toàn bộ workspace lên production nếu chưa duyệt chúng.

Build thành công. Năm kiểm thử hướng dẫn chạy trên đúng image phát hành đã đạt: nội dung 128 bài, giao diện sáng/tối, desktop/mobile. Đã xác nhận admin trong image giữ bố cục cũ. Sau cập nhật web healthy, health/API health trả thành công, CSS SQL qua HTTPS có hash khớp image và chứa quy tắc nền trắng; backend không khởi động lại. Kiểm thử giao diện image dùng API giả lập, không tạo dữ liệu thử trên production.

Lần phát hành `admin-complete-20261105` sau đó đã được duyệt đưa toàn bộ code ứng dụng mới lên production, bao gồm admin Đăng ký. Hướng dẫn SQL nền trắng vẫn được giữ trong bản đầy đủ này; xem `docs/admin-registrations.md` để biết image, bản quay lui và xác nhận sau triển khai. Lưu ý loại trừ admin ở lần phát hành trước không còn áp dụng cho bản này.
