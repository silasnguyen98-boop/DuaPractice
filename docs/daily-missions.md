# Nhiệm vụ hằng ngày

Bảng nhiệm vụ ở `/missions?tab=daily`. Một ngày tính từ 00:00 theo giờ Việt Nam.

| Hoạt động | Rương |
| --- | --- |
| Trả lời đúng 5 câu của Thầy Tuấn Mạnh Data | Vàng |
| Hoàn thành 1 bài tự học mới | Bạc |
| Vượt qua 1 bài thực hành mới | Bạc |
| Kiếm 50 XP từ bài học và bài thực hành mới | Bạc |
| Gieo hạt, tưới cây, bón phân hoặc thu hoạch một lần | Bạc |
| Nộp 1 bài chấm điểm Quiz nhanh | Bạc |
| Đăng bài công khai về DUA Edu trên Threads, gửi link và được duyệt | Vàng |
| Hoàn thành đủ 7 nhiệm vụ | Kim cương |

Rương bạc cho 50.000 đến 100.000 DUA. Rương vàng cho 500.000 đến 1.000.000 DUA. Rương kim cương cho 500.000 đến 3.000.000 DUA. Số nhận được hiển thị khi mở. Có thể mở rương kim cương ngay khi đủ tiến độ. Phần thưởng không tạo XP.

Hệ thống đếm các câu của thầy đã chấm đúng, bài học hoàn thành lần đầu và thao tác vườn thành công. Bài Quiz nhanh tính khi nộp, kể cả khi chưa đạt điểm để mở hộp riêng của Quiz.

Gửi liên kết trực tiếp đến bài Threads của ngày nhiệm vụ. Quản trị duyệt trong mục **Nhiệm vụ cộng đồng → Threads hằng ngày**. Bài được duyệt sau ngày gửi vẫn mở rương vàng của ngày đó. Nếu các nhiệm vụ còn lại đã hoàn thành trong ngày gửi, rương kim cương cũng xuất hiện để mở. Sự kiện Threads tặng Plus vẫn có luồng duyệt riêng.

`GET /api/learning/daily-missions` trả tiến độ. `POST /api/learning/daily-missions/claim` nhận `{mission,day}` và `POST /api/learning/daily-missions/threads` nhận `{day,postUrl,accepted}`. Nhật ký ví và lần mở rương có cùng giao dịch. Mỗi tài khoản chỉ mở một rương cho từng nhiệm vụ trong ngày.

Với Node.js 24, chạy `npm run build` rồi `node scripts/preview-daily-missions-local.mjs`. Đường dẫn `http://localhost:4184/__daily/all` mở bản demo có đủ bảy nhiệm vụ. Dùng `/__daily/new` để bắt đầu từ đầu hoặc `/__daily/events` để mở tab sự kiện. Mỗi lượt mở link tạo tài khoản mẫu mới trong bộ nhớ.
