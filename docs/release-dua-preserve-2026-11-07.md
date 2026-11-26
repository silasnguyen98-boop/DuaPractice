# Production — DUA và vườn — 07/11/2026

Image: dua-datalab:dua-preserve-20261107 và dua-datalab-auth:dua-preserve-20261107. Snapshot /tmp/dua-release-preserve-20261107. Rollback image: before-dua-preserve-20261107; rollback cũng cần phục hồi DB trước migration vì đơn vị kế toán thay đổi.

Số DUA đang có giữ nguyên. Giá/thưởng mới giảm 10 lần. Migration nhân số dư lưu lên 10 đơn vị kế toán nhỏ và ghi điều chỉnh thời điểm 0; giao diện chia 10. Đối chiếu 4.770 ví trước/sau migration production: số dư hiển thị giữ nguyên và tổng ledger khớp. Migration chạy lại không nhân tiếp.

Giá bán cây/thú = vốn × (1,8 + 0,05 × số giờ trưởng thành). Đối chiếu giá vốn của tài sản cũ và không giảm giá bán đã cam kết. Đổi tên vườn thành Đồng cỏ, Thung lũng hoa, Đồi thông, Vườn mây. Các thẻ khóa học có mô tả nhỏ hơn và các hàng căn đều.

Backup cuối /data/backups/before-dua-preserve-final-20261107.sqlite. Đối chiếu ví /data/backups/dua-preserve-wallets-20261107.json. Bản sao DB đã kiểm tra 2 lần mở lại và bảo toàn 328 đơn hàng, 2 đơn Plus, 38 mở đáp án.

TypeScript/Vite build đạt. 128 kiểm thử phần DUA/vườn/thưởng/đội đạt. Bộ rộng 405/416 đạt; 11 lỗi fixture đăng ký/phân quyền/thông báo khóa học đều tái hiện bằng mã production cũ, không thuộc thay đổi phát hành này. Logs /tmp/dua-release-economic-tests.log, /tmp/dua-release-all-tests.log, /tmp/dua-baseline-tests.log và /tmp/dua-baseline-notifications.log.
