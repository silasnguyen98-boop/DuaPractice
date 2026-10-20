# Số người tham gia chương trình EduLab Pro

`GET /api/pro-program/stats` đếm tài khoản hiện có với `role='student'`, không tính Admin/Free. API công khai chỉ trả `participantMilestone`, không trả thông tin cá nhân hoặc số lượng chính xác. Phản hồi không được cache.

Các mốc làm tròn xuống: 10, 20, 50, 100, 200, 500, 1.000, 2.000, 5.000… Ví dụ 12 tài khoản Pro hiển thị “10+ bạn đã tham gia!”. Dưới 10 hoặc không tải được dữ liệu thì ẩn dòng này. Trang nâng cấp lấy dữ liệu mới khi được mở.

Kiểm tra: `node --test server/pro-program.test.mjs` (Node 24) và `npx playwright test tests/upgrade.spec.ts --workers=1`. Build và triển khai cả web/auth.
