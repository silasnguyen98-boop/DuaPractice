# Thu gọn thẻ cửa hàng — 16/11/2026

Ảnh người dùng phản ánh các thẻ có khoảng trắng quá nhiều và cảm giác cao/lệch. Đo trên production: mô tả ở cả mobile vẫn 15px/25,5px do typography chung có !important; mô tả Plus dài làm cả hàng giãn cao. Hover còn nhấc riêng một thẻ lên 5px.

Sửa source `src/ShopPage.css`: chuẩn hóa ảnh 176px (mobile 166px), không co theo nội dung; mô tả riêng thẻ 13px/1,6 với !important có phạm vi hẹp để thắng typography chung; giảm padding, chuẩn hóa tiêu đề, preview pass/voucher. Footer dùng hai cột giá/nút, cho phép nhãn nút xuống dòng trong cột, không đẩy giá thành hàng riêng. Các thẻ cùng hàng giữ chiều cao và đáy footer bằng nhau. Hover không dịch vị trí thẻ. Không cắt mô tả hoặc điều kiện mua. Dưới 600px dùng một cột để đủ chỗ đọc.

Thẻ đầu ở 1440px giảm từ khoảng 512px xuống 427px; ở 1197px từ 512px xuống 434px. Script `scripts/check-shop-cards-local.mjs` kiểm tra 1440/1197/1024/768/390/320px: ảnh đúng chiều cao, các thẻ cùng hàng cao bằng nhau, footer cùng đáy, mô tả hiển thị đầy đủ, giá/nút không đè nhau, trang không tràn ngang. Kiểm tra bằng API fixture, không mua hàng thật. Lượt kiểm tra production không chèn CSS: `/tmp/shop-cards-production.log`, đạt.

Production web `dua-datalab:shop-card-layout-20261116` (`934d1c128c3b`) kế thừa đúng `f2ce3dbfe8c0`, chỉ thêm `/assets/shop-card-layout-20261116.css` và link HTML. Giữ các bản sửa navbar/nông trại/nút bán thú trước đó. CSS public khớp gói. Auth/SQL không restart. Gói `/tmp/shop-card-layout-release-20261116`; rollback `dua-datalab:before-shop-card-layout-20261116`.
