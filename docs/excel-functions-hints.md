# Gợi ý cho Excel Functions

Ô công thức dùng CodeMirror với autocomplete thay cho textarea. Không thay editor Python/SQL dùng chung.

- Gõ tên hàm để thấy các hàm mà runtime hỗ trợ, kèm chữ ký và mô tả tiếng Việt.
- Gợi ý Table[column], Table[#All], Sheet!A1, named range và TRUE/FALSE từ workbook của lớp.
- Chọn hàm chèn dấu ngoặc và đặt con trỏ bên trong; không nhân đôi dấu ngoặc đã có. Chọn cột không nhân đôi dấu ] đã có.
- Ctrl+Space hoặc nút Gợi ý hàm mở danh sách; mũi tên, Tab/Enter và Escape dùng như các editor hiện có.
- Dưới editor hiện cú pháp, mô tả hàm và làm nổi tham số đang nhập; xử lý hàm lồng, dấu phẩy trong chuỗi/vùng Table.
- Không gợi ý bên trong chuỗi văn bản. Popup giới hạn chiều rộng trên mobile và dùng màu theme.
- Nút Gợi ý bài mở tab Hướng dẫn và đưa focus tới tab, cho cả hai lớp Excel.

Kiểm tra: 3 unit tests về phủ hàm và phân tích cú pháp gợi ý; browser QA chọn SUM, Sales[Revenue], COUNTA, dùng Tab, chạy công thức, kiểm tra bài, mở gợi ý bằng nút và bố cục 320/390px đều đạt. Log `/tmp/excel-hints-browser.log`. Ảnh `/tmp/excel-hints-desktop.png`, `/tmp/excel-hints-mobile.png`.

## Production

Đã triển khai image web `dua-datalab:excel-hints-20261115` (`ed9e514d4fdf`), cũng gắn tag production. Chỉ cập nhật web; backend vẫn `02d2ceae2a47`, không sửa DB. Gói `/tmp/excel-hints-release-20261115` có 55 tệp mới/cập nhật; SHA256 trong container khớp manifest. Entry public `/assets/index-QDD5Utci.js`.

Build TypeScript/Vite đạt. QA trên asset tên miền production đạt toàn bộ các thao tác gợi ý và chạy công thức, mở hướng dẫn, 320/390px. API tài khoản/tiến độ của lượt browser QA là fixture, không ghi vào tài khoản thật. Phím Tab được thử sau khi dropdown hết khoảng trễ tương tác tiêu chuẩn của CodeMirror. Log `/tmp/excel-hints-release-20261115/public-ui.log`.

Web/auth healthy, nginx config hợp lệ, public health OK. HTML, chunk/CSS lớp học khớp gói phát hành; nội dung hai lớp vẫn trả 401 khi chưa đăng nhập. Giữ rollback `dua-datalab:before-excel-hints-20261115`.
