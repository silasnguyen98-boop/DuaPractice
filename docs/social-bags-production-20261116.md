# Xé 10 túi và ảnh BXH social — production 16/11/2026

Triển khai lên https://duaedu.net:

- Hai bộ túi mù cho chọn xé 1 hoặc 10 túi, xác nhận tổng giá, hiện đủ kết quả và chọn bé đi học. Mỗi lượt xử lý trong một transaction; thiếu DUA hoàn tác cả lượt. Lưu receipt theo request để gửi lại không trừ tiền lần nữa. Yêu cầu cũ không có quantity vẫn mở một túi.
- Ảnh BXH social dùng nền kem, Top 1 xanh đậm điểm nhấn vàng, nhấn hạng 2–3 và dải quà tuần. Giữ hai khổ PNG 1080×1350 và 1080×1920.

Image: `dua-datalab:social-bags-20261116` (`269c42e4248e`) và `dua-datalab-auth:social-bags-20261116` (`bb9d1f66a31e`), cũng gắn tag production. Chỉ recreate auth/web bằng Compose; SQL và volume giữ nguyên.

Gói `/tmp/social-bags-release-20261116` có script đóng gói và manifest SHA256. Auth chỉ thay server/blind-box.mjs trên image đang chạy. Web thay hai hàm tương ứng bằng mã transpile từ src/BlindBoxShop.tsx và src/leaderboardPoster.ts, thêm CSS mới cho chọn số túi/kết quả. Các helper, giao diện khác và asset cũ giữ nguyên. Hai chunk cùng các tệp nhập chúng nhận URL mới để làm mới cache (50 tệp web).

Kiểm tra: 22 bài backend blind-box/pet-bank đạt trên image ứng viên. Khởi tạo image trên bản sao production: SQLite quick_check OK; số tài khoản, tổng ví, ledger, lượt mở túi, đơn hàng và tiến độ học không đổi. Bốn kiểm thử trình duyệt đạt trên bản ứng viên và lặp lại qua tên miền production: xé 1/10 túi ở 390/1440px, xuất PNG hai khổ và quyền admin. Các API tài khoản/mua hàng trong QA trình duyệt dùng fixture; không tạo giao dịch trên tài khoản thật. Hai container healthy; SQLite production quick_check OK và có bảng blind_box_batches.

Backup nhất quán: `/data/backups/before-social-bags-20261116.sqlite` trong volume auth. Bản sao phục vụ kiểm tra: `/tmp/social-bags-release-20261116/before.sqlite`.

Rollback mã: gắn `dua-datalab:before-social-bags-20261116` và `dua-datalab-auth:before-social-bags-20261116` thành production, recreate chỉ auth/web. Không tự khôi phục DB sau khi có giao dịch mới. Bảng receipt thêm mới không cần xóa khi quay lui mã.

Kiểm tra cuối: `/api/health` public trả ok; toàn bộ 50 tệp web qua tên miền có SHA256 khớp manifest. SHA256 backend trong container production khớp mã đã đóng gói.
