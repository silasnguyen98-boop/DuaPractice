# Khu vườn học tập

Mở `/garden`, mục **Khu vườn của tôi** trong menu tài khoản hoặc từ hồ sơ. Mỗi tài khoản có dữ liệu riêng lưu trong SQLite, không phụ thuộc localStorage.

## Cách chơi

- Khởi đầu: 3 ô đất, 3 hạt cúc, 4 nước, 1 phân bón, 0 Coins.
- Chọn hạt trong danh sách, gieo vào ô trống. Tưới tiêu tốn 1 nước, tăng 1 điểm lớn lên; bón tiêu tốn 1 phân, tăng 2 điểm. Cây không héo khi vắng mặt.
- Hoa đủ điểm có thể thu hoạch một lần. Cúc: 4 điểm / 18 Coins; hướng dương: 5 / 28; hồng: 6 / 42; lan: 7 / 65.
- Mua hạt và đồ trang trí bằng Coins. Vật phẩm tự xuất hiện trong khu vườn; hàng rào thay đổi viền vườn. Mở thêm đất giá 30 Coins, tăng 10 cho mỗi ô tiếp theo, tối đa 12 ô.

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

Máy chủ tính chi phí, kiểm tra hạt, vật tư, tiến độ và mở khóa. Giao dịch SQLite bảo đảm thưởng/chi tiêu được lưu nguyên vẹn. `garden_rewards` có khóa `(user_id,event)` chống nhận trùng. `gardens` lưu trạng thái kèm phiên bản chống gửi lặp hoặc ghi đè từ tab cũ. Không thay đổi phiên bản khi đọc mà không có phần thưởng mới. Giao diện tải lại dữ liệu sau lỗi trước khi cho thao tác tiếp.

Catalog hoa và giá: `src/gardenCatalog.json`. Logic: `server/garden.mjs`. Không cần chạy migration thủ công; bảng được tạo khi máy chủ khởi động.
