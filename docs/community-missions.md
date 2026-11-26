# Chia sẻ Threads — 100 suất mới

Từ 16/11/2026, mở đợt Threads mới với **100 suất riêng**, mỗi bài được duyệt nhận 30 ngày Plus. Bài chờ duyệt và đã duyệt của đợt này giữ suất; trả bài bổ sung sẽ trả lại suất. Người đã được duyệt ở đợt trước không được nhận trùng, kể cả Plus cũ đã hết hạn. Bài cũ chờ duyệt tiếp tục được xử lý, không trừ hạn mức mới.

Migration thêm campaign_id mặc định legacy cho tất cả bài cũ; bài mới mang threads-20261116. Lịch sử, thời hạn Plus và quyền Pro/Plus cũ được giữ nguyên. Gửi bài và duyệt dùng transaction; mỗi tài khoản/link chỉ có một yêu cầu; gửi lại/duyệt lại không cộng thưởng hai lần.

Banner /events, thẻ cộng đồng, trang nâng cấp và /missions?tab=events&mission=threads đều chuyển sang Threads. Trên banner và quầy sự kiện hiện số người đã nhận từ đợt cũ, avatar và tên; có danh sách đầy đủ tên/avatar/ngày nhận. Mọi con số lấy từ API thật, chỉ tính bài approved và tài khoản không bị khóa; không dùng tổng Plus mua hoặc thưởng feedback. API công khai không trả email, ID hay link bài của người khác.

Link Threads hỗ trợ /@ten/post/ID và /share/TOKEN trên threads.net/threads.com, chuẩn hóa HTTPS và bỏ tracking; không tự truy cập bài đăng. Bài được admin kiểm tra trước khi cấp thưởng.

Sự kiện feedback nhận tới 30 ngày Plus đã đóng trên website; các link công khai không mời điền form nữa, trang cũ chuyển thành thông tin lưu trữ. Admin vẫn có thể đối chiếu các phản hồi đã gửi và cấp phần thưởng cũ; không xóa hoặc thu hồi phần thưởng đã cấp.

## Hướng dẫn cho người mới (bản local tiếp theo)

Quầy sự kiện đổi sang nội dung cho người tham gia: nhận 30 ngày Plus, giải thích quà, ba bước trải nghiệm → đăng Threads → gửi link. Chỉ hiển thị số suất quà còn lại; bỏ các thống kê quản trị, thông báo về migration/hạn mức cũ và câu Pro/admin. Người đã có quyền Plus trong gói hiện tại nhận thông điệp thân thiện; điều kiện tham gia nằm trong mục có thể mở xem. Giữ bằng chứng nhận thưởng từ dữ liệu thật. Đã triển khai phiên bản này lên production ngày 16/11/2026; xem event-first-production-20261116.md.

Khối người đã nhận đợt trước được đưa lên ngay sau lời mời tham gia, trước hướng dẫn: số người, avatar, tên và danh sách đầy đủ. Preview được nạp bản chụp dữ liệu người nhận công khai từ API production (chỉ tên/avatar/ngày nhận và số lượng); không dùng claim, email hay quyền tài khoản production. Dữ liệu tài khoản và giao dịch trong preview vẫn là RAM giả lập. Lời giới thiệu mới gợi lại một bài học hay/một lần tự gỡ bài khó, mời kể hành trình trên Threads và nói rõ nhận Plus sau khi duyệt.
