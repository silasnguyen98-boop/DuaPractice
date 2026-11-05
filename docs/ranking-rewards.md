# Phần thưởng quán quân tuần

BXH Level và Top Tài Phiệt mỗi bảng trao đúng một suất Top 1 cho tuần thứ Hai–Chủ nhật theo giờ Việt Nam. Tuần đóng lúc 00:00 thứ Hai; server chốt khi khởi động, kiểm tra mỗi phút và trước khi tải thông báo. Lần triển khai đầu chỉ xử lý tuần vừa kết thúc; các lần khởi động sau xử lý bù những tuần chưa chốt. Tuần không có điểm dương không phát quà.

Mỗi bảng có khung riêng: Quán quân học tập (`frame-champion-level`) và Quán quân Tài Phiệt (`frame-champion-wealth`). Người dẫn đầu cả hai bảng nhận hai quà. Điểm học tập dùng cùng danh mục bài hợp lệ, XP và đường cong Level của BXH; DUA chỉ tính thu nhập dương trong tuần, không trừ chi tiêu hay tính số dư cũ. Bỏ qua tài khoản bị vô hiệu hóa. Nếu đồng điểm, chọn người đứng đầu theo thứ tự tên, rồi ID như thứ tự hiển thị BXH. Quy tắc này hiển thị trong Quy tắc xếp hạng.

`ranking_reward_weeks` lưu lần chốt; `ranking_rewards` lưu người thắng, điểm và kỳ đã chốt, duy nhất theo bảng + tuần. Chốt, lưu quà và tạo thông báo riêng diễn ra trong một transaction. Điểm ghi thêm sau khi chốt không thay người nhận; restart không tạo quà hoặc thông báo trùng.

Người thắng mở chuông → Nhận quà (`POST /api/shop/claim-ranking-reward`, body `{rewardId}`) → hộp quà xem khung → Dùng khung ngay hoặc Mở túi đồ (`/shop?tab=owned`). Quà chỉ cấp khi đúng chủ nhấn nhận; đọc thông báo không nhận quà. Nhận thành công không trừ DUA. API yêu cầu session và Origin cùng nguồn; không thể mua hoặc cấu hình giá các khung thưởng.

Khung có hiệu lực 30 × 24 giờ kể từ lúc nhận, không phải từ lúc trang bị. Thắng lại cùng bảng được cộng 30 ngày vào hạn đang còn; nếu đã hết hạn, tính lại từ lúc nhận. Nhận lại cùng quà trả về cùng kết quả, không kéo dài hạn. Khung hết hạn vẫn lưu trong Đồ của tôi với ngày hết hạn, không thể trang bị và server không trả khung đó trong session, hồ sơ, BXH hoặc BXH streak. Người dùng có thể đổi sang khung còn hạn hoặc khung mua vĩnh viễn.

Kiểm thử: Node 24 `node --test server/ranking-rewards.test.mjs server/shop.test.mjs server/notifications.test.mjs server/garden-coin-leaderboard.test.mjs server/ranking-period.test.mjs server/streak-goals.test.mjs server/member-profile.test.mjs`; Playwright `tests/ranking-rewards.spec.ts` kiểm tra nhận quà/thử lại, trang bị, kho đồ và màn hình 1440/390/320px bằng API giả lập.

Tài khoản admin bị loại khỏi truy vấn chọn quán quân trước khi so điểm. Quy tắc áp dụng cho các kỳ chưa chốt; dữ liệu quà và kỳ đã chốt vẫn được lưu.
