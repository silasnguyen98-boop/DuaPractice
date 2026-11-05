# Trang Sự kiện

Trang công khai `/events` hiển thị mục Sự kiện ngay trước BXH trong điều hướng chung. Trang liệt kê sự kiện feedback trải nghiệm nhận Plus và đua top hằng tuần, dẫn tới `/community/feedback` và `/leaderboard`. Threads nằm trong mục “Sự kiện đã kết thúc” và vẫn dẫn tới lịch sử `/community/missions`.

Thông tin lịch sử Threads lấy từ API `/api/community-missions`. Sự kiện feedback dùng form được cung cấp, thưởng 14 ngày sau đối chiếu và thêm 16 ngày cho góp ý hữu ích; không kế thừa giới hạn 100 suất hoặc lịch cũ. Sự kiện đã kết thúc hoặc chưa bắt đầu không xuất hiện trong danh sách đang diễn ra. Có trạng thái tải và nút thử lại khi API lỗi. Trang chi tiết chia sẻ cũng đánh dấu mục Sự kiện và có link quay về danh sách.

Đua top dùng thể lệ hiện tại: Top 1 chăm học và Top 1 Tài Phiệt nhận khung riêng có hiệu lực 30 ngày; chốt tuần lúc 00:00 thứ Hai theo giờ Việt Nam và nhận qua thông báo.

Kiểm tra: `npm run build`, `npx playwright test tests/events.spec.ts --workers=1` (gồm 1440, 390, 320px).

Trang dùng một banner ưu tiên cho quà Plus: thông điệp phần thưởng lớn, nhân vật Dứa, thẻ Plus, quyền lợi, số suất và thanh tiến độ dựa trên dữ liệu API. Đường đua tuần là khu vực riêng minh họa trực tiếp hai khung quán quân từ AvatarFrameArt; không dùng icon cúp thay cho phần thưởng thật. Bố cục xếp dọc trên mobile, đặt nút tham gia trước phần minh họa để dễ thao tác. Thể lệ đua top giữ nguyên; phần thưởng feedback có quy trình riêng trong feedback-event.md, lịch sử Threads được bảo toàn.

Màu sắc đồng bộ Tiệm Dứa: nền kem sáng có chấm nhẹ, xanh lá non, chữ nâu ấm, viền be và nút vàng/xanh có mép nổi. Không dùng banner xanh tối. Bảng màu tham chiếu từ ShopPage.css; các kiểu được giới hạn trong trang Sự kiện.

Quầy bản đồ mặc định `threads-sharing-2026` được đóng khi khởi động auth; quầy `feedback-experience-2026` thay thế, dẫn tới `/community/feedback`. `endsAt=0` biểu thị chưa có ngày kết thúc, không hiển thị đếm ngược giả. Admin có thể để trống ngày kết thúc.
