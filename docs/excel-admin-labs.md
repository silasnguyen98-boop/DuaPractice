# Excel Functions và Python × Excel — lớp thực hành dành cho admin

Hai lớp mới trong thư viện Thực hành:

- `/practice/excel-functions`: 8 phần, 24 bài học, 52 bài thực hành nhỏ.
- `/practice/python-excel`: 8 phần, 24 bài học, 48 bài thực hành nhỏ.

Mỗi bài có ngữ cảnh, giải thích, yêu cầu, gợi ý, lời giải, trình soạn thảo, chạy code, kiểm tra kết quả, điều hướng và lưu nháp/tiến độ theo tài khoản. Sidebar đi từ phần → bài học → bài thực hành. Dữ liệu có 4 sheet Sales/Products/Raw/Targets; bảng hiển thị tọa độ cột/hàng, có thể đổi sheet và tải workbook mẫu.

## Nội dung

Excel đi qua đúng 8 nhóm đề xuất: nền tảng bảng/kiểu dữ liệu/tham chiếu/named range; làm sạch; logic; lookup; tổng hợp/thống kê; mảng động; công thức phân tích nâng cao; dự án kinh doanh. Các hàm được yêu cầu trong đề bài đều có bài chạy: TRIM/CLEAN/SUBSTITUTE/LEFT/RIGHT/MID/LEN/TEXT/VALUE/IFERROR, IF/IFS/AND/OR/NOT/SWITCH, XLOOKUP/VLOOKUP/INDEX/MATCH/XMATCH, SUMIFS/COUNTIFS/AVERAGEIFS/MAXIFS/MINIFS/MEDIAN/STDEV.S/RANK.EQ, FILTER/SORT/SORTBY/UNIQUE/SEQUENCE/CHOOSECOLS/VSTACK, LET/SUMPRODUCT và hàm ngày tháng/KPI.

Python có 8 nhóm tương ứng: Python cơ bản; đọc ghi Excel; làm sạch; biến đổi; tổng hợp; ghép nhiều sheet/file; tự động hóa báo cáo; dự án xuất báo cáo hoàn chỉnh. Có pandas, openpyxl, read_excel/ExcelFile/to_excel, groupby/agg/pivot_table/crosstab, concat/merge/join, kiểm tra quan hệ nhiều-một, xử lý file theo lô và đối soát báo cáo.

## Runtime

`shared/excel-labs/formulas.mjs` là bộ thông dịch AST cho tập hàm dùng trong lớp, không dùng eval/Function. Hỗ trợ ô/vùng, `$` cố định tham chiếu, `Table[column]`, named constants, toán tử và mảng động; giới hạn kích thước và độ sâu biểu thức. Đây là runtime luyện công thức, không phải bản Excel đầy đủ: VLOOKUP/MATCH chỉ dùng khớp chính xác, không có macro/VBA hoặc recalculation graph của workbook tùy ý. Thay dữ liệu đầu vào không nằm trong phạm vi hiện tại.

Python chạy thật bằng Pyodide 0.27.7 trong Web Worker, pandas được tải bằng loadPackage, openpyxl 3.1.5 được cài bằng micropip. Tải lần đầu cần kết nối CDN/PyPI. `xl()` trong lab là adapter truy cập Table/vùng của workbook mẫu, phục vụ luyện tư duy Python trong Excel; không kết nối runtime Microsoft 365. Tham khảo [Microsoft PY](https://support.microsoft.com/en-us/excel/functions/py-function) và [Pyodide](https://pyodide.org/en/0.27.7/usage/webworker.html).

Mỗi lần chạy có namespace và thư mục workbook mới; nguồn gồm sales.xlsx/jan.xlsx/feb.xlsx. Kết quả trong `result` được chuẩn hóa để hiển thị và so sánh có dung sai số thực; DataFrame giữ tên cột và thứ tự dòng. Những bài xuất Excel còn đối chiếu toàn bộ các sheet, dữ liệu, freeze panes và autofilter của report.xlsx. File Excel thực được tải xuống bằng Blob. Có nút Dừng; runtime tải tối đa 120 giây, code chạy tối đa 20 giây. Khi lỗi/timeout/dừng, worker bị hủy và có thể tạo lại. File tạm trong worker được dọn sau mỗi lượt.

## Quyền truy cập và tích hợp

Các khóa học nằm trong `server/admin-only-courses.json`. Danh sách/API public lọc cả course policy lẫn practiceCards. CourseAccessGate và LearningAppRoot chặn URL trực tiếp. Endpoint GET `/api/learning/excel-labs/:slug` yêu cầu session admin; nội dung, workbook, code lời giải và kết quả kỳ vọng nằm ở backend, không import vào bundle frontend. API access, ghi danh, tiến độ và các guard admin-only hiện có chặn mọi role khác kể cả enrollment approved. Progress chỉ nhận ID bài tập hợp lệ của lớp.

Metadata nhẹ trong `src/excelLabCatalog.ts` nối vào learningCourses/practiceCatalog. `npm run build` tái sinh catalog/enrollment/ranking metadata từ nguồn này. Không yêu cầu migration DB; store khởi tạo policy/course row như các lớp hiện có.

## Kiểm tra

- `node --test server/excel-labs.test.mjs` với Node 24: bộ công thức, 52 lời giải, dữ liệu tổng kiểm soát độc lập, lỗi/giới hạn, route và API admin/anonymous/guest/Plus/student. Kiểm tra cả khi chèn enrollment approved cho tài khoản không phải admin.
- `python3 scripts/check-excel-lab-python.py` (cần pandas/openpyxl): chạy cả 48 lời giải trên file XLSX thật và đối chiếu đầu ra.
- `EXCEL_LABS_ORIGIN=http://127.0.0.1:4197 node scripts/check-excel-labs-local.mjs`: UI với tài khoản/dữ liệu giả qua route fixture; chạy/check công thức, khôi phục nháp, mảng động, 320/390px; chạy 48 lời giải bằng Pyodide thật; tải report.xlsx; dừng vòng lặp; ẩn lớp và chặn URL cho học viên.
- `npm run build`: TypeScript và Vite.

Ảnh QA: `/tmp/excel-functions-lab-desktop.png`, `/tmp/excel-functions-lab-mobile.png`, `/tmp/python-excel-lab-desktop.png`. File báo cáo QA: `/tmp/excel-lab-report.xlsx`.

Đã triển khai hai lớp lên production ngày 15/11/2026. Xem [bản ghi phát hành](excel-admin-labs-production-20261115.md).

## Kết quả xác minh

- Build TypeScript/Vite thành công; log `/tmp/excel-labs-build.log`.
- 6 kiểm thử riêng cho hai lớp thành công, gồm 52 lời giải công thức và quyền truy cập API.
- 48 lời giải Python chạy đúng bằng Python/pandas/openpyxl trên máy thử và bằng Pyodide thật trong Chromium.
- QA trình duyệt trên bản build ở cổng 4198 thành công, không có pageerror: admin thấy hai thẻ lớp, học viên không thấy và URL trực tiếp bị chặn; khôi phục nháp, mảng động, 320/390px, report.xlsx và dừng vòng lặp đều đạt. Log `/tmp/excel-lab-browser-built.log`. Lượt QA trên dev server trước đó bị hot reload khi build tái sinh metadata; đã kiểm tra lại độc lập trên bản build hoàn chỉnh.
- Kiểm tra hồi quy mở rộng: 14/15 đạt. `server/course-access.test.mjs:43` lỗi vì bài test đòi policy `theory/data-driven` là approval nhưng catalog hiện có là open. Cùng bài test tái hiện đúng lỗi này trên image cũ `dua-datalab-auth:before-pet-rate-20261114`, không có thay đổi Excel; log `/tmp/excel-lab-baseline-access.log`. Không sửa policy lớp khác trong phạm vi nhiệm vụ này.

## Format thực hành dùng chung

Hai lớp đã được đồng bộ bố cục với các lớp Python/SQL và cập nhật production. Xem [bản ghi format và phát hành](excel-practice-format-20261115.md).

## Hướng dẫn cho người mới

Đã bổ sung nhập môn, giải nghĩa thuật ngữ, 24 ví dụ nhỏ và hướng dẫn riêng từng bước cho toàn bộ 52 bài Excel Functions; đã cập nhật production. Xem [chi tiết](excel-functions-beginner.md).

Hướng dẫn Excel đã được [biên tập lại theo từng bài](excel-functions-editorial.md), bỏ bộ tiêu đề lặp lại và đưa kiến thức chung vào phần mở thêm; đã phát hành production.

## Quyền lớp Excel đã thay đổi

Lớp Excel đã đổi tên thành **Phân tích dữ liệu trong Excel (Cơ bản)** và mở miễn phí cho mọi tài khoản đã đăng nhập. Các ghi chú “hai lớp chỉ admin” phía trên là lịch sử; chỉ Python × Excel còn giữ giới hạn admin. Xem [chi tiết thay đổi quyền](excel-basic-open.md).
