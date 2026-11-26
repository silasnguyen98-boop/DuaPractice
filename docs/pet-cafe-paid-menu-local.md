# Menu trả DUA của Dứa Café

Chỉ cập nhật repo và preview giả lập, chưa triển khai production.

## Giá và điều kiện ngồi

Giá hiển thị bằng DUA; số lưu ví/API là một phần mười DUA, nên giá trong `shared/pet-cafe.mjs` nhân 10. Không đổi số dư hay các đơn mua cũ khi thêm menu.

| Món | Giá DUA |
| --- | ---: |
| Nước lọc | 10.000 |
| Cà phê đen | 15.000 |
| Cà phê sữa | 20.000 |
| Bạc xỉu | 25.000 |
| Latte | 30.000 |
| Trà sữa truyền thống | 45.000 |
| Trà sữa trứng cháy | 45.000 |
| Matcha sữa | 45.000 |
| Trà dứa | 25.000 |
| Soda dâu | 25.000 |
| Mì cay | 50.000 |
| Khoai tây chiên | 30.000 |

Muốn ngồi cần có món đã thanh toán và còn hạn. Nước hoặc đồ ăn đều đủ điều kiện; không bắt mua cả hai. Người chưa mua vẫn đi lại/chat ở sảnh. API cũng kiểm tra, không chỉ khóa nút ở frontend.

Một người có một món hiện tại. Mua món mới thay món cũ và tính tiền theo đơn mới. Chỉ giữ một ghế, các ghế trống cùng bàn vẫn dùng được. Đổi ghế/bàn khi món còn hạn không trừ thêm tiền và không gia hạn. Món có hạn 60 phút hoặc được dọn khi rời Petroom. Người đang ngồi không bị đẩy khỏi bàn khi món hết hạn, nhưng phải mua mới nếu đứng dậy rồi muốn vào bàn lại.

## Thanh toán và biên nhận

`server/cafe-orders.mjs` tạo `cafe_orders`, biên nhận duy nhất theo `(user_id, request_id)`. Giá được lấy từ menu server, so expectedPrice với giá đã xác nhận. Bước xác nhận hiển thị món, bàn/ghế, tổng DUA, số dư còn lại; chọn món/chọn ghế chưa trừ tiền.

Trong `BEGIN IMMEDIATE`: kiểm tra tài khoản, ghế còn trống và đủ số dư; ghi đơn, garden_coin_events âm với event `cafe:<receipt-id>`, cập nhật garden.coins và tăng version cùng transaction. Chỉ sau commit mới gán món/ghế cho presence. Không có await giữa kiểm tra ghế, thanh toán và cập nhật ghế trong process phòng hiện tại. Ghế đầy/sai giá/thiếu tiền/lỗi DB không làm mất tiền hoặc giữ chỗ.

Retry cùng request, món, bàn/ghế và giá trả đúng biên nhận, không trừ lại, không kéo dài hạn và không ép khách quay lại ghế cũ. Tái dùng ID cho đơn khác bị từ chối. Biên nhận sống qua restart; không tự khôi phục món đã bị dọn sau khi khách rời quán. Không thêm hoàn tiền hoặc phí tự gia hạn.

`cafeOrderRequest.ts` lưu đơn đang chờ trong sessionStorage theo user trước khi gửi. Mất phản hồi giữ cùng request ID; có thể thử lại trong dialog hoặc sau reload. Reply rõ ràng mới xóa pending. Nếu biên nhận đã thanh toán nhưng món không còn trong quán, UI báo rõ không trừ thêm DUA, không tự đặt lại. Thay tài khoản không áp dụng response cho owner khác.

Snapshot trả số dư và activeOrderId riêng cho chính user. Presence chỉ chứa món/vị trí/hạn như trước, không gửi giá mua, biên nhận hay ví của người khác. Sau thanh toán client phát sự kiện garden/shop để navbar cập nhật đúng ví chung.

## UI

12 món có artwork SVG phù hợp (ly nước/cà phê/trà sữa, tô mì, phần khoai). Lọc Tất cả / Nước & trà / Cà phê / Trà sữa / Ăn vặt. Menu có ví, ba bước chọn món/chọn ghế/xác nhận, chặn khi thiếu DUA. Bấm ghế trên bản đồ khi chưa có món sẽ mở menu. Món ăn được đặt đúng vị trí ghế giống đồ uống. Nút đóng giữ trên màn hình khi cuộn menu dài.

## Kiểm tra

- Node 24: `node --test server/cafe-orders.test.mjs server/pet-room.test.mjs server/shop.test.mjs`: 34/34 pass. Kiểm tra 10.000 DUA tương ứng 100.000 đơn vị ví, đồ ăn đủ điều kiện, mandatory purchase, receipt replay, đổi ghế miễn phí, thiếu tiền/sai giá/ghế đầy, rollback có trigger DB, biên nhận sau restart, hai HTTP request cùng ID và hai người tranh một ghế.
- `check-pet-cafe-drinks-local.mjs`: đủ giá/12 món/nhóm, chưa xác nhận không trừ, số dư navbar, đặt mì không mua nước, đổi ghế giữ hạn, mất phản hồi và reload không trừ lặp, sáu món trên bàn, menu 390/320px.
- Chat focus và WebRTC mesh sáu người vẫn pass sau khi chuyển sang mua món thật bằng DUA giả. Các test phòng cũ dùng đơn nước hợp lệ trước khi ngồi; không thêm chế độ bỏ qua thanh toán trong server.

Đã kiểm tra trên link HTTPS preview chia sẻ: đặt riêng Mì cay và xác nhận 50.000 DUA, API trừ đúng 500.000 đơn vị ví, ngồi thành công và hiển thị tô mì. Nút đóng menu vẫn nhìn thấy sau khi cuộn ở 1440/390/320px.
