# Quầy nhiệm vụ Tiệm Dứa — local/demo

Navbar có BXH → Vườn Dứa → Nhiệm vụ. `/missions` mở tab Nhiệm vụ hàng ngày, `/missions?tab=events` mở tab Nhiệm vụ sự kiện; tab hỗ trợ bàn phím và giữ khi tải lại. Link cũ `/community/missions` chuyển sang `/missions?tab=events&mission=threads` để giữ nội dung Threads.

Quầy hàng ngày dùng lại API/phần thưởng hiện có (4 nhiệm vụ, tổng món lẻ 110.000 DUA và gói thêm 100.000 DUA). Quầy sự kiện có hai nhiệm vụ: feedback form (14 ngày Plus + 16 ngày nếu góp ý hữu ích, cấp thủ công sau đối chiếu) và Threads (30 ngày Plus sau duyệt). Banner feedback riêng ở trang chủ được bỏ; backend feedback/grant cũ và lịch sử vẫn giữ. Nhiệm vụ feedback hiển thị trạng thái nhận base/bonus của đúng tài khoản, không tự cấp Plus khi bấm mở form.

Threads mở lại từ 00:00 ngày 06/11/2026 giờ Việt Nam, chưa đặt hạn kết thúc mới. Giới hạn **150 tổng suất**, bao gồm pending/approved đã có; rejected không giữ suất. Không xóa hoặc reset các bài cũ, người đã approved không nhận lần hai. Gửi lại bài bị rejected chỉ khi còn suất; bài pending giữ nguyên và xem lại được sau tải trang. Điều kiện tài khoản, chuẩn hóa URL Threads, xác nhận công khai, duyệt admin, chống link trùng, bảo toàn quyền Pro/Plus và transaction cấp 30 ngày không thay đổi.

API `/api/community-missions` trả quota/status và `feedback.baseClaimed/bonusClaimed` của người đang đăng nhập. Thông báo Threads mới dẫn đến tab sự kiện trong hub. Các sự kiện lịch sử trước 06/11 vẫn giữ mốc kết thúc cũ để không viết lại lịch sử.

Preview `/__preview/missions` và `/__preview/bundle` vào trang nhiệm vụ; `/__preview/events` tạo người dùng Free giả để thử gửi Threads, không ghi danh các lớp cần Pro. Thanh demo có mục Nhiệm vụ sự kiện. Dữ liệu RAM, không email/DB production. Chưa phát hành production.

## Lịch sử suất và người nhận thưởng

Quầy Threads giải thích 100 suất cũ + 50 suất mở thêm = 150 tổng suất. Số đã duyệt/chờ duyệt/còn lại lấy từ cùng bảng claims, không giả định 100 suất trước đều đã được sử dụng. Bài pending/approved từ đợt trước vẫn giữ suất. Nút “Xem danh sách đã nhận thưởng” mở danh sách công khai tên/ảnh/ngày duyệt, không email, số điện thoại hoặc mã tài khoản; giữ chính sách không hiển thị tài khoản đã khóa. Mở giới hạn danh sách từ 10 lên 150 để có thể xem đủ người nhận. Demo RAM seed 8 người nhận và 2 bài chờ với tên “Người học mẫu”, nên ban đầu còn 140/150; đây không phải lịch sử tài khoản thật. Production khi phát hành sẽ đọc nguyên bảng lịch sử đang có.
