# Chuyển sự kiện sang Threads — 16/11/2026

Phạm vi người dùng xác nhận: đóng sự kiện feedback nhận tới 30 ngày Plus, mở 100 suất Threads mới riêng với đợt cũ; hiển thị bằng chứng nhận thưởng có thật.

Production trước chuyển chương trình có 101 bài Threads đã duyệt, 1 chờ duyệt và 6 cần bổ sung. Số người nhận công khai là 101, từ bài approved và tài khoản không bị khóa. Banner và danh sách dùng dữ liệu API, không gán cứng con số. Feedback có 168 người đã nhận phần thưởng cơ bản, 23 đã nhận thêm; đây là chương trình khác và không cộng vào số Threads.

Gói `/tmp/threads-reopen-20261116` gồm manifest SHA256, script đóng gói web, ba tệp backend, bản sao dữ liệu trước chuyển chương trình và kiểm tra migration. Image web `dua-datalab:threads-100-20261116` (`772d4ce48459`), auth `dua-datalab-auth:threads-100-20261116` (`3c5417c4c01f`). Kế thừa image hiện tại; chỉ thay chức năng/thông tin sự kiện, giữ xé 10 túi, ảnh BXH Tiệm Dứa và các cập nhật khác.

Backend thêm campaign_id mặc định legacy cho lịch sử cũ, dùng threads-20261116 cho yêu cầu mới từ 13:22:46 giờ Việt Nam ngày 16/11/2026. Hạn mức mới là 100, độc lập bài pending/approved cũ. Người đã nhận cũ không nhận thêm lần nữa. Bài rejected cũ được gửi lại vào đợt mới nếu còn suất. Quầy feedback đóng, quầy Threads mở; migration quầy chạy một lần để không ghi đè sửa đổi admin sau đó.

Đóng feedback trên website: bỏ CTA form khỏi các trang công khai, giữ trang lưu trữ, quyền Plus đã cấp và công cụ admin đối chiếu các phản hồi trước khi đóng. Google Form ngoài website không được sửa cấu hình.

Kiểm chứng trên bản sao DB: users/role/plus_expires_at, toàn bộ lịch sử claims, thưởng feedback, tổng ví, ledger và tiến độ không đổi; quick_check OK; 100/100 suất mới, 101 người nhận trước đó. 9 kiểm thử Threads/quầy và 3 kiểm thử feedback đạt trên image auth. 7 kiểm thử trình duyệt chính đạt trên gói web ứng viên, gồm mobile/desktop, bằng chứng nhận thưởng/không dựng người nhận, quota/gửi bài, ảnh BXH và xé túi. Kiểm tra bổ sung lịch sử Threads, duyệt bài và trang feedback ở 320/390/1440px.

Backup nhất quán trong volume: `/data/backups/before-threads-100-20261116.sqlite`. Image quay lui: `dua-datalab:before-threads-100-20261116`, `dua-datalab-auth:before-threads-100-20261116`. Không tự khôi phục DB khi có giao dịch mới; quay lui backend cũ sẽ mất khái niệm hạn mức theo đợt nên cần đóng nhận bài trước khi dùng cách đó. Không xóa campaign_id hoặc lịch sử mới.

Sau triển khai: auth/web healthy; health public OK; 53 tệp web qua duaedu.net khớp SHA256 manifest và 3 tệp backend khớp mã nguồn đóng gói. API thật trả 100/100 suất mới, 0 đã nhận/0 chờ của đợt mới, 101 người nhận cũ và đầy đủ 101 hồ sơ công khai. Quầy Threads xuất hiện; feedback không còn trong quầy đang diễn ra. 7 kiểm thử trình duyệt chính lặp lại trên tên miền production đều đạt; dữ liệu tài khoản/gửi bài trong kiểm thử được giả lập để không tạo giao dịch thật.
