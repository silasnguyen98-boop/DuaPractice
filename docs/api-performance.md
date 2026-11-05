# API load performance — 29/10/2026

Ảnh phản hồi cho thấy đăng nhập và nhiệm vụ Plus còn chờ trong khi giao diện đã hiện. Đo trước sửa: localhost `/api/auth/session` khoảng 7,3 giây, `/api/community-missions` 6 giây; HTTPS tương ứng khoảng 5,6 giây. Auth dùng gần 100% một lõi CPU, không thiếu RAM. Khoảng 1.000 request/phút có nhiều kiểm tra phiên và heartbeat.

Lấy mẫu CPU bằng inspector chỉ trong container (đóng sau khi đo) chỉ ra `attendance → garden.sync → applyGardenProgression` và `expireProMemberships → promoCodes.restoreMemberships`. Luồng vườn tạo lại Intl formatter cho từng ngày/bài, dò lồng các danh sách bài, thử chèn lại phần thưởng đã cấp. Luồng khôi phục quyền lợi quét rộng bảng users qua subquery ngay cả khi không có tài khoản cần khôi phục.

Tối ưu:

- Tái sử dụng formatter ngày theo giờ Việt Nam và chỉ format ngày một lần mỗi bài trong một lượt đồng bộ.
- Dùng Set cho mã bài hợp lệ, bài hoàn thành và phần thưởng đã nhận. Set phần thưởng chỉ sống trong transaction hiện tại, vẫn giữ khóa duy nhất SQLite và kiểm tra INSERT khi cấp phần thưởng mới.
- Bỏ qua bước khôi phục khi không có fallback; xóa fallback bằng truy vấn theo từng tài khoản có fallback thay vì quét toàn bộ users. Không cache quyền truy cập hoặc trì hoãn việc hết hạn.

48 kiểm tra garden/progression, coin ledger, animals/worlds/flowers, promo và Plus đều qua. So hai image trên hai bản sao cùng snapshot database, network tắt, ba tài khoản có nhiều bài hoàn thành (405/241/235 bài): attendance trung bình 335,88/190,65/190,01 ms → 29,18/13,31/16 ms. Hash trạng thái phần thưởng sau xử lý giống nhau. 100 lượt kiểm tra quyền lợi: 1.763,69 ms → 476,78 ms. Không đưa thông tin định danh ra báo cáo benchmark.

Đã triển khai riêng `garden.mjs`, `garden-progression.mjs`, `promo-codes.mjs` lên auth production; web reload Nginx để cập nhật upstream. Sau triển khai: CPU auth khoảng 16%; localhost median session 12,6 ms, nhiệm vụ 12,82 ms; HTTPS median session 348,31 ms, nhiệm vụ 1.039,68 ms (3 lượt mỗi endpoint, bao gồm mạng/TLS). Đây là số đo tại thời điểm kiểm tra, không phải cam kết độ trễ mọi mạng. Hash module production khớp local, health 200, mail Zoom tự động vẫn bật.

Quay lui image: `dua-datalab-auth:before-api-perf-20261029`. Backup SQLite nhất quán: `/data/before-api-performance-20261029.sqlite` trong volume auth-data. Không đổi schema hoặc khôi phục database khi triển khai tối ưu.
