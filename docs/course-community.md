# Lớp phổ biến và avatar

Danh mục công khai `/api/learning/courses` bổ sung `isPopular` và `participantAvatars` cho từng lớp. Top 3 được tính toàn nền tảng theo số tài khoản đã được duyệt, tối thiểu 50; khi bằng nhau sắp theo mã lớp. Bộ lọc giao diện không thay đổi thứ hạng.

Mỗi lớp hiển thị tối đa 3 ảnh đại diện HTTPS của người đã được duyệt, ưu tiên ghi danh gần nhất. Không trả email, tên hay mã tài khoản trong dữ liệu avatar. Ảnh lỗi được bỏ khỏi nhóm; khi không còn ảnh, hiển thị biểu tượng người học. Áp dụng cho cả thư viện học tập và thực hành.
