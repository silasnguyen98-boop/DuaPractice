# Sân Mây Dứa · khu nuôi thú nhiều người · local

Vào bằng nút **Vào khu nuôi thú** trong cửa sổ chăm thú hoặc `/pet-room`. Sân có thiết kế vector riêng: vườn trên mây, hồ lá, nhà mầm, góc trà và tượng Dứa; không sử dụng hình ảnh, bản đồ hoặc giao diện của game tham khảo.

Người dùng đăng nhập và có thú đã nở mới tham gia. Thú đang chọn đi cùng tài khoản vào sân. Người trong sân được cập nhật realtime qua SSE; không có người online giả. Nhiều tab của một tài khoản chỉ hiện một thú. Rời tab cuối cùng sẽ rời sân.

Điều khiển bằng phím mũi tên/WASD, chạm điểm đến hoặc giữ các nút hướng. Vị trí cập nhật qua server và đồng bộ cho mọi người; server chỉ cho người đang kết nối điều khiển thú của chính mình, kiểm tra biên, bước đi và tần suất. Chat riêng của sân có khung tin và bong bóng trên đầu thú; có nút ẩn bong bóng. Tin dài tối đa 240 ký tự, cách nhau ít nhất 1,2 giây; giữ 500 tin gần nhất trong SQLite, hiển thị 60 tin khi vào. Nội dung được hiển thị dưới dạng văn bản.

API yêu cầu phiên đăng nhập; thao tác ghi kiểm tra origin. Roster chỉ trả mã phòng đã băm, tên và thú, không email hoặc mã tài khoản nội bộ. Kết nối kiểm tra lại phiên và thú mỗi 15 giây. Tối đa 80 người trong sân, 3 kết nối mỗi tài khoản. Presence/vị trí đang ở RAM của một auth process; nhiều auth process chưa chia sẻ trạng thái phòng. Chat lưu trong DB. Chưa có giao dịch thú, quà tặng, đua/ranking hoặc thưởng xu trong sân.

## Chạy và kiểm tra

- Build: `npm run build` (Node 24 cho backend).
- Preview: `COMPANION_PREVIEW_PORT=4191 node scripts/preview-companion-local.mjs`.
- `/__preview/pet-room?as=dua`, `?as=may`, `?as=nang`: ba danh tính giả. Mở bằng trình duyệt hoặc profile khác nhau để kiểm tra nhiều người. Chỉ xuất hiện khi profile thật sự mở sân; không có bot chat/di chuyển.
- Preview sử dụng SQLite trong bộ nhớ, không gửi email và không ghi production. Khởi động lại sẽ xóa dữ liệu thử.
- Server tests: `node --test server/pet-room.test.mjs`.
- Browser: `COMPANION_PREVIEW_ORIGIN=http://localhost:4191 node scripts/check-pet-room-local.mjs`. Dùng hai phiên trình duyệt để kiểm tra hiện diện, đồng bộ di chuyển, chat, văn bản HTML, tải lại, rời sân và kích thước điện thoại. Script dùng tài khoản thử và gửi tin chỉ trong preview.

Icon thú hiện trên navbar ở các trang dùng AppNavigation, dành cho tài khoản có thú. Bấm một lần đi thẳng `/pet-room`. Phần chăm thú vẫn có trong Tiệm Dứa. Đây là liên kết thường nên dùng được cả trên link IP HTTP.

## Chống kẹt “Đang mở cổng vườn”

Nếu SSE không gửi snapshot sau 4,5 giây hoặc báo lỗi, client đóng stream và tham gia bằng POST `/api/pet-room/join`, làm mới mỗi 1,8 giây. Vẫn cùng sân, vị trí và chat; thao tác của người dùng không đổi. Lượt vào HTTP có mã riêng từng tab, hết hạn sau 15 giây nếu ngừng làm mới, được dọn định kỳ 3 giây. POST `/leave` hoặc beacon khi rời trang giải phóng lượt của chính tab đó, không xóa tab khác. Mỗi request mở sân có timeout 8 giây và nút thử lại; không để loading vô hạn.

Chat Thế giới không còn mở thêm stream ở `/pet-room`, và tạm ngắt stream khi tab ẩn để tránh giữ nhiều kết nối HTTP của trình duyệt. Điều hướng SPA phát sự kiện để chat được khôi phục khi ra khỏi sân.

Kiểm tra trường hợp mạng treo: `COMPANION_PREVIEW_ORIGIN=http://localhost:4191 node scripts/check-pet-room-fallback-local.mjs`. Script chặn stream trong một trình duyệt, kiểm tra di chuyển/chat hai chiều với người dùng stream bình thường, rồi chặn request đầu vào để kiểm tra timeout và nút thử lại. Chỉ chạy với preview giả.

## Sửa thao tác và preview chung tài khoản

Nút hướng hỗ trợ bấm/chạm nhanh một lần (đi một đoạn ngắn), ngoài thao tác giữ liên tục. Trước đó bấm dưới chu kỳ 120ms có thể không phát ra lệnh nào. Lệnh di chuyển và chat có timeout 6 giây, không giữ trạng thái chờ vô hạn. Kết nối phòng không khởi tạo lại chỉ vì đối tượng user được làm mới; theo mã tài khoản.

Link IP HTTP dùng các yêu cầu HTTP hữu hạn ngay từ đầu thay vì giữ SSE lâu dài, tránh giữ hết kết nối HTTP/1.1 của trình duyệt; HTTPS/localhost tiếp tục ưu tiên SSE. Preview tự tạo danh tính và thú riêng theo cookie từng trình duyệt; link `?as=dua/may/nang` vẫn dùng cho các tình huống kiểm tra đã đặt tên. Không còn tự mặc định mọi khách vào chung tài khoản Bạn Dứa.

Kiểm tra đủ thao tác: `COMPANION_PREVIEW_ORIGIN=http://<IP>:4191 node scripts/check-pet-room-controls-local.mjs` (hai trình duyệt vào link thường, xác minh tài khoản khác nhau, bấm nhanh 4 nút, giữ phím, chạm sân, chat hai chiều và chạm nút trên điện thoại).

## Preview HTTPS đang chạy

Link: https://accounting-battery-interface-somerset.trycloudflare.com/pet-room

Server preview chạy trong container `dua-pet-room-local-preview` (Node 24, repo mount chỉ đọc, database giả trong RAM), cổng host 4191, tự khởi động lại. Tunnel `dua-pet-room-preview-link` dùng Cloudflare Quick Tunnel với `--protocol http2`, chuyển tới `http://127.0.0.1:4191`; không sửa DNS hoặc container production. Link có thể đổi nếu tạo lại tunnel, khi đó lấy URL mới từ log container. Không dùng lại tunnel QUIC vì môi trường chặn UDP.

Đã chạy `COMPANION_PREVIEW_ORIGIN=https://accounting-battery-interface-somerset.trycloudflare.com node scripts/check-pet-room-controls-local.mjs`: hai danh tính riêng, vào sân, bấm nhanh 4 hướng, giữ phím, chạm điểm đến, đồng bộ vị trí, chat hai chiều và điện thoại đều qua. Đây là kiểm tra qua HTTPS tunnel thực, không chỉ loopback/IP trên host.

Bong bóng chat hiện trên đầu đúng thú của người gửi cho cả người gửi và những người khác, có đuôi và đi theo vị trí thú. Giữ khoảng 9 giây tính từ lúc nhận tin trên mỗi máy (không so giờ máy với timestamp server), tin mới thay tin cũ; lịch sử vẫn nằm trong khung chat. Tin lịch sử lúc mới vào sân không bật thành bong bóng. Có giới hạn dòng, căn lại khi sát mép sân và hỗ trợ giảm chuyển động.

Kiểm tra: `COMPANION_PREVIEW_ORIGIN=<preview-url> node scripts/check-pet-room-speech-local.mjs`, dùng hai trình duyệt lệch đồng hồ +4 giờ và -4 giờ, xác minh cùng thấy tin trên đúng nhân vật, di chuyển vẫn giữ bong bóng, tự ẩn và giữ lịch sử.

Ô nhập chat hiện ngay dưới sân và vẫn dùng được khi thu gọn lịch sử bên phải. Enter gửi (trừ khi đang ghép chữ bằng IME); con trỏ ở lại để nhắn tiếp. Focus ô nhập dừng hướng/điểm đến hiện tại, WASD và mũi tên không điều khiển thú khi gõ; Esc đưa focus lại sân. Tin mới chỉ cuộn bên trong lịch sử, không kéo cả trang xuống. Trên điện thoại, ô nhập dùng cỡ chữ 16px.

Kiểm tra bố cục/thao tác chat: `COMPANION_PREVIEW_ORIGIN=<preview-url> node scripts/check-pet-room-composer-local.mjs`.

Bố cục toàn màn hình: sân chiếm trọn vùng dưới navbar, nền SVG giữ tỉ lệ và phủ kín vùng sân. Ô chat cố định ở đáy vùng nhìn, không cần cuộn trang. Lịch sử mặc định ẩn; nút Lịch sử góc trên phải mở drawer gồm người trong sân và tin nhắn. Cụm 4 hướng thành chữ T nhỏ ở góc dưới phải, phía trên ô chat; drawer chừa khoảng trống để không che cụm này. Chiều cao theo visualViewport để thích ứng khi bàn phím điện thoại mở.

Kiểm tra bố cục: `COMPANION_PREVIEW_ORIGIN=<preview-url> node scripts/check-pet-room-fullscreen-local.mjs`.

## Dứa Café · 08/11/2026

Giao diện `/pet-room` đã đổi từ Sân Mây Dứa thành café minh họa vector, có mái hiên sọc, cửa sổ vòm, quầy pha chế, sàn gạch, cây xanh và bốn bàn: Tán Lá, Nắng Mai, Mây Êm, Hoa Nhỏ. Mỗi bàn có sáu ghế, tổng cộng 24 chỗ. Thiết kế ở `src/CafeScenery.tsx`, bố trí ghế dùng chung client/server ở `shared/pet-cafe.mjs`. Docker auth cần copy thư mục `shared`.

Chạm ghế trống để ngồi ngay vào ghế; nút Đứng dậy quay lại lối đi. Server quyết định chỗ ngồi và từ chối ghế đã có người. Không di chuyển khi ngồi; nhiều tab cùng tài khoản dùng chung bàn/ghế. Khi mất kết nối tab cuối, ghế được giải phóng theo cơ chế presence/lease hiện tại. Chưa có tìm đường hoặc va chạm đồ nội thất.

Chat chia theo kênh: người đứng nhận chat sảnh; người ngồi chỉ nhận chat bàn hiện tại. Server lọc cả SSE và lịch sử polling, không gửi toàn bộ tin xuống client để ẩn bằng CSS. Khi đổi bàn/đứng dậy, client xóa chat và bong bóng kênh cũ. Người mới ngồi có thể xem lịch sử bàn đó; đây là chat cộng đồng theo bàn, không phải hội thoại riêng theo lời mời. Migration SQLite thêm `table_id`, tin cũ thuộc sảnh; vẫn giữ giới hạn 500 tin toàn quán. Chưa tích hợp WebRTC/SFU hoặc mic; nhãn “Mic · sắp có” là thông tin, không phải nút bật mic.

Sân khớp hệ tọa độ với đồ vật theo tỉ lệ 1000 × 700. Điện thoại giữ kích thước ghế có thể chạm và cuộn ngang trong sân để xem toàn quán. Chat và nút đứng dậy luôn ở đáy màn hình, lịch sử mở trong drawer. Có hướng dẫn và tùy chọn ẩn bong bóng; hỗ trợ reduced motion.

Kiểm tra backend: `docker run --rm --network none -v "$PWD:/app:ro" -w /app node:24-alpine node --test server/pet-room.test.mjs` (8 tests, bao gồm ghế trùng, bàn đủ 6 người, cách ly chat, đổi kênh, nhiều tab và hết hạn polling). Browser: `COMPANION_PREVIEW_ORIGIN=http://localhost:4192 node scripts/check-pet-cafe-local.mjs` (3 danh tính, SSE + polling, chat theo bàn, ngồi/đứng, vuốt ngang, di chuyển, kích thước 320/390px, ảnh desktop/mobile trong `/tmp/dua-cafe-*.png`). Script fullscreen cũ giả định bản đồ luôn phủ chiều ngang màn hình, không còn là tiêu chí bố cục café.

Preview chia sẻ đã được cập nhật cả frontend và backend café: https://accounting-battery-interface-somerset.trycloudflare.com/pet-room. Đã chạy `check-pet-cafe-local.mjs` qua chính URL HTTPS này và pass. Build TypeScript + Vite pass; kiểm tra composer và bong bóng chat cũ cũng pass (chạy riêng để tránh các bài kiểm tra cùng gửi tin sảnh làm nhiễu nhau). Container thử cổng 4192 đã dừng; preview chia sẻ cổng 4191 tiếp tục chạy, không cập nhật production.

## Sửa rời bàn và toàn màn hình · 08/11/2026

Bản đồ café phủ kín chiều rộng và chiều cao vùng dưới navbar đến thanh chat, thay cho bản đồ giữ tỉ lệ lọt giữa hai khoảng nền. Tiêu đề, nút Rời quán và thanh trạng thái nổi trên sân. Mobile vẫn cuộn ngang bên trong sân, không cuộn cả trang.

Nút Đứng dậy luôn hiện chữ trên điện thoại, kể cả khi mở lịch sử. Có thể đứng dậy bằng cách bấm lại ghế của mình, chạm sàn hoặc dùng phím hướng/WASD/cụm điều khiển: client gọi `/seat` để rời bàn trước rồi mới tiếp tục di chuyển. Chuyển kênh SSE phải giữ hướng/điểm đến trong trường hợp tự đứng dậy; nếu xóa trạng thái điều khiển khi nhận snapshot thì nhân vật chỉ đứng lên mà không đi tiếp. Sau khi chọn ghế/đứng dậy bằng nút, focus quay về sân để phím hướng dùng được ngay. Vuốt sân trên cảm ứng không được tính thành chạm điểm đến. Nút Rời quán ở góc trên đưa về `/shop?tab=pet` dù đang ngồi.

Regression: `COMPANION_PREVIEW_ORIGIN=http://localhost:4191 node scripts/check-pet-cafe-exit-local.mjs` kiểm tra phủ kín bản đồ, bốn cách rời ghế, nhãn đứng dậy trên mobile, drawer đang mở, 320/390px và rời quán khi đang ngồi. Ảnh `/tmp/dua-cafe-fullscreen-desktop.png`, `/tmp/dua-cafe-fullscreen-mobile.png`.

Đã chạy regression rời bàn/toàn màn hình qua URL HTTPS chia sẻ và pass, gồm touch trên mobile. Vite build pass; backend không thay đổi trong lượt sửa này.

## Quán lớn và camera theo thú · 08/11/2026

Bản đồ là một thế giới giữ tỉ lệ 10:7, rộng tối thiểu 2200px trên desktop (hoặc 1,6 lần chiều rộng vùng nhìn) và 1500px trên điện thoại. Vùng nhìn vẫn phủ kín màn hình dưới navbar; chat và các nút thao tác nằm ngoài bản đồ, không chạy theo camera.

`src/useCafeCamera.ts` dùng requestAnimationFrame để cuộn camera cục bộ theo tọa độ thú, easing theo thời gian, chặn biên và ResizeObserver khi vùng nhìn thay đổi. Camera không gửi thêm request realtime và không cập nhật React state mỗi frame. Reduced motion chuyển camera trực tiếp. Camera ngắm thú ở gần giữa khung nhìn, hơi thấp hơn tâm để chừa chỗ cho HUD phía trên.

Sơ đồ nhỏ góc trái hiển thị bốn bàn, vị trí thú và khung nhìn. Bấm tên/số bàn trên sơ đồ để xem vị trí bàn, không dịch chuyển nhân vật. Lăn chuột hoặc vuốt tạm ngừng theo thú; nút Về chỗ thú đưa camera trở lại. Đi bộ/chạm điểm đến hoặc chọn ghế cũng bật lại camera theo thú. Chạm sàn tính tọa độ theo khung bản đồ sau khi camera cuộn. Touch chỉ tạo điểm đến khi chạm ngắn, không tính thao tác vuốt thành đi bộ.

Kiểm tra: `COMPANION_PREVIEW_ORIGIN=http://localhost:4191 node scripts/check-pet-cafe-camera-local.mjs`, gồm thế giới lớn hơn màn hình, theo hai trục, tọa độ chạm sàn khi camera dịch chuyển, sơ đồ/xem bàn, ngồi/đứng, điều khiển điện thoại, resize 390/320px, vuốt cảm ứng, reduced motion và biên bản đồ. Ảnh `/tmp/dua-cafe-camera-desktop.png`, `/tmp/dua-cafe-camera-mobile.png`. Các script cũ dùng điểm tuyệt đối trên toàn bản đồ có thể nằm ngoài camera; cần dùng sơ đồ để xem bàn trước khi chọn ghế.

Nút hướng bấm nhanh khi đang ngồi giữ hướng dự định và tính đích ngắn từ vị trí đứng dậy do server trả về; không tiếp tục đi về tọa độ tính từ ghế cũ. Đây là trường hợp được kiểm tra trước thao tác vuốt trong regression camera.

Bản camera cuối đã pass TypeScript + Vite build và toàn bộ `check-pet-cafe-camera-local.mjs` qua chính link HTTPS preview chia sẻ (bao gồm touch pan thật bằng Chromium CDP). Không thay đổi backend hoặc production trong lượt này.

## Blind Box trong lưới quà và điều kiện vào café · 08/11/2026

Tiệm Dứa ở tab Tất cả có một ô Blind Box nằm đầu lưới sản phẩm, thay cho banner riêng phía trên. Ô dùng artwork túi có sẵn, giá từ sản phẩm `mystery-egg` trong API, nút Khám phá mở tab Blind Box; tổng số món có tính ô mới. Các danh mục khác vẫn lọc như trước.

Nút café trên navbar luôn hiện, kể cả tài khoản chưa có thú hoặc khách chưa đăng nhập. Khi chưa có thú đã nở, bấm nút mở dialog: “Bạn phải sở hữu 1 pet cute mới được vào khu vực này.” Có link Ghé Blind Box và nút Để sau. Tài khoản đã có thú vào café bằng một lần bấm. Khi đang kiểm tra hoặc lỗi tải thú, không cho qua; lỗi có nút thử lại. Thông tin thú được gắn với mã tài khoản hiện tại và xóa khi đổi tài khoản/đăng xuất. Server vẫn kiểm tra thú ở API; truy cập URL `/pet-room` trực tiếp khi chưa có thú cũng hiển thị lời nhắc và đường dẫn Blind Box.

Preview có danh tính `no-pet` không được tự cấp thú: `/__preview/shop?as=no-pet` mở Tiệm Dứa để kiểm tra từ nút navbar. Các danh tính `dua/may/nang` và khách preview tự sinh vẫn có thú như trước. Đây chỉ là dữ liệu giả trong RAM.

Kiểm tra: `COMPANION_PREVIEW_ORIGIN=http://localhost:4192 node scripts/check-shop-pet-entry-local.mjs`, gồm ô/thống kê sản phẩm, không còn banner, người chưa có thú, khách chưa đăng nhập, server/direct URL trả 409, link Blind Box, người có thú vào thẳng, tải thú lỗi và thử lại, modal mobile và lưới sản phẩm mobile. Ảnh `/tmp/dua-shop-blind-box-card*.png`, `/tmp/dua-cafe-pet-required*.png`. Không tự mua túi hoặc thay đổi bộ sưu tập trong bài kiểm tra.

Build TypeScript + Vite và regression UI đã pass. Kiểm tra qua URL HTTPS chia sẻ cũng pass, bao gồm lưới sản phẩm trên điện thoại. Có thể thử tài khoản chưa có thú tại https://accounting-battery-interface-somerset.trycloudflare.com/__preview/shop?as=no-pet. Container kiểm tra cổng 4192 đã dừng; không cập nhật production.

## Bộ thú rõ nét, tươi màu hơn · 08/11/2026

Vẽ lại `CompanionArt.tsx` cho cả 8 nhân vật: đổi bảng màu tươi và nét viền theo màu từng bé; một đường nét đầu rõ ràng, thân/ngực sáng tách biệt, tay và bàn chân có viền. Quả dứa có thân vàng cam, lá xanh hai sắc độ, vân mắt và viền riêng. Chùm lá nằm dưới cằm, tách khỏi miệng; tay cầm hai bên không phủ mất quả. Rái cá cầm vỏ sò có múi, gấu cầm hũ mật ong có nắp/nhãn, kỳ lân cầm sao có viền. Giữ tên, mã thú, cơ chế chọn thú, tỉ lệ rút và tất cả trạng thái chăm sóc/di chuyển. Màu thẻ trong `blindBoxCatalog.json` được tăng sắc độ cùng bộ thú.

Toàn bộ vị trí dùng cùng component nên cập nhật cả thẻ Blind Box, màn hình xuất hiện, icon navbar, chăm sóc và thú trong café. Điều chỉnh CSS đường viền bỏ nét mờ cũ; trạng thái ăn ẩn tay thường để không chồng hai cặp tay.

Kiểm tra: TypeScript + Vite build; `COMPANION_PREVIEW_ORIGIN=http://localhost:4191 node scripts/check-pet-art-local.mjs`. Bài kiểm tra render 8 bé, màn xuất hiện Mèo Dứa, khoảng cách thực tế từ miệng đến quả dứa, navbar và mobile. Request mua túi được mock trong trình duyệt nên không đổi ví hoặc bộ sưu tập. Ảnh `/tmp/dua-pets-vivid-lineup.png`, `/tmp/dua-pets-vivid-cat-reveal.png`, `/tmp/dua-pets-vivid-dialog.png`, `/tmp/dua-pets-vivid-cat-mobile.png`, `/tmp/dua-pets-vivid-dragon-mobile.png`, `/tmp/dua-pets-vivid-nav.png`.

Đã kiểm tra bộ thú mới qua URL HTTPS preview chia sẻ: pass 8 thẻ, khoảng cách miệng/quả dứa, màn xuất hiện, icon nhỏ và mobile. Không cập nhật production.

## Bàn ghế đúng tỉ lệ và dễ nhận biết · 08/11/2026

Thay hình ellipse và các ô vuông lớn bằng SVG đồ nội thất riêng trong `src/CafeFurniture.tsx`. Bàn có mặt gỗ, độ dày mép bàn, bốn chân, thanh giằng, cốc có quai và chậu cây nhỏ; biển số “BÀN 01…04” nằm trên mép trước. Ghế có lưng tựa cong, nan gỗ, đệm ngồi, chân và bóng đổ, với hai hướng trước/sau. Khi có người ngồi chỉ đổi màu đệm, giữ nguyên khung gỗ.

Giới hạn kích thước sprite: bàn 180–240px, ghế rộng 48–68px/cao 62–82px, thú đi bộ 72px và khi ngồi 68px. Thảm giảm từ 31% xuống 18% chiều rộng bản đồ. Tọa độ 6 ghế trong `shared/pet-cafe.mjs` được gom về gần bàn hơn; client và server dùng chung, cần nạp lại backend preview khi đổi tọa độ. Vẫn giữ 4 bàn/24 ghế, camera theo thú và kênh chat theo bàn.

Kiểm tra: TypeScript + Vite build; 8 backend tests `server/pet-room.test.mjs`; `COMPANION_PREVIEW_ORIGIN=http://localhost:4192 node scripts/check-pet-cafe-furniture-local.mjs` kiểm tra tỉ lệ bàn/ghế so với thú ở desktop và mobile, đủ sáu khách thật bằng danh tính preview, 24 ghế chạm tối thiểu 44px, đứng dậy, di chuyển và màn hình 320px. Script giải phóng các lease thử sau khi chạy. Ảnh `/tmp/dua-cafe-furniture-desktop.png`, `/tmp/dua-cafe-furniture-six-guests.png`, `/tmp/dua-cafe-furniture-mobile.png`.

Regression bàn ghế đã pass qua URL HTTPS preview chia sẻ, gồm bàn đủ sáu người và mobile. Container kiểm tra 4192 đã dừng; preview chia sẻ tiếp tục chạy. Không cập nhật production.

### Hướng ngồi và nét vẽ pet (2026-11-08)

- Ghế 4, 5, 6 (seat index 3–5) dùng góc nhìn từ sau của `CompanionArt`, hướng về bàn; không hiện mặt hay vật đang ôm xuyên qua lưng. Ghế 1–3 giữ góc nhìn trước. Khi đứng dậy, bé trở lại góc nhìn trước.
- Hướng nhìn được suy ra từ seat trong snapshot chung, nên mọi khách đều nhìn thấy cùng một tư thế.
- Bộ pet trở lại dáng tròn, màu pastel và viền nhẹ; giữ vân và lá dứa rõ, cách miệng một khoảng.
- Kiểm tra bằng `check-pet-art-local.mjs` và `check-pet-cafe-furniture-local.mjs` trên preview giả lập: đủ 8 loài, 3 góc nhìn sau / 3 góc nhìn trước, không có mặt trong hình nhìn sau, đứng dậy/di chuyển, desktop và mobile 390/320px.

### Sảnh 50 người và HUD (2026-11-08)

- Giới hạn server: tối đa 50 người không ngồi bàn, cộng 24 ghế độc quyền (4 × 6), tổng cộng 74 người. Người mới vào sảnh trước, nên khi sảnh đầy sẽ được báo chờ rồi thử lại. Áp dụng chung SSE và polling, đếm theo user, không theo tab.
- Người đang ở trong quán được nối lại tab khi đầy. Khi sảnh đầy, thao tác đứng dậy bị từ chối và giữ nguyên ghế/kênh chat; vẫn đổi sang ghế trống hoặc Rời quán được. Lease hết hạn/đóng kết nối cuối giải phóng chỗ như trước.
- HUD gom nút trên vào một cụm, chat thành dock nổi, minimap và nút hướng tách khỏi dock. Hiển thị riêng số người sảnh /50 và số ghế bàn /24; mobile thu gọn phần thông tin phụ.
- Backend: `node --test server/pet-room.test.mjs` trong Node 24: 9/9 pass, gồm 74 người, từ chối người thứ 75 qua cả SSE/polling, tab nối lại, đứng dậy khi đầy, chuyển sảnh/bàn và hết hạn lease. Đây là kiểm thử giới hạn chức năng, chưa phải đo tải 74 trình duyệt di chuyển đồng thời.

### Chat ngay sau khi chọn ghế (2026-11-08)

- Trước đây chọn ghế xong trả focus về bản đồ: gõ A/S/D/W lập tức điều khiển pet đứng dậy. Nay chọn ghế xong chuyển focus sang ô chat sau khi React bật lại input; đứng dậy vẫn trả focus về bản đồ. Esc khi nhập vẫn quay lại điều khiển.
- Khi không mở lịch sử, dock hiện lời mời nhập tin hoặc tin gần nhất của đúng bàn hiện tại. Đứng dậy/đổi bàn xóa thông tin kênh cũ như trước; không thay đổi cơ chế phân phối chat ở server.
- `check-pet-cafe-chat-focus-local.mjs`: gõ ngay sau khi ngồi, chuỗi WASD không làm đứng dậy, nháp không mất qua polling, gửi bằng click/Enter, nhận ở bàn cùng và cách ly bàn khác, ghế 4 mobile, xem lịch sử và đứng dậy.

### NPC chủ quán Dứa (2026-11-08)

- `CafeHost.tsx` vẽ NPC quả dứa đội lá, tạp dề xanh, cầm ly nước tại quầy (50%, 34%). Chớp mắt và hơi nước chuyển động nhẹ, tắt với reduced motion.
- Lời chào mặc định: “Dứa Café sắp khai trương rồi! Mời bạn chọn một chỗ, ngồi nhâm nhi ly nước nha.” Bấm NPC để mở/thu lời chào; tên ở trên đầu. Nút Gặp chủ quán Dứa trên minimap đưa camera về quầy.
- NPC là scenery, không vào roster, không dùng chỗ ở sảnh/ghế, không ghi hoặc phát tin trong kênh chat. Tương tác không làm nhân vật người chơi di chuyển.
- `node scripts/check-pet-cafe-host-local.mjs` trên preview giả lập: NPC duy nhất, đúng lời chào, minimap, mở/thu, không gửi chat/chiếm chỗ, desktop/mobile, reduced motion.

### Quầy đồ uống và ly theo ghế (2026-11-08)

- Dọn hai ly trang trí cố định khỏi `CafeTableArt`; giữ chậu lá nhỏ ở giữa. Chỉ khách có `drinkId` và đang ngồi mới có ly trên mặt bàn. Sáu vị trí SVG tương ứng sáu ghế, không đặt ly chung cho cả bàn.
- Quầy có Trà dứa, Matcha sữa, Cà phê sữa, Soda dâu. Mở bằng Đồ uống ở cụm nút trên hoặc Xem menu bên chủ quán. Chọn món rồi chọn bàn/ghế ngay trong dialog. Chọn ghế trên bản đồ khi chưa có món sẽ mở menu và đánh dấu ghế vừa chọn.
- Giai đoạn này đồ uống miễn phí, có nhãn Không trừ DUA; không đụng ví hay shop_orders. Chưa có yêu cầu giá bán/thu phí.
- Server lưu `drinkId` trong presence từng user, validate menu trước khi đổi món/ghế, phát chung qua SSE/polling. Ghế bị chiếm hoặc món không hợp lệ không làm đổi đơn cũ. Chuyển ghế/bàn thì ly đi theo; đứng dậy, ngắt kết nối cuối hoặc lease hết hạn thì dọn ly. Món được nhớ trong phiên khi đứng dậy để ngồi lại không phải chọn lại.
- Có thể đổi món cho ghế của chính mình trong menu. Người khác không chọn được ghế đang có khách. Sau đóng menu và ngồi thành công, focus về ô chat.
- Node 24 `server/pet-room.test.mjs`: 10/10 pass, gồm đồng bộ drinkId, sai món/ghế, đổi món/ghế, đứng dậy và disconnect. Browser `check-pet-cafe-drinks-local.mjs`: bàn trống, 4 món, gọi món trước/chọn ghế trước, 6 ly đúng vị trí, đồng bộ khách, chat, dọn bàn, ví không đổi, menu 390/320px và chọn bàn cuối menu.
- `check-pet-cafe-chat-focus-local.mjs` vẫn pass sau khi thêm menu. Các script café cũ dùng `cafe-drink-test-helper.mjs` để đi qua bước chọn món lần đầu.

### Hạn đồ uống 60 phút và rời quán (2026-11-08)

- User xác nhận chỉ giữ ghế đang có khách, không giữ nguyên cả bàn. Khách mới vẫn chọn được các ghế trống khác ở cùng bàn; API chỉ từ chối ghế trùng. Menu ghi rõ mỗi người giữ một ghế.
- Mỗi lần gọi món mới tạo `drinkExpiresAt = serverNow + 60 phút`. Chuyển bàn/ghế hoặc đứng dậy/ngồi lại không gia hạn. Không nhận thời hạn từ client. Khi hết hạn, server xóa món và broadcast presence; giữ nguyên người/ghế/kênh chat. Dọn theo tick tối đa 3 giây và ngay trước khi xử lý snapshot/tương tác.
- Khi hết nước vẫn được ngồi trò chuyện; có thể mở quầy gọi ly mới. Menu báo hạn 60 phút hoặc đến khi rời Petroom. Đồ uống vẫn miễn phí theo bản trước, chưa thêm giá bán.
- SSE gắn visitId cho từng tab. Khi rời trang, client luôn gửi leave, server đóng đúng stream/tab đó và trả chỗ ngay, không chờ reverse proxy phát hiện disconnect. Không tác động user khác; nếu vẫn còn tab của cùng người trong quán, presence/ly được giữ. Polling vẫn có lease 15 giây làm dự phòng nếu mất kết nối đột ngột.
- Backend Node 24: 13/13 pass, gồm khách thứ hai cùng bàn, từ chối ghế trùng, đúng mốc 60 phút, đổi ghế không gia hạn, hết nước không đẩy khách, gọi mới, rời quán ngay, giữ tab khác và bảo vệ phiên người khác.

Kiểm tra thêm idle stream: nhảy đồng hồ server qua mốc 60 phút rồi không gửi move/snapshot; tick dọn ly tự phát presence đến khách, giữ nguyên ghế. Browser quầy đồ uống và chat riêng SSE/polling vẫn pass sau cập nhật visitId.

### Mic theo bàn và tín hiệu ba chấm (2026-11-08)

Đã thay Mic sắp có bằng mic WebRTC chủ động bật/tắt; xem `docs/pet-cafe-voice-local.md` cho hành vi, giới hạn TURN và cách kiểm tra. Chat người ngoài chỉ có activity ba giây, không chuyển nội dung. Khi đổi kênh, render cũng loại bỏ các bong bóng chữ không còn cùng bàn.

### Menu có giá và bắt buộc đặt món (2026-11-08)

Bản trả DUA thay giai đoạn nước miễn phí. Xem `docs/pet-cafe-paid-menu-local.md` cho bảng 12 món, xác nhận thanh toán, điều kiện đặt nước hoặc đồ ăn trước khi ngồi, transaction ví/ghế và kiểm tra chống trừ lặp. Hạn 60 phút, mic và chat riêng theo bàn vẫn giữ nguyên.
