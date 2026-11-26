# Đề bài Excel theo tình huống công việc — 15/11/2026

Đã sửa toàn bộ 52 đề bài thuộc 8 phần của lớp `excel-functions` trong `server/excel-functions-lab.json`.

Mỗi đề nêu người dùng kết quả, việc cần giải quyết và đầu ra cụ thể. Chỉ dẫn kỹ thuật cũ được chuyển thành ghi chú đầu phần Hướng dẫn; các hướng dẫn chi tiết hiện có vẫn giữ nguyên. Đề phân biệt rõ phạm vi trạng thái đơn, tỷ lệ dạng số, chuỗi hiển thị, thứ tự dòng và cách xử lý đồng hạng khi cần.

Các bài tổng doanh thu mọi trạng thái được mô tả là tổng giá trị trong file, không đồng nhất với tiền đã thu. Bài giữ ô giá là kịch bản thử đồng giá. Bài chia cho 0 là ca kiểm tra mẫu hiển thị, nói rõ 0 là giá trị thay thế khi chưa tính được chỉ số. Bài tra cứu trong ảnh chỉ yêu cầu tìm tên cho S01, đúng phạm vi một kết quả mà lab hiện chấm; không hứa chấm cả file báo cáo.

Không đổi workbook, ID, starter, solution, expected, quyền truy cập hay tiến độ. Không đổi lớp Python × Excel.

Xác minh: đối chiếu toàn bộ hợp đồng bài tập và hướng dẫn cũ với bản trước sửa; chạy độc lập cả 52 lời giải qua formula interpreter, tất cả khớp expected. Bộ test tích hợp hiện yêu cầu Node mới hơn; Node 20.19.4 trong phiên này không hỗ trợ import TypeScript trực tiếp và node:sqlite nên chưa chạy được bộ đó. Thay đổi chỉ nằm ở nội dung JSON, không đổi renderer.

Trạng thái: đã sửa nguồn local, chưa triển khai production.

## Đã phát hành production

Image auth `dua-datalab-auth:excel-realistic-20261115` (`d73923d590cf`), đồng thời gắn tag production. Kế thừa chính image đang chạy `42ea38e00a7b`, chỉ thay JSON nội dung Excel. Bản JSON trước phát hành khớp hoàn toàn baseline đã đối chiếu. Gói `/tmp/excel-realistic-release-20261115`.

13 kiểm thử Excel/course/autocomplete đạt khi chạy bằng Node 24 trong container tách biệt. Sau triển khai, SHA256 JSON trong container khớp local: `e56580826ea894d7594eb22bc0546455138036fa7d54f5816ae11b630c034d6d`; đủ 52 bài và đề tra cứu S01 là nội dung mới. Auth/web/SQL healthy; public health OK; trang lớp trả 200, API nội dung anonymous trả 401. Chỉ recreate auth, không thay web/SQL hoặc thao tác dữ liệu học viên.

Rollback: image `dua-datalab-auth:before-excel-realistic-20261115`; nếu cần, gắn lại production và recreate riêng auth. Không khôi phục DB.
