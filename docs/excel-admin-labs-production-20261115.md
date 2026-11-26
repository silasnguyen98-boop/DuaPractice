# Production — hai lớp thực hành Excel dành cho admin — 15/11/2026

Đã triển khai:

- https://duaedu.net/practice/excel-functions — 8 phần, 24 bài học, 52 bài thực hành nhỏ.
- https://duaedu.net/practice/python-excel — 8 phần, 24 bài học, 48 bài thực hành nhỏ.

Hai lớp chỉ dành cho admin. Backend kiểm tra session/role trước khi trả nội dung; course policy và practiceCards đều được lọc khỏi API public. Chặn cả quyền access, enrollment và ghi progress khi không phải admin. Không thay đổi quyền truy cập các lớp khác.

## Image và gói phát hành

- Web: `dua-datalab:excel-labs-20261115` (`8287c26d74fa`), cũng gắn tag production.
- Auth: `dua-datalab-auth:excel-labs-20261115` (`02d2ceae2a47`), cũng gắn tag production.
- Gói phát hành: `/tmp/excel-labs-release-20261115`; manifest SHA256 trong `manifest.json`.
- Auth kế thừa image pet-rate trước, chỉ thay 8 tệp: auth.mjs, excel-labs.mjs, hai JSON nội dung, admin-only-courses.json, course-catalog.json, practice-catalog.json và ranking-catalog.json. Giữ nguyên nội dung SQL cũ trong lesson/answer catalog, không đưa thay đổi sinh lại ngoài phạm vi vào backend.
- Web có 77 tệp build mới/cập nhật, giữ asset cũ để các trang đang mở còn tải được dependency cũ. Entry public mới: `/assets/index-Dfl8IXTR.js`.
- Triển khai bằng Compose hiện có với `up -d --no-deps --no-build auth web`; giữ nguyên SQL và volume auth.

## Sao lưu và kiểm tra

Backup nhất quán trước phát hành: `/data/backups/before-excel-labs-20261115.sqlite` trong volume auth. Đã khởi tạo candidate trên bản sao tách biệt: quick_check OK, số tài khoản, tổng số dư ví, số lượng/tổng ledger và số đơn hàng không đổi; hai course policy mới có mặt.

6 kiểm thử riêng của hai lớp đạt trên chính image auth candidate bằng SQLite trong RAM, gồm quyền admin và chặn tài khoản có enrollment approved giả. Build và 100 lời giải/bài thực hành đã được kiểm tra trước phát hành; chi tiết trong excel-admin-labs.md.

Sau phát hành:

- Web/auth running và healthy; nginx config hợp lệ.
- Production SQLite quick_check OK, hai course row đã được đăng ký, cả hai nằm trong admin-only list. Lãi pet vẫn 2,5%/giờ.
- SHA256 trong container khớp toàn bộ 8 tệp backend và 77 tệp web của gói phát hành.
- Public `/api/health` trả ok; HTML, entry, chunk lớp học, Python worker và runtime khớp gói phát hành.
- API public không hiển thị hai lớp; anonymous GET nội dung hai lớp trả 401.
- Chromium qua tên miền công khai chạy công thức đúng, chạy Python/xl() đúng và không tràn ngang ở 390px. API tài khoản/tiến độ trong lượt QA giao diện được thay bằng fixture; tài khoản học viên fixture bị chặn ở cả hai URL. Không tạo tài khoản, session hay giao dịch thật cho kiểm tra. Quyền API được kiểm thử riêng trên image candidate.

Ảnh: `/tmp/excel-labs-production-excel.png`, `/tmp/excel-labs-production-python-mobile.png`. Log QA public trong gói phát hành `public-ui.log`.

## Rollback

Giữ `dua-datalab:before-excel-labs-20261115` và `dua-datalab-auth:before-excel-labs-20261115`. Nếu cần quay lui mã, gắn lại hai image này thành production rồi recreate chỉ auth/web. Không tự khôi phục DB sau khi đã có giao dịch mới. Course rows thêm mới không cần bị xóa để chạy image cũ.

Bản ghi này thay thế trạng thái local-only trong excel-admin-labs.md.
