# Ba lớp thực chiến dữ liệu ngân hàng

| Lớp | Đường dẫn |
| --- | --- |
| Thực chiến SQL trên bộ dữ liệu ngân hàng - Banking Fraud Analytics | `/practice/sql-banking-fraud` |
| Thực chiến SQL trên bộ dữ liệu ngân hàng - Banking Debt Collection | `/practice/sql-banking-debt-collection` |
| Thực chiến SQL trên bộ dữ liệu ngân hàng - Digital Banking Analytics | `/practice/sql-digital-banking` |

Mỗi lớp có 40 bài, 4 cấp độ với 10 bài mỗi cấp, 9 bảng đúng tên/cột/quan hệ trong sơ đồ được cung cấp. Dữ liệu hoàn toàn mô phỏng, ba fixture riêng mỗi lớp. Dùng chung giao diện thực hành Retail Banking: T-SQL native, định dạng SQL, sơ đồ có phóng to/thu nhỏ, từ điển dữ liệu, bảng mẫu, gợi ý và đáp án tự mở. Ghi danh, bản nháp, tiến độ, XP và bảng xếp hạng dùng course/lesson ID riêng. Quyền Plus/Pro/Admin và chính sách ghi danh tương tự Retail Banking. Tên hiển thị giữ nguyên yêu cầu của người dùng.

- Fraud: khách hàng, tài khoản, thẻ, thiết bị, địa điểm, đăng nhập, giao dịch, hồ sơ và cảnh báo. Không coi cảnh báo là kết luận gian lận. Tổng hợp hoặc EXISTS trước khi cộng giá trị giao dịch để tránh nhiều cảnh báo nhân tiền.
- Debt Collection: khách, khoản vay, kỳ hạn, nhóm DPD, nhân viên, snapshot quá hạn, thanh toán, hoạt động và kết quả thu hồi. Không cộng snapshot qua ngày, không cộng hai lần Repayments và RecoveryResults. Tiền chưa phân bổ không tự trừ vào một kỳ. Nhóm DPD là định nghĩa nội bộ mô phỏng.
- Digital: phân khúc, người dùng, thiết bị, phiên, tính năng, chiến dịch, giao dịch, sự kiện và hỗ trợ. DAU/MAU theo phiên SUCCESS, giao dịch SUCCESS có thể ngoài phiên, funnel kiểm tra thứ tự trong cùng phiên/tính năng, D1 dùng ngày lịch kế tiếp.

Mốc phân tích tháng 03/2026 cố định, UTC, tiền VND; không dùng thời điểm hiện tại. Các cột FK? cho phép NULL. Thông tin trạng thái hiện có không được tự suy ngược thành trạng thái lịch sử. Bộ dữ liệu và từng đề nêu rõ mẫu số, ngày cutoff, điều kiện trạng thái và mức chi tiết.

## Sinh và kiểm tra

- `python3 scripts/generate-sql-banking.py`: schema, dữ liệu và 120 bài từ `scripts/sql-banking-exercises.py`; tự định dạng đáp án, kiểm tra giữ nguyên token SQL.
- `node scripts/check-sql-banking.mjs --write`: chạy 120 đáp án × 3 fixture trong SQL Server sandbox, ghi reference khi toàn bộ bài của một lớp thành công. Không có `--write` thì đối chiếu reference đã lưu. Có thể đặt `BANKING_DATASET=banking-fraud|banking-debt-collection|digital-banking` để kiểm tra riêng một lớp; `SQL_SANDBOX_HOST` để chọn host sandbox. Cần Node 22+ và cấu hình `.env.sql.local`. Mỗi lượt tạo/xóa database tạm, không sửa dữ liệu học viên.
- `node --test server/sql-banking.test.mjs server/sql-retail-banking.test.mjs server/sql-credit.test.mjs`: schema, PK/FK/NULL, quyền sở hữu, giới hạn tiền gán thu hồi, ghi danh riêng, chặn gửi bài chéo lớp và hồi quy. Cần Node 22+ vì store dùng `node:sqlite`.
- `npx playwright test tests/sql-banking.spec.ts`: route, danh mục, dữ liệu, 4 cấp độ, ERD 9 bảng, API và tiến độ riêng ở 1440px/390px.
- `python3 scripts/audit-sql-banking.py`: đối chiếu độc lập chỉ số cảnh báo, kết luận hồ sơ, nghĩa vụ còn thiếu, phân bổ thu hồi, MAU và funnel.
- `node scripts/test-sql-banking-native.mjs`: bộ chấm chấp nhận truy vấn tham chiếu và loại kết quả chép cứng fixture đầu.
- `npm run build`: sinh danh mục server/XP và bản dựng frontend.

Nguồn frontend `src/sqlBankingCourses.json` dùng qua `src/sqlBankingCourses.ts`. Server dùng ba `server/sql-*-catalog.json` và các `server/sql-*-expected.json` tương ứng. Endpoint mới được thêm vào auth và proxy nginx.

## Biên tập đề bài

`scripts/sql-banking-copy.json` lưu riêng 120 đề đã biên tập theo ID bài. Mỗi đề có bối cảnh, việc cần làm, tên và ý nghĩa các cột đầu ra, phạm vi dữ liệu, cách tính và gợi ý. Một số bài có ví dụ số nhỏ để giải thích cách tính; ví dụ không phải kết quả từ bộ dữ liệu. `scripts/sql_banking_copy.py` áp dụng nội dung này vào nguồn frontend và catalog server; generator cũng gọi cùng hàm để không khôi phục các đoạn mô tả cũ khi sinh lại dữ liệu.

Giao diện dùng cấu trúc `brief` để hiển thị, không tách câu dựa trên dấu chấm hoặc dấu chấm phẩy. Các lớp SQL cũ tiếp tục dùng định dạng đề hiện có. Chỉ các bảng dùng trong truy vấn được liệt kê trong phần yêu cầu; sơ đồ và bộ dữ liệu đủ 9 bảng vẫn ở bên dưới. Bản biên tập giữ nguyên ID, câu SQL, bộ dữ liệu, tên cột kết quả và bộ chấm để giữ tiến độ hiện có.

## Các lớp thực chiến trước đó

Retail Banking, Credit Analytics, Product Analytics và Marketing cũng dùng đề có cấu trúc: bối cảnh, việc cần làm, giải thích từng cột, phạm vi và ví dụ khi cần. Nguồn biên tập gồm 160 đề trong `scripts/sql-practice-copy.json`; áp dụng bằng `python3 scripts/sql_practice_copy.py`. Cả bốn generator đều áp dụng lại nguồn này trước khi xuất, tránh khôi phục câu chữ cũ khi sinh dữ liệu.

Bản biên tập giữ nguyên ID, SQL, dữ liệu, khóa bảng, thứ tự bắt buộc, kiểm tra và tên cột kết quả. Các tiêu đề nhiều thuật ngữ được diễn đạt lại; các mẫu số và khoảng thời gian được ghi ngay trong từng bài. Ví dụ là số nhỏ minh họa cách tính, không phải đầu ra của dữ liệu chấm. Bài Marketing về nguy cơ rời bỏ dùng ngưỡng đã cho, thống nhất với bộ chấm, thay cho yêu cầu tự đề xuất ngưỡng.

Tên hiển thị của cả năm lớp ngân hàng dùng mẫu `Thực chiến SQL trên bộ dữ liệu ngân hàng - <chủ đề>`. Migration chỉ đổi các tên mặc định cũ theo ID, giữ các tên tùy chỉnh và không thay URL, ghi danh hoặc tiến độ.
