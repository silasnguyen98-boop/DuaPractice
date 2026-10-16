# SQL nâng cao — 120 bài T-SQL native

Khóa `/practice/sql-advanced` độc lập với SQL Cơ bản. 120 bài được chạy trên **SQL Server Express 2022 thật**, qua API dành cho student/admin. Không chuyển các cú pháp nâng cao thành SQLite hoặc chỉ hiển thị code không chạy được.

| Nhóm | Số bài |
| --- | ---: |
| Advanced JOIN | 10 |
| Advanced Subquery | 10 |
| Common Table Expressions | 10 |
| Window Functions | 12 |
| Advanced Window Functions | 12 |
| Advanced Aggregation | 10 |
| PIVOT & UNPIVOT | 8 |
| Temporary Tables & Variables | 10 |
| Stored Procedure & Functions | 12 |
| Control Flow & Transactions | 10 |
| Dynamic SQL & Performance | 8 |
| Advanced SQL Practice | 8 |

## Nội dung và dữ liệu

Dùng dữ liệu bán hàng mô phỏng từ SQL Cơ bản, thêm Employees, MonthlySales, ProductQuarter, Accounts và Inventory. Có tình huống đồng hạng, tháng bị thiếu, dòng NULL, cây nhân viên và tháng liên tiếp. Ba fixture: mẫu; giá trị/thứ tự thay đổi và đồng hạng; không có phát sinh nhưng vẫn giữ tài khoản/tồn kho để kiểm tra transaction.

Bài nêu rõ quy tắc xếp hạng, khóa phụ, frame ROWS, tháng hiện hữu so với tháng lịch và mức tổng hợp trước JOIN. Lời giải dùng APPLY, recursive CTE, ROLLUP/CUBE/GROUPING SETS, PIVOT/UNPIVOT, #temp, table variable, DECLARE/SET, procedure/UDF, TRY CATCH, transaction, sp_executesql, index và STATISTICS XML native.

Chấm bảng kết quả cuối theo toàn bộ dòng và đúng tên/thứ tự cột. Với bài tạo đối tượng, kiểm tra sys.objects và gọi lại đối tượng với tham số kiểm chứng. Với transaction, kiểm tra dữ liệu sau script và yêu cầu @@TRANCOUNT=0. Với index, kiểm tra key/included columns thực tế. Với plan, yêu cầu XML do SQL Server tạo; giao diện hiển thị toán tử, đối tượng/index, số dòng ước tính/thực tế và tải .sqlplan.

Dataset nhỏ có thể dùng Scan dù đã có index. Không dùng thời gian chạy vài mili giây để khẳng định tối ưu. SQL Cơ bản tiếp tục chạy SQLite + lớp tương thích giới hạn hiện có.

## Môi trường thực thi

- SQL Server Express là service `sqlsandbox`, image được pin digest. Không publish cổng SQL; chỉ auth service truy cập trên Docker network nội bộ.
- Giới hạn container: 2 CPU, RAM 2300 MB, SQL memory target 1024 MB, 512 process/thread.
- Mỗi fixture tạo database và login ngẫu nhiên riêng, chỉ cấp db_ddladmin, db_datareader, db_datawriter, EXECUTE, SHOWPLAN trong database đó. Không cấp sysadmin/dbcreator hoặc credentials quản lý cho code học viên.
- Chỉ fixture setup, metadata hệ thống và cleanup dùng kết nối quản lý. Code học viên, postcheck gọi procedure/function và truy vấn trạng thái dùng login giới hạn quyền.
- Một lượt qua API tại một thời điểm; khi bận trả 429. Tối đa 40000 ký tự SQL, 24 batch GO, 1000 dòng, 50 bảng kết quả, 100 thông báo SQL và 2 MB mỗi batch; mỗi batch tối đa 6 giây, tổng thực thi tối đa 45 giây. Plan XML giới hạn 500 KB/plan, tối đa 4 plan trong phản hồi.
- `GO` được tách ngoài chuỗi/comment, không được gửi như câu lệnh T-SQL. Các batch dùng cùng connection để giữ #temp. Biến @ thường không tồn tại qua GO.
- Thu lỗi cả event stream lẫn callback của driver. Hủy query quá giờ/quá số dòng. Database/login tạm được dọn trong finally; không lưu code/dữ liệu người học trong SQL Server sau lượt chạy. Nếu auth bị tắt đột ngột, có thể còn database tạm; việc recreate service sqlsandbox xóa toàn bộ môi trường SQL tạm vì service không mount volume dữ liệu.

SQLite lưu tài khoản/code/tiến độ hiện có vẫn ở auth-data volume. SQL sandbox không truy cập volume đó. Mã bài `sql-adv-*` dùng course `practice/sql-advanced`, lưu riêng với `practice/sql`. XP mới vào bộ lọc SQL và không tính lặp.

## Cấu hình và triển khai

```bash
python3 scripts/init-sql-sandbox.py
# Cấu hình .env.auth.local theo hướng dẫn ứng dụng.
docker compose -f compose.production.yaml up -d --build --wait
```

`.env.sql.local` được tạo mode 0600, bị loại khỏi Git và Docker build context. Không in, commit hoặc đưa mật khẩu SA xuống trình duyệt. Image SQL Server cấu hình Express và ACCEPT_EULA theo quickstart Microsoft. File env chỉ cung cấp credentials nội bộ cho SQL Server/auth, không đưa vào Vite.

Nếu dùng môi trường khác, cài SQL Server Express và thay SQL_SANDBOX_HOST/PORT theo network nội bộ. Cần đủ tài nguyên cho SQL Server; Docker compose đã giới hạn tài nguyên riêng cho service. Không đổi SQL Cơ bản sang SQL Server.

## Tái tạo và kiểm chứng

```bash
python3 scripts/generate-sql-advanced.py
# Đặt SQL_SANDBOX_HOST thành địa chỉ SQL Server truy cập được từ host kiểm thử.
node scripts/check-sql-advanced.mjs --write --parallel
node scripts/test-sql-advanced-native.mjs
node --test server/sql-advanced.test.mjs server/progress.test.mjs server/leaderboard.test.mjs server/ranking-period.test.mjs
npx playwright test tests/sql-advanced.spec.ts tests/sql-basic.spec.ts tests/practice-library.spec.ts
```

Chạy script kiểm chứng native bằng Node 22.12+ (production Node 24). Lần kiểm chứng đầy đủ thực thi 120 lời giải × 3 fixture, gồm kiểm tra đối tượng/state/index/plan, và tạo `server/sql-advanced-expected.json` trước khi build auth. Chỉ ghi file kết quả khi mọi kiểm tra đều đạt. `--only-objects` cập nhật riêng phần procedure/UDF khi cần; `--parallel` chạy tối đa hai lượt kiểm chứng cùng lúc.

Kiểm thử browser native cần `SQL_SANDBOX_TEST_HOST` trỏ tới SQL Server; test đọc mật khẩu từ file local mà không log giá trị. Nếu không đặt biến này, chỉ phần integration native được skip, phần nội dung/route/giao diện vẫn chạy. API kiểm tra cookie phiên, role student/admin, Origin và giới hạn body trước khi gọi engine. Có kiểm thử hủy WAITFOR, quá 1000 dòng, database không được tạo ngoài quyền, transaction chưa đóng, reset dữ liệu và logic procedure không thể chỉ trả bảng kết quả mà thiếu đối tượng.

## Nguồn API chính

- [Microsoft: chạy SQL Server trong Docker](https://learn.microsoft.com/en-us/sql/linux/quickstart-install-connect-docker)
- [Microsoft: GROUP BY, ROLLUP, CUBE, GROUPING SETS](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-group-by-transact-sql)
- [Microsoft: FROM, JOIN, APPLY, PIVOT](https://learn.microsoft.com/en-us/sql/t-sql/queries/from-transact-sql)
- [node-mssql: batch, streaming, request timeout và cancellation](https://github.com/tediousjs/node-mssql)

Đề bài và dữ liệu được soạn cho DUA DataLab. Các nguồn trên dùng để đối chiếu engine/API, không sao chép bài tập.
