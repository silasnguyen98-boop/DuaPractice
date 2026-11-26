# Nhiệm vụ hằng ngày — Tiệm Dứa

Bản local, chưa triển khai production. Quầy trên trang chủ có bốn nhiệm vụ, nhận từng phần bằng nút và rương thưởng thêm khi hoàn thành cả bốn. Không có popup tự động.

| Nhiệm vụ | Thưởng |
| --- | ---: |
| Hoàn thành 1 bài tự học mới (`theory/`) | 20.000 DUA |
| Vượt qua 1 bài thực hành mới (`practice/`) | 40.000 DUA |
| Kiếm tổng cộng 50 XP từ bài hoàn thành mới trong ngày | 40.000 DUA |
| Thăm vườn của mình 1 lần | 10.000 DUA |
| Hoàn thành cả 4 nhiệm vụ | Thêm 100.000 DUA |

Tổng tối đa 210.000 DUA/ngày, chưa gồm điểm danh. Gói cuối mở khi hoàn thành bốn nhiệm vụ, không bắt buộc nhận trước bốn món lẻ; các món lẻ vẫn nhận riêng được. Không thêm nhiệm vụ tưới/bón phân. Điểm danh và nhận thưởng nhiệm vụ không tạo XP mới.

Ngày từ 00:00 đến trước 00:00 hôm sau theo Asia/Ho_Chi_Minh. Server dùng `completed_at` lần hoàn thành đầu và ranking catalog để tính; làm lại hoặc sửa code bài cũ không tăng tiến độ. Một bài có thể tính cho nhiệm vụ loại bài và 50 XP cùng lúc. Quà không nhận trước khi reset không chuyển sang ngày sau. Không có giới hạn nhiệm vụ theo trận đấu đội; chức năng này hoạt động độc lập.

`GET /api/learning/daily-missions` xem tiến độ; `POST /api/learning/daily-missions/claim` nhận `{mission,day}`; `POST /api/learning/daily-missions/visit-garden` ghi nhận việc mở trang vườn thành công. Các API cần phiên đăng nhập, POST kiểm tra origin. Admin được xem nhưng không nhận thưởng. Việc tải ví/garden qua GET ở navbar không tính là thăm vườn.

Bảng `daily_mission_visits` có khóa `(user_id,day)`; `daily_mission_claims` có khóa `(user_id,day,mission)`. Nhận thưởng, ghi coin ledger và cập nhật ví trong cùng transaction. Event `arena:daily-mission:<day>:<mission>` bảo vệ thử lại, nhiều tab và khởi động lại. Giá thưởng do server quyết định, không lấy từ client. Dùng cơ chế creditGardenCoins hiện có; tiền thưởng không thay đổi bảng tiến độ học.

Preview không tài khoản thật/email/production: Node 24, build rồi chạy `node scripts/preview-daily-missions-local.mjs`. `http://localhost:4184/__daily/ready` tạo tài khoản mới có 3/4 nhiệm vụ; `/__daily/new` tạo tài khoản chưa học. Mỗi lần mở các đường demo này tạo tài khoản độc lập trong RAM. Chỉ suppress popup điểm danh trong demo để xem quầy; logic thưởng điểm danh vẫn nguyên vẹn.

Kiểm tra: `node --test server/daily-missions.test.mjs` và Playwright với `playwright.daily-missions.config.ts`.

Bốn phần thưởng nhiệm vụ đã tăng 20 lần theo yêu cầu; gói hoàn thành cả bốn giữ 100.000 DUA. Không tăng XP hoặc quà điểm danh.
