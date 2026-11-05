# Thu hoạch tất cả và hiệu ứng

Nút Thu hoạch tất cả hiển thị số cây chín trong khu vườn đang mở, tắt khi chưa có cây chín hoặc đang lưu thao tác. Một lượt thu hết cây chín, giữ cây đang lớn và ô trống. Không bán vật nuôi hoặc thu hoạch ở vườn khác.

Server xử lý `harvest-all` trong transaction/version và sổ Coins hiện có. Tính lại tăng trưởng theo thời gian server trước khi xác định cây chín; cộng Coins, tăng số cây đã thu hoạch và dọn ô trong cùng lượt. Không có cây chín thì báo lỗi, không nhận thưởng; version cũ không nhận thưởng lặp.

Sau phản hồi thành công, client so sánh ô cũ/mới để tạo hiệu ứng ở chính các ô đã thu: cây bay lên/mờ đi, tia sáng và nhãn +DUA. Áp dụng cả thu từng cây qua bảng chăm sóc/công cụ và thu tất cả. Không cộng thưởng giả trước phản hồi, không tạo hiệu ứng khi lỗi. Hiệu ứng tự dọn sau 1,8 giây, không chặn thao tác; gắn theo khu vườn để không xuất hiện nhầm khi chuyển vườn. Với giảm chuyển động, chỉ hiện nhãn thưởng tĩnh; cây/particles không chuyển động.

Kiểm tra backend: garden-harvest-all, garden, garden-coin-leaderboard, garden-worlds; UI: garden.spec.ts với grep `harvest all ripe|failed harvest shows|single plot harvest also`. UI dùng API giả lập, không thu cây thật của học viên.

Đã triển khai tại `https://duaedu.net`, image `dua-datalab:harvest-all-20261105` và `dua-datalab-auth:harvest-all-20261105`; quay lui tương ứng `before-harvest-all-20261105`. Không đổi schema hoặc sửa dữ liệu tài khoản khi triển khai. 15 backend tests qua, 2 tests thu hoạch chạy lại trên image phát hành qua. Bốn UI tests trên bundle production với API giả lập qua (desktop/mobile, lỗi, thu từng cây). Web/auth healthy, API health ok, hash garden module khớp local. Đã xem ảnh mobile xác nhận nhãn +DUA tại ô và nút thu hoạch tất cả.
