# Excel Functions: hướng dẫn cho người mới

Lớp giữ cấu trúc 8 phần, 24 bài học, 52 bài thực hành. Học từ phần 1 nếu chưa biết Excel; phần 6–8 là bước tiếp theo sau các phần nền tảng, không phải yêu cầu trong buổi đầu.

Nội dung mới:

- Nhập môn mở ngay ở bài đầu: sheet là gì, cách đọc hàng/cột, Sales!A2, vùng A2:A9, Table[column], named range, dấu =, dấu phân cách và quy trình Chạy thử → Kiểm tra bài.
- 8 phần có tiêu đề tiếng Việt và nhãn mức học từ Bắt đầu từ đây đến Nâng cao/Vận dụng tổng hợp.
- 24 bài có giải thích tiếng Việt bằng đoạn ngắn, giải nghĩa tên cột/thuật ngữ và ví dụ nhỏ khác với đề bài. Ví dụ được chạy thật và lưu kết quả tham chiếu để kiểm tra.
- Mỗi một trong 52 bài tập có mục Tìm đúng dữ liệu, Viết công thức từng bước, Tự kiểm tra kết quả và các lỗi thường gặp, với địa chỉ ô và ý nghĩa cụ thể của từng bài.
- Giải thích rõ bài $F$2 là ví dụ tham chiếu, lab chưa có kéo công thức; phân biệt dữ liệu chữ/số; sự khác nhau giữa số đơn và doanh thu; xác định tử số/mẫu số; không che lỗi dữ liệu bằng IFERROR; học lại nền tảng trước phần nâng cao.

`server/excel-functions-lab.json` lưu nội dung sau quyền admin. `ExcelBeginnerGuide.tsx` hiển thị trong tab Hướng dẫn; nhập môn hiện ở tab Đề bài. Python × Excel dùng phần hướng dẫn cũ và không đổi nội dung. Các trường mới là optional để UI tương thích dữ liệu cũ.

Toàn bộ 52 exercise ID, lời giải, starter và expected result giữ nguyên so với bản trước; không đổi cách chấm hay tiến độ theo tài khoản. Không đổi runtime và autocomplete.

Xác minh: build TypeScript/Vite đạt. 10 tests về nội dung/công thức/24 ví dụ nhỏ/quyền admin/autocomplete đạt. QA browser đạt nhập môn, hướng dẫn của cả 8 phần, chạy/chấm công thức, 320/390px, phần hướng dẫn Python và chặn học viên. Log `/tmp/excel-beginner-tests.log`, `/tmp/excel-beginner-browser.log`; ảnh `/tmp/excel-beginner-first-guide.png`, `/tmp/excel-beginner-mobile.png`.

## Production — 15/11/2026

Đã triển khai image auth `dua-datalab-auth:excel-beginner-20261115` (`1defb53187e0`) và web `dua-datalab:excel-beginner-20261115` (`59bda771fb66`), cũng gắn tag production. Auth kế thừa bản excel-labs trước và chỉ thay `server/excel-functions-lab.json`. Web kế thừa bản excel-hints, thêm/cập nhật 50 tệp build. Gói phát hành `/tmp/excel-beginner-release-20261115`, manifest gồm SHA256 của web và tệp nội dung; toàn bộ khớp container đang chạy. Entry public `/assets/index-B6i3tCg3.js`.

Backup SQLite nhất quán `/data/backups/before-excel-beginner-20261115.sqlite` trong volume auth. Không đổi catalog, schema hoặc dữ liệu tiến độ. Rollback giữ image `dua-datalab:before-excel-beginner-20261115` và `dua-datalab-auth:before-excel-beginner-20261115`.

Kiểm tra sau phát hành: web/auth healthy, nginx config hợp lệ, health public OK; HTML và asset lớp khớp gói. Nội dung hai lớp vẫn trả 401 với người chưa đăng nhập. Browser QA qua tên miền public đạt nhập môn, 8 phần hướng dẫn, chấm công thức, mobile 320/390px, hướng dẫn Python và chặn học viên. API tài khoản/tiến độ dùng fixture; không tạo giao dịch trên tài khoản thật. Log `/tmp/excel-beginner-release-20261115/public-ui.log`.

Phần trình bày hướng dẫn theo các mục cố định đã được thay bằng bài viết theo tình huống riêng. Xem [bản biên tập mới](excel-functions-editorial.md).
