# Khu mua sắm DUA

`/shop` mở từ nhà Khu mua sắm trên bản đồ và menu tài khoản. Khách được xem hàng; đổi món cần đăng nhập. Dùng chung ví DUA với vườn và Arena. Mỗi tài khoản được đổi mỗi sản phẩm một lần; khung mua dùng vĩnh viễn và có thể tháo/lắp tại Đồ của tôi. Khung thưởng quán quân tuần có hạn 30 ngày, nhận qua chuông và lưu tại cùng túi đồ; xem [Phần thưởng quán quân tuần](ranking-rewards.md). Khung hiển thị trên hồ sơ, menu tài khoản và hồ sơ người học được ghé thăm.

Giá khởi tạo: Mầm xanh 150 DUA, Nắng vàng 250 DUA, Bầu trời 250 DUA. Voucher học bổng 10% lớp Bình dân học Data mặc định chưa mở bán, chưa có giá. Admin mở Quản lý cửa hàng tại `/shop` để chốt giá, mô tả điều kiện áp dụng/thời hạn và mở bán. Giá và trạng thái lưu SQLite, giữ qua triển khai. Thay đổi cấu hình không đổi giá/điều kiện đã lưu của đơn cũ.

Voucher đổi thành công cấp mã ngẫu nhiên riêng và lưu trong Đồ của tôi. Học viên gửi mã cho DUA Edu khi đăng ký lớp; admin đối chiếu tên/email/mã trong Quản lý cửa hàng và xác nhận đã áp dụng học bổng. Không tự trừ học phí trên hệ thống đăng ký lớp bên ngoài. Chỉ admin được xem danh sách voucher và đánh dấu sử dụng, mỗi mã một lần.

Giao dịch trừ tiền, ghi đơn và lịch sử trong một transaction SQLite. Mã sản phẩm/giá do server xác thực; giá thay đổi sau khi mở hộp xác nhận khiến giao dịch bị từ chối. Lần nhấn lặp không trừ thêm tiền. Chi tiêu không giảm số DUA đã kiếm trên BXH. Mọi POST yêu cầu cookie đăng nhập và Origin hợp lệ.

Kiểm tra: Node 24 `node --test server/shop.test.mjs server/member-profile.test.mjs server/garden-coin-leaderboard.test.mjs`; `tests/shop.spec.ts` kiểm tra frontend với API giả lập. TypeScript và Vite qua `npm run build`.

## Giao diện Tiệm Dứa

Cửa hàng theo phong cách hoạt hình vui nhộn, phối nền kem với xanh lá, vàng và xanh lam trung tính. Giữ mái bạt, quầy gỗ và chủ tiệm Dứa. Ba khung avatar dùng hình tròn, mầm cây, mặt trời và tia chớp bo nét, không dùng hoa, nơ hay giáp kim loại. CTA dùng nền xanh đậm phẳng, chữ trắng, bo góc vừa phải và không có chuyển động nhún. Hiển thị bốn thẻ trên desktop, hai thẻ trên điện thoại. Giữ nguyên mã sản phẩm, giá, quyền sở hữu và trạng thái voucher. Hoạt ảnh trang trí nhẹ tự tắt khi người dùng chọn giảm chuyển động.

## Gói Plus 1 ngày

Tiệm Dứa bán sản phẩm `plus-7d` (loại `membership`) với giá khởi tạo 50.000 DUA, mở bán ngay. Đổi thành công trừ ví DUA dùng chung và kích hoạt Plus trong cùng transaction. Gói có thể đổi nhiều lần: Plus có hạn được cộng thêm 1 ngày từ hạn hiện tại; tài khoản Free hoặc gói đã hết hạn được tính từ lúc đổi. Pro/admin và Plus không giới hạn không bị trừ DUA hay thay đổi gói.

Giao diện có mục Gói Plus, hộp xác nhận giá, số dư sau khi đổi và ngày hết hạn dự kiến. Sau khi đổi, quyền tài khoản được tải lại ngay; Đồ của tôi ghi lại hạn Plus sau lần đổi gần nhất và cho đổi thêm. Khung/voucher vẫn chỉ đổi một lần mỗi tài khoản.

Đơn gói lưu ở `shop_membership_orders`, tách khỏi ràng buộc sở hữu một lần của `shop_orders`. Mỗi lần xác nhận có `requestId`; gửi lại cùng yêu cầu trả biên nhận cũ, không trừ thêm DUA hoặc cộng thêm ngày, kể cả sau restart hay khi giá/trạng thái sản phẩm đổi. Admin vẫn quản lý giá, mô tả và bật/tắt bán trong Quản lý cửa hàng. Sản phẩm chỉ được thêm nếu chưa tồn tại, không ghi đè cấu hình admin ở các lần khởi động sau.

## Giá voucher và khung — 25/10/2026

Voucher Học bổng 10% mở bán ở mức 100.000 DUA; tên Bình dân học Data trong mô tả dẫn đến `/courses` (lớp Zoom). Giá khung Mầm xanh 5.000 DUA, Nắng vàng 10.000 DUA, Bầu trời 15.000 DUA. Gói Plus 1 ngày giữ giá 50.000 DUA. Bản cập nhật giá áp dụng một lần cho cả dữ liệu production cũ qua `app_migrations` với scope `shop`; không thay đổi giá đơn đã mua hoặc quyền sở hữu. Những chỉnh sửa quản trị sau đợt cập nhật tiếp tục được giữ qua restart.

## Nền hồ sơ — 26/10/2026

Danh mục Nền hồ sơ bán ba mẫu vĩnh viễn: Đồng cỏ bình yên (`background-meadow`, 8.000 DUA), Chiều nắng ấm (`background-sunset`, 12.000 DUA), Đêm ngàn sao (`background-starlight`, 18.000 DUA). Thẻ hàng và hộp xác nhận có hình xem trước. Sau khi mua, vào Đồ của tôi để Dùng nền hoặc Tháo nền; không trừ thêm DUA khi đổi nền đã sở hữu. Admin quản lý giá, mô tả và mở bán như các sản phẩm khác.

Nền và khung avatar lưu trong hai cột riêng của `shop_appearance`; server kiểm tra quyền sở hữu trước khi trang bị qua `/api/shop/equip` với `{background: id}` hoặc `{background: null}`. Session trả `profileBackground`; hồ sơ cá nhân và hồ sơ người học đều áp dụng nền ở phần thông tin đầu trang. Quyền sở hữu và lựa chọn giữ qua restart. Nền dùng CSS phong cảnh dùng chung giữa hình xem trước và hồ sơ.

Ngày 27/10/2026: chuyển gói cửa hàng sang Plus 1 ngày, giữ giá 50.000 DUA và cấu hình mở bán. Mã nội bộ `plus-7d` được giữ để bảo toàn lịch sử. Migration cập nhật tên và mô tả một lần; các đơn cũ và hạn Plus đã cấp được giữ nguyên. Yêu cầu mua mới phải gửi `expectedDurationDays: 1`; phiên giao diện cũ được yêu cầu tải lại trước khi đổi.
