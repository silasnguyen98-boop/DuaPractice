# Nút bán tất cả thú trưởng thành

Đã sửa CSS trong `src/GardenAnimal.css`: bỏ khung nền bao quanh lớn, dùng nút xanh lá gọn với viền dưới và góc bo đồng bộ nút bán từng con. Có trạng thái hover, focus và disabled; vùng xác nhận giữ nền riêng. Giữ nguyên nhãn, số lượng, xác nhận và hành vi bán.

Build TypeScript/Vite đạt. Chromium kiểm tra CSS production + bản vá ở 390/1188px: nút xanh, không tràn ngang. Ảnh `/tmp/garden-sale-button-390.png`, `/tmp/garden-sale-button-1188.png`. Không thao tác bán vật nuôi thật.

Production: `dua-datalab:garden-sale-button-20261115` (`fe01a09eb76f`) kế thừa chính image web `f687abedc89b`; chỉ thêm `/assets/garden-sale-button-20261115.css` và link trong HTML. Không phát hành các thay đổi khác trong workspace. CSS gốc trong source cũng được cập nhật để lần build sau giữ kiểu nút này.

Public HTML trỏ đúng stylesheet mới; nội dung CSS public khớp bản phát hành. Nginx config OK, web/auth/SQL healthy. Rollback: `dua-datalab:before-garden-sale-button-20261115`. Gói `/tmp/garden-sale-button-release`.
