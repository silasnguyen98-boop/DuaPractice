# Database phân tích DUA Edu

Rà soát metadata production ngày 07/12/2026 cho thấy có 138 bảng ứng dụng, trong đó 100 bảng có ít nhất một khóa ngoại. Dữ liệu vận hành đã có các quan hệ quan trọng với tài khoản. Một số quan hệ nghiệp vụ được xử lý trong mã nguồn.

| Khu vực | Kết quả rà soát |
|---|---|
| Học tập | `learning_progress` và `course_enrollments` liên kết với `users`. Khóa học và bài học được tham chiếu bằng mã. Danh mục khóa học nằm ở cả SQLite và các tệp catalog trong repo. |
| Quiz | `quiz_coin_boxes` liên kết với kết quả quiz. Kết quả chứa JSON và thiếu thời điểm nộp. Nguồn có ngày chỉ xác nhận tài khoản đã nộp ít nhất một quiz kiến thức. |
| Ví và Hũ Dứa | `garden_coin_events` ghi khoản cộng hoặc trừ. Ý nghĩa giao dịch nằm trong tiền tố sự kiện và một số giao dịch cũ chỉ có UUID. Số dư hiện tại và trạng thái vườn được lưu trong JSON. Hũ Dứa có bảng tiền gốc và giao dịch riêng. |
| Túi mù và cửa hàng | Lượt mở gắn với tài khoản, có mã sản phẩm. Cấu hình sản phẩm nằm trong JSON. Dùng catalog bộ sưu tập để diễn giải mã trong báo cáo. |

## Quan hệ phục vụ phân tích

```mermaid
erDiagram
  DIM_DATE ||--o{ DIM_USER : "ngày đăng ký"
  DIM_DATE ||--o{ FACT_USER_ACTIVITY_DAY : "ngày hoạt động"
  DIM_USER ||--o{ FACT_USER_ACTIVITY_DAY : "tài khoản thực hiện"
  DIM_ACTIVITY ||--o{ FACT_USER_ACTIVITY_DAY : "loại hoạt động"
  DIM_ACTIVITY ||--o{ DIM_ACTIVITY : "khóa học và bài học"
  DIM_DATE ||--o{ FACT_LEADERBOARD_DAY : "ngày chốt"
  DIM_ACTIVITY ||--o{ FACT_LEADERBOARD_DAY : "mã BXH"
```

| Bảng | Một dòng đại diện cho |
|---|---|
| `dim_date` | Một ngày theo lịch Việt Nam |
| `dim_user` | Một tài khoản đã đổi mã, kèm ngày đăng ký |
| `dim_activity` | Một mã hoạt động, khóa, bài, bộ túi, nhóm giao dịch hoặc BXH. Bài học nối về khóa qua `parent_key` |
| `fact_user_activity_day` | Một tài khoản, một ngày, một mã hoạt động. Điểm danh, ghi danh, hoàn thành bài, Quiz, Túi mù và giao dịch ví nằm chung ở đây |
| `fact_leaderboard_day` | Một BXH theo ngày, gồm số người và chênh lệch với ngày trước. Dùng cùng hàm tính với API 4 BXH |

JOIN `fact_user_activity_day.activity_key` với `dim_activity.activity_key` rồi lọc `activity_type` để chọn nhóm cần xem.

- `attendance` và `quiz_knowledge` đếm tài khoản có điểm danh hoặc đã nộp ít nhất một quiz kiến thức trong ngày. Hệ thống hiện ghi nhận được ngày nộp ở cấp tài khoản cho Quiz kiến thức.
- `course_enrollment` có trạng thái ghi danh tại lúc xuất. `lesson_completion` nối được đến khóa của từng bài. `counts_for_xp` cho biết bài thuộc danh mục xếp hạng.
- `blind_box` có số túi mở trong `activity_count` và giá mua trong `box_cost_tenths`. Gồm các túi trả phí, kể cả hộp Noel.
- `wallet` có số giao dịch trong `activity_count`, tổng cộng trong `credited_tenths` và tổng trừ trong `debited_tenths`. Tiền mua túi đã nằm trong dòng ví, nên khi tính dòng tiền chỉ cộng các dòng `wallet`.

Các cột tiền tệ lưu theo đơn vị 1/10 DUA. Trong nhóm ví, `garden_or_lesson` gom giao dịch vườn và thưởng học có mã UUID, `bank_transfer` là chuyển tiền gốc, `claimed_interest` là lãi đã nhận vào ví. `other` gom giao dịch chưa phân loại. Để đọc số người Tài phiệt theo quy tắc của sản phẩm, dùng `fact_leaderboard_day`.

Bản xuất dùng mã người dùng HMAC ổn định giữa các lần xuất nếu dùng cùng khóa. Các cột xuất gồm ngày, mã, danh mục và số liệu cần phân tích. Email, số điện thoại, nội dung bài làm, câu trả lời quiz, JSON người dùng và thông tin đăng nhập nằm ngoài schema. Quy tắc lọc tài khoản dùng trạng thái hiện tại, giống báo cáo BXH. Khi không có giao dịch ở một ngày, bảng BXH vẫn xuất bốn dòng với số đếm bằng 0.

## Tạo và sử dụng bản xuất

Job nội bộ đặt biến môi trường `DUA_ANALYTICS_HMAC_KEY` bằng khóa ngẫu nhiên tối thiểu 32 byte, giữ cùng khóa cho dự án. Chạy từ repo với Node hỗ trợ `node:sqlite`.

```bash
node scripts/export-analytics.mjs /path/to/auth.sqlite /path/to/new-analytics-export \
  --from 2026-11-01 --to 2026-11-30
```

Khoảng mặc định là 30 ngày đã chốt theo giờ Việt Nam. Nguồn được mở chỉ đọc trong một phiên nhất quán. Thư mục đích mới chứa `analytics.sqlite`, CSV theo từng bảng và `load-postgres.sql`. Có thể mở SQLite bằng DBeaver để xem quan hệ và chạy SQL. Với PostgreSQL phân tích, chạy trình nạp từ chính thư mục xuất.

```bash
cd /path/to/new-analytics-export
psql -X "$ANALYTICS_DATABASE_URL" -f load-postgres.sql
```

Mỗi lần nạp thay toàn bộ dữ liệu trong các bảng analytics theo khoảng ngày đã xuất, trong một transaction. Chọn khoảng đủ dài cho lịch sử cần giữ. Nếu đã nạp thử mô hình 13 bảng, nạp bản 5 bảng vào database phân tích mới để tránh xung đột schema. Chạy trình nạp bằng tài khoản sở hữu schema. Với team DA, cấp `USAGE` trên schema và `SELECT` trên các bảng được duyệt cho role đọc. Mỗi thành viên dùng tài khoản riêng thuộc role đó.

Ví dụ cấp quyền cho người chỉ phân tích số liệu BXH, chạy một lần trên PostgreSQL phân tích. `da_analyst` là tên tài khoản PostgreSQL đã tạo cho thành viên.

```sql
CREATE ROLE dua_analytics_reader NOLOGIN;
GRANT USAGE ON SCHEMA dua_analytics TO dua_analytics_reader;
GRANT SELECT ON dua_analytics.dim_date, dua_analytics.fact_leaderboard_day TO dua_analytics_reader;
GRANT dua_analytics_reader TO da_analyst;
```

Ví dụ đếm người nộp Quiz và người nộp Quiz có mở ít nhất một túi trong cùng ngày. Điều kiện `EXISTS` giúp mỗi tài khoản được tính một lần dù mở nhiều bộ túi.

```sql
SELECT q.day,
       COUNT(*) AS quiz_users,
       SUM(CASE WHEN EXISTS (
         SELECT 1
         FROM fact_user_activity_day b
         JOIN dim_activity d ON d.activity_key = b.activity_key
         WHERE b.day = q.day AND b.user_key = q.user_key
           AND d.activity_type = 'blind_box'
       ) THEN 1 ELSE 0 END) AS quiz_users_who_opened_bags
FROM fact_user_activity_day q
WHERE q.activity_key = 'quiz-knowledge'
GROUP BY q.day
ORDER BY q.day;
```
