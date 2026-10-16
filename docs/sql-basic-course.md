# SQL Cơ bản — 120 bài thực hành

Nội dung thay thế hoàn toàn phần thực hành SQL cũ tại `/practice/sql`, gồm 120 mã bài mới dạng `sql-basic-<nhóm>-<số>`. Không còn nhóm Trung cấp/Marketing/HR trong thực hành. Các bài hướng dẫn chứng chỉ và phần lý thuyết SQL có dữ liệu riêng, không thuộc phạm vi thay thế.

| Nhóm | Bài |
| --- | ---: |
| SELECT & FROM | 10 |
| WHERE & Operators | 12 |
| LIKE & NULL | 8 |
| ORDER BY | 8 |
| String Functions | 10 |
| Numeric & Date Functions | 10 |
| CASE WHEN & NULL Handling | 10 |
| Aggregate Functions | 10 |
| GROUP BY & HAVING | 12 |
| JOIN Fundamentals | 12 |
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

Giữ khóa lưu tiến độ `practice/sql` nhưng dùng ID bài hoàn toàn mới. Mã bài cũ không tự hoàn thành bài mới. Link có lesson cũ mở bài hợp lệ gần nhất hoặc bài đầu. Không xóa lịch sử code/tiến độ trong database. Danh mục XP hiện tại chỉ tính 120 bài mới; XP từ các bài đã gỡ không còn thuộc danh mục tính điểm. Các khóa Python không đổi.

Build lại cả frontend và auth để đồng bộ danh mục `server/ranking-catalog.json`.

## Bảo trì và kiểm chứng

- Nội dung/fixture: `python3 scripts/generate-sql-basic.py` tạo `src/sqlBasicLessons.json`, `src/sqlBasicData.json`, `src/sqlLessons.ts`.
- Build/lint: `npm run build`, `npm run lint`.
- Engine, 120 đáp án × 4 fixture, starter chưa giải, kết quả kinh doanh đối chiếu độc lập, TOP lồng nhau, hàm ngày, JOIN và giao diện: `npx playwright test tests/sql-basic.spec.ts tests/practice-library.spec.ts`.
- API/XP (Node 22.13+ có node:sqlite, production Node 24): `node --test server/progress.test.mjs server/leaderboard.test.mjs server/ranking-period.test.mjs`.

Nguồn API đối chiếu: [SQLite SELECT/JOIN](https://www.sqlite.org/lang_select.html), [Microsoft DATEADD](https://learn.microsoft.com/en-us/sql/t-sql/functions/dateadd-transact-sql), [Microsoft DATEDIFF](https://learn.microsoft.com/en-us/sql/t-sql/functions/datediff-transact-sql). Nội dung bài và dataset được soạn riêng, không sao chép bài tập từ các nguồn này.
