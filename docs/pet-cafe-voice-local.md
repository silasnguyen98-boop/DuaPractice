# Mic theo bàn, tín hiệu trò chuyện và 3 lá/ngày

Chỉ cập nhật repository và preview dữ liệu giả lập; chưa triển khai production.

## Mic theo bàn

`useCafeVoice.ts` xin quyền audio sau khi khách bấm Bật mic. Không mở camera, không tự bật khi vào bàn hoặc đổi bàn. Nút Tắt mic tắt audio track gửi đi nhưng vẫn nghe người cùng phiên; Rời trò chuyện âm thanh đóng peer connections, bỏ audio elements và stop microphone tracks. Đứng dậy, đổi sang bàn khác, mất kết nối phòng hoặc rời Petroom cũng dừng phiên. Đổi ghế trong cùng bàn giữ phiên.

Mỗi bàn tối đa sáu người, dùng WebRTC mesh (tối đa năm peers/người). Server chỉ chuyển signaling, không nhận hay lưu dữ liệu âm thanh. Mỗi bên tạo offer theo thứ tự ID, tránh hai offer đồng thời; ICE đến sớm được giữ đến khi có remote description. Autoplay bị chặn có nút Bật tiếng; thiếu quyền/thiết bị có thông báo.

`server/cafe-voice.mjs` quản lý phiên riêng, polling 800ms, lease 15 giây. Join chỉ được khi đang ở bàn; mỗi user một phiên mic để tránh hai tab phát lặp. Signal kiểm tra người gửi/người nhận cùng bàn và đúng session hiện tại, chỉ chấp nhận SDP audio và ICE đã lọc, giới hạn kích thước/tần suất/hàng đợi. Không chuyển SDP/ICE sang bàn khác hoặc sảnh; đổi bàn xóa phiên, tín hiệu cũ không dùng lại được. Các endpoint giữ auth + same-origin như Petroom. Voice session không dùng thêm ghế/suất vào quán.

### Kết nối mạng và TURN

Mặc định dùng public STUN `stun:stun.cloudflare.com:3478`. STUN không bảo đảm kết nối xuyên mọi NAT/firewall. Khi triển khai thực tế cần TURN để hỗ trợ các mạng không kết nối trực tiếp được. Không có TURN thật được tự tạo hoặc mua trong thay đổi này.

Server hỗ trợ TURN dùng shared secret kiểu coturn, cấu hình trên process chạy auth server:

```dotenv
PET_ROOM_TURN_URLS=turn:turn.example.com:3478,turns:turn.example.com:5349
PET_ROOM_TURN_SECRET=<shared-secret-cua-turn-server>
```

Secret không trả cho client. Khi join, server tạo username hết hạn một giờ và credential HMAC-SHA1; chỉ client đã vào mic nhận thông tin ICE. Cần hostname/TLS/network ports đúng ở TURN server; không đặt giá trị ví dụ vào production. Nếu không có cấu hình, chỉ dùng STUN và có thể không nối được ở mạng hạn chế.

Tham khảo: [Cloudflare STUN/TURN](https://developers.cloudflare.com/realtime/turn/), [MDN signaling và quản lý media tracks](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Signaling_and_video_calling).

## Bong bóng riêng tư

Server chỉ broadcast activity `{playerId, until}` trong ba giây sau khi gửi tin. Public roster có `chatUntil` để khách dùng polling cũng thấy. Không có text, tên lá tin, ID tin hay độ dài nội dung trong activity. Chat/history vẫn lọc ở server theo bàn hiện tại. Cùng bàn hiển thị chữ thật; người ở sảnh/bàn khác chỉ thấy ba chấm nhấp nhô, tooltip Đang trò chuyện trong bàn. Render kiểm tra lại cùng kênh, nên tin đã thấy ở bàn cũ không còn hiện khi sender/receiver chuyển bàn. Reduced motion bỏ nhấp nhô.

## Thông điệp vũ trụ

Tối đa ba lượt trong một ngày lịch UTC+7, từng lá 50.000 DUA. Snapshot trả drawsToday/dailyLimit/remainingToday; UI hiện lượt còn lại và nút rút tiếp khi còn lượt. Lượt thứ tư bị từ chối trong transaction trước khi trừ ví, dù từ tab khác. Retry biên nhận cũ không chiếm thêm lượt và không trừ thêm tiền. Còn ít hơn ba lá chưa nhận thì chỉ rút số lá còn lại; đủ 366 thì hoàn tất. 122 ngày × 3 lá có thể đủ bộ, không lặp ID/nội dung. Giữ nguyên tất cả lá đã nhận, giá đã mua và quyền sở hữu.

## Kiểm tra

- Node 24: `node --test server/pet-room.test.mjs server/universe-messages.test.mjs server/shop.test.mjs`.
- `check-pet-cafe-voice-local.mjs`: Web Audio tạo tone giả thay mic thật, nhưng dùng RTCPeerConnection/ICE/DTLS và bộ mã hóa audio thật. Kiểm tra inbound RTP bytes và audio energy, mesh sáu người, không có tracks ở bàn khác, mute/unmute, đổi bàn/đứng dậy/rời phiên, hai tab, lỗi quyền mic và ba chấm riêng tư. Chromium headless hiện tại không hỗ trợ fake-device capture gốc; không dùng điều đó để giả định đã thử microphone vật lý.
- `check-universe-messages-local.mjs`: ba lá mới, chỉ trừ đúng ba lần, chặn thứ tư, retry mất phản hồi, history/366 lá hoàn tất, mobile.
- Kiểm tra trên localhost không đại diện cho mọi tổ hợp 4G/Wi-Fi. Chưa kiểm tra relay TURN thực tế vì chưa có cấu hình TURN.

Kết quả bản cuối: TypeScript/Vite pass; 37/37 kiểm tra backend pass; cả browser mic (âm thanh tổng hợp truyền qua WebRTC thật, mesh sáu người) và browser ba thông điệp/ngày pass. Mất quyền mic, hai tab, đóng/rời bàn, giới hạn ngày UTC+7 và retry đều được kiểm tra.
