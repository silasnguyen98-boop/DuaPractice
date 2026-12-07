# Gộp bảng trong cơ sở dữ liệu DUA Edu

Ứng dụng dùng SQLite. Lần kiểm tra schema production ngày 07/12/2026 ghi nhận 138 bảng. Migration bên dưới thay 13 bảng bằng 3 bảng mới hoặc các cột trên bảng có sẵn. Với schema đã kiểm tra, production dự kiến còn 128 bảng sau khi triển khai.

| Nhóm | Cấu trúc sau khi gộp | Số bảng giảm |
| --- | --- | ---: |
| Lịch sử cập nhật | Bảy bảng đánh dấu chuyển vào `app_migrations`. Khóa `(scope, id)` giữ riêng lịch sử mỗi tính năng. Thời gian, bản tổng kết và mã kiểm tra của các đợt cũ được giữ lại. | 6 |
| Mốc xử lý | Mốc phát thông báo và tuần chốt thưởng chuyển vào `app_clocks`, mỗi mốc có tên và giá trị riêng. | 1 |
| Hồ sơ | `shop_appearance` lưu khung và nền bằng hai cột trên cùng một dòng mỗi tài khoản. | 1 |
| Chat thế giới | `world_chat_messages` giữ thời điểm ghim, người ghim và số phiên bản cảm xúc. Bản chụp ghim cũ được giữ nếu khác nội dung tin nhắn. | 2 |

Tin nhắn có thể có nhiều lượt thả cảm xúc. Khóa của lượt thả cảm xúc vẫn là cặp tin nhắn và tài khoản. Vị trí ghim và phiên bản cảm xúc chỉ có một giá trị hiện hành trên mỗi tin nên lưu ngay cạnh nội dung.

## Rà soát tiếp theo theo nhóm dữ liệu

| Nhóm | Việc cần xác minh để gộp tiếp |
| --- | --- |
| Lớp học và bài học | Kiểm kê định danh lớp qua danh mục tự học, chính sách truy cập và kỳ khai giảng. Dùng định danh thống nhất cho các quan hệ ghi danh, tiến độ và nội dung. |
| Hoạt động hằng ngày | Đối chiếu ngày hoạt động và cách tính theo giờ Việt Nam giữa điểm danh, nhiệm vụ, thời gian học và các số liệu BXH. Các chỉ số cùng khóa người dùng và ngày có thể nằm chung nếu lịch cập nhật tương thích. |
| Thông báo và email | Kiểm tra lịch sử gửi và quy tắc gửi lại trước khi đưa các hàng đợi email vào một cấu trúc có khóa người nhận, loại email và yêu cầu gửi. |
| DUA, Hũ Dứa và cửa hàng | Đối chiếu chứng từ đơn hàng, tiền gốc, lãi và sổ giao dịch trước khi gộp. Các bản ghi điều chỉnh cần truy ngược được đến sự kiện gốc. |
| Quiz, Arena và Tiệm Trà | Đối chiếu ngân hàng câu hỏi, phiên chơi, câu trả lời và quyền chỉnh sửa. Cấu trúc dùng chung phải giữ được bản câu hỏi đã phát trong các lượt chơi cũ. |
| Tài khoản và cộng đồng | Giữ khóa định danh tài khoản thống nhất giữa hồ sơ, bài đăng, kết bạn, chặn và tin nhắn. Rà soát các bảng chỉ giữ một trạng thái trên mỗi tài khoản trước khi gộp. |

## Kiểm thử và triển khai

Bản SQLite tạo bằng mã cũ và có thêm bảng lịch sử bù giá đã chạy qua cả khởi động store lẫn API hai lần. Số bảng giảm từ 134 xuống 124. `PRAGMA integrity_check` trả về `ok`, và `PRAGMA foreign_key_check` trả về 0 lỗi.

Mỗi nhóm chuyển dữ liệu và bỏ bảng nguồn trong cùng transaction. Khi triển khai, dừng writer phiên bản cũ rồi sao lưu SQLite và thử nâng cấp bản sao trước. Mã cũ cần schema cũ, vì vậy việc quay lui phiên bản phải đi cùng khôi phục schema tương ứng trước khi mở lại ghi.
