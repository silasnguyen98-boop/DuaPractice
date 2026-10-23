# Hồ sơ và ghé thăm khu vườn

Tên và avatar trên BXH Level / Top Tài Phiệt mở `/members/:memberId`. Trang hiển thị tên, avatar, Level/XP toàn hành trình, số bài hợp lệ đã hoàn thành, tổng DUA kiếm được và khu vườn của người học.

API `GET /api/members/:memberId` yêu cầu đăng nhập, trả 404 nếu tài khoản không tồn tại hoặc bị khóa. Mã hồ sơ là hash ổn định của ID nội bộ; API không trả email, thông tin đăng nhập, lịch sử làm bài hoặc nhật ký riêng của khu vườn.

Vườn ghé thăm dùng cùng thành phần hiển thị với vườn cá nhân, có chuyển khu đất và xem cây/vật nuôi. Không có gieo hạt, mở đất, mua bán hay chăm sóc. Đọc bản sao trạng thái, tính tăng trưởng theo thời gian mà không ghi database hoặc phát thưởng.

Kiểm tra: `server/member-profile.test.mjs`, `tests/member-profile.spec.ts`, bộ test BXH và vườn.
