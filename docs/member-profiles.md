# Hồ sơ và ghé thăm khu vườn

Tên và avatar trên BXH Level / Top Tài Phiệt mở `/members/:memberId`. Trang hiển thị tên, avatar, Level/XP toàn hành trình, số bài hợp lệ đã hoàn thành, tổng DUA kiếm được và khu vườn của người học.

API `GET /api/members/:memberId` yêu cầu đăng nhập, trả 404 nếu tài khoản không tồn tại hoặc bị khóa. Mã hồ sơ là hash ổn định của ID nội bộ; API không trả email, thông tin đăng nhập, lịch sử làm bài hoặc nhật ký riêng của khu vườn.

Vườn ghé thăm dùng cùng thành phần hiển thị với vườn cá nhân, có chuyển khu đất và xem cây/vật nuôi. Không có gieo hạt, mở đất, mua bán hay chăm sóc. Đọc bản sao trạng thái, tính tăng trưởng theo thời gian mà không ghi database hoặc phát thưởng.

Kiểm tra: `server/member-profile.test.mjs`, `tests/member-profile.spec.ts`, bộ test BXH và vườn.

## Mục tiêu chuỗi ngày

Hồ sơ cho chọn mốc 7, 14 hoặc 30 ngày qua `/api/learning/streak-goal`. Ngày chọn bắt đầu ở 0; điểm danh từ ngày kế tiếp theo giờ Việt Nam được tính vào lượt. Bỏ lỡ ngày khiến chuỗi hiện tại về 0. Đạt mốc được giữ hoàn thành đến khi người dùng chọn lượt mới; không cho đổi mục tiêu giữa lượt. Mỗi yêu cầu chọn mốc gửi `previousId` để tránh yêu cầu cũ tạo lại lượt.

Top chuyên cần tại `/leaderboard#goals` lấy `/api/learning/streak-leaderboard`, xếp theo streak hiện tại, cùng số ngày cùng hạng. Mọi người có streak đang hoạt động đều được xếp hạng, không cần chọn mục tiêu. Chuỗi còn hiệu lực khi lần ghé gần nhất là hôm nay hoặc hôm qua theo giờ Việt Nam; bỏ trọn một ngày thì về 0. Chọn lượt mới chỉ reset tiến độ mục tiêu, không reset streak, điểm Top chuyên cần, XP hay DUA. Mục tiêu lưu trong `streak_goals`, chỉ tính ngày trong lượt; streak chuyên cần lấy lịch điểm danh thật ở `daily_attendance` và không phụ thuộc ngày chọn mục tiêu.

Top chuyên cần dùng chung `RankingPodium` với Top chăm học và Top Tài Phiệt: bục top 3, bảng danh dự tối đa 10 người và vị trí cá nhân riêng kể cả khi nằm ngoài top 10. Điểm hiển thị là số ngày streak hiện tại; tiến độ mục tiêu cá nhân tiếp tục ở hồ sơ.
