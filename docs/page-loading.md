# Tải trang theo phần cần dùng

Trang chủ, thư viện tự học/thực hành, hồ sơ, Việc học của tôi, BXH và lộ trình không đi qua LearningAppRoot. Các trang tổng quan tải trực tiếp component tương ứng; trình chạy SQL/Python và nội dung bài học chỉ tải khi vào bài. Lời mở đầu chỉ tải khi mở `?intro=1`.

`node scripts/build-ranking-catalog.mjs` sinh `src/courseSummaries.json`, `src/libraryCards.json` và `src/courseIntroductionKeys.json` từ nguồn bài học hiện tại. Danh mục chỉ giữ thông tin thẻ, mã/tên bài và đường dẫn; bỏ nội dung, code và dữ liệu mẫu. Số bài, mã tiến độ và thứ tự bài giữ nguyên. Thư viện vẫn áp dụng tên/hiển thị/phân quyền do admin cấu hình qua API.

Đo bản build cùng dữ liệu phiên khách, ngày 29/10/2026: mã JavaScript giải nén cần cho `/theory` giảm từ 6.707 KB/38 file xuống 654 KB/18 file (~90%); trang chủ giảm từ 663 KB xuống 434 KB (~35%). Đây là lượng mã, không phải cam kết thời gian tải hay số byte sau nén trên mọi mạng.

Kiểm tra: `npx playwright test tests/page-loading.spec.ts`. Kiểm tra này bảo đảm trang tổng quan không tải nội dung/trình chạy, đồng thời học viên vẫn xem tiến độ và mở được bài học SQL/DA101.

## Tải riêng từng lớp

LearningAppRoot là bộ điều hướng nhẹ, tải động từng component lớp. Workspace Python tách thành PythonPractice và chỉ nạp bộ bài đang chọn (cơ bản, phân tích, trực quan hóa hoặc tư duy). Các lớp Python/SQL lý thuyết nâng cao tải riêng dữ liệu theo lớp. Giữ nguyên wrapper kiểm tra quyền và enrollment trước khi vào nội dung.

KnowledgePage tải minh họa và playground trong các Suspense riêng để nội dung đọc hiện trước. SqlDataVisual chứa renderer chung không kèm dữ liệu minh họa SQL nâng cao. Trình chạy SQL được import động khi chạy ví dụ; lớp thực hành SQL vẫn tải kết quả mẫu tự động sau khi render.

Đo cùng dữ liệu phiên giả lập trên bản build trước/sau ngày 29/10/2026 (JavaScript giải nén): DA101 5.319 → 626 KB (~88%); SQL lý thuyết 5.177 → 1.370 KB (~74%); Python thực hành cơ bản 5.177 → 1.501 KB (~71%). Đây là dung lượng mã, không phải mức tăng tốc trên mọi thiết bị/mạng.

Kiểm tra: `npx playwright test tests/course-loading.spec.ts tests/page-loading.spec.ts --workers=1` (16 kiểm tra). Bao gồm không tải nội dung lớp không liên quan, tiến độ và chạy ví dụ SQL sau khi trình chạy được nạp động.
