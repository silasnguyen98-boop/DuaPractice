# Đấu đội Dưa & Dừa

Trang người học: `/team-battle`. Trang quản trị: `/admin?tab=team-battles`.

## Luật và dữ liệu

- Quỹ cố định **1.000.000 DUA / trận**, không đặt cược.
- Hai đội **Dưa** và **Dừa**, mặc định tối đa 100 thành viên/đội. Đăng ký lệch tối đa một thành viên; mỗi tài khoản chọn một lần trước giờ bắt đầu, không đổi đội. Admin chỉ theo dõi.
- Mặc định trận kéo dài 7 ngày, cần 100 XP để được chia thưởng. Admin chọn lịch và các mức này trước khi mở đăng ký. Không đổi luật sau khi mở. Không tạo các trận trùng giờ.
- XP hợp lệ là XP từ lần hoàn thành đầu tiên của bài hợp lệ trong ranking catalog, trong khoảng `[bắt đầu, kết thúc)`. Tự học 10 XP, thực hành 20 XP. Không tính XP cũ, bài làm lại, người ngoài đội, tài khoản khóa hoặc admin.
- Tỷ lệ ban đầu: Top 10 XP 50% quỹ đội thắng, hạng 11–30 30%, hạng 31+ 20%; trong mỗi mốc chia theo tỷ lệ XP. Mốc trống hoặc bị giới hạn để không vượt thưởng mốc trên chuyển phần dư lên Top 10. Hòa: quỹ mỗi đội 500.000 DUA. Chia hết theo số nguyên. Đội không có thành viên đủ điều kiện không được chia quỹ.
- Chốt điểm, cộng ví qua `creditGardenCoins`, ghi lịch sử và tạo thông báo chuông trong cùng transaction. Khóa duy nhất theo trận/người và event `arena:team-battle:<id>` chống nhận trùng. Kết quả XP được lưu cố định khi chốt, không bị thay đổi bởi tiến độ sau đó.
- Chốt tự động mỗi phút và khi đọc bảng điểm; khởi động lại bắt kịp các trận đã kết thúc. Không cần người dùng nhấn nhận thưởng.
- Người học chọn Dưa hoặc Dừa trong popup và xác nhận trước khi vào đội. Trang và API người học không hiển thị danh sách thành viên hoặc điểm XP; hệ thống vẫn tính điểm và chia thưởng theo luật trên.

## Chạy local

Yêu cầu Node 24 (cùng phiên bản backend production).

```sh
npm run build
node scripts/preview-team-battle-local.mjs
```

Mở `http://localhost:4175/team-battle`. Thanh **LOCAL DEMO** chuyển giữa chọn đội, đang đấu, kết quả và admin. Database nằm trong bộ nhớ, dùng toàn bộ tài khoản giả, không chạy mail worker hoặc truy cập production. Dừng rồi chạy lại để reset lựa chọn. Chỉ bind loopback.

```sh
node --test server/team-battles.test.mjs
node node_modules/@playwright/test/cli.js test --config playwright.team-battle.config.ts
```

Kiểm thử trình duyệt tự mở bản demo riêng tại cổng 4176, không thay đổi bản xem thử 4175.

## Linh vật và prompt tạo ảnh

Dùng công cụ **Imagegen tích hợp**, lấy `public/images/profile/pineapple-simple-v2.png` làm tham chiếu phong cách. Hai ảnh PNG có alpha trong suốt, được lưu trong repo và sử dụng ở bảng điểm, chọn đội, danh sách đóng góp và link sự kiện:

- `public/images/team-battle/dua-watermelon-chibi.png`
- `public/images/team-battle/dua-coconut-chibi.png`

Prompt Dưa:

> Use case: stylized-concept. Create ONE new transparent PNG game mascot: Dưa, a friendly chibi WATERMELON for a Vietnamese learning team game. The supplied pineapple is STYLE REFERENCE ONLY. Match its thick smooth dark forest-green outlines, simple clean rounded shapes, gentle soft painted shading, shiny small black oval eyes, peach blush cheeks, happy open smile, tiny rounded arms and feet, cuddly chibi proportions. Subject is a plump round whole green watermelon with recognizable darker green rind stripes, a tiny curly vine and leaf on top, one little wedge-shaped red area at the upper side suggesting juicy watermelon flesh but still primarily a whole round watermelon character. Small expressive face centered on the rind. Sitting with little feet forward, one arm raised in friendly cheering. Full body centered, generous transparent padding, square canvas. No pineapple leaves, no pineapple, no lettering, no typography, no props, no background, no watermark. Truly transparent alpha background.

Prompt Dừa:

> Use case: stylized-concept. Create ONE new transparent PNG game mascot: Dừa, a friendly chibi COCONUT for a Vietnamese learning team game. The supplied pineapple is STYLE REFERENCE ONLY. Match its thick smooth dark forest-green outlines, simple clean rounded shapes, gentle soft painted shading, shiny small black oval eyes, peach blush cheeks, happy open smile, tiny rounded arms and feet, cuddly chibi proportions. Subject is a plump round brown coconut with a cut-open top showing a thick white coconut flesh rim and a little light blue coconut water visible inside; one tiny green palm sprout with two little leaves on the side of the white rim. Smooth warm brown shell with a few understated curved fiber marks, face on brown shell. Sitting with little feet forward, one arm raised in friendly cheering. Full body centered, generous transparent padding, square canvas. Same visual family as the reference pineapple mascot. No pineapple, no lettering, no typography, no props, no background, no watermark. Truly transparent alpha background.

## Popup và điểm danh — bản local 06/11/2026

- Khi đăng nhập có trận mới đang mở chọn đội, popup chọn đội được ưu tiên. Hai đội có quote vui và bước xác nhận; người học có thể để xem sau và chọn lại từ trang đấu đội.
- Lưu việc đã xem theo tài khoản/trận trên server (`team_battle_notices`), gồm loại `selection` và `result`; đổi thiết bị không làm popup đã xác nhận xuất hiện lại. Tham gia đội cũng kết thúc lời mời tự động.
- Popup đấu đội chặn popup điểm danh trong lần truy cập đó. Không bật popup điểm danh ngay sau khi đóng/chọn đội. Quà điểm danh vẫn do server tự cộng như trước và xem trong Hồ sơ → Điểm danh; ở lần truy cập sau, popup điểm danh hoạt động bình thường nếu chưa xem trong ngày.
- Không có popup kết quả hằng ngày. Thẻ trang chủ cập nhật tổng XP hai đội và tối đa 5 thành viên tích cực đội mình (XP cả trận, chỉ có XP dương). Không công khai email hoặc danh sách đóng góp đội khác.
- Chỉ popup kết quả cuối trận cho người đã tham gia, một lần/trận. Thưởng đã được chốt/cộng ví bởi transaction hiện có, việc xem hoặc đóng popup không cộng thêm thưởng.
- `GET /api/team-battles/engagement` cần đăng nhập; `POST /api/team-battles/:id/seen` cần phiên và origin hợp lệ. Khi dịch vụ đấu đội lỗi, điểm danh vẫn có thể hiển thị.
- Phần này chỉ local, chưa phát hành production. Tên và ảnh đội hiện giữ Dưa (dưa hấu) & Dừa như bản local đã có.

## BXH cá nhân / BXH đội — bản local

Trang `/leaderboard` có hai tab phạm vi, mặc định BXH cá nhân. BXH cá nhân giữ Top chăm học, Tài Phiệt, chuyên cần cùng các kỳ xếp hạng và quà tuần hiện có. `/leaderboard?board=teams` mở BXH đội; `round=<id>` chọn trận cụ thể và giữ lựa chọn khi tải lại.

BXH đội lấy XP trung bình trên người có XP dương theo trận từ cùng nguồn với chốt thưởng, không cộng điểm danh hoặc DUA. Trong thời gian mở chọn đội chưa xếp hạng; khi thi đấu, XP trung bình cao đứng trước, bằng điểm trung bình đồng hạng. Kết thúc dùng điểm đã lưu khi chốt. Hiện quân số, đội của bạn, XP cá nhân đóng góp và kết quả chia thưởng đã chốt; chưa có trận/lỗi tải có trạng thái riêng và thử lại. Cập nhật mỗi 30 giây và khi quay lại trang/lưu tiến độ/chọn đội. Mobile xếp hai đội theo chiều dọc.

API công khai `GET /api/team-battles/standings?round=…` chỉ trả thông tin tổng hợp đội; không có email hoặc danh sách đội đối thủ. Đóng góp cá nhân chỉ trả khi tài khoản là thành viên trận. API đấu đội cũ giữ dữ liệu hiển thị trước đây. Chưa đưa BXH đội lên production.

## Thiết kế popup mới — local/demo

`BattlePopupContent.tsx` và `BattlePopup.css` dùng chung cho popup tự động và chọn đội trên trang trận đấu. Header sự kiện, quỹ thưởng, thẻ đội có huy hiệu và quote dạng bong bóng; đội tạm khóa giữ nguyên màu ảnh và giải thích cân bằng/đủ chỗ. Xác nhận có riêng khung linh vật và bước chốt đội.

Kết quả cuối trận có tiêu đề theo thắng/hòa/thua, linh vật đội thắng (hoặc cả hai khi hòa), bảng điểm hai đội và vé phần thưởng. Phần thưởng vẫn chỉ hiển thị số đã cộng từ API, không phát thêm tiền khi mở popup. Hỗ trợ dark mode, reduced motion và popup cuộn trong viewport mobile. Luồng chọn đội, xác nhận, ghi nhận đã xem và ưu tiên điểm danh giữ như trước.

### Giao diện chọn đội rút gọn

Theo góp ý tiếp theo, popup dùng khung xanh đậm và thẻ nhân vật màu rõ như màn chọn đội trong game. Bỏ eyebrow/khẩu hiệu, nhãn hệ, câu giới thiệu, thông báo điểm danh và phần giải thích cân đội dài. Chỉ giữ tiêu đề, quỹ thưởng, tên/ảnh đội, một câu thoại ngắn, nút chọn và nhắc lựa chọn có hiệu lực hết trận. Chi tiết không đổi đội được nhắc lại ở bước xác nhận. Kết quả rút còn trạng thái thắng/hòa/kết thúc, điểm hai đội và thưởng/đóng góp cá nhân. Không thay quy tắc XP hay cách chia thưởng trong lần sửa giao diện này.

## Quy tắc điểm đội hiện tại — XP trung bình người đã chơi

Điểm đội = tổng XP hợp lệ / số thành viên có XP hợp lệ > 0. Người 0 XP không nằm trong mẫu số; người có XP dương nhưng chưa đạt minXp vẫn được tính. Đội chưa có người kiếm XP có điểm 0. Giữ nguyên cách ghi nhận bài mới, lịch trận, quyền chọn đội, giới hạn quân số và ngưỡng minXp để chia thưởng.

So sánh bằng tích chéo số nguyên BigInt để không quyết định thắng/hòa từ số làm tròn. BXH/tiến độ/popup hiển thị XP/người tối đa hai chữ số thập phân; BXH kèm số người đã kiếm XP / số người đăng ký và tổng XP. Quỹ thưởng chia theo đội thắng bằng trung bình, chỉ những thành viên đủ minXp được nhận như trước.

Khi chốt, lưu tổng XP và active_a/active_b cùng kết quả và các phần thưởng trong transaction. Các lần đọc sau dùng số người hoạt động đã chốt, không thay bởi việc học thêm, xóa tiến độ hoặc khóa tài khoản sau trận. Không truy thu hoặc phát lại quà của các trận đã chốt trước lần cập nhật này. Bản demo được seed lại để mọi trận mẫu dùng đúng quy tắc mới. Chỉ cập nhật local/demo, chưa triển khai đấu đội lên production.

Popup chọn đội có hướng dẫn ngắn ba bước cho người mới: bài tự học mới +10 XP / thực hành mới +20 XP trong trận; tính đội thắng theo trung bình người có XP; quỹ từng trận chia theo mốc dự kiến 50% / 30% / 20%, giới hạn để người hạng trên không nhận ít hơn người hạng sau, trong mỗi mốc theo tỷ lệ XP; cần đạt minXp. Nhãn quỹ chung nằm ngay trên con số để tránh hiểu thành thưởng mỗi người.

## Bố cục BXH gọn

Thu header thành tiêu đề và thao tác, bỏ banner trophy và khẩu hiệu lớn. Phạm vi cá nhân/đội dùng tab gạch chân; loại BXH cá nhân dùng nút lọc nhỏ hơn để phân biệt hai cấp. Quà tuần hiển thị một dòng mở chi tiết, giữ nguyên điều kiện/khung thưởng. Hành trình cá nhân chuyển xuống dưới bảng điểm, để thứ hạng xuất hiện trước. Không đổi dữ liệu, tính điểm, kỳ tuần hoặc quyền nhận thưởng.

### BXH đội dạng bảng tỷ số

Hai đội đặt cạnh nhau cả ở mobile 320px; điểm XP/người là số lớn nhất, có trạng thái đội dẫn/hòa/chờ/kết thúc. Bỏ hai thanh phần trăm và các thẻ lớn xếp dọc. Bảng so sánh chung phía dưới chứa số người đã kiếm XP / số đăng ký và tổng XP. Quỹ thưởng chung cùng điều kiện chia hiển thị thành một dòng riêng; quy tắc dài chuyển thành phần mở khi bấm. Không đổi nguồn số liệu, mẫu số, cách so điểm hay chia thưởng.

Quân số trên BXH chỉ hiển thị trong dòng “Đội của bạn”: số thành viên và số người đã kiếm XP. Bỏ dòng quân số khỏi bảng so sánh hai đội. API standings chỉ trả members/activeMembers/eligible cho đội người yêu cầu đã tham gia; người chưa tham gia không nhận quân số. API engagement cũng chỉ trả activeMembers cho đội mình. Các trường điểm và cách tính thắng/thưởng giữ nguyên; endpoint quản trị tiếp tục có dữ liệu cần quản lý.

## Quyền xem BXH dành cho admin (local)

Admin đang hoạt động có thể xem tổng thành viên, số người có XP và danh sách xếp hạng của cả hai đội tại BXH đội. Danh sách gồm cả thành viên 0 XP (ở cuối, không có hạng XP). API standings xác thực quyền từ tài khoản trong database; không nhận quyền từ client. Khách và thành viên thường không được nhận roster admin, và chỉ thấy số lượng/đóng góp đội của chính mình. Tài khoản admin bị khóa không có quyền này. Đã triển khai production ngày 06/11/2026 sau khi người dùng chốt.

### Nhãn đội tạm đầy — 07/11/2026

Đã thay biểu tượng khóa và “Chờ cân đội” bằng biểu tượng thành viên cùng “Đội tạm đầy”; chú thích gợi ý chọn đội còn lại. Giữ nguyên điều kiện chọn đội, giới hạn quân số và công thức tính điểm. Build và kiểm thử popup mobile đạt. Giao diện production: dua-datalab:team-full-label-20261107; backend giữ bản team-rank-rewards-20261107.
