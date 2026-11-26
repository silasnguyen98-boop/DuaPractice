# Thông điệp vũ trụ · Tiệm Dứa

Ô sản phẩm trong tab Tất cả và danh mục Thông điệp mở `/shop?tab=message`. Bộ có 366 lời nhắn viết sẵn bằng tiếng Việt, chia bốn tông trăng/sao/nắng/ánh sáng. Mặt sau tím đêm với trăng vàng; xác nhận rút trước khi trừ ví, nhận lá úp, chạm để lật ra lời nhắn và một gợi ý nhỏ. Reduced motion bỏ chuyển động lật.

Giá mặc định **50.000 DUA/lượt** (`500000` đơn vị lưu trữ trong `src/duaPrices.json`). Admin có thể thay giá, mô tả hoặc tạm dừng bán theo cơ chế cửa hàng sẵn có. Sản phẩm là `universe-message`, kind `message`, mỗi người rút tối đa ba lần trong một ngày lịch theo giờ Việt Nam (UTC+7). Mỗi lần chọn đều trong các lá người đó chưa từng nhận. Đủ 366 lá thì hoàn tất, không bán lượt tiếp. Không gọi API sinh nội dung hoặc dịch vụ ngoài.

`server/universe-messages.mjs` lưu mỗi lần rút trong SQLite `universe_message_draws`. Lưu cả tiêu đề, nội dung, gợi ý, theme và giá ở thời điểm mua, để giữ nguyên biên nhận. Khi đọc lá có ID còn trong danh mục, API dùng tiêu đề/nội dung/gợi ý đã biên tập mới nhất; ID lá, thời điểm, giá mua và bản ghi gốc không thay đổi. Lá không còn trong danh mục vẫn đọc bằng nội dung đã lưu. Ví DUA, sự kiện xu và lá mới cùng một giao dịch SQLite. `request_id` duy nhất theo user giúp trả lại đúng lá cũ khi thử lại, kể cả sau khi admin thay giá/tạm dừng bán. Kiểm tra tài khoản, giá xác nhận và đủ số dư trước khi ghi. Public snapshot không trả lịch sử; mỗi user chỉ nhận lá của mình. Không tạo thú hoặc quyền truy cập café từ việc mua lá.

Client giữ lượt rút chưa nhận được phản hồi trong `sessionStorage` theo mã user; chỉ xóa sau khi nhận kết quả hoặc phản hồi từ chối rõ ràng. Mất mạng rồi tải lại trang có thể tiếp tục cùng lượt, không tự tạo một lần mua mới. Có bước xác nhận riêng cho lượt rút trong ngày; sau khi nhận hiện số lượt còn lại, đủ ba lượt mới hiện Hẹn bạn ngày mai. Không trừ DUA khi chỉ lật hoặc đọc lại.

Các lá đã nhận nằm dưới bộ bài; mục Đồ của tôi có ô để quay lại đọc. API/UI cho đọc lại toàn bộ lá đã nhận; nút Xem thêm mở đầy đủ lịch sử. Lượt cũ trùng vẫn giữ nguyên, nhưng chỉ tính một thông điệp vào tiến độ sưu tập và không được chọn lại. Thiết kế frontend ở `src/UniverseMessages.tsx` và `.css`, artwork SVG dùng chung cho ô sản phẩm và mặt sau bài. Bộ nội dung ở `server/universe-message-catalog.json`, được đóng gói bởi `COPY server` hiện có.

## Kiểm tra

- TypeScript + Vite build pass.
- 20 kiểm tra backend cho cập nhật 366 lá, giá và hạn mức ngày: `docker run --rm --network none -v "$PWD:/app:ro" -w /app node:24-alpine node --test server/universe-messages.test.mjs server/shop.test.mjs`.
- Browser: `COMPANION_PREVIEW_ORIGIN=http://localhost:4192 node scripts/check-universe-messages-local.mjs`. Chỉ chạy trên preview dữ liệu giả. Kiểm tra mua thật bằng DUA giả, lật lá, đọc lại miễn phí, reload, mục Đồ của tôi, riêng tư giữa hai tài khoản, kích thước 390/320px. Chặn phản hồi sau khi server đã hoàn tất giao dịch, tải lại trang rồi thử lại để kiểm tra không trừ hai lần.
- Ảnh: `/tmp/dua-universe-shop.png`, `/tmp/dua-universe-deck.png`, `/tmp/dua-universe-message.png`, `/tmp/dua-universe-message-mobile.png`.

Chỉ triển khai trong repo và preview, chưa cập nhật production.

Đã pass browser qua URL HTTPS preview chia sẻ ở cả hai tình huống: tải lại trang sau khi mất phản hồi (`UNIVERSE_RETRY_IN_PLACE` bỏ trống) và thử lại ngay trong dialog (`UNIVERSE_RETRY_IN_PLACE=1`). Nhánh replay trả kèm garden hiện tại để số dư trên navbar cũng cập nhật đúng khi không tải lại trang. Danh mục cửa hàng trên điện thoại xếp thành hai hàng, bốn ô mỗi hàng để vừa tám mục.

Link bản thử: https://accounting-battery-interface-somerset.trycloudflare.com/shop?tab=message . Chưa cập nhật production.

Cập nhật 2026-11-08: giữ nguyên 24 ID/nội dung cũ, thêm 342 lời nhắn riêng biệt. Migration `20261108-universe-366-daily-50k` cập nhật riêng giá/mô tả một lần, giữ lịch sử, số dư và các lần chỉnh admin về sau. Kiểm tra trong `BEGIN IMMEDIATE` cả hạn mức ngày lẫn lá chưa sở hữu trước khi trừ ví; hai request khác nhau đồng thời chỉ một được mua. Retry request đã hoàn tất trả đúng biên nhận, dù đã hết lượt ngày hoặc đủ bộ. Mốc ngày tính ở server, mở lại 00:00 Việt Nam. Snapshot trả trạng thái tiến độ và mốc lượt mới để UI khóa/mở nút; cửa sổ đang mở tự cập nhật lúc đổi ngày và khi focus lại.

Đã kiểm tra đủ 366 ngày không lặp, ngày chuyển lúc 17:00 UTC, nhiều tab, retry, migration có biên nhận cũ trùng, đọc đủ 366 lá và trạng thái hoàn tất. Không hoàn tiền hay xóa các lá cũ.

### Biên tập câu chữ dễ hiểu (2026-11-08)

Đã rà cả 366 lá: viết lại 160 nội dung còn gián tiếp hoặc nhiều hình ảnh, làm rõ 12 tiêu đề; 206 nội dung đã rõ được giữ lại. Thay 342 gợi ý theo khuôn “viết một câu về…” bằng hành động nhỏ đúng chủ đề của từng lá. Giữ nguyên 366 ID/theme và không tạo thêm thông điệp trùng.

Tiêu chí: câu ngắn, từ đời thường; nếu dùng hình ảnh thì giải thích liên hệ với đời sống ngay trong lá; không bắt người đọc giải nghĩa ẩn dụ. Gợi ý là lựa chọn nhẹ nhàng, làm được ngay, không ép phải vui hay hứa tương lai chắc chắn tốt.

Ví dụ **Nhịp của riêng bạn**: “Nếu người khác tiến nhanh hơn, bạn vẫn có thể đi theo nhịp của mình. Hoa không nở cùng lúc; việc học và lớn lên của mỗi người cũng vậy.”

Ví dụ **Gốc cây vững**: “Tán cây rộng nhờ phần rễ ít ai nhìn thấy. Giấc ngủ, bữa ăn và những việc căn bản cũng đang âm thầm giúp bạn vững hơn.” Gợi ý: “Nhớ một việc căn bản đang giúp bạn vững vàng.”

Lá đã nhận và lượt retry hiển thị wording mới, không thay quyền sở hữu, không cấp thêm lượt, không sửa ví hay giá/biên nhận gốc. Kiểm thử hồi quy mới mô phỏng lá lưu bằng câu chữ cũ và xác nhận cách đọc mới không ghi đè lịch sử mua.

Cập nhật ba lượt/ngày: xem `docs/pet-cafe-voice-local.md`. Server đếm số lượt thật trong ngày UTC+7, giữ giá 50.000 DUA/lá và transaction chống vượt hạn mức; migration mô tả `20261108-universe-3-per-day` không đổi giá, số dư hay biên nhận.
