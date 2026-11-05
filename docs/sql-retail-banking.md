# Thực chiến SQL trên bộ dữ liệu ngân hàng - Retail Banking

Đường dẫn `/practice/sql-retail-banking`. 40 tình huống, 4 cấp độ, 10 bài mỗi cấp; T-SQL chạy native trong SQL Server sandbox như Marketing/Product. Cần ghi danh riêng và Plus/Pro/Admin, theo cùng chính sách lớp Marketing. Gợi ý và đáp án chỉ mở khi người học chọn. Có định dạng SQL, ERD phóng to/thu nhỏ, từ điển dữ liệu và bảng dữ liệu mẫu.

## Dữ liệu và đơn vị phân tích

Tám bảng theo ERD: branches, customers, accounts, term_deposits, account_transactions, account_balance_daily, cards, card_transactions. account_balance_daily có khóa ghép (account_id, balance_date). Foreign key và constraint sở hữu bảo đảm term_deposits.customer_id đúng chủ accounts.customer_id. Mọi dữ liệu đều mô phỏng, không có dữ liệu khách hàng thật.

Kỳ quan sát `[2026-01-01, 2026-04-01)`. Chỉ cộng VND trừ khi đề nêu khác; không quy đổi USD. amount luôn dương, IN cộng, OUT trừ; chỉ POSTED tác động số dư. PENDING/REVERSED không tính là dòng tiền thực tế. Chi tiêu thẻ chỉ SUCCESS và không được cộng lần nữa với bút toán tài khoản.

Tiền gửi hiệu lực tại ngày d nếu start_date <= d < maturity_date và không CANCELLED. Trạng thái MATURED vẫn được xét theo ngày khi phân tích lịch sử. Số dư tài khoản không bao gồm tiền gốc term_deposits. Lãi suất là tỷ lệ/năm; bài lãi đơn minh họa không thay thế chính sách tất toán thật. CASA được định nghĩa rõ trong lớp: số dư CURRENT/SAVINGS ACTIVE VND / (số dư đó + tiền gốc kỳ hạn VND còn hiệu lực). Trạng thái tài khoản là snapshot tại cutoff; các bài không tự suy ra lịch sử đóng tài khoản. Không có bảng khoản vay nên không đưa vào bài NPL/dư nợ.

Cấp độ 1: đọc và tổng hợp tài khoản, dòng tiền, thẻ, tiết kiệm. Cấp độ 2: tổng tài sản, CASA, kỳ hạn, tránh nhân dòng. Cấp độ 3: window, cohort, tái gửi và chuỗi ngày. Cấp độ 4: báo cáo điều hành, CASA theo ngày, retention, funnel, RFM và đối soát.

Ba fixture thay mã, giá trị, phân khúc và ngày; có chi nhánh/khách chưa có tài khoản, USD, giao dịch thất bại/đảo chiều, tài khoản ít hoạt động và tham chiếu lặp đúng/sai phạm vi. Fixture thứ ba có một chênh lệch snapshot có chủ đích trong bài đối soát; không được giả định gap luôn bằng 0.

## Kiểm chứng và triển khai

- Tạo dữ liệu/bài: `python3 scripts/generate-sql-retail-banking.py` (tự định dạng SQL, kiểm tra giữ nguyên token).
- Sinh đáp án tham chiếu SQL Server: `node scripts/check-sql-retail-banking.mjs --write`; chỉ ghi file khi đủ 40 × 3 lượt đạt. Có thể đặt SQL_SANDBOX_HOST cho host kiểm thử; không in secret.
- Đối chiếu độc lập nghiệp vụ: `python3 scripts/audit-sql-retail-banking.py`.
- Kiểm tra bộ chấm và hồi quy Marketing/Product: `node scripts/test-sql-retail-banking-native.mjs`.
- API/schema/migration: `node --test server/sql-retail-banking.test.mjs server/sql-product.test.mjs server/sql-marketing.test.mjs`.
- UI desktop/mobile: `npx playwright test tests/sql-retail-banking.spec.ts`.
- Chạy `npm run build` để đồng bộ catalog trước khi build cả web/auth. Nginx proxy route execute có cùng giới hạn timeout với các lớp SQL Server khác.

Các lớp thực hành SQL đổi tên hiển thị thành “Thực chiến SQL”; giữ nguyên ID/URL/tiến độ/ghi danh cũ. Migration đổi các tên mặc định cũ trong library metadata, không ghi đè tên tùy chỉnh ngoài các tên SQL cũ được nhận diện.
