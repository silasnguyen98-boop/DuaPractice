# Sửa tổng DUA tích lũy trên BXH — 07/11/2026

Lỗi: bản quy đổi 10:1 giữ số dư bằng bút toán điều chỉnh 9 lần số dư, nhưng không đổi đơn vị các giao dịch cũ. BXH cộng tổng khoản thu dương rồi chia 10, làm tổng DUA từng kiếm được giảm, đặc biệt với người đã tiêu nhiều DUA.

Sửa: đối chiếu từng khóa (user_id,event) với backup trước quy đổi, đổi toàn bộ 104.332 giao dịch lịch sử sang đơn vị kế toán mới (nhân 10), bỏ bút toán điều chỉnh số dư tạm. Tổng thu/chi trở lại đúng đơn vị, tổng ledger vẫn bằng số dư hiện tại. Không đổi ví, không đổi các khoản thu/chi sau snapshot. Marker riêng chống chạy lặp; đối chiếu sai hoặc ledger lệch thì rollback toàn transaction. Migration gốc cũng đã sửa để quy đổi đầy đủ sổ giao dịch ngay từ đầu.

Bản thử: 4.770 ví không đổi, earned trước triển khai được bảo toàn; tổng tích lũy cao nhất 2.541.540 DUA. Kiểm thử thêm việc không đổi giao dịch mới, chạy lặp và rollback khi dữ liệu lệch. Backup trước sửa production /data/backups/before-dua-earned-fix-final-20261107.sqlite. Image auth dua-datalab-auth:dua-earned-fix-20261107; frontend không đổi.
