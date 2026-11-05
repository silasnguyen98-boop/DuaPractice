# Thực chiến SQL trên bộ dữ liệu ngân hàng - Credit Analytics

Đường dẫn `/practice/sql-credit`. 40 tình huống, 4 cấp độ, 10 bài mỗi cấp. Chạy T-SQL trong SQL Server sandbox giống Retail Banking/Marketing; ghi danh riêng, quyền Plus/Pro/Admin. Tiến độ và bản nháp dùng course `practice/sql-credit`; không dùng chung bài với Retail Banking.

## Mô hình và dữ liệu

Chín bảng từ ERD: customers, credit_profiles, loans, loan_disbursements, loan_payment_schedule, loan_payments, collaterals, loan_balance_daily, loan_risk_history. Tất cả tên, định danh, số điện thoại và địa chỉ đều giả lập; email dùng example.test.

credit_profiles.customer_id có UNIQUE, tối đa một hồ sơ hiện tại mỗi khách (có thể chưa có). loan_payments(schedule_id, loan_id) có FK ghép để không gán khoản trả vào lịch của khoản vay khác. Snapshot dư nợ có PK balance_id và UNIQUE(loan_id,balance_date). loan_risk_history.loan_id nối về loans.loan_id, không nối balance_id. branch_id là mã phân nhóm vì ERD không có bảng branches. ERD tương tác hiển thị PK/FK, quan hệ 1–N và 0..1; có phóng to, mở rộng và từ điển dữ liệu.

Mốc báo cáo 31/03/2026, cutoff loại trừ 01/04/2026; snapshot ngày từ 01/01 đến 31/03. Có hợp đồng và giải ngân từ 2025 để mô phỏng khoản quá hạn dài. Mọi tiền VND; interest_rate là tỷ lệ năm, annual_income là thu nhập năm. original_amount là số được duyệt, không thay thế tổng giải ngân hoặc closing_principal.

Chỉ payment SUCCESS trước cutoff giảm nghĩa vụ; FAILED/REVERSED và khoản thu tương lai không được tính. payment_amount bằng tổng principal_paid, interest_paid, fee_paid. total_due bằng tổng ba cấu phần phải thu. Trạng thái lịch trả nợ là snapshot hiện tại; khi tái tính quá hạn phải tổng hợp tiền thu theo kỳ và tìm kỳ cũ nhất còn thiếu, không đọc status thay cho lịch sử.

Risk lấy bản ghi VALID mới nhất có as_of_date <= ngày báo cáo, phá hòa bằng risk_id giảm; loại VOID và tương lai. Thiếu risk giữ NULL và báo riêng. DPD>=90 là ngưỡng NPL nội bộ được định nghĩa cho bài mô phỏng, không đại diện quy định pháp lý hay chính sách tín dụng thực tế. provision_amount là số đã ghi nhận, không tự áp bảng tỷ lệ pháp lý. interest_accrued là phát sinh từng ngày, không phải lũy kế. Giá trị tài sản dùng ACTIVE và ngày định giá không vượt cutoff.

Ba fixture thay ID, số tiền, sản phẩm, phân khúc; có nhiều khoản vay mỗi khách, nhiều đợt giải ngân, trả nhiều lần, trả một phần, thu bị đảo chiều/thất bại, đợt giải ngân và khoản thu tương lai, hợp đồng chưa giải ngân, hồ sơ thu nhập NULL/0 và tài sản đã giải chấp/định giá tương lai. Fixture thứ ba có một snapshot dư nợ lệch có chủ đích, cùng một khoản thiếu risk hợp lệ để kiểm tra mẫu số và đối soát.

## Kiểm chứng

- Sinh dữ liệu/bài và định dạng SQL giữ nguyên token: `python3 scripts/generate-sql-credit.py`.
- Sinh đáp án tham chiếu: `node scripts/check-sql-credit.mjs --write` (40 × 3 sandbox tạm, tối đa hai lượt song song; chỉ ghi khi toàn bộ đạt).
- Đối chiếu nghiệp vụ độc lập: `python3 scripts/audit-sql-credit.py` (14 phép kiểm tra mỗi fixture).
- Bộ chấm thật, loại chép cứng và thanh toán sai trạng thái, hồi quy Retail Banking/Marketing: `node scripts/test-sql-credit-native.mjs`.
- Schema, quyền lớp, API, XP và hồi quy: `node --test server/sql-credit.test.mjs server/sql-retail-banking.test.mjs server/sql-product.test.mjs server/sql-marketing.test.mjs`.
- UI desktop/mobile, chạy bài, lưu tiến độ và ERD: `npx playwright test tests/sql-credit.spec.ts`.
- Chạy build catalog và build cả web/auth; Nginx có route execute riêng với timeout như các lớp SQL Server khác. Khóa có bài giới thiệu, sơ đồ và tên riêng trong danh mục lớp.
