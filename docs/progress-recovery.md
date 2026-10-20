# Đồng bộ bản nháp và tiến độ

API tiến độ xác thực mã khóa qua enrollmentCourses được sinh từ learningCourses, thay cho regex cố định vốn thiếu hai lớp HackerRank mới. Vẫn kiểm tra session, origin, quyền ghi danh đã duyệt, định dạng lesson/completed/code và giới hạn dữ liệu.

Hàng đợi phía trình duyệt xử lý từng bản nháp độc lập. Khi một bản nháp bị từ chối hoặc lỗi mạng, giữ nguyên trong localStorage theo tài khoản; các bản nháp khác vẫn tiếp tục được gửi. Mỗi lượt flush chỉ thử một lần cho từng khóa lỗi, tránh vòng lặp vô hạn. Chỉ xóa bản nháp đã gửi thành công và không có bản mới hơn cùng khóa. Thử lại, trở lại tab hoặc kết nối lại sẽ gửi lại phần còn lỗi. Phân biệt thông báo hết phiên, thiếu quyền, dữ liệu chưa được chấp nhận và lỗi kết nối.

Không xóa hoặc sửa mã nguồn bản nháp khi gặp lỗi. Kiểm thử gồm HTTP 400/403 chặn một bản nháp nhưng không chặn HackerRank/DA101, sau đó phục hồi đúng nội dung khi được chấp nhận.
