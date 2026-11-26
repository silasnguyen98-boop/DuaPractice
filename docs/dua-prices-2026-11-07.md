# Giá tiêu DUA — bản phát hành 07/11/2026

Mục tiêu: học viên cần tích lũy nhiều ngày để đổi các quyền lợi lớn. Mốc so sánh là tối đa 210.000 DUA/ngày khi hoàn thành đủ nhiệm vụ với bài mới; chưa tính điểm danh/vườn. Không đổi giá học phí bằng tiền thật, không giảm nguồn thưởng trong bản này. Đã triển khai production theo yêu cầu ngày 07/11/2026.

| Món | Giá mới | Số ngày đủ nhiệm vụ tương đương |
|---|---:|---:|
| Lời giải một bài (mở vĩnh viễn) | 50.000 | 0.24 |
| Nền Đồng cỏ | 500.000 | 2.38 |
| Nền Chiều nắng | 1.000.000 | 4.76 |
| Nền Đêm ngàn sao | 2.000.000 | 9.52 |
| Plus 1 ngày | 1.000.000 | 4.76 |
| Học bổng 10% | 3.000.000 | 14.29 |
| Khung Mầm xanh | 300.000 | 1.43 |
| Khung Nắng vàng | 600.000 | 2.86 |
| Khung Bầu trời | 1.000.000 | 4.76 |

## Trang trí vườn

| Món | Giá mới |
|---|---:|
| Chậu gốm giữ lửa | 10.000 |
| Hàng rào trắng | 15.000 |
| Bướm ghé vườn | 8.000 |
| Đèn vườn nhỏ | 12.000 |
| Đèn sao bền bỉ | Quà, không bán |

Giá cây, vật nuôi/cá, các vườn và ô đất theo bảng garden-prices-2026-11-07.md. Cây/thú/hạt cũ giữ giá thu hoạch/bán cũ; quyền sở hữu vườn/ô đã mua giữ nguyên.

## Cập nhật an toàn

- duaPrices.json dùng chung cho giá mặc định lời giải và tiệm. Các sản phẩm trong tiệm vẫn có thể cấu hình qua admin.
- Migration giá tiệm có khóa phiên bản, chỉ áp dụng một lần. Giữ enabled, mô tả, đơn mua cũ, quyền sở hữu và thời hạn Plus đã cấp. Những lần chỉnh admin sau migration không bị ghi đè khi restart.
- Mua lời giải qua API phải xác nhận expectedPrice; giá thiếu hoặc cũ bị từ chối trước khi trừ tiền. Món đã mở hoặc tài khoản có quyền xem vẫn không bị thu lại. UI hiện theo giá API.
- Tiệm giữ expectedPrice, expectedDurationDays và requestId để chống giá cũ và trừ tiền lặp; replay giao dịch đã thành công giữ nguyên biên nhận, kể cả sau khi đổi giá.
- Docker runtime cần duaPrices.json cùng gardenCatalog.json (Dockerfile đã cập nhật).

## Xác minh

68 kiểm tra backend đạt, gồm ví, garden, answer-access, shop, nhiệm vụ, điểm danh. Kiểm tra stale-price lời giải/tiệm, migration chạy một lần, đơn cũ, quyền truy cập, rollback và chống trừ tiền lặp. TypeScript/Vite build đạt. UI desktop 1440/mobile 390: mua Plus trừ đúng 1.000.000 và mở lời giải trừ đúng 50.000 DUA trên ví giả. Preview đã cập nhật; đã đẩy production ngày 07/11/2026.

## Phạm vi còn lại

Các lỗi xác thực hoàn thành bài và cách chia thưởng đấu đội đã ghi ở báo cáo audit không được thay đổi trong bản chỉnh giá này. Tăng giá không tự khắc phục các lỗi đó.
