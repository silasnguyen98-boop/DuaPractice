# Nhóm Domain Knowledge cho Data Analyst

Nhóm `domain` trong thư viện lý thuyết ngang hàng Học tư duy và Học công cụ. Lớp đầu tiên: **Marketing Analytics - Phân tích dữ liệu Marketing cho Data Analyst**, đường dẫn `/theory/domain-knowledge`, gồm 13 chương kiến thức nền tảng, 8 bài thực hành/đồ án đề xuất, công cụ và đầu ra theo đề cương. Các ví dụ là dữ liệu giả lập; bài thực hành dùng dữ liệu của người học hoặc dữ liệu được phép dùng.

Chỉ admin được thấy thẻ lớp trong thư viện và truy cập nội dung. API `/api/admin/domain-knowledge` kiểm tra phiên và role mỗi lần yêu cầu. Nội dung đầy đủ nằm tại `server/domain-knowledge.json`, không được đóng gói trong bundle web. Guest/Pro không được ghi danh hoặc ghi tiến độ cho lớp này, kể cả có ghi danh được duyệt trước đó. Lớp không xuất hiện trong danh sách công khai hoặc gợi ý email chào mừng. Quyền admin học trực tiếp, không cần ghi danh.

Metadata chương dùng trong catalog: `src/domainKnowledgeCatalog.ts`; trang học: `src/DomainKnowledgeCourse.tsx`. Chạy `node scripts/build-ranking-catalog.mjs` sau thay đổi metadata. Chưa bổ sung ngành khác hoặc bộ dataset tải về trong phiên bản này.

Kiểm tra: `node --test server/domain-knowledge.test.mjs server/course-access.test.mjs server/progress.test.mjs` bằng Node 24.

Trang học dùng khung đọc bài như Growth Analytics: bìa khóa và tiến độ ở sidebar, mục lục thu gọn, bộ chọn bài trên điện thoại, mục tiêu bài học, trạng thái hoàn thành và điều hướng bài trước/tiếp. Lời mở đầu giữ đề cương, bài tập và nguồn tham khảo. ID khóa, ID bài và quyền chỉ admin giữ nguyên.

Cả 13 bài dùng shop áo thun Mầm, với đối thoại Sếp Dưa–Dừa, mục tiêu, bảng dữ liệu tải CSV, biểu đồ/sơ đồ, lời giải từng bước và kết luận theo khung Growth Analytics. Các tình huống là ví dụ độc lập có phạm vi riêng; giữ mức chuyên môn DA: grain/JOIN, đối soát, KPI, funnel, RFM, cohort, giá trị 90 ngày, attribution và A/B test có khoảng bất định. Dùng chung MarketingLessonBody với khóa nền tảng; ID và quyền truy cập giữ nguyên.

## Hiển thị công khai khi đang cập nhật

Sáu khóa Domain Knowledge (Marketing Analytics, Financial, Banking, E-commerce, Operations, Digital Product) nằm trong `server/upcoming-domain-courses.json`: mọi người được thấy metadata/thẻ khóa với trạng thái **Đang cập nhật**. Người chưa đăng nhập và người không phải admin bấm thẻ chỉ thấy thông báo; đường dẫn trực tiếp hiển thị trang đang cập nhật, không có nút ghi danh và không tải nội dung bài. API catalog công khai thẻ kèm `status: updating`, nhưng không công khai chính sách khóa trong danh sách ghi danh. Nội dung, ghi danh và tiến độ vẫn chặn non-admin kể cả có enrollment cũ được duyệt. Admin tiếp tục xem/học như trước. Khóa nền tảng Marketing thuộc nhóm data-literacy giữ cách hiển thị cũ.

Kiểm tra: `server/domain-knowledge.test.mjs` kiểm tra catalog công khai metadata và quyền; `tests/domain-upcoming.spec.ts` kiểm tra anonymous/guest/student/admin trên desktop/mobile, không ghi danh, không gọi API nội dung và chặn đường dẫn trực tiếp.

## Quyền truy cập Plus và Pro — 25/10/2026

Cả sáu series Domain Knowledge (Marketing, Financial, Banking, E-commerce, Operations và Digital Product Analytics) đã được mở cho Plus và Pro. Các lớp không còn thuộc danh sách admin-only hoặc đang cập nhật; metadata hiển thị công khai với `pricing: members`. Thành viên Plus/Pro ghi danh được duyệt tự động, đọc nội dung và lưu tiến độ. Khách, tài khoản miễn phí và tài khoản bị hạ gói không có quyền đọc bài kể cả có ghi danh cũ. Admin tiếp tục có quyền truy cập. Lớp nền tảng Marketing thuộc nhóm data-literacy giữ quyền hiện có.

Kiểm thử quyền của sáu series: `server/domain-members-access.test.mjs`; kiểm thử hiển thị thư viện: `tests/domain-upcoming.spec.ts`.

## Tên bài song ngữ

107 bài trong sáu series Domain Knowledge hiển thị tên tiếng Anh kèm tiếng Việt theo dạng `English — Tiếng Việt`. Giữ các keyword chuyên môn như Dashboard, KPI, Cohort, Attribution; tiếng Việt bổ sung ý nghĩa để người học dễ theo dõi. Tên được đồng bộ giữa catalog phía client, nội dung server và nguồn bài chỉnh sửa, áp dụng cho sidebar, mục lục, tiêu đề và điều hướng bài; ID và tiến độ giữ nguyên.
