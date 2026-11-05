# Mua nhiều hạt giống

Tiệm hạt & đồ xinh có ô nhập số lượng và nút chọn nhanh 5 hạt, 10 hạt, Tối đa. Tối đa dựa trên Coins hiện có, giới hạn 1.000 hạt/lượt. Giá tổng hiện trên nút Mua; thiếu tiền, số lượng không hợp lệ hoặc hạt chưa mở khóa thì không mua được. Hạt được thêm vào túi để gieo sau; không tự gieo hoặc mua nhiều vật nuôi/trang trí.

`buy-seed` nhận thêm `quantity` là số nguyên 1–1000; thiếu trường này vẫn mua 1 để tương thích web cũ. Kiểm tra khóa loài, vườn, số lượng, tổng tiền và an toàn số nguyên trong transaction hiện có. Trừ Coins và tăng hạt đúng một lần, lưu một lần/version; version cũ không thể mua lại. Giữ sổ Coins và cách tính BXH hiện tại.

Kiểm thử: `server/garden-buy-quantity.test.mjs`, `server/garden.test.mjs`, `server/garden-coin-leaderboard.test.mjs`, `server/garden-worlds.test.mjs`; UI `tests/garden.spec.ts --grep 'buy several seeds in one request'`. Các ca UI chạy ở 1440px và 390px với API giả lập; không mua hạt bằng tài khoản production.

Đã triển khai production tại `https://duaedu.net`. Image `dua-datalab:garden-bulk-20261104`, `dua-datalab-auth:garden-bulk-20261104`; quay lui tương ứng `before-garden-bulk-20261104`. Auth kế thừa image đang chạy, chỉ thay `server/garden.mjs`; catalog web/server có hash trùng nhau. Không đổi schema hoặc chỉnh dữ liệu tài khoản.

16 backend tests qua; 3 tests mua số lượng được chạy lại trên image phát hành, gồm đối chiếu sổ Coins. Hai UI tests local và hai tests trên bundle production (1440/390px, API giả lập) đều qua. Web/auth healthy, API health ok, hash module garden production khớp local. Đã xem ảnh cửa hàng mobile để xác nhận ô nhập, chọn nhanh và tổng giá vừa khung.
