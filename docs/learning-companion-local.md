# Dứa & Friends · Blind Box · local

Tiệm Dứa có túi mù giá 30.000 DUA, có thể chỉnh trong quản lý cửa hàng. Mở ngay một thẻ trong bộ 8: Mèo Dứa, Vịt Matcha, Capy Caramel, Rồng Mầm, Thỏ Mochi, Gấu Mật Ong, Rái Cá Mây (14% mỗi bé), Kỳ Lân Tinh Tú Secret (2%). Tỉ lệ mỗi túi độc lập, có thể trùng, không đảm bảo đủ bộ. Các thẻ có hình SVG riêng, xem trước qua bộ thẻ và hộp chi tiết; Secret mặc định giấu hình, có nút hé lộ.

Mua nhiều túi để sưu tầm; mỗi yêu cầu mua có mã chống trừ ví trùng. Kết quả, thẻ trùng và lựa chọn đồng hành lưu SQLite. Bé đầu tiên tự đi cùng, các lần sau chọn thẻ trong bộ sưu tập. Có thể đặt tên, cho ăn/chơi, nghỉ, ẩn/hiện. Không thưởng xu hoặc XP. Trứng cũ vẫn được giữ và tiếp tục chăm theo ngày Việt Nam.

Thú ở một hàng riêng ngoài vùng cuộn bài học, không phủ lên câu hỏi hoặc nút bấm. Bảng chăm sóc mở rộng hàng này, thu nhỏ vùng nội dung thay vì che nội dung. Có chế độ giảm chuyển động và bố cục điện thoại.

Build: `npm run build`. Backend cần Node 24 có `node:sqlite`.

Preview: `COMPANION_PREVIEW_PORT=4191 node scripts/preview-companion-local.mjs`. Mở `/shop`, chọn Blind Box. `/__preview/hatch` mở sẵn một túi thử rồi chuyển tới thực hành. Preview dùng dữ liệu giả trong bộ nhớ; khởi động lại sẽ xóa dữ liệu thử.

Kiểm thử: `node --test server/blind-box.test.mjs server/learning-companion.test.mjs server/shop.test.mjs`. Kiểm tra trình duyệt trên preview đang chạy: `node scripts/check-blind-box-local.mjs` (hoặc đặt `COMPANION_PREVIEW_ORIGIN`).

Quầy Blind Box tách riêng tại `/shop?tab=pet`: không hiện banner, tab danh mục hoặc sản phẩm của quầy thường. Tiệm Dứa có lối vào quầy riêng; chuyển quầy cập nhật URL và giữ đúng quầy khi tải lại. Bộ sưu tập thú nằm trong quầy Blind Box, không trộn vào Đồ của tôi của quầy thường.

Thú có chớp mắt, thở nhẹ, lắc đuôi mèo; thẻ nghiêng đầu khi rê chuột. Bé đi có nhịp bước chân; chạm hoặc cho ăn thì vui mắt cười và thả tim trong khoảng 2 giây; nghỉ thì nhắm mắt, thở chậm và có chữ z. Các chuyển động tắt khi bật giảm chuyển động. Màu thú đậm hơn nền pastel, có viền và chữ thẻ rõ hơn.

Buddy Camp thay bảng cài đặt bằng sân cỏ có mây, đường đi và thanh tương tác kiểu game: cho ăn, vuốt ve, ngủ/đi dạo, về nhà. Tên và trạng thái xuất hiện trong HUD nhỏ; đổi tên thu gọn sau nút bút chì. Vuốt ve chỉ tạo phản ứng vui, không trừ xu hoặc tạo điểm. Vùng thú vẫn chiếm hàng riêng, không đè bài học.

Nút Rút 1 túi mở xác nhận có giá và số dư. Xác nhận sẽ mua một lần, tự chạy hiệu ứng rung túi/phát sáng khoảng 2,3 giây rồi hiện thú lớn với chuyển động và pháo giấy; không cần thêm thao tác xé túi. Secret có nền tím, tia sáng và nhãn riêng. Có thể mở thẻ sưu tầm ở phần xem thêm hoặc rủ bé đi học. Giảm chuyển động sẽ bỏ hiệu ứng và hiện kết quả gần như ngay. Đóng hiệu ứng vẫn giữ kết quả đã mua trong bộ sưu tập.

Chế độ học thu gọn Buddy Camp: 64px khi đóng trên desktop (60px điện thoại), 76px khi mở thanh nút trên desktop (94px điện thoại). Nút tương tác nằm ngang trong cùng dải, không còn bảng lớn bên dưới. Đổi tên trên điện thoại chỉ mở rộng tạm lên 128px; cho bé về nhà thu dải còn 34px. Trang cửa hàng giữ khu chăm thú đầy đủ.

Sửa lỗi link preview HTTP/IP: tạo mã yêu cầu bằng `crypto.getRandomValues` thay cho `crypto.randomUUID` (hàm sau không có trên HTTP/IP). Dùng chung cho Blind Box và mua Plus; vẫn giữ mã yêu cầu qua các lần thử lại. Nếu không mở được hộp xác nhận thì hiện lỗi thay vì im lặng. Kiểm tra đúng HTTP/IP: `COMPANION_PREVIEW_ORIGIN=http://<preview-ip>:4191 node scripts/check-blind-box-http-local.mjs`. Script mô phỏng giao dịch trong trình duyệt, không trừ ví.

Cách xuất hiện hiện tại: bỏ hoàn toàn dải Buddy Camp và wrapper chiếm chiều cao màn hình. Bé nằm trong thanh điều hướng có sẵn (36px desktop, 32px điện thoại), vẫn chớp mắt. Bấm mới mở dialog chăm thú; đóng bằng nút × hoặc Escape. Khi không mở dialog, không có khu vực bổ sung ở dưới và trang học cuộn bình thường. Khu chăm thú trong Tiệm Dứa giữ nguyên.

Các nút chăm thú dùng icon nét đồng bộ, bố cục 2×2 trong dialog. Phản ứng riêng kéo dài khoảng 4,5 giây: Cho ăn → đồ ăn mới, miệng nhai, vụn rơi; Vuốt ve → bàn tay xoa, nghiêng đầu, mắt cười, tim; Ngủ → cuộn thấp, mắt khép, chữ z; Đánh thức → vươn người; Về nhà → thú ẩn, căn nhà xuất hiện; Gọi bé ra → thú xuất hiện và vươn người. Không cho ăn/vuốt ve khi ngủ hoặc ở nhà. Các hình và tư thế vẫn phân biệt được khi bật giảm chuyển động.
