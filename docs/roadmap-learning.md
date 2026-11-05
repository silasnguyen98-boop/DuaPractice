# Lộ trình nối Tự học với Thực hành

Trang `/roadmap` giữ 8 chặng chính và ID chặng hiện có. Bản đồ tổng quan thể hiện thứ tự chặng ở giữa và kỹ năng ở hai bên. Hộp chi tiết ghép từng nhóm kiến thức với lớp Tự học và bài Thực hành tương ứng trong thư viện; từng kỹ năng mở được phần giải thích và các bài liên quan.

- `src/roadmapLearning.ts`: các cặp khóa/bài theo chặng và các nhánh nghiệp vụ. Chỉ lưu ID, không chép lại tên lớp hoặc số bài.
- `src/roadmapResources.ts`: lấy tên, đường dẫn và bài học từ danh mục dùng chung; áp dụng tên đã sửa và trạng thái ẩn từ API giống thư viện. Lớp chỉ dành cho quản trị hoặc đang cập nhật không được gợi ý cho tài khoản thông thường. Lỗi tải danh mục có nút thử lại và không hiện liên kết từ dữ liệu cũ.
- `src/roadmapContent.ts`: mục tiêu, sản phẩm cần làm và nội dung giải thích các kỹ năng. Danh sách course của mỗi chặng được suy ra từ cặp Tự học/Thực hành.

Các lớp Excel, Sheets, Toán, thống kê và các bài tổng hợp dùng liên kết tới bài vận dụng trong chính lớp, có nhãn phân biệt. Không tạo đường dẫn lớp thực hành không tồn tại. Phần nghiệp vụ nối Banking với 5 bộ SQL ngân hàng, Product/Growth với SQL Product, Marketing với SQL Marketing; Tài chính, Vận hành và E-commerce nối tới bài tổng hợp có sẵn.

Tiến độ bài học đọc từ `useLearningProgress`, cùng dữ liệu với Tự học và Thực hành. Tổng bài của chặng khử trùng theo cặp course/lesson, chỉ tính những nội dung được gợi ý và đang hiển thị; bài ngoài chặng không làm tăng tiến độ. Các dấu hoàn thành chặng vẫn tự đánh dấu tại `duadata-roadmap-progress-v1:<userId>`, tách theo tài khoản và khách; không chuyển dấu của khách sang tài khoản mới đăng nhập. Các lớp và hướng học gợi ý là lựa chọn, không bắt buộc hoàn thành tất cả.

Kiểm tra: `tests/roadmap.spec.ts` đối chiếu mọi course/lesson với danh mục, bao phủ mọi lớp Thực hành và lớp Tự học chính, kiểm tra liên kết thật, bài vận dụng tích hợp, tiến độ, tên lớp đã chỉnh sửa, lớp bị ẩn, lỗi tải và giao diện 1440px/390px. `npm run build` kiểm tra kiểu và bản dựng.

## Làm rõ bản đồ ngày 29/10/2026

Bản đồ tổng quan quay về cấu trúc chặng chính ở giữa, kỹ năng ở hai bên như bản cũ. Không đưa danh sách lớp và bài dài lên hai nhánh tổng quan. Chi tiết chặng vẫn nối đúng lớp Tự học với bài Thực hành, có mục tiêu, sản phẩm cần làm và tiến độ từ danh mục chung. Phần mở đầu giải thích cách đọc bản đồ; các hướng nghiệp vụ là lựa chọn cho dự án, không yêu cầu học hết. Mobile giữ hai nhóm kỹ năng cạnh nhau bên dưới mỗi chặng.
