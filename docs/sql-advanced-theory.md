# SQL cho Data Analyst (Nâng cao)

Khóa học tập riêng: `/theory/sql-advanced`, 46 bài trong 8 chương. Không thay đổi khóa thực hành `/practice/sql-advanced` hay 15 bài SQL cơ bản tại `/theory/sql`.

| Chương | Số bài |
| --- | ---: |
| Window Functions | 7 |
| Xử lý dữ liệu | 6 |
| Truy vấn nâng cao | 5 |
| Procedure & Function | 6 |
| Temp Table & Transaction | 5 |
| Tối ưu truy vấn | 6 |
| SQL Business Analytics | 6 |
| Business Case & Challenge | 5 |

Nội dung tại `src/sqlAnalystAdvancedTopics.json`. Mỗi bài có giải thích ngắn, code T-SQL sửa/chạy được, dữ liệu mẫu và lưu ý. Ví dụ chạy bằng SQL Server 2022 trong sandbox mới cho mỗi lượt; không sử dụng SQLite để giả lập procedure hoặc transaction. `server/sql-theory-catalog.json` giới hạn ID và các bảng được tạo cho ví dụ. Dùng endpoint SQL Server hiện có, giữ yêu cầu tài khoản student/admin để thực thi; đọc lý thuyết không yêu cầu quyền thực hành. Tiến độ dùng course `theory/sql-advanced`.

Các chỉ số kinh doanh đều có phạm vi, mẫu số và ngày chốt cụ thể. Funnel dùng dữ liệu sự kiện khai báo trong code; không suy ra lượt xem từ bảng đơn hàng. Churn được trình bày là không hoạt động trong tháng kế tiếp. Final challenge đối chiếu tổng Paid ở cấp đơn để tránh nhân doanh thu khi JOIN chi tiết.

Kiểm chứng native: chạy `scripts/check-sql-theory.mjs` với cấu hình SQL sandbox. Script kiểm tra cả 46 ví dụ, số bài từng chương, funnel, đối chiếu doanh thu và execution plan. Kiểm thử giao diện/route: `tests/sql-advanced-theory.spec.ts` ở 1440px và 390px. Khi chạy Chromium trong môi trường hiện tại, các thư viện bổ sung có sẵn tại `/tmp/da-browser-libs/extracted/usr/lib/x86_64-linux-gnu` (đặt `LD_LIBRARY_PATH`).

Nguồn đối chiếu Microsoft Learn, ngày 15/10/2026:

- [OVER và window frame](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-over-clause-transact-sql)
- [LAST_VALUE và khung mặc định](https://learn.microsoft.com/en-us/sql/t-sql/functions/last-value-transact-sql)
- [sp_executesql và tham số](https://learn.microsoft.com/en-us/sql/relational-databases/system-stored-procedures/sp-executesql-transact-sql)
- [XACT_STATE](https://learn.microsoft.com/en-us/sql/t-sql/functions/xact-state-transact-sql)
- [Execution plans](https://learn.microsoft.com/en-us/sql/relational-databases/performance/execution-plans)


Nội dung nâng sâu: mỗi bài có phần cơ chế/cú pháp trước code, hai đoạn đọc ví dụ và kiểm chứng sau code, cùng một yêu cầu thay đổi truy vấn có mục tiêu. Các chủ điểm gồm grain và fan-out; partition/frame/ties; NULL, mẫu số và cửa sổ quan sát; phạm vi biến/batch; trạng thái transaction; đọc actual plan/IO; và nghiệm thu chỉ số kinh doanh. SQL nội dòng dùng parser T-SQL để tô màu, không tô màu lời văn bằng suy đoán từ khóa.

Nguồn đối chiếu bổ sung:

- [Recursive CTE](https://learn.microsoft.com/en-us/sql/t-sql/queries/recursive-common-table-expression-transact-sql)
- [TRY CATCH](https://learn.microsoft.com/en-us/sql/t-sql/language-elements/try-catch-transact-sql)
- [Index architecture and design](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)


Minh họa động: `src/SqlAdvancedVisual.tsx` hiển thị các bảng đầu vào, tô dòng đang xét/trong khung/bị loại và các giá trị thay đổi. Có phát/tạm dừng, trước/sau, về đầu và ba tốc độ; hỗ trợ reduced motion. Cả 46 bài có trạng thái riêng (238 trạng thái), từ window frames, lọc/ép kiểu, CTE/APPLY tới tham số/routine, temp table, commit/rollback, actual-plan operators và KPI kinh doanh. Đây là mô phỏng logic; thứ tự bước không được trình bày như thứ tự thực thi vật lý của engine.

`src/sqlAdvancedExampleResults.json` lưu kết quả và tên toán tử thực lấy từ SQL Server, cùng SHA-256 của code tương ứng. `scripts/check-sql-theory.mjs` xuất snapshot khi đặt `SQL_THEORY_SNAPSHOT_PATH`. Khi đổi code hoặc fixtures, chạy lại SQL Server để lấy snapshot mới trước khi tạo animation. `scripts/generate-sql-theory-visuals.py` sinh `src/sqlAdvancedVisuals.json`, kiểm tra hash code và hình dạng các bảng. Kiểm thử `tests/sql-advanced-visual.spec.ts` đối chiếu đầu ra của tất cả animation, khung trượt, rollback, điều khiển desktop/mobile và reduced motion.


Tình huống ứng dụng: cả 46 bài có `businessCase` với bối cảnh, cách chọn kiến thức và đầu ra cần đạt. Khối tình huống nằm đầu bài, nền vàng nhạt và nhấn lề để dễ nhận ra mà không chia thành nhiều thẻ nhỏ. Tình huống bám ví dụ hiện tại; các ứng dụng đi xa hơn code mẫu được nói rõ là bước tiếp theo/bài tự kiểm tra. Không thay đổi SQL đã kiểm chứng hoặc quyền thực thi.
