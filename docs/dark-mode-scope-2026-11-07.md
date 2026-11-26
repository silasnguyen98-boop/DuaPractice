# Dark mode chỉ trong Tự học và Thực hành — production

Dark mode chỉ có hiệu lực ở /theory và /practice, gồm thư viện và trang bài học. Các trang chủ, BXH, nhiệm vụ, shop, vườn, hồ sơ và các khu vực khác luôn dùng giao diện sáng; không hiển thị nút dark mode tại đó.

Cờ data-theme và color-scheme, theme-color được đặt theo theme thực sự có hiệu lực, ngay từ script khởi tạo trong index.html. Khi chuyển trang, AppNavigation áp dụng lại theme theo phạm vi. Lựa chọn dua-color-theme được giữ nguyên để quay lại học tiếp vẫn dùng dark mode; lựa chọn sáng và thay đổi theme hệ điều hành vẫn được tôn trọng.

Không thay đổi bảng màu của các khu vực ngoài học tập. Đã triển khai production ngày 07/11/2026. Build TypeScript/Vite đạt.

Editor CodeMirror theo dõi thay đổi data-theme/data-dark-content và reconfigure riêng compartment theme; không dựng lại editor hay mất nội dung đang viết. Kiểm tra đạt: 3 bài phạm vi theme (sở thích đã lưu, theme hệ điều hành, rời/quay lại trang học), 4 bài SQL/editor/login desktop/mobile. Build cuối đạt và demo local đã cập nhật. Đã triển khai production ngày 07/11/2026.

Nút menu xổ xuống navbar: sửa hover/focus/open/active để dùng nền tối và chữ sáng đồng bộ, span nhận màu từ nút thay vì bị quy tắc chữ navbar ghi đè. 2 kiểm thử 1440px/390px đạt, gồm độ tương phản >=4,5:1 cho nút, tên/mô tả mục menu và giao diện sáng trang chủ. Vite build đạt; demo local cập nhật; đã triển khai production ngày 07/11/2026.

Các nút tài khoản: bổ sung màu hover/focus/active/open cho nút vương miện, DUA, chuông, theme và summary tài khoản; SVG nhận màu tương phản của nút. Phạm vi chỉ dark mode trong học tập. 2 kiểm thử tài khoản desktop/mobile đạt (icon >=4,5:1, nền tối khi hover/open; trang chủ sáng giữ màu cũ), 2 kiểm thử menu xổ xuống vẫn đạt. Vite build đạt và demo local cập nhật. Production đã cập nhật ngày 07/11/2026.
