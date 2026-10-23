# DUA Arena realtime

`/arena` có tám phòng hệ thống chạy tự động theo lịch máy chủ và các phòng do người dùng tạo do chủ phòng điều khiển. Các mốc chờ tự động dưới đây chỉ áp dụng cho phòng hệ thống. Mỗi trận có 5 câu × (tối đa 15 giây trả lời + 10 giây công bố đáp án). Trận kế tiếp bắt đầu đúng 100 giây sau khi câu cuối kết thúc, kể cả khi trận kết thúc sớm. Bảng kết quả hiển thị trong 20 giây đầu của thời gian chờ rồi chuyển sang phòng chờ; không cộng thêm 20 giây vào 100 giây. Phòng mới mở lần đầu chờ 100 giây. Mọi người nhận cùng câu hỏi qua Server-Sent Events mỗi giây. Khi tất cả tài khoản đã ghi danh thi đấu đều chốt đáp án, máy chủ công bố ngay; nếu còn người chưa trả lời thì công bố khi hết 15 giây. Sau 10 giây xem đáp án, cả phòng tự chuyển câu; không có nút chuyển câu.

Cần đăng nhập để ghi danh. Tối đa 200 người thi đấu/phòng/trận; mỗi tài khoản một đáp án/câu. Người vào khi trận đã bắt đầu được tham gia ngay từ câu đang mở; các câu trước đó tính 0 điểm. Nếu vào trong 10 giây công bố đáp án, người mới chờ đến câu tiếp theo; không được trả lời câu đã công bố. Người mới được tính vào điều kiện tất cả trả lời cho câu đang mở và các câu tiếp theo. Thời điểm công bố các câu đã kết thúc được lưu cố định trong `arena_rounds`, nên người mới không làm mở lại câu hoặc kéo dài thời gian công bố. Điểm được tính từ đáp án ở máy chủ, chỉ công bố khi mọi người đã trả lời hoặc hết thời hạn. Đồng điểm thì đồng hạng. Danh sách hiển thị tối đa 50 người, vị trí cá nhân vẫn được trả về. Số người là số tài khoản ghi danh thực, không phải số kết nối đang online. Mỗi câu đúng cộng 3 DUA khi công bố đáp án; không cộng XP.

`server/arena.mjs` lưu lượt tham gia và đáp án trong SQLite hiện có, giữ qua restart và reconnect. Dữ liệu trận dọn sau 7 ngày. Không gửi đáp án/giải thích khi còn người chưa trả lời và chưa hết giờ. Bộ câu hỏi nằm ở `server/arena-catalog.json`, không đưa vào bundle frontend. Lịch và index được tính từ đồng hồ máy chủ; frontend chỉ hiển thị countdown đã bù lệch giờ. Lịch hiện tại của từng phòng được lưu trong `arena_matches`, giữ qua restart. Khi trận đang diễn ra, thẻ phòng hiển thị “Đang thi đấu · Có thể vào ngay” thay cho dự đoán thời gian trận sau. Nếu mất kết nối, trả lời bị tạm khóa; SSE tự kết nối lại và lấy trạng thái hiện tại. Ghi đáp án cần cookie phiên và kiểm tra Origin. Stream được đóng khi phiên hết hiệu lực và giới hạn 4 stream/tài khoản.

Nginx tắt buffering/gzip riêng cho stream và gửi lại `X-Accel-Buffering: no` cho lớp reverse proxy bên ngoài. Frontend tự lấy snapshot qua GET `/api/arena/:room/state` nếu hơn 2,5 giây không nhận được SSE; cách đồng bộ dự phòng cũng chạy khi quay lại tab. Cần triển khai cả `auth` và `web`. Triển khai theo thứ tự auth trước, web sau để Nginx nhận địa chỉ upstream mới. Sao lưu SQLite trước khi cập nhật schema.

Kiểm tra:

- Node 24: `node --test server/arena.test.mjs`.
- Node 24 + Chromium: `node node_modules/@playwright/test/cli.js test tests/dua-arena.spec.ts --workers=1` (cần cổng 3001 và 4173 trống). Test dùng SQLite trong bộ nhớ, hai người chơi, SSE thật, và thời gian máy chủ điều khiển được; không dùng dữ liệu production.
- `npm run build` và `npx oxlint src/DuaArena.tsx src/arenaModel.ts server/arena.mjs server/arena.test.mjs tests/dua-arena.spec.ts`.

## NPC Dứa

Ảnh tạo bằng skill imagegen, built-in tool; lưu tại `public/images/arena/npc-dua-gaming-v1.png`. Đã xem và kiểm tra ảnh đầu ra. Prompt:

> Use case: stylized-concept. Asset type: transparent PNG mascot for a Vietnamese multiplayer quiz game's website. Primary request: NPC Dứa, a lovable yet confident pineapple esports host, full body, golden pineapple body with tasteful diamond scales, expressive big eyes, emerald leaf crown, futuristic over-ear cyan gaming headset with small microphone, short dark navy esports jacket with luminous cyan edging, sneakers, one hand welcoming players. Premium polished 3D game character illustration, charming rounded proportions, high quality materials, cinematic teal and warm gold rim lighting. Centered character occupying 85 percent of square composition, readable face at small size. True transparent background, no floor or backdrop. No words, letters, logos, watermarks, extra characters or weapons.

Giao diện danh sách phòng hiển thị thời gian bắt đầu trực tiếp trên từng thẻ (phút và giây), cập nhật theo đồng hồ máy chủ. Nếu đang thi đấu, thẻ báo thời gian đến trận kế tiếp. Phần giới thiệu gọn, thẻ nền phẳng và mô tả nội dung thay cho khẩu hiệu.

Thời điểm công bố sớm được tính từ đáp án cuối cùng đã lưu trong SQLite. Trình tự và thời gian chuyển câu giữ nguyên khi tải lại trang hoặc khởi động lại dịch vụ. Phòng không có người thi đấu vẫn chạy theo thời gian tối đa, không tự bỏ qua câu.

Bộ kiểm thử trình duyệt có tình huống người thứ hai vào sau lúc trận bắt đầu, chốt đáp án hợp lệ, và kiểm tra mốc trận mới sau đúng 100 giây kể từ khi kết thúc.

## BXH bên ngoài phòng

Khung chọn phòng gom nút ghép ngẫu nhiên, phòng đông người, tab loại phòng và các thẻ vào một nền chung. BXH thế giới nằm ở cột phải, bám khi cuộn trên desktop. Màn hình tối đa 1100px có nút BXH cạnh tab phòng, mở bảng nổi với nút đóng và hỗ trợ Escape; đóng bảng trả focus về nút mở. BXH cộng số câu trả lời đúng đã công bố trong 7 ngày gần đây, trên cả 8 chủ đề. Chỉ tính đáp án khi `arena_rounds.reveal_at` đã đến, không lộ điểm câu đang trả lời. Hiển thị top 10, số trận có câu đã công bố, đồng hạng khi cùng điểm và vị trí cá nhân nếu ngoài top 10. Không trả email hoặc ID tài khoản. Lobby làm mới mỗi 5 giây; truy vấn tổng hợp có cache 5 giây và xóa cache ngay khi công bố đáp án mới. BXH trong phòng vẫn tính riêng trận hiện tại.

## Giai đoạn thử nghiệm: chỉ admin

Arena mở cho mọi tài khoản đăng nhập (Free, Plus, Pro và admin). Frontend yêu cầu đăng nhập trước khi mở nội dung; API kiểm tra phiên và Origin cho các thao tác ghi. Route `/arena` và bundle `DuaArena-*.js` không được đặt sau `/_admin_check`: chặn bundle sẽ làm React lazy import thất bại và gây màn hình trắng với tài khoản thường. Bundle giao diện được phục vụ như tài nguyên tĩnh công khai; ngân hàng câu hỏi/đáp án vẫn nằm ở máy chủ, API và stream yêu cầu phiên đăng nhập hợp lệ. Giữ nguyên kiểm tra admin cho `/admin` và bundle quản trị.

## Giao diện arcade

`src/ArenaArcade.css` dùng viền mực đậm, nút vàng có cạnh nổi, nền màu theo phòng và bảng thành tích màu giấy. `src/ArenaRoomArt.tsx` vẽ tám đạo cụ game bằng SVG gốc (xúc xắc, máy chủ, biểu tượng Python, mảnh ghép, biểu đồ, bảng tính, chip AI và quân mã), không tải ảnh ngoài hoặc dùng ảnh giả giao diện. NPC hiện có được giữ lại ở phần giới thiệu và trong trận. Luật chơi, lịch chờ 100 giây, BXH và quyền admin không thay đổi. Kiểm tra ảnh desktop/mobile trong bộ test Arena trước khi triển khai.

Thời gian trả lời và xem đáp án dùng chung cấu hình `server/arena-timing.json` cho máy chủ và thanh thời gian trên giao diện: 15 giây trả lời, 10 giây công bố; trả lời đủ người vẫn công bố ngay. Thời gian chờ giữa trận giữ nguyên 100 giây.

Arena dùng light mode đồng bộ DUA Edu: nền trắng ngà, xanh lá, hình phòng màu pastel; thẻ game và nút vàng giữ cạnh nổi. Màn chờ, câu hỏi, kết quả, trạng thái mất kết nối và thông báo lỗi cũng dùng nền sáng với chữ tối. Không thay đổi thời gian 15 giây/10 giây hoặc quyền admin.


## Đấu với bạn bè và chia sẻ

Lobby có hai chế độ: Đấu cộng đồng và Đấu với bạn bè. Chọn chủ đề trong chế độ bạn bè tạo phòng riêng với mã mời ngẫu nhiên 96 bit, chờ 100 giây rồi tự bắt đầu. Phòng bạn bè dùng cùng luật chơi và đồng hồ máy chủ, có BXH riêng, không cộng vào BXH cộng đồng. Phòng và lịch được lưu trong SQLite, giữ qua restart. Giới hạn tạo tối đa 10 phòng mỗi tài khoản trong 100 giây.

POST `/api/arena/friends/join` với `{topicId}` tạo phòng. Các endpoint join/state/stream/answer hỗ trợ mã `friend-<24 hex>`. Link `/arena?room=<id>` tự ghi danh vào đúng phòng, kể cả sau reload. Nút Chia sẻ phòng có ở cả phòng cộng đồng và phòng bạn bè; ưu tiên bảng chia sẻ của thiết bị, sau đó sao chép clipboard hoặc hiện ô link để sao chép thủ công. Chia sẻ tại lobby gửi link chế độ hiện tại. Các giới hạn tài khoản admin của giai đoạn thử nghiệm vẫn áp dụng cả với link mời.


## Cô giáo Dứa

Mascot hiện tại là `public/images/arena/co-giao-dua-v1.png`, tạo bằng skill imagegen (built-in), nền trong suốt. Phong cách minh họa đơn giản, kính tròn, áo xanh nhạt, cầm sách và vẫy chào. Thay mascot gaming ở lobby và các trạng thái phòng đấu.

`ArenaTeacher.tsx` hiển thị bong bóng thoại theo trạng thái thật: chào đón, sắp bắt đầu, có người chốt đáp án, nhắc 10 giây cuối, công bố, động viên và kết thúc trận. Máy chủ chỉ trả `roundHighlights` sau khi công bố đáp án: số người đúng và tên/thời gian của người trả lời đúng nhanh nhất trong câu hiện tại. Không lấy người đứng đầu BXH để đoán tốc độ, không gửi danh tính/đúng sai trước khi công bố. Truy vấn tách theo phòng, trận và câu, loại tài khoản bị khóa.

Cô giáo hiển thị lời nhắc bằng chữ trong bong bóng thoại, không phát giọng đọc.

## Ngân hàng câu hỏi và người tham gia

8 chủ đề gồm Tư duy & Logic, Giải mã & Phá án, Python, SQL, Excel, Phân tích dữ liệu, Công nghệ & AI, Đấu trí & Chiến thuật. Mỗi chủ đề có 50 câu trong `server/arena-catalog.json`, kèm nhóm kỹ năng, bốn lựa chọn và giải thích. Các ID phòng cũ được giữ để liên kết mời vẫn dùng được.

Mỗi trận chọn 5 câu không trùng. Ưu tiên câu chưa được chọn trong chủ đề, sau đó câu có số lần chọn thấp nhất và lần chọn gần nhất xa nhất; xáo ngẫu nhiên khi bằng nhau. Lịch sử dùng chung cho phòng cộng đồng và bạn bè; các trận phòng trống không làm tăng số lần sử dụng câu hỏi. Bộ đề và đáp án được chụp lại trong `arena_match_questions` trên máy chủ, giữ nguyên sau kết nối lại hoặc khởi động lại. API chỉ gửi câu đang mở và chỉ gửi đáp án sau công bố. BXH chấm theo bộ đề đã lưu, không theo vị trí trong ngân hàng.

Cụm avatar và số người tham gia dùng tài khoản thực, đếm duy nhất qua `arena_participants`; số này không mất khi dọn lịch sử thi đấu 7 ngày. Hiển thị tối đa 3 ảnh đại diện gần nhất, dùng chữ cái nếu chưa có ảnh. Không dùng số 644 minh họa trong ảnh tham chiếu.

## Thưởng DUA

Mỗi câu đúng nhận 3 DUA, tối đa 15 DUA cho trận 5 câu, áp dụng cả phòng cộng đồng và phòng bạn bè. Điểm BXH vẫn là 1 điểm/câu đúng. Phần thưởng được cộng khi công bố đáp án, đồng thời cập nhật ví Garden, nhật ký và sổ giao dịch DUA. Mỗi người chỉ nhận một lần cho từng câu/trận/phòng, kể cả khi tải lại, gửi lại, mở nhiều tab hoặc khởi động lại máy chủ. Khóa thưởng lưu lâu dài qua đợt dọn lịch sử Arena. Không trả thưởng lại cho câu đã công bố trước khi có tính năng này. Việc công bố và trả thưởng nằm trong cùng giao dịch để lỗi lưu ví không làm mất thưởng. Giao diện làm mới số dư khi nhận thưởng, hiển thị số DUA cho câu đúng và tổng DUA của trận.

Chờ 100 giây tính từ khi câu cuối kết thúc phần công bố đáp án. 20 giây bảng kết quả nằm trong khoảng chờ này; không cộng thêm vào 100 giây. Các phòng mới cũng chờ 100 giây.

## Chọn phòng ngẫu nhiên

Nút ở đầu danh sách phòng gọi `POST /api/arena/random/join`. Máy chủ chọn ngẫu nhiên phòng cộng đồng còn chỗ, chưa ở màn kết quả, có ít nhất một người khác đang hiện diện (heartbeat không quá 30 giây). Không đưa người chơi vào phòng riêng, phòng chỉ có chính họ hoặc phòng đã rời. `POST /api/arena/:room/leave` xóa hiện diện khi rời phòng; lịch sử trận và điểm được giữ. Nếu không có ứng viên, trả thông báo “Hiện không có phòng nào phù hợp với bạn!”.

### Chat tạm theo room

Chat mở ngay khi vào room theo quyền truy cập Arena hiện có, dùng được trong mọi giai đoạn trận. Tin nhắn theo room ID, không theo match ID, nên chuyển trận không xóa chat hay đóng room. Frontend gửi POST `/api/arena/:room/chat`; danh sách cập nhật qua SSE và snapshot đang có của Arena.

Nội dung chỉ nằm trong RAM của tiến trình auth: tối đa 50 tin/room, 500 ký tự/tin, hết hạn sau 30 phút và dọn RAM định kỳ mỗi phút. Restart mất lịch sử chat. Không có bảng chat hoặc ghi nội dung vào log. Giới hạn gửi 1 tin/2 giây/tài khoản, tối đa 256 room có lịch sử trong RAM; giới hạn này không đóng room Arena. Tên gửi lấy từ session, nội dung render dưới dạng text. Production hiện dùng một auth instance; nếu chạy nhiều instance cần đồng bộ kho chat tạm.

Cột phụ trong room dùng hai tab Trò chuyện/BXH, mặc định mở chat và giữ cả hai panel trong DOM để giữ bản nháp/vị trí cuộn. Khi xem BXH, tab chat đếm tin mới của người khác trong phần lịch sử còn lại. Tab BXH hiển thị hạng cá nhân nếu có. Không tự chuyển tab khi kết thúc trận; đổi room sẽ đặt lại về chat. Hỗ trợ phím mũi tên/Home/End trong tablist. Desktop chia hai cột, màn hình nhỏ đặt tab dưới khung chơi.

Số người trên phần giới thiệu lobby và chồng avatar phản ánh các tài khoản đang có mặt trong room (cả phòng cộng đồng và bạn bè), không dùng tổng lịch sử tham gia. Dùng heartbeat `arena_presence`, mỗi tài khoản tính một lần; rời phòng xóa presence, mất kết nối hết hạn sau 30 giây. Nhãn: “X người đang vào trận”. Số ghi danh/điểm của trận vẫn lưu riêng cho kết quả.

Lobby cộng đồng có cụm tối đa 3 phòng đông người ngay dưới phần giới thiệu, bấm để vào trực tiếp. Thẻ phòng và thứ tự danh sách dùng `activeCount` từ presence còn hạn 30 giây, loại tài khoản bị khóa; không dùng số ghi danh lịch sử (`count`). Các phòng có cùng số người giữ thứ tự chủ đề ban đầu. Phòng trống nằm sau; cụm top ẩn khi tất cả phòng trống. Chế độ tạo phòng bạn bè giữ thứ tự chủ đề và không hiển thị top phòng cộng đồng.

### Xem lại đáp án khi chờ

Phòng chờ hiển thị nút “Xem lại trận trước” nếu người chơi có câu đã trả lời trong trận đã kết thúc gần nhất của chính room đó. Khung ôn lại gồm các câu đã nộp, lựa chọn của người chơi, đáp án đúng, giải thích và nút chuyển câu; bỏ qua câu chưa làm. Đồng hồ trận mới luôn hiện, chat/BXH vẫn dùng được. Khi bắt đầu trận mới, khung ôn lại tự đóng để vào câu hỏi.

Snapshot `previousReview` chỉ xuất hiện trong giai đoạn waiting, lấy theo session user và room hiện tại từ câu hỏi/đáp án đã lưu. Chỉ dùng trận có vòng cuối kết thúc trước thời điểm xem, trong phạm vi lịch sử 7 ngày; không đọc đáp án tương lai hay của người khác. Không thêm bảng lịch sử mới, dùng chỉ mục `arena_answers_player_room` để tìm theo người chơi/room. Tải lại hoặc restart vẫn xem được nếu lịch sử còn hạn.

### Sảnh gọn và bộ câu hỏi riêng

- 8 chủ đề có sẵn nằm trong tab **Phòng hệ thống**. Sảnh giữ nhân vật Dứa và các thẻ phòng có hình minh họa theo phong cách trò chơi; BXH ở cột phải cạnh khung chọn phòng trên desktop; điện thoại mở BXH qua nút cạnh tab phòng. Hướng dẫn thu gọn. Nút tạo phòng và bộ câu hỏi nằm trong phần chào của Dứa.
- **Bộ câu hỏi** mở trình soạn: tên bộ, 5–50 câu, mỗi câu 4 lựa chọn khác nhau, một đáp án đúng và giải thích tùy chọn. Bộ được lưu trong SQLite, chỉ chủ sở hữu xem toàn bộ và dùng tạo phòng; mỗi trận rút 5 câu.
- **Tạo phòng** chọn bộ hệ thống hoặc bộ riêng; cả hai nguồn đều cho chọn công khai/riêng tư. Tab **Phòng cộng đồng** hiện phòng do mình tạo cùng các phòng công khai đang có người.
- Ô phòng đông người và ghép ngẫu nhiên tính cả phòng công khai dùng bộ riêng; không ghép vào phòng mời riêng.
- Phòng dùng bộ tự tạo có điểm trong trận nhưng không nhận DUA, không tính BXH thế giới. Phòng hệ thống và phòng mời dùng ngân hàng hệ thống giữ cơ chế thưởng hiện tại.
- API `GET/POST /api/arena/question-sets`; tạo phòng qua `POST /api/arena/friends/join` với `{setId,visibility:'public'|'private'}`. Bộ được giới hạn 50 bộ/tài khoản. Arena mở cho mọi tài khoản đã đăng nhập.

### Chủ phòng và bắt đầu thủ công

Mọi phòng người dùng tạo có lựa chọn công khai (hiện trong sảnh, ghép ngẫu nhiên khi có người) hoặc riêng tư (không liệt kê cho người khác, vào bằng liên kết có ID ngẫu nhiên). Mọi tài khoản đăng nhập đều được tham gia Arena. Chủ phòng là người tạo, không chuyển quyền khi rời phòng.

Chủ phòng được chọn lại ngân hàng hệ thống hoặc bộ riêng do mình sở hữu trong lúc chờ, và bấm **Bắt đầu trận**. API `POST /api/arena/{room}/configure` nhận `{matchId,topicId}` hoặc `{matchId,setId}`; `POST /api/arena/{room}/start` nhận `{matchId}`. Cả hai kiểm tra chủ sở hữu, phiên/Origin và trạng thái phòng; không cho đổi bộ khi trận đang diễn ra. Bộ riêng của người khác không được dùng.

Bắt đầu yêu cầu ít nhất 2 tài khoản đã vào phòng và có presence trong 30 giây gần nhất. Người đã rời, hết presence hoặc bị khóa không tính; nhiều tab của cùng tài khoản vẫn là một người. Máy chủ kiểm tra lại khi bấm bắt đầu. Chỉ người hiện diện được chuyển vào trận mới. Phòng chờ không chạy đếm ngược, không tự bắt đầu sau 100 giây. Sau kết quả 20 giây, phòng trở lại chờ chủ phòng bắt đầu trận tiếp theo. Các phòng hệ thống giữ lịch tự động.

`arena_room_controls` lưu loại phòng và trạng thái chờ/bắt đầu. Migration đưa các phòng cũ đang chờ lịch sang chờ thủ công, giữ nguyên trận đang diễn ra cho tới kết thúc. Chủ phòng nhận cờ `isOwner`, `canStart`, `selectedSource`; giao diện của thành viên không hiển thị điều khiển chủ phòng.

### Tên phòng và vòng đời

Form tạo phòng yêu cầu tên từ 1–80 ký tự, độc lập với tên bộ câu hỏi. API tạo nhận thêm `name`; client cũ bỏ qua trường này được dùng tên ngân hàng làm mặc định. Đổi ngân hàng không đổi tên phòng.

Khi tài khoản cuối cùng bấm rời phòng, phòng người dùng tạo được xóa ngay cùng dữ liệu trận và chat. Đóng tab/mất mạng có khoảng chờ 30 giây để tải lại hoặc kết nối lại; máy chủ dọn phòng trống mỗi 5 giây. Phòng hệ thống không bị xóa. Bộ câu hỏi đã lưu và lịch sử nhận DUA vẫn được giữ. Link phòng đã xóa đưa người dùng về sảnh với thông báo.

Arena mở cho Free, Plus, Pro và admin; khách cần đăng nhập. SSE và thao tác ghi vẫn kiểm tra phiên còn hiệu lực, Origin và quyền chủ phòng.
