# Blind Box - Dứa & Friend · 08/11/2026

Tên sản phẩm đổi thành **Blind Box - Dứa & Friend** để phân biệt bộ này với các bộ Blind Box bổ sung sau. Tên trên ô sản phẩm lấy từ API; breadcrumb, nhãn bộ bài và artwork túi dùng Dứa & Friend. Danh mục chung vẫn là Blind Box.

Giá mới **200.000 DUA/túi**, tương ứng **2.000.000** đơn vị nguyên trong ví/API (10 đơn vị lưu trữ = 1 DUA). `src/duaPrices.json` giữ giá mặc định. Migration `20261108-blind-box-dua-friend-200k` trong `createShop` cập nhật tên và giá của sản phẩm hiện có đúng một lần, không đổi giá đã ghi trên các lượt mua trước, số dư, thẻ sưu tầm hay thú đang chọn. Điều chỉnh giá/trạng thái của admin sau migration vẫn được giữ qua lần khởi động sau. Request dùng giá cũ bị từ chối trước khi trừ DUA; thử lại lượt đã hoàn tất vẫn trả đúng thẻ cũ, không trừ thêm.

Hai bé Mèo Dứa và Thỏ Mochi ở ô sản phẩm bật hiệu ứng thở/chớp mắt và nhún nhẹ lệch nhịp; hover cho hai bé vui lên một chút. Reduced motion tắt chuyển động trang trí. Không thêm ảnh bitmap hoặc thư viện animation.

Preview lấy giá sản phẩm hiện tại khi cấp thú mẫu và dùng ví giả 1.200.000 DUA để vẫn thử được với giá mới (chỉ dữ liệu RAM, không phải ví thật).

Kiểm tra backend: 24 tests pass trong `server/blind-box.test.mjs`, `server/shop.test.mjs`, `server/universe-messages.test.mjs`, `server/dua-currency.test.mjs`, bao gồm migration từ giá cũ, bảo toàn lịch sử/ví/thú, retry an toàn và chỉnh giá admin sau migration. Browser: `COMPANION_PREVIEW_ORIGIN=<fake-preview> node scripts/check-blind-box-local.mjs`, kiểm tra tên, animation/reduced-motion, giá xác nhận 200.000 DUA, hai lượt mua trừ đúng 400.000 DUA và bộ sưu tập/mobile.

Chỉ cập nhật repo và preview; chưa cập nhật production.

TypeScript + Vite build pass. Kiểm tra browser qua link HTTPS chia sẻ đã pass tên mới, hiệu ứng/giảm chuyển động, giá 200.000 DUA trên nút rút, trừ đúng tổng 400.000 DUA cho hai túi, bộ sưu tập, chọn thú, mobile và shortcut trên trang học. Preview đã nạp lại backend với migration mới.
