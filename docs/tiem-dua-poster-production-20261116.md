# Ảnh BXH Tiệm Dứa — production 16/11/2026

Mẫu ảnh social được cập nhật theo concept Tiệm Dứa: mái hiên xanh kem, mascot dứa, bảng Top 1 viền gỗ, vương miện và lá, huy chương hạng 2–3, xu thưởng. Không thêm nội dung chữ. Giữ hai khổ 1080×1350 và 1080×1920.

Image web `dua-datalab:tiem-dua-poster-20261116` (`20bb9e8298ad`), gắn tag production. Kế thừa image `269c42e4248e` của bản xé 10 túi; chỉ thay hàm tạo poster từ src/leaderboardPoster.ts và làm mới URL các tệp nhập liên quan. 49 tệp web trong manifest. Backend và DB không cần thay đổi. Chỉ recreate web bằng Compose.

Gói phát hành: `/tmp/tiem-dua-poster-release-20261116`, gồm script đóng gói, mã nguồn SHA256 và manifest từng tệp. Giữ toàn bộ asset cũ cho các phiên đang mở.

Bốn kiểm thử trình duyệt đạt trên bản ứng viên: ảnh PNG hai khổ, quyền admin, xé 1/10 túi trên mobile và desktop. Nginx kiểm tra cấu hình đạt.

Rollback web: gắn `dua-datalab:before-tiem-dua-poster-20261116` thành production và recreate riêng web bằng Compose.

Sau triển khai: web và auth healthy; `/api/health` public OK; 49 tệp qua duaedu.net khớp SHA256 manifest. Bốn kiểm thử trình duyệt lặp lại qua tên miền production đạt, dùng API fixture để không tạo giao dịch thật.
