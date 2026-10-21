# Khu vườn học tập

Mở `/garden`, mục **Khu vườn của tôi** trong menu tài khoản hoặc từ hồ sơ. Mỗi tài khoản có dữ liệu riêng lưu trong SQLite, không phụ thuộc localStorage.

## Cách chơi

- Khởi đầu: 3 ô đất, 3 hạt cúc, 4 nước, 1 phân bón, 0 Coins.
- Bấm **Gieo hạt** ở một ô đất trống để mở pop-up chọn giống. Mỗi giống hiện hình hoa, số hạt còn lại, thời gian nở và Coins thu hoạch; chọn giống để gieo ngay vào đúng ô. Giống hết hạt hoặc chưa mở khóa không thể chọn. Tưới tiêu tốn 1 nước, tăng 1 điểm lớn lên; bón tiêu tốn 1 phân, tăng 2 điểm. Cây không héo khi vắng mặt.
- Hoa đủ điểm có thể thu hoạch một lần. Cúc: 4 điểm / 18 Coins; hướng dương: 5 / 28; hồng: 6 / 42; lan: 7 / 65.
- Mua hạt, đồ trang trí và động vật bằng Coins. Trang trí nằm ở dải cảnh cuối khu trồng, danh sách sở hữu nằm trong Kho đồ. Mở thêm đất giá 30 Coins, tăng 10 cho mỗi ô tiếp theo, tối đa 64 ô.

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

Trang Garden có đầu trang tràn chiều ngang và sân thao tác tràn toàn bộ chiều ngang, không có khung bo giới hạn ở giữa trang. Mỗi khu hiện tối đa 8 ô, 4 cột trên desktop và 2 cột trên điện thoại; vườn 64 ô có 8 khu. Số ô luôn là số toàn cục, gieo ở khu 8 vẫn gửi đúng chỉ số ô 57–64. Chọn khu đất chỉ đổi nhóm luống đang xem; cùng đàn động vật vẫn đi dạo trong vườn. Sau khi mua đất, giao diện chuyển tới khu có ô mới. Tài nguyên/XP nằm gọn phía trên; cửa hàng, kho đồ và hướng dẫn dùng cửa sổ; NPC, trang trí và đàn vật nuôi cùng nằm trên một sân cỏ liên tục với luống hoa. Không có dock cố định che thao tác.


## Động vật đi lại trong vườn

Không có tab hoặc sân động vật riêng. Mỗi con gà, thỏ, vịt và bò đã mua hiện riêng trong cùng khu vườn với hoa, ô đất, NPC và trang trí. Chúng đi dọc lối cỏ phía trên, giữa và dưới các luống; đường đi tính theo bố cục thực tế, giữ hình con vật trong sân và không đè lên nút trồng cây. Cửa hàng có danh mục Động vật và nút mua ngay trên thanh công cụ khu vườn. Giá: gà 45, thỏ 60, vịt 70, bò 180 DUA. Tối đa 16 con, cùng sân với tối đa 64 ô trồng. Động vật hiện là vật nuôi trang trí, không có cơ chế tự sinh DUA.

`buy-animal` nhận `animal` và `version`; giá, số dư, loài hợp lệ và giới hạn chỗ đều được máy chủ kiểm tra. Sở hữu lưu trong `state.animals` theo số lượng từng loài; vườn cũ tự bổ sung `{}` khi đồng bộ. Giao dịch được lưu cùng trạng thái và sổ DUA; mua động vật không giảm điểm BXH tổng DUA đã kiếm được. Danh mục và giới hạn dùng chung trong `src/gardenCatalog.json`.

Ảnh giao diện hiện tại dùng dữ liệu kiểm thử:

- [Vườn chung trên desktop](screenshots/garden-chibi-desktop.webp)
- [Vườn chung trên điện thoại](screenshots/garden-chibi-mobile.webp)


Chuyển động dùng Web Animations API trên `transform`, mỗi con có nhịp và hướng đi riêng. Tính lại đường khi sân đổi kích thước; giữ chuyển động qua các lần đồng bộ tài nguyên. Nút tạm dừng giữ nguyên vị trí. Tự dừng khi ẩn trang, sân ngoài màn hình hoặc bật giảm chuyển động; hủy animation và observer khi rời Garden. Lớp động vật không nhận pointer event nên không cản gieo hạt/chăm cây. Vị trí đi dạo là hiệu ứng giao diện; sở hữu và chi phí vẫn lưu ở máy chủ.


## Chibi và kinh nghiệm học tập

Toàn bộ sân vườn tràn chiều ngang trình duyệt. Cây, động vật và nền dùng bộ hình chibi đồng nhất; các luống có kích thước vừa phải và phần cỏ bao quanh cho động vật đi lại. Xem [tài nguyên hình và prompt](garden-chibi-assets.md).

XP chỉ đến từ bài đã hoàn thành hợp lệ: kiến thức +10, thực hành +20, mỗi bài một lần trong mỗi khóa. Bắt đầu Level 1; XP cần cho từng lần lên cấp là 100, 150, 200, 250… (tăng 50 mỗi cấp). Ngưỡng XP tổng tương ứng: Level 2 = 100, Level 3 = 250, Level 4 = 450, Level 5 = 700. Garden hiển thị cùng XP và Level với BXH học tập. Thu hoạch, điểm danh, mua đồ và hoàn thành lớp không cộng thêm XP ngoài XP từng bài. DUA và các phần thưởng nước/hạt vẫn được xử lý riêng. XP cũ có phần thưởng chơi game được tính lại từ lịch sử học đã lưu; vật phẩm, DUA và quà đã nhận được giữ nguyên. Quy tắc dùng chung tại `src/experienceRules.json`.
