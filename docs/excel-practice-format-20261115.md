# Đồng bộ format hai lớp Excel với khung thực hành — 15/11/2026

Đã cập nhật production cho `/practice/excel-functions` và `/practice/python-excel`.

Hai lớp dùng cùng khung `.practice-workspace-shell.python-practice-shell` và các thành phần của lớp Python/SQL hiện có:

- Sidebar có CourseSidebarSummary, ảnh bìa, tiến độ và danh sách phần/bài; tích hợp CourseOutlineContext để thu gọn/mở rộng.
- Learning overview và chọn phần/bài trên màn hình nhỏ.
- Cột trái: thông tin bài, PracticeReadingTabs với Đề bài/Hướng dẫn, yêu cầu, kết quả mong muốn, workbook nhiều sheet và điều hướng.
- Cột phải: editor-toolbar, file tab, trình soạn thảo, runtime status, Chạy thử/Kiểm tra bài/Xem lời giải và output-panel.
- Dùng PracticeCompletion cho kết quả đúng và chuyển bài; các CSS thực hành, nút lời giải, màu sắc và typography được dùng chung. Chỉ giữ CSS riêng cho bảng Excel và ô công thức.

AppNavigation nhận quyền admin của các lớp admin-only khi hiển thị tiến độ, không yêu cầu admin ghi danh riêng. Kiểm tra với admin không có enrollment và học viên có enrollment approved fixture. Nội dung, ID bài, engine, file Python runtime, tiến độ đã lưu và backend giữ nguyên.

Xác minh: build TypeScript/Vite đạt. QA kiểm tra khung hai cột, sidebar đóng/mở, tab Đề bài/Hướng dẫn, khôi phục nháp, công thức lỗi, mảng động, 320/390px, 48 lời giải Python trong Pyodide thật, tải report.xlsx, dừng vòng lặp và quyền admin đều đạt. Log `/tmp/excel-format-browser.log`. Ảnh QA `/tmp/excel-functions-lab-desktop.png`, `/tmp/excel-functions-lab-mobile.png`, `/tmp/python-excel-lab-desktop.png`.

Phát hành chỉ container web, không restart backend/SQL và không sửa DB. Image `dua-datalab:excel-format-20261115` (`d22147db4008`), cũng gắn tag production; base là `dua-datalab:excel-labs-20261115`. Gói `/tmp/excel-format-release-20261115` có manifest SHA256 cho 72 tệp web mới/cập nhật. Toàn bộ SHA256 trong container khớp manifest. Entry public `/assets/index-BjZsGhww.js`.

Sau phát hành: web/auth healthy, nginx config hợp lệ, public health OK; HTML và asset lớp học khớp bản phát hành; anonymous API nội dung hai lớp trả 401. Chromium truy cập asset trên tên miền public chạy Excel/Python thành công, bố cục 390px đạt, học viên fixture bị chặn ở cả hai URL; các API tài khoản/tiến độ được mock nên không có thao tác ghi trên tài khoản thật. Log `/tmp/excel-format-release-20261115/public-ui.log`. Ảnh public `/tmp/excel-format-production-excel.png`, `/tmp/excel-format-production-python-mobile.png`.

Rollback: giữ image `dua-datalab:before-excel-format-20261115`; gắn lại tag production và recreate chỉ web nếu cần. Backend vẫn là `dua-datalab-auth:excel-labs-20261115` (`02d2ceae2a47`).
