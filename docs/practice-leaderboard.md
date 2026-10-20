# BXH lớp thực hành

Nút BXH lớp nằm bên phải hàng Thư viện thực hành / tên lớp, mở dialog top 10 và vị trí của tài khoản hiện tại. API GET /api/learning/practice-leaderboard?course=practice/python yêu cầu đăng nhập và mã lớp thực hành hợp lệ.

Chỉ tính tiến độ đã lưu của đúng lớp, bài hợp lệ trong ranking-catalog; mỗi bài hoàn thành 10 XP. Có tiến độ thực hành là tham gia BXH, kể cả chưa hoàn thành bài nào. Tài khoản bị vô hiệu hóa được loại trừ. Cùng điểm cùng hạng, sắp thứ tự hiển thị theo tên và mã tài khoản. Trả tối đa 10 người và vị trí cá nhân riêng, không trả email hoặc mã tài khoản. Không cộng thêm điểm khi làm lại bài.
