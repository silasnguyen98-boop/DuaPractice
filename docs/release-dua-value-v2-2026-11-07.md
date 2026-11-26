# Production 07/11/2026 — Giá DUA v2

Theo yêu cầu triển khai sau khi người dùng duyệt bảng giá local. Phát hành giá mới toàn bộ chỗ tiêu DUA: tiệm, lời giải, cây, thú/cá, vườn, ô đất, trang trí. Bao gồm các thay đổi local đã duyệt về thanh điều hướng Nhiệm vụ và thang cỡ chữ chung. Không chạy script thưởng/email một lần.

Images: dua-datalab:dua-value-v2-20261107 và dua-datalab-auth:dua-value-v2-20261107.
Rollback images: dua-datalab:before-dua-value-v2-20261107 và dua-datalab-auth:before-dua-value-v2-20261107.
Backup SQLite nhất quán: /data/backups/before-dua-value-v2-20261107.sqlite.
Gói nguồn: /tmp/dua-release-value-v2-20261107. Runtime có gardenCatalog.json, duaPrices.json và garden-legacy-prices.json.

Migration giá tiệm chạy một lần với key 20261107-dua-value-v2, giữ đơn mua cũ, quyền sở hữu, hạn Plus và quyền mở lời giải. Migration tài sản vườn thực hiện khi đồng bộ, giữ giá thu hoạch/bán của cây/thú/hạt cũ cả ở các vườn không hoạt động. Mua trên giao diện có giá cũ bị từ chối trước khi trừ tiền.

Kiểm tra trước phát hành: TypeScript/Vite build đạt; 68 tests giá/vườn/ví và 19 tests đấu đội đạt. UI local desktop/mobile thử mua Plus trừ 1.000.000, mở lời giải trừ 50.000. Thử migration trên bản sao production: giữ toàn bộ đơn mua, quyền mở lời giải, quyền Plus; 100 khu vườn nhiều dữ liệu nhất không mất đất, hạt, cây/thú hay giá bán cũ; integrity và foreign keys hợp lệ, sổ ví khớp.

Chỉ recreate auth/web, giữ SQL sandbox. Sau phát hành web/auth healthy, health API ok; UI giá tiệm và trang Nhiệm vụ đạt trên desktop 1440/mobile 390. Giá lời giải runtime 50.000, marker giá đúng một lần; kiểm tra 4.763 ví không có số dư âm hoặc lệch sổ giao dịch.

Lỗi xác thực hoàn thành bài và các vấn đề thưởng đấu đội trong báo cáo audit không được sửa bởi bản chỉnh giá này.
