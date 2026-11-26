# Độ tương phản bảng Excel

Sửa màu chữ ô dữ liệu, tiêu đề và số hàng trong `src/ExcelPractice.css` để dùng các biến giao diện sáng/tối. Ô dữ liệu có nền rõ ràng; tiêu đề giữ nền nổi.

Kiểm tra: `npm run build`; `scripts/check-excel-contrast-local.mjs` trên local và https://duaedu.net. Cả 4 sheet ở chiều rộng 1440, 390 và 320, hai chế độ sáng/tối, đều đạt độ tương phản chữ tối thiểu 4,5:1; không có lỗi JavaScript.

Production web: `dua-datalab:excel-contrast-20261115` (`d2dd2e9a7d12`). Chỉ cập nhật web. Bản quay lại: `dua-datalab:before-excel-contrast-20261115`. Manifest file triển khai: `/tmp/excel-contrast-release-20261115/manifest.json`.
