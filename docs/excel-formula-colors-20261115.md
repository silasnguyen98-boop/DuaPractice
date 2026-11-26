# Tô màu công thức Excel

Trình soạn thảo dùng CodeMirror nhưng trước đó chỉ có tự động hoàn thành, chưa có bộ phân tích cú pháp để tô màu. Thêm `src/excelFormulaLanguage.ts` và gắn vào `ExcelFormulaEditor`: phân biệt hàm, tham chiếu sheet/ô/cột, named range, chuỗi (kể cả dấu nháy kép được escape), số, boolean, toán tử và dấu phân cách. Có bảng màu riêng cho giao diện sáng/tối.

Kiểm tra trình duyệt: `scripts/check-excel-colors-local.mjs`, xác nhận token và màu thực tế ở hai giao diện; nhập và chạy COUNTA vẫn chấm đúng. Kiểm tra build bằng `npm run build`.

Release web: `dua-datalab:excel-colors-20261115`; bản trước: `dua-datalab:excel-contrast-20261115`. Chỉ cập nhật web.
