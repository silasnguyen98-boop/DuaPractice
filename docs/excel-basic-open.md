# Phân tích dữ liệu trong Excel (Cơ bản) — mở cho người đăng nhập

Đổi tên lớp `practice/excel-functions` thành **Phân tích dữ liệu trong Excel (Cơ bản)**. Giữ nguyên URL `/practice/excel-functions`, 52 ID bài, nội dung đã biên tập, lời giải, cách chấm và tiến độ đã lưu.

Lớp hiển thị trong danh sách công khai với học phí Miễn phí. Mọi tài khoản đang hoạt động đã đăng nhập (guest/Plus/student/admin) đều được mở nội dung và thực hành ngay, không chờ duyệt hoặc yêu cầu nâng cấp. Khi mở lớp, frontend ghi nhận tham gia bằng API ghi danh hiện có; trạng thái approved ngay và request lặp không tạo bản ghi trùng. Người chưa đăng nhập chỉ thấy thông tin lớp và lời nhắc đăng nhập, không nhận nội dung học hoặc ghi tiến độ.

Python ứng dụng trong Excel vẫn chỉ admin; kể cả tài khoản có enrollment approved không được cấp quyền khi không phải admin.

`shared/login-course-access.mjs` là predicate dùng chung cho backend và frontend. Store kiểm tra lại role/disabled từ DB trước khi cấp quyền. API nội dung Excel kiểm tra session; API nội dung Python vẫn kiểm tra admin. Progress vẫn kiểm tra ID bài và same-origin cho thao tác ghi.

`server/excel-course-opening.mjs` cập nhật một lần khi khởi tạo store: đổi tên/tag/level/visible của đúng card Excel, chuyển policy sang open/free, bỏ price_vnd và duyệt trạng thái pending/rejected cũ của đúng lớp này. Marker trong `app_migrations` với scope `course-release` ngăn ghi đè lần sau. Không đổi policy các lớp khác hoặc dữ liệu tiến độ.

Metadata nguồn trong excelLabCatalog/practiceCatalog/build-ranking-catalog đã được sửa để các lần build sau giữ tên mới và open/free. CourseAccessGate, LearningAppRoot, AppNavigation và thẻ lớp cho phép người đã đăng nhập vào trực tiếp; không hiện nhãn Chỉ admin trên lớp Excel.

Kiểm tra: build TypeScript/Vite thành công; 11 tests về công thức/nội dung/quyền/migration đạt cả trên source lẫn image auth candidate. QA browser guest thấy tên mới, vào trực tiếp không có enrollment ban đầu, ghi nhận approved đúng một lần, chấm và lưu tiến độ được; anonymous bị yêu cầu đăng nhập, Python bị chặn. Log `/tmp/excel-open-tests.log`, `/tmp/excel-open-browser.log` và `/tmp/excel-open-release-20261115/image-tests.log`.

Đã thử candidate trên bản sao DB production: tên mới/open/free đúng; policy Python, số tài khoản, tổng ví, ledger, đơn shop và số bản ghi tiến độ không đổi. Không tạo giao dịch thật trong QA.

## Production — 15/11/2026

Đã triển khai web `dua-datalab:excel-open-20261115` (`77669f37fcc5`) và auth `dua-datalab-auth:excel-open-20261115` (`42ea38e00a7b`), cùng tag production. Gói `/tmp/excel-open-release-20261115` gồm 65 tệp web, 7 tệp server và 1 helper shared. Tất cả SHA256 trong container khớp manifest.

Backup `/data/backups/before-excel-open-20261115.sqlite` được tạo nhất quán trước phát hành. Migration đã được thử trên bản sao và được thực thi một lần khi auth khởi tạo trên production; quick_check OK. Tên trên row metadata thực tế và API catalog công khai là Phân tích dữ liệu trong Excel (Cơ bản), mode open, pricing free. Python không xuất hiện trong catalog public và còn trong admin-only list.

Browser QA qua tên miền public dùng fixture guest/anonymous: thẻ tên mới, vào học ngay, tự approved một lần, chạy/chấm công thức, lưu tiến độ; anonymous được nhắc đăng nhập, Python bị chặn. API fixture không ghi lên tài khoản thật. Log `/tmp/excel-open-release-20261115/public-ui.log`. Web/auth healthy; HTML và asset đúng bản `/assets/index-DLV3Yryn.js`; nội dung cả hai lớp vẫn yêu cầu session (anonymous GET 401).

Giữ rollback `dua-datalab:before-excel-open-20261115`, `dua-datalab-auth:before-excel-open-20261115`. Quay lui image sẽ khôi phục guard admin-only của bản trước; không tự restore DB vì có thể đã có học viên và tiến độ mới.
