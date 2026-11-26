# Nhiệm vụ sự kiện mới, mở trước nhiệm vụ hàng ngày — 16/11/2026

Theo yêu cầu, đưa bản nhiệm vụ sự kiện đã duyệt ở preview lên production và mở tab sự kiện khi nhấn Nhiệm vụ. Tabs xếp Sự kiện trước, Hàng ngày sau. `/missions` mặc định Sự kiện; `/missions?tab=daily` vẫn mở hàng ngày và giữ sau reload. Nhấn Nhiệm vụ trong navbar khi đang ở tab hàng ngày cũng chuyển về sự kiện. Home/End trong tablist theo thứ tự mới.

Bản sự kiện gồm lời mời kể chuyện học cùng DUA Edu, 30 ngày Plus sau khi duyệt, khối người đã nhận đợt trước ngay dưới lời mời với số lượng/tên/avatar lấy từ API, hướng dẫn 3 bước và form gửi link. Bỏ thống kê vận hành và lời nhắn Pro/admin. Quota và cấp thưởng dùng nguyên backend production.

Web image `dua-datalab:event-first-20261116` (`d5b6f64cb9df`), kế thừa `772d4ce48459`; chỉ recreate web. Auth vẫn `3c5417c4c01f`. Không đưa nút Facebook navbar hoặc lộ trình SQL/Python đang local vào đợt này. Không đưa tài khoản/dữ liệu thử hoặc snapshot người nhận của preview lên production.

Gói `/tmp/threads-story-production-20261116`: script chuẩn bị, manifest SHA256 và source hashes, baseline web, overlay 51 tệp. Thay hàm EventMissions, MissionsPage và export ThreadsProof từ mã nguồn hiện tại; thêm CSS sự kiện và làm mới URL các tệp nhập liên quan. Giữ helper/asset đang chạy và các asset cũ.

Kiểm chứng trước triển khai: 11 kiểm thử trình duyệt đạt trên chính gói web ứng viên: luồng sự kiện ở mobile/desktop, danh sách người nhận/không dựng người nhận, tài khoản Free/Pro/chưa đăng nhập, mặc định/thứ tự/chuyển tab/keyboard/navbar, xé 1/10 túi và xuất ảnh BXH hai khổ. Nginx kiểm tra cấu hình đạt.

Rollback web: gắn `dua-datalab:before-event-first-20261116` thành production rồi recreate riêng web. Backend và dữ liệu không đổi, không cần khôi phục DB.

Sau triển khai: 11 kiểm thử trình duyệt lặp lại qua tên miền production đạt; health public OK; 51 tệp phát hành có SHA256 khớp manifest. Kiểm tra khách chưa đăng nhập với API thật xác nhận sự kiện mở trước, ba bước tham gia, dữ liệu người nhận, chuyển hàng ngày và nhấn navbar Nhiệm vụ quay về sự kiện, mobile không tràn ngang. Không tạo tài khoản hoặc gửi bài thật để kiểm tra. Web/auth đều healthy.
