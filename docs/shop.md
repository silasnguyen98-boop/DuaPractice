# Khu mua sắm DUA

`/shop` mở từ nhà Khu mua sắm trên bản đồ và menu tài khoản. Khách được xem hàng; đổi món cần đăng nhập. Dùng chung ví DUA với vườn và Arena. Mỗi tài khoản được đổi mỗi sản phẩm một lần; khung dùng vĩnh viễn và có thể tháo/lắp tại Đồ của tôi. Khung hiển thị trên hồ sơ, menu tài khoản và hồ sơ người học được ghé thăm.

Giá khởi tạo: Mầm xanh 150 DUA, Nắng vàng 250 DUA, Bầu trời 250 DUA. Voucher học bổng 10% lớp Bình dân học Data mặc định chưa mở bán, chưa có giá. Admin mở Quản lý cửa hàng tại `/shop` để chốt giá, mô tả điều kiện áp dụng/thời hạn và mở bán. Giá và trạng thái lưu SQLite, giữ qua triển khai. Thay đổi cấu hình không đổi giá/điều kiện đã lưu của đơn cũ.

Voucher đổi thành công cấp mã ngẫu nhiên riêng và lưu trong Đồ của tôi. Học viên gửi mã cho DUA Edu khi đăng ký lớp; admin đối chiếu tên/email/mã trong Quản lý cửa hàng và xác nhận đã áp dụng học bổng. Không tự trừ học phí trên hệ thống đăng ký lớp bên ngoài. Chỉ admin được xem danh sách voucher và đánh dấu sử dụng, mỗi mã một lần.

Giao dịch trừ tiền, ghi đơn và lịch sử trong một transaction SQLite. Mã sản phẩm/giá do server xác thực; giá thay đổi sau khi mở hộp xác nhận khiến giao dịch bị từ chối. Lần nhấn lặp không trừ thêm tiền. Chi tiêu không giảm số DUA đã kiếm trên BXH. Mọi POST yêu cầu cookie đăng nhập và Origin hợp lệ.

Kiểm tra: Node 24 `node --test server/shop.test.mjs server/member-profile.test.mjs server/garden-coin-leaderboard.test.mjs`; `tests/shop.spec.ts` kiểm tra frontend với API giả lập. TypeScript và Vite qua `npm run build`.

## Giao diện Tiệm Dứa

Cửa hàng theo phong cách hoạt hình vui nhộn, phối nền kem với xanh lá, vàng và xanh lam trung tính. Giữ mái bạt, quầy gỗ và chủ tiệm Dứa. Ba khung avatar dùng hình tròn, mầm cây, mặt trời và tia chớp bo nét, không dùng hoa, nơ hay giáp kim loại. CTA dùng nền xanh đậm phẳng, chữ trắng, bo góc vừa phải và không có chuyển động nhún. Hiển thị bốn thẻ trên desktop, hai thẻ trên điện thoại. Giữ nguyên mã sản phẩm, giá, quyền sở hữu và trạng thái voucher. Hoạt ảnh trang trí nhẹ tự tắt khi người dùng chọn giảm chuyển động.
