# Rà soát kiếm và tiêu DUA — 07/11/2026

Phạm vi: mã nguồn và cấu hình production, truy vấn chỉ đọc số liệu tổng hợp, kiểm thử trên DB giả trong RAM. Không sửa logic hoặc dữ liệu production; không thay giá hay triển khai.

## Nguồn kiếm DUA

| Nguồn | Quy tắc hiện tại |
|---|---|
| Điểm danh | Ngày thông thường trong chu kỳ 28 ngày: (slot + 4) × 1.000; từ 5.000 đến 31.000. Ngày 7/14/21/28 nhận quà khác thay DUA. Nếu ghé đủ chu kỳ, tổng tiền là 432.000 DUA. |
| Nhiệm vụ ngày | Lý thuyết 20.000; thực hành 40.000; 50 XP 40.000; ghé vườn 10.000; gói đủ 4 nhiệm vụ 100.000. Tổng tối đa 210.000/ngày. Phần bài học phải là bài mới. |
| Thời gian học trong vườn | 10 phút +5; nhiệm vụ 30 phút +10: tổng 15/ngày. Các mốc khác cho nước/hạt/phân. |
| Thu hoạch cây | Nhận 18–61.000 mỗi cây theo loài; đây là tiền bán gộp, phải trừ tiền hạt để tính lãi. Cây tự lớn theo thời gian, không bắt buộc tưới/bón. |
| Bán vật nuôi/cá | Nhận 70–97.500/con trưởng thành; trừ giá mua mới ra lãi. Quà chào mừng cho thú miễn phí một lần, có thể bán khi trưởng thành. |
| Đố vui Arena | 3 DUA/câu đúng, 5 câu/trận. Phòng bộ câu hỏi tự tạo không thưởng. Không thấy trần thưởng DUA/ngày trong dịch vụ. |
| Đấu đội | Quỹ 1.000.000 cho đội thắng; hòa 500.000/đội. Đủ minXp mới nhận; chia theo các mốc hạng. |

XP không tự chuyển thành DUA. Hoàn thành bài thường cấp nước/phân/hạt; DUA đến từ nhiệm vụ tương ứng. Feedback/Threads, chuỗi điểm danh, huy hiệu, thưởng BXH có quà Plus/khung/vật phẩm; không mặc định là nguồn DUA trực tiếp.

## Chỗ tiêu DUA

- Mở lời giải: 5.000/bài; mua một lần, Plus/Pro phù hợp được xem mà không trừ DUA.
- Tiệm production: Plus 1 ngày 50.000; học bổng 10% 100.000; khung 5.000/10.000/15.000; nền hồ sơ 8.000/12.000/18.000.
- Vườn: hạt 8–36.000; vật nuôi 45–65.000; trang trí mua được 25–40; đất 30–390/ô; vườn mới 5.000/45.000/150.000.
- Tưới/bón tiêu nước/phân, không trừ DUA trực tiếp.
- Không thấy cơ chế chuyển DUA giữa học viên hoặc đổi DUA ra tiền mặt trong các dịch vụ đã rà.

## Phát hiện ưu tiên

### 1. Cao — hoàn thành thực hành chưa có bằng chứng chấm từ server

server/auth.mjs:449–463 nhận completed do client gửi và chuyển cho store.saveProgress. Có kiểm tra đăng nhập, quyền lớp và ghi danh nhưng không bắt buộc kết quả chấm bài thực hành do server xác nhận. daily-missions và đấu đội dùng learning_progress này để tính thưởng/XP.

Tái hiện trên DB giả: ba bài hợp lệ (1 lý thuyết + 2 thực hành), không chạy bộ chấm, yêu cầu lưu hoàn thành đều trả 200. Ghé vườn và nhận nhiệm vụ cấp tổng 210.000 DUA. Nhận lại bundle trả 0 (chống lặp hoạt động, nhưng điều kiện đạt thưởng có thể giả).

Đề xuất: bài thực hành chỉ được đánh dấu hoàn thành và cộng XP thưởng qua kết quả chấm server hoặc chứng nhận chấm có ràng buộc user/course/lesson. Giữ luồng tự đánh dấu bài lý thuyết riêng với điều kiện rõ ràng.

### 2. Cao — thang thưởng và giá chưa cùng quy mô

210.000 DUA đủ mua 4 ngày Plus (200.000) hoặc toàn bộ 3 khung + 3 nền + voucher đang bán (168.000). Đây là giới hạn tiềm năng khi làm đủ bài mới, không phải khẳng định học viên thực tế làm được mỗi ngày.

Ghé vườn nhận 10.000 đã đủ mở toàn bộ 37 ô đất bổ sung ở Đồng cỏ (7.770), trong khi học 30 phút chỉ được 15 DUA. Cả 3 vườn bổ sung và toàn bộ ô đất của 4 vườn cộng 231.080, chưa tính hạt/thú. Phần thưởng nhiệm vụ và điểm danh lấn át thu nhập vườn/đố vui.

Đề xuất: chốt mục tiêu số ngày học để đổi Plus và mở từng vườn, sau đó cân đồng bộ giá và phần thưởng. Nếu giữ số thưởng lớn, cần tăng giá/mốc mở khóa tương ứng và xem lại giới hạn đổi Plus.

### 3. Cao — đổi tên có thể đổi bậc nhận thưởng khi bằng XP

compareContributors xếp cùng XP theo tên hiển thị, rồi userId. Tên người dùng thay được và đang được lấy lúc chốt trận. Vị trí Top 10/11–30/31+ tác động trực tiếp đến DUA.

Tái hiện 100 người cùng 100 XP: một người đổi tên từ vị trí cuối lên đầu có tiền thưởng mô phỏng đổi từ 2.857 lên 50.000, XP không đổi. Chưa xác định có người khai thác thực tế.

Đề xuất: đồng XP dùng tiêu chí cố định không sửa được, ví dụ thời điểm đạt mức XP, hoặc chia đồng hạng. Không dùng tên hiển thị để quyết định tiền.

### 4. Trung bình — đúng 31 người đủ điều kiện thì người hạng 31 nhận 0

Quy tắc special-case trong team-battle-payouts.mjs:21–24 chuyển hết 20% của nhóm cuối sang nhóm 11–30 nếu nhóm cuối chỉ có 1 người. Đã đối chiếu có quy tắc này trên production.

Tái hiện 31 người cùng 100 XP, quỹ 1.000.000: Top 10 mỗi người 50.000; hạng 11–30 mỗi người 25.000; hạng 31 nhận 0. Tổng vẫn đúng quỹ nhưng người đủ điều kiện bị mất thưởng.

Đề xuất: nhóm cuối vẫn được nhận theo XP với trần không vượt hạng trên; chỉ chuyển phần dư. Bổ sung điều kiện test người đủ điều kiện nhóm cuối phải có phần thưởng trong trường hợp quỹ đủ lớn.

## Những phần đang ổn trong phạm vi kiểm tra

- Snapshot production: 4.760 ví, không ví âm, không ví lệch so với tổng garden_coin_events. Chỉ là kiểm tra số học tại thời điểm đọc; không chứng minh toàn bộ tiền đều kiếm hợp lệ.
- Nhận lặp, rollback khi ghi nhận tiền lỗi, kiểm tra giá thay đổi, mua lời giải một lần và idempotency mua Plus có bảo vệ trong code/test.
- Chạy 109 kiểm tra hiện có: 109 đạt. Các test này chưa chặn hai ca giả hoàn thành và đổi tên kể trên. Test nhóm 31 chỉ kiểm tra không vượt người trên/không nhận 200.000 nên 0 vẫn qua.
- Không chạy thử khai thác trên học viên thật, không thay dữ liệu hay triển khai.
