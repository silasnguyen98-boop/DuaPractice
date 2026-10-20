# Tư duy dữ liệu theo nghề nghiệp

Nhóm thư viện `data-literacy`, ngang hàng Học tư duy, Học công cụ và Domain Knowledge cho Data Analyst. Nhóm dành cho người muốn ứng dụng dữ liệu trong chuyên môn Marketing, HR, Kế toán… Hiện mới có khóa **Nền tảng phân tích dữ liệu cho dân Marketing** tại `/theory/data-driven-marketing`.

Khóa có 13 bài học có lời giải, theo một shop áo thun online giả lập tên Mầm. Tình huống xuyên suốt là quảng bá áo thun: khách chọn mẫu, màu và kích cỡ rồi gửi thông tin đặt hàng; shop xác nhận trước khi giao và thanh toán. Mỗi bài gồm mục tiêu, tình huống mở đầu, giải thích khái niệm, đối thoại Sếp Dưa–Dừa, bảng dữ liệu, minh họa, phân tích từng bước, điểm dễ nhầm và kết luận. Bốn bài tập ở đề cương là phần luyện thêm; không cần tự làm mới hiểu case. Công cụ chính là Excel/Google Sheets; không yêu cầu SQL/Python. Khóa Marketing Analytics cho DA vẫn ở nhóm `domain`, có ID và tiến độ độc lập.

Giữ trạng thái chỉ admin thấy như các lớp mới trước đó. Danh sách quyền dùng chung: `server/admin-only-courses.json`; nội dung được cung cấp qua `/api/admin/data-driven-marketing`, không nằm trong bundle web. Nội dung: `server/data-driven-marketing.json`; metadata: `src/dataDrivenMarketingCatalog.ts`; giao diện tái sử dụng `src/DomainKnowledgeCourse.tsx`.

Mỗi bảng minh họa có nút tải CSV tạo từ chính dữ liệu đã hiển thị, sau khi admin tải nội dung qua API. Không xuất dữ liệu bài học ra thư mục public.

Trang học dùng khung đọc bài như Growth Analytics: bìa khóa và tiến độ ở sidebar, mục lục thu gọn, bộ chọn bài trên điện thoại, mục tiêu bài học, trạng thái hoàn thành và điều hướng bài trước/tiếp. Lời mở đầu giữ đề cương, bài tập. ID khóa, ID bài và quyền chỉ admin giữ nguyên.

Minh họa dùng SVG nhân vật từ `ThinkingCharacters` và biểu đồ/sơ đồ HTML trong `MarketingLessonBody`. Bài 5 và 6 có nút đổi chỉ số để đọc lại cùng dữ liệu: tương tác/đăng ký và chi phí/lead so với chi phí/lead đủ điều kiện. Biểu đồ bắt đầu từ 0, ghi đơn vị và lưu ý về giới hạn suy luận. Case cuối chưa có doanh thu nên không tự tạo ROAS/ROI.

Tên bài trong metadata và API được đồng bộ; giữ nguyên `ddm-01` đến `ddm-13`. Số liệu và câu chuyện đều do dự án biên soạn. Kiểm tra số liệu bằng `server/marketing-content.test.mjs`; kiểm tra quyền bằng `server/domain-knowledge.test.mjs`; kiểm tra giao diện, đổi chỉ số, CSV, tiến độ và 13 bài trên desktop/mobile bằng `tests/marketing-classroom.spec.ts`.
