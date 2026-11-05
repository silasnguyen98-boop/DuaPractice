# Khu vườn học tập

Mở `/garden`, mục **Khu vườn của tôi** trong menu tài khoản hoặc từ hồ sơ. Mỗi tài khoản có dữ liệu riêng lưu trong SQLite, không phụ thuộc localStorage.

## Cách chơi

- Khởi đầu: 3 ô đất, 3 hạt cúc, 4 nước, 1 phân bón, 0 Coins.
- Bấm **Gieo hạt** ở một ô đất trống để mở pop-up chọn giống. Mỗi giống hiện hình hoa, số hạt còn lại, thời gian nở và Coins thu hoạch; chọn giống để gieo ngay vào đúng ô. Giống hết hạt hoặc chưa mở khóa không thể chọn. Tưới tiêu tốn 1 nước, tăng 1 điểm lớn lên; bón tiêu tốn 1 phân, tăng 2 điểm. Cây không héo khi vắng mặt.
- Hoa đủ điểm có thể thu hoạch một lần. Cúc: 4 điểm / 18 Coins; hướng dương: 5 / 28; hồng: 6 / 42; lan: 7 / 65.
- Mua hạt, đồ trang trí và động vật bằng Coins. Trang trí nằm ở dải cảnh cuối khu trồng, danh sách sở hữu nằm trong Kho đồ. Mở thêm đất giá 30 Coins, tăng 10 cho mỗi ô tiếp theo, tối đa 40 ô.

## Phần thưởng

Khi điểm danh, lưu bài hoàn thành hoặc mở khu vườn, máy chủ đối chiếu điểm danh và tiến độ đã lưu với `ranking-catalog.json` (được tạo từ `learningCourses`).

| Sự kiện | Phần thưởng |
| --- | --- |
| Hoàn thành bài hợp lệ | 2 nước, một lần mỗi bài |
| Hoàn thành bài trong lớp `practice/` | Thêm 1 phân, một lần mỗi bài |
| Điểm danh ngày hiện tại theo giờ Việt Nam | 1 hạt cúc mỗi ngày |
| Hoàn thành toàn bộ bài trong một lớp | Mở lan ánh trăng và tặng 1 hạt, một lần mỗi lớp |
| Kỷ lục streak từ 7 ngày | Chậu gốm giữ lửa, một lần mỗi tài khoản |

Tiến độ đã hoàn thành trước khi có khu vườn cũng được nhận thưởng một lần. Điểm danh các ngày quá khứ không cấp bù hạt. Phân bón dùng trạng thái hoàn thành thực hành của hệ thống hiện có, không thưởng cho thao tác chạy code hoặc bài chưa đạt. Quà streak không cấp thêm chậu nếu tài khoản đã mua chậu đó.

DUA Coins chỉ là điểm dùng trong game. Không có quy đổi tiền.

## API và lưu trữ

`GET /api/learning/garden` yêu cầu đăng nhập, cấp thưởng thiếu rồi trả `{garden}`. `POST` cùng URL yêu cầu cùng origin và JSON có `version` lấy từ lần đọc gần nhất, cùng `type`:

- `plant`: `plot`, `flower`.
- `water`, `fertilize`, `harvest`: `plot`.
- `buy-seed`: `flower`.
- `buy-decoration`: `decoration`.
- `expand`.

Máy chủ tính chi phí, kiểm tra hạt, vật tư, tiến độ và mở khóa. Giao dịch SQLite bảo đảm thưởng/chi tiêu được lưu nguyên vẹn. `garden_rewards` có khóa `(user_id,event)` chống nhận trùng. `gardens` lưu trạng thái kèm phiên bản chống gửi lặp hoặc ghi đè từ tab cũ. Không thay đổi phiên bản khi đọc mà không có thay đổi trạng thái (quà, nhiệm vụ, tiến độ cây hoặc thời gian học). Giao diện tải lại dữ liệu sau lỗi trước khi cho thao tác tiếp.

Catalog hoa và giá: `src/gardenCatalog.json`. Logic: `server/garden.mjs`. Không cần chạy migration thủ công; bảng được tạo khi máy chủ khởi động.

## Cây tự lớn, cấp độ và nhiệm vụ

Hoa tự lớn theo giờ máy chủ: cúc 5 phút, hướng dương 10 phút, hồng 20 phút, lan 45 phút. Nước và phân tăng thêm tiến độ để thu hoạch sớm. Hoa cũ được giữ nguyên tiến độ, thời gian tự lớn bắt đầu từ lần đồng bộ đầu tiên sau nâng cấp. Không có cơ chế héo hoặc mất cây. `plantedAt`, `care`, `readyAt` lưu trên máy chủ; đồng hồ trình duyệt chỉ dùng hiển thị thời gian còn lại. Trang vườn tải lại trạng thái mỗi 15 giây khi đang hiển thị.

XP: mỗi bài kiến thức hoàn thành 10; mỗi bài thực hành hoàn thành 20; không cộng XP từ thu hoạch, lớp học, điểm danh hoặc chi tiêu. Lên Level 2 cần 100 XP, sau đó cần 150, 200, 250… XP cho từng cấp tiếp theo. Tiến độ học hợp lệ đã lưu được tính lại theo cùng quy tắc dùng cho BXH. Mỗi Level từ 2 vẫn tặng 2 nước và 1 hạt hướng dương, có ledger chống nhận trùng.

Mốc streak bổ sung: 3 ngày tặng 2 nước; 14 ngày tặng 2 hạt hồng; 30 ngày tặng đèn sao bền bỉ, không bán trong cửa hàng. Mốc 7 ngày giữ chậu gốm đang có.

Nhiệm vụ tự nhận thưởng theo lần hoàn thành đầu tiên của bài (`completed_at`), không tính thời điểm chỉ sửa bản nháp:

- Hôm nay: 1 bài lý thuyết → 2 nước; 2 bài thực hành → 1 hạt hồng; học 30 phút → 10 Coins.
- Tuần này: 5 bài thực hành → 2 phân; học 180 phút → 2 hạt hồng.
- Ngày tính UTC+7; tuần bắt đầu thứ Hai. Hoàn thành bài cũ không tự hoàn tất nhiệm vụ ngày mới.

## Giờ học có tương tác

`POST /api/learning/garden/study` nhận `{course,active,session?}`. Yêu cầu đăng nhập, đúng origin, quyền ghi danh và quyền Pro/Admin nếu lớp yêu cầu. Không nhận thời lượng hoặc timestamp từ client. Nhịp đầu tạo phiên; nhịp sau cộng chênh lệch giờ máy chủ, tối đa 30 giây mỗi nhịp, bỏ khoảng đứt quá 45 giây. Một tài khoản chỉ có một phiên đang được ghi nhận; nhịp từ phiên cũ không ghi đè phiên mới. Phản hồi trả `session`, `garden` và quà giờ học/nhiệm vụ mới nhận.

Trình duyệt gửi nhịp mỗi 15 giây trên trang bài học, tạm dừng khi mất focus, ẩn tab hoặc không có tương tác 90 giây. Thời gian được cộng dồn trên `garden_study_days` qua nhiều phiên, tách ngày theo UTC+7. Hệ thống giới hạn thời gian và chống cộng trùng; tín hiệu tương tác trình duyệt không phải bằng chứng xác minh người học đang chú ý hay công cụ chống bot tuyệt đối.

Mốc ngày: 5 phút → 2 nước; 10 → 5 Coins; 20 → 1 phân; 30 → 1 hạt hướng dương; 60 → gói 2 nước, 1 phân, 1 hạt hồng. Mỗi mốc một lần mỗi ngày. Thông báo nhỏ trên trang học dẫn về vườn, tự ẩn sau 8 giây.

## Hướng hình ảnh

Tranh chibi phủ toàn sân với phần cỏ giữa thoáng; khu thao tác giữ các luống và lối đi rõ ràng, không có dock hay nút nổi che ô trồng. Hạt, mầm và hoa có chân nằm trong luống đất. Bấm ô trống mở chọn hạt; bấm cây mở cửa sổ tưới, bón và thu hoạch. Kiểu mới nằm trong `src/GardenClean.css`; hỗ trợ điện thoại, bàn phím, Escape và giảm chuyển động.

## Người giữ vườn

NPC đứng trong cảnh vườn. Bấm nhân vật để mở sổ tay có hai tab Nhiệm vụ và Nhật ký; các bảng này không còn chiếm cột bên cạnh. Sổ tay đọc cùng dữ liệu máy chủ đang có, cập nhật theo đồng bộ vườn; quà vẫn tự nhận, không cần bấm NPC để nhận. Nhật ký hiện toàn bộ tối đa 20 sự kiện đang được lưu, kèm giờ Việt Nam. Hỗ trợ bàn phím, Escape, trả focus về NPC và màn hình điện thoại.

## Sân chơi tràn màn hình

Trang Garden có đầu trang tràn chiều ngang và sân thao tác tràn toàn bộ chiều ngang, không có khung bo giới hạn ở giữa trang. Mỗi vườn có tối đa 40 ô, hiển thị liền nhau và không có thanh chọn khu đất. Dữ liệu cũ đã có hơn 40 ô được giữ nguyên để không mất cây; máy chủ không cho mở thêm đất vượt giới hạn. Tài nguyên/XP nằm gọn phía trên; cửa hàng, kho đồ và hướng dẫn dùng cửa sổ; NPC, trang trí và đàn vật nuôi cùng nằm trên một sân cỏ liên tục với luống hoa. Không có dock cố định che thao tác.


## Động vật đi lại trong vườn

Không có tab hoặc sân động vật riêng. Mỗi con gà, thỏ, vịt và bò đã mua hiện riêng trong cùng khu vườn với hoa, ô đất, NPC và trang trí. Chúng đi dọc lối cỏ phía trên, giữa và dưới các luống; đường đi tính theo bố cục thực tế, giữ hình con vật trong sân và không đè lên nút trồng cây. Cửa hàng có danh mục Động vật và nút mua ngay trên thanh công cụ khu vườn. Giá: gà 45, thỏ 60, vịt 70, bò 180 DUA. Tối đa 16 con, cùng sân với tối đa 40 ô trồng. Động vật hiện là vật nuôi trang trí, không có cơ chế tự sinh DUA.

`buy-animal` nhận `animal` và `version`; giá, số dư, loài hợp lệ và giới hạn chỗ đều được máy chủ kiểm tra. Sở hữu lưu trong `state.animals` theo số lượng từng loài; vườn cũ tự bổ sung `{}` khi đồng bộ. Giao dịch được lưu cùng trạng thái và sổ DUA; mua động vật không giảm điểm BXH tổng DUA đã kiếm được. Danh mục và giới hạn dùng chung trong `src/gardenCatalog.json`.

Ảnh giao diện hiện tại dùng dữ liệu kiểm thử:

- [Vườn chung trên desktop](screenshots/garden-chibi-desktop.webp)
- [Vườn chung trên điện thoại](screenshots/garden-chibi-mobile.webp)


Chuyển động dùng Web Animations API trên `transform`, mỗi con có nhịp và hướng đi riêng. `gardenAnimalMotion.ts` tạo chu kỳ sáu chặng ngắn có đổi hướng, xen kẽ nghỉ và hành vi theo loài. Bò có bốn chân luân phiên, cúi đầu gặm cỏ, nhai và ve vẩy đuôi; gà bước hai chân xen kẽ, mổ thóc, bới đất, vươn cánh và ngẩng đầu nhìn quanh. Nhịp chân khớp quãng đường và kích thước hình; chân trụ trả về phía sau theo tốc độ dịch chuyển, chân còn lại nhấc lên bước tới. Các phần ảnh được nối bằng khớp chồng nhau; chỉ tách hình trong sân, hình tĩnh ở cửa hàng và hộp chi tiết vẫn là một ảnh. Tính lại đường khi sân đổi kích thước; giữ chuyển động qua các lần đồng bộ tài nguyên. Nút tạm dừng giữ nguyên vị trí. Tự dừng khi ẩn trang, sân ngoài màn hình hoặc bật giảm chuyển động; hủy animation và observer khi rời Garden. Lớp động vật không nhận pointer event nên không cản gieo hạt/chăm cây. Vị trí đi dạo là hiệu ứng giao diện; sở hữu và chi phí vẫn lưu ở máy chủ.


## Chibi và kinh nghiệm học tập

Toàn bộ sân vườn tràn chiều ngang trình duyệt. Cây, động vật và nền dùng bộ hình chibi đồng nhất; các luống có kích thước vừa phải và phần cỏ bao quanh cho động vật đi lại. Xem [tài nguyên hình và prompt](garden-chibi-assets.md).

XP chỉ đến từ bài đã hoàn thành hợp lệ: kiến thức +10, thực hành +20, mỗi bài một lần trong mỗi khóa. Bắt đầu Level 1; XP cần cho từng lần lên cấp là 100, 150, 200, 250… (tăng 50 mỗi cấp). Ngưỡng XP tổng tương ứng: Level 2 = 100, Level 3 = 250, Level 4 = 450, Level 5 = 700. Garden hiển thị cùng XP và Level với BXH học tập. Thu hoạch, điểm danh, mua đồ và hoàn thành lớp không cộng thêm XP ngoài XP từng bài. DUA và các phần thưởng nước/hạt vẫn được xử lý riêng. XP cũ có phần thưởng chơi game được tính lại từ lịch sử học đã lưu; vật phẩm, DUA và quà đã nhận được giữ nguyên. Quy tắc dùng chung tại `src/experienceRules.json`.

### Vật nuôi lớn theo thời gian

Mỗi vật nuôi có ID riêng và `bornAt` do máy chủ cấp. `animals` giữ số lượng theo loài để tương thích kho đồ; `pets` lưu từng con. Dữ liệu cũ được chuyển một lần khi đọc vườn, giữ nguyên số lượng và bắt đầu tính tuổi tại thời điểm chuyển đổi.

| Loài | Giá con non | Thời gian trưởng thành | Giá bán |
| --- | ---: | ---: | ---: |
| Gà | 45 DUA | 30 phút | 70 DUA |
| Thỏ | 60 DUA | 45 phút | 95 DUA |
| Vịt | 70 DUA | 60 phút | 110 DUA |
| Bò | 180 DUA | 120 phút | 280 DUA |

Thông số nằm trong `src/gardenCatalog.json`. Vật nuôi hiển thị từ 50% kích thước và lớn liên tục đến 100%, vẫn lớn khi rời trang. Mở Cửa hàng → Động vật để xem tuổi, thời gian còn lại và bán từng con trưởng thành. Máy chủ kiểm tra chủ sở hữu, thời gian, version và xóa đúng ID trong cùng transaction cộng DUA; không thể bán trước tuổi hoặc bán hai lần. DUA bán vật nuôi được ghi vào sổ thu nhập và BXH Tài Phiệt, không cộng XP. Bán một con giải phóng một chỗ trong giới hạn 16 con.

### Hoa sinh trưởng dài

Năm loài mới mua được ngay trong cửa hàng, không cần mở khóa. Hạt của người chơi cũ được bổ sung bằng 0, giữ nguyên hạt và cây đang trồng. Thời gian vẫn chạy khi đóng trang; tưới và bón phân giảm thời gian chờ theo cùng cơ chế với hoa cũ.

| Hoa | Thời gian nở | Giá hạt | Thu hoạch |
| --- | ---: | ---: | ---: |
| Tulip hồng | 1 giờ | 45 DUA | 90 DUA |
| Oải hương | 2 giờ | 70 DUA | 140 DUA |
| Cẩm tú cầu | 4 giờ | 100 DUA | 220 DUA |
| Mẫu đơn | 8 giờ | 160 DUA | 360 DUA |
| Sen hồng | 12 giờ | 240 DUA | 550 DUA |

Các loại hoa và cây ăn quả hiện được vẽ bằng SVG 2D màu phẳng trong `GardenFlower.tsx` và `GardenFruitCrop.tsx`, dùng chung ở ô đất, cửa hàng và hộp chọn hạt.

### Cây ăn quả

| Cây | Thời gian thu hoạch | Giá hạt | Thu hoạch |
| --- | ---: | ---: | ---: |
| Dưa hấu | 6 giờ | 120 DUA | 260 DUA |
| Dứa | 24 giờ | 360 DUA | 800 DUA |
| Dừa | 10 giờ | 200 DUA | 450 DUA |

Cả ba mua được ngay, không cần mở khóa. Vườn cũ tự bổ sung số hạt bằng 0, giữ nguyên cây và vật phẩm. Cây có hình hạt, mầm, cây đang phát triển và cây có quả chín; đồng hồ sinh trưởng vẫn chạy khi rời trang. Tưới và bón phân dùng cơ chế chung. Mỗi lần gieo được thu hoạch một lần rồi trả lại ô đất trống. Máy chủ quyết định giá, thời điểm chín và phần thưởng.

### Bộ minh họa Garden tự nhiên

`GardenFlower`, `GardenFruitCrop` và `GardenAnimal` dùng bộ ảnh trong suốt `flowers-natural-v3.png`, `crops-natural-v3.png`, `animals-natural-v3.png`. `GardenArt` cắt đúng từng hình bằng khung và clip riêng trong `gardenIllustrations.ts`, giữ đủ hình và tránh lộ ô ảnh bên cạnh. Các component được dùng chung ở ô đất, cửa hàng, chọn hạt, kho đồ và popup. Cửa hàng bán con non; kho đồ, vườn và popup dùng đúng giai đoạn tuổi của từng vật nuôi.

### Phong cách cute thống nhất

Bộ hình đang dùng là `flowers-cute-v4.png`, `crops-cute-v4.png`, `animals-cute-v4.png` và `world-cute-v4.png`: hình tròn mềm, màu pastel tươi, nét viền rõ và ít chi tiết hiện thực. Cùng bộ hình được dùng ở tất cả màn hình Garden. Bốn loài vật nuôi có ba ngoại hình theo tuổi; NPC và đồ trang trí dùng màu và nét hoạt hình tương ứng. Giá, thời gian lớn và phần thưởng không thay đổi.

### Dấu hiệu sẵn sàng thu hoạch và bán

Luống cây đủ growth hiện viền vàng rõ và nhãn “✓ Thu hoạch” ngay trên ô; cây chưa chín không có nhãn. Vật nuôi trưởng thành ngoài sân và cá trong hồ có nhãn xanh “✓ Bán”, đi theo vị trí nhưng nằm ngoài lớp đổi hướng để chữ không bị lật. Chọn cây/vật nuôi vẫn mở bảng chi tiết; dấu hiệu không tự thực hiện giao dịch. Khi ghé vườn người khác, không hiện nhãn bán của vật nuôi.

Danh sách vật nuôi trong cửa hàng dùng nút xanh “✓ Bán ngay” cho con trưởng thành và nút xám “Đang nuôi” bị khóa cho con non. Trạng thái tính từ growth/bornAt hiện có và cập nhật cùng đồng hồ vườn; sau thu hoạch/bán, nhãn mất theo dữ liệu mới. Không thay đổi điều kiện trưởng thành, thời gian hoặc giá bán.

### Đồng hồ trưởng thành

Snapshot vườn trả `serverTime` tại GET/POST (không ghi đồng hồ mới vào dữ liệu vườn). UI lấy giờ đó rồi cộng thời gian đơn điệu `performance.now()`, dùng chung cho nhãn ngoài sân, hồ cá, danh sách cửa hàng và hộp bán. Hộp bán không còn dùng `Date.now()` riêng trên máy người dùng. Máy chủ vẫn kiểm tra `bornAt + durationSeconds` trước khi trả DUA; đồng hồ máy sai không làm vật nuôi trưởng thành sớm.

### Dứa giữ vườn

NPC dùng ảnh trong suốt `dua-keeper-cute-v2.png` với dáng tròn, mũ làm vườn và bình tưới. Bóng thoại đổi mỗi 9 giây khi tab đang hiển thị, gồm chào hỏi, gợi ý theo cây/nước và nhiệm vụ hiện tại. Bấm Dứa để hỏi cách chăm vườn, kiếm DUA hoặc đọc các mẩu chuyện luân phiên; nhiệm vụ và nhật ký vẫn nằm trong cùng sổ tay. Lời thoại là nội dung có sẵn, phản hồi theo dữ liệu vườn, không gọi dịch vụ chat hay phát âm thanh tự động. Chuyển động tôn trọng thiết lập giảm chuyển động.

Rắn được tăng kích thước hiển thị bằng cách thu gọn khung SVG, đầu to và viền nâu đậm, thân vàng nâu và bụng sáng để không lẫn cỏ. Các nét thân và bụng cùng bám chuyển động trườn, không có chân. Bong bóng phía trên rắn luân phiên 16 câu đùa công sở mỗi 8 giây, giữ chiều chữ khi rắn đổi hướng, không chặn bấm xem/bán thú. Tạm dừng đổi câu khi dừng động vật hoặc tab bị ẩn.

Dứa giữ vườn được đổi tiếp sang `dua-keeper-flat-v3.png`: nét 2D đơn giản, tay hạ xuống cầm bình tưới, hai chân đứng thoải mái. Chuyển động chờ đổi sang nhịp thở/nghiêng nhẹ với điểm tựa ở bàn chân, không nhấc cả người lên khỏi mặt đất. Lời thoại và sổ tay giữ nguyên.

Bò cũng có bong bóng thoại công sở với 12 câu đã duyệt, đổi mỗi 8 giây như rắn. Hai loài dùng chung `GardenAnimalSpeech`, mỗi loài có nội dung riêng; các cá thể có câu mở đầu lệch nhau. Bong bóng không lật chữ theo hướng đi và không chặn bấm thú.

### Nhường đường giữa các con vật

Bỏ cơ chế dịch `translate` để tách thú khi gặp nhau, vốn tạo cảm giác nam châm đẩy. `gardenHerdSpacing` giữ cách rải điểm xuất phát nhưng dự báo giao cắt trên lối đi trong 1,8 giây tới. Một con giảm tốc để nhường; con đi sau giảm tốc khi theo cùng hướng. Tốc độ chuyển dần, đồng bộ vị trí/thân/chân và các animation của cùng con. Khi đường thoáng, con vật tăng tốc trở lại; sau thời gian chờ ngắn có bước chậm để tránh cả đàn kẹt trên lối hẹp. Vẫn giữ đường tránh ô đất/hồ, thứ tự vẽ theo chiều sâu và thao tác dừng/hover/giảm chuyển động.

Gà có thêm 16 câu thoại công sở, bắt đầu bằng “Mấy con gà biết gì… biết hôm nay lại OT.” Nội dung đổi mỗi 8 giây qua cùng cơ chế với rắn và bò, giữ thao tác xem/bán thú.

### Tính cách công sở cho cả vườn

Cả 10 loài có tổng cộng 100 câu thoại trong `gardenAnimalDialogue.ts`. Vịt: thông tin/họp loạn; heo: mê ăn/mong lương; cừu: hiền, hay nhận thêm việc; mèo: thích tự chủ/ngủ; thỏ: nhạy với thông báo/deadline; cá vàng: hay quên brief; Koi: hệ phong thủy. Giữ nội dung đã có của gà, bò và rắn. Thú trên cạn đổi câu mỗi 8 giây, mở đầu lệch nhau theo cá thể. Hồ cá có một bong bóng kèm tên loài, đổi cá đại diện mỗi 16 giây để tránh chồng lời thoại; vẫn bấm xem/bán cá bình thường.

### Bố trí đồ trang trí trên đất

`GardenScenery` chuyển khỏi khung luống sang lớp trang trí trực tiếp trên toàn cảnh vườn, dùng chung cho vườn cá nhân và hồ sơ ghé thăm. Chậu đặt ở cỏ dưới tiệm, hàng rào dọc mép cỏ bên trái, đèn nhỏ/đèn sao ở lối đi bên phải, bướm trên vườn hoa. Vị trí không phụ thuộc số hàng luống, không chồng hồ hoặc che ô đất. Đồ đứng trên đất là vật cản cho đường đi của thú; bướm không cản đường. Thay đổi đồ sở hữu cập nhật lại đường tránh. Không xóa hay thay đổi đồ người dùng đã mua/nhận.


### Multiple gardens

The original garden is `meadow` (Đồng cỏ). After opening all 40 meadow plots, the player can buy `valley` (Thung lũng hoa) for 5,000 DUA from the garden selector above the field. The valley starts with three plots and its own SVG scenery. It supports Hồng ngọc (8h), Nho hoàng gia (16h), Công xanh (12h), and Hươu sao (24h). Existing species remain in the meadow.

`activeGarden` identifies the current garden. The existing top-level `plots`, `pets`, `animals`, and `decorations` remain the current garden view for compatibility. `gardenPlots` stores snapshots of these four fields per owned garden; switching saves the departing garden and restores the destination. Legacy states default to meadow on their next transaction. Coins, water, fertilizer, seeds, XP, rewards and history remain shared. Each garden has its own plot and animal capacity. Plant and pet timestamps continue to work while away.

POST actions `buy-garden` and `switch-garden` take a `garden` catalog ID and the existing optimistic `version`. Ownership, meadow completion, funds and species restrictions are checked on the server within the existing SQLite transaction. Repeated purchases and stale requests cannot debit twice. Visits expose only the active garden, with its theme, and do not expose stored snapshots or private balances.

Validation: `node --test server/garden-worlds.test.mjs` on Node 22+; Playwright garden tests matching `garden worlds` cover unlock messaging, scenery, animal initialization, and seed/shop filtering at desktop and mobile widths.

### Thung lũng hoa — danh mục mở rộng

Thung lũng có 8 loại cây/hoa và 8 vật nuôi: Hồng ngọc, Nho hoàng gia, Anh đào, Mộc lan, Tử đằng, Phượng tím, Quế hoa và Sen; Công, Hươu, Cáo, Cú, Gấu, Voi, Thiên nga và Koi. Sen/Koi là hai loài dùng chung với Đồng cỏ; các loài phổ thông khác chỉ còn bán và gieo mới ở Đồng cỏ. Cây và vật nuôi cũ đã có tại Thung lũng được giữ nguyên, tiếp tục lớn, thu hoạch/bán bình thường. Không tự chuyển hoặc xóa tài sản. Frontend và server cùng kiểm tra catalog để chặn mua mới các loài đã rút khỏi Thung lũng.

Hồ trống có nút **Thả cá vào hồ**, mở cửa hàng ở tab Động vật. Cá mua tại Thung lũng bơi trong hồ của khu đó và dùng cơ chế lớn/bán hiện có. Kiểm thử: `server/garden-worlds.test.mjs` và các bài `valley diversity` trong `tests/garden.spec.ts`.

### Năm lead mới và cây lâu năm ở Thung lũng hoa

Bổ sung riêng cho valley, không thay đổi tiến độ hoặc vật phẩm của Đồng cỏ:

| Vật nuôi | Vai trò | Giá mua DUA | Thời gian | Bán DUA |
| --- | --- | ---: | ---: | ---: |
| Cáo chiến lược | Lead Chiến lược | 1.800 | 36 giờ | 2.800 |
| Cú thông thái | Lead Data | 2.400 | 48 giờ | 3.700 |
| Gấu ấm áp | Lead Nhân sự | 3.000 | 60 giờ | 4.600 |
| Thiên nga thanh lịch | Lead Sản phẩm | 3.600 | 72 giờ | 5.500 |
| Voi vững vàng | Lead Kỹ thuật | 4.800 | 96 giờ | 7.300 |

Mỗi lead có SVG riêng với ba giai đoạn baby/growing/adult: con non có tỷ lệ đầu lớn, má hồng; đang lớn có áo; trưởng thành thêm cà vạt/huy hiệu và kính cho Cú. Dùng chung khớp chân, chuyển hướng, dừng/ngó và chuyển động đầu/đuôi hiện có. Cú và Thiên nga có hai chân, ba loài còn lại bốn chân. Thoại tôn trọng giới hạn chung hai con trên desktop, một con trên mobile.

| Cây | Giá hạt DUA | Thời gian | Thu hoạch DUA |
| --- | ---: | ---: | ---: |
| Anh đào hồng | 600 | 24 giờ | 1.050 |
| Mộc lan trắng | 850 | 36 giờ | 1.480 |
| Tử đằng tím | 1.100 | 48 giờ | 1.900 |
| Phượng tím | 1.450 | 60 giờ | 2.500 |
| Quế hoa vàng | 1.800 | 72 giờ | 3.100 |

Cây đi từ hạt → mầm → nụ → nở, lớn theo đồng hồ server khi rời vườn; hỗ trợ tưới/bón và thu hoạch như cây cũ. Tán hoa có chuyển động nhẹ, tắt khi người dùng chọn giảm chuyển động. Không thêm yêu cầu hoàn thành khóa học để mua các hạt mới. Kiểm thử lifecycle ở server/garden-worlds.test.mjs; hình dáng, ba tuổi, chuyển động khớp và cửa hàng desktop/mobile ở tests/garden.spec.ts. Bản này chỉ build local.

### Map 3 và 4 — C-level và thiên đường hoàng kim

Hai map có cảnh nền SVG riêng, shop và danh sách hạt riêng; mỗi map có đúng 6 con vật và 6 cây/hoa, không lặp danh mục phổ thông. Tạo hình gồm con non, đang lớn và trưởng thành; khớp chân đi, đầu/đuôi chuyển động, trang phục và phụ kiện thay đổi theo tuổi. Hiệu ứng hào quang ở map 4 tắt theo reduced-motion. Mão dùng Ngọc Miêu theo con giáp Việt Nam.

| Map | Giá mở | Điều kiện |
| --- | ---: | --- |
| Đỉnh cao C-level | 45.000 DUA | Đã sở hữu Thung lũng hoa và mở đủ 40 ô ở đó |
| Thiên đường hoàng kim | 150.000 DUA | Đã sở hữu Đỉnh cao C-level và mở đủ 40 ô ở đó |

Điều kiện predecessor nằm trong catalog và được kiểm tra lại trên server trước khi trừ tiền. Không áp lại điều kiện cho map đã sở hữu. Ví và túi hạt dùng chung; cây, vật nuôi, đồ trang trí và thời gian phát triển vẫn riêng mỗi map. Hồ ở hai map mới là hồ cảnh quan, không hiện nút mua cá khi shop không bán cá.

| C-level | Vai trò | Mua DUA | Nuôi | Bán DUA |
| --- | --- | ---: | ---: | ---: |
| Sư tử Chủ tịch | CEO | 12.000 | 120 giờ | 18.000 |
| Đại bàng Điều hành | COO | 15.000 | 144 giờ | 22.500 |
| Sói Công nghệ | CTO | 18.000 | 168 giờ | 27.000 |
| Hạc Tài chính | CFO | 21.000 | 192 giờ | 31.500 |
| Gấu trúc Sản phẩm | CPO | 24.000 | 216 giờ | 36.000 |
| Rùa Nhân sự | CHRO | 28.000 | 240 giờ | 42.000 |

Cây map 3: Lan quân vương, Trà mi đỏ, Tùng la hán, Bách ngọc, Đỗ quyên hoàng gia, Mẫu đơn cung đình. Giá 4.500–10.000 DUA, trồng 96–180 giờ, thu 7.600–17.000 DUA.

| Thiên đường | Con giáp | Mua DUA | Nuôi | Bán DUA |
| --- | --- | ---: | ---: | ---: |
| Thiên Long | Thìn | 65.000 | 360 giờ | 97.500 |
| Bạch Hổ | Dần | 48.000 | 288 giờ | 72.000 |
| Thiên Mã | Ngọ | 55.000 | 312 giờ | 82.500 |
| Kim Dương | Mùi | 42.000 | 264 giờ | 63.000 |
| Ngọc Miêu | Mão | 36.000 | 252 giờ | 54.000 |
| Kim Kê | Dậu | 32.000 | 246 giờ | 48.000 |

Cây map 4: Thiên liên, Lan pha lê, Trúc hoàng kim, Đào tiên, Tùng ngọc bích, Hồng tinh tú. Giá 18.000–36.000 DUA, trồng 216–336 giờ, thu 30.000–61.000 DUA.

Kiểm thử giá/thời gian cao hơn map trước, mua một lần, chặn bán sớm, trưởng thành, thu hoạch, quyền truy cập và bảo toàn snapshot ở server/garden-worlds.test.mjs. Test prestige và four world cards ở tests/garden.spec.ts kiểm tra giao diện, ba tuổi, bước chân, shop và mobile. Chỉ bàn giao local.

### Chỉnh tạo hình động vật mới

Các SVG Thung lũng (`valley-lead-v2`) và C-level/thiên đường (`prestige-growth-v2`) đặt chân, thân, cổ và đầu dưới cùng một nhóm thu phóng neo tại mặt đất. Không thu nhỏ riêng thân của con non trong khi giữ đầu/chân ở tọa độ trưởng thành. Điểm khớp chân giữ cùng hệ tọa độ cho shop và cơ chế đi dạo; các vị trí chân của từng nhóm được chỉnh để nằm dưới thân.

Voi được vẽ lại tai lớn, một góc mặt nghiêng, vòi có đường viền liên tục và bàn chân có móng. Cú có mặt tim/cánh, Thiên nga có cổ liền thân; thêm đặc trưng bờm Sư tử, mỏ quặp Đại bàng, cổ thấp của Rùa, đuôi Sói, mõm Ngựa và râu/tai Dê. Trang phục nằm trên thân, không thay thế các phần cơ thể. Kiểm tra trực quan 51 hình ở ba tuổi và kiểm tra khớp chân ở nhiều thời điểm chuyển động trên desktop/mobile. Chỉ local.

### Phong cách chibi tự nhiên đã duyệt

Sau khi duyệt hai mẫu Voi Lead và Sư tử CEO, áp dụng phong cách tương ứng cho toàn bộ 19 loài riêng ở ba khu vườn mới, gồm cả Công/Hươu: màu lông tự nhiên, đường nét và mắt mềm hơn, con non nhỏ và lớn dần, không còn áo che thân. Chỉ dùng phụ kiện nhỏ như kính/nơ của Cú, dây chuyền Thiên nga, huy hiệu vai và vương miện thu gọn cho linh vật thiên đường. GardenAnimalKeepsake thay thế bộ áo đã bỏ; hai mẫu được duyệt giữ nguyên trong GardenChibiPrototype. Công/Hươu cũng nhận growth để hiển thị ba giai đoạn thay vì luôn vẽ trưởng thành. Giá, thời gian, vai trò và dữ liệu sở hữu giữ nguyên. Chỉ local.
