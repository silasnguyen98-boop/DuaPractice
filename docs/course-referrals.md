# Giới thiệu lớp tự học

Nút “Chia sẻ lớp” tạo link riêng cho mỗi tài khoản và lớp tự học. Mỗi link chứa mã ngẫu nhiên, không chứa email hoặc ID tài khoản. Người chia sẻ xem được số lượt giới thiệu của lớp và tổng lượt sau khi sao chép link. Nếu trình duyệt không cho sao chép tự động, giao diện hiển thị link để sao chép thủ công.

Người nhận mở link sẽ được lưu mã theo lớp trong trình duyệt trong 30 ngày, kể cả trước khi đăng nhập. Link mới nhất của cùng lớp được dùng khi ghi danh lần đầu. Người đã ghi danh không được gán lại người giới thiệu. Mỗi người được tính tối đa một lần cho mỗi lớp; tự giới thiệu và mã của lớp khác không hợp lệ. Một người tham gia nhiều lớp có thể tạo nhiều lượt, mỗi lớp một lượt.

Lượt giới thiệu là số người đã được chấp thuận tham gia qua link, không phải số lần bấm nút hoặc mở link. Lớp cần duyệt chỉ cộng khi được duyệt. Bị từ chối hoặc xóa ghi danh sẽ không còn tính vào tổng. Bản ghi nguồn giới thiệu vẫn được lưu để chống gán lại khi ghi danh lại.

API `POST /api/learning/referral` nhận `{course}`, yêu cầu đăng nhập và cùng origin, trả `{code,path,count,total}`. API ghi danh nhận thêm `referral`. Việc ghi nguồn giới thiệu nằm trong cùng transaction với ghi danh. Các bảng `course_referral_links` và `course_referrals` lưu người giới thiệu, lớp, người được giới thiệu và thời điểm để có thể phát triển BXH sau này. Chưa có giao diện BXH referral. Lớp Zoom và lớp chỉ dành cho admin không nằm trong tính năng này.
