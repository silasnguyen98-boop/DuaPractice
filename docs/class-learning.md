# Học theo lớp

Trang `/courses` là bản xem trước danh sách lớp dành cho admin. Navbar chỉ thêm liên kết khi phiên đăng nhập có role `admin`; trang cũng kiểm tra role khi mở trực tiếp và khi trạng thái tài khoản thay đổi. Tài khoản khác thấy thông báo đang chuẩn bị, không thấy thẻ lớp. Nội dung mô tả là thông tin công khai, không phải dữ liệu riêng tư của lớp.

Thẻ đầu tiên là Bình Dân học Data, lấy thông tin từ https://duadata.net/courses/binh-dan-hoc-data ngày 17/10/2026. Nút Xem lộ trình mở popup ngay trong trang. Lịch và trạng thái hiện là nội dung tĩnh; cập nhật `src/ClassLearningPage.tsx` khi lịch thay đổi. Không đưa ưu đãi đã hết hạn trong ảnh tham khảo vào thẻ.

Giao diện theo màu sắc hiện tại của DataLab. Navbar cho admin chuyển sang hai hàng trên màn hình nhỏ để mục Học theo lớp dễ thấy.

Kiểm tra: `npm run build`, `npx playwright test tests/class-learning.spec.ts`. Test kiểm tra admin, student, guest và chưa đăng nhập, mở URL trực tiếp, chuyển trang và tràn ngang trên mobile.

## Ghi danh tại DataLab

Thẻ lớp dùng `CourseEnrollmentButton`, `CourseParticipants` và `CoursePrice` chung với thư viện. Lớp được khai báo trong `server/class-catalog.json`; bước build nối danh sách này vào catalog ghi danh, tránh mất lớp sau mỗi build. Mặc định yêu cầu admin duyệt. Học phí chưa thiết lập hiển thị Đang cập nhật, không tự gắn nhãn miễn phí.

Yêu cầu đi qua API `/api/learning/enrollments`, lưu cùng database và xuất hiện trong quản lý ghi danh/chờ duyệt hiện có. Số người tham gia chỉ đếm người được duyệt. Bản xem trước trên navbar và trang vẫn dành cho admin; API ghi danh dùng quyền người đã đăng nhập giống các lớp hiện có, để sẵn sàng khi mở giao diện cho học viên. Nút Xem lộ trình mở nội dung 15 buổi, không chuyển sang website khác.

Kiểm thử bổ sung: Node 24 chạy `node --test server/class-enrollments.test.mjs server/course-enrollments.test.mjs server/course-community.test.mjs`; Playwright kiểm tra ghi danh, chờ duyệt sau tải lại, đã duyệt, từ chối và thử lại sau lỗi.

## Số điện thoại Zalo

Ghi danh các lớp `classes/` bắt buộc nhập SĐT Zalo Việt Nam trước khi gửi. Form chấp nhận số nội địa 10 chữ số hoặc +84; API chuẩn hóa về số bắt đầu bằng 0 và từ chối số sai. Việc kiểm tra chỉ xác nhận định dạng, không xác minh tài khoản Zalo. Các lớp lý thuyết/thực hành khác giữ luồng ghi danh hiện có.

Migration thêm cột `course_enrollments.zalo_phone` nullable, giữ nguyên yêu cầu cũ. Số được lưu cùng từng yêu cầu, hiển thị tại danh sách admin chờ duyệt và danh sách người ghi danh. API công khai và danh sách người tham gia không trả số. Sau đăng nhập, lớp có yêu cầu số liên hệ không được tự ghi danh từ intent cũ; người học cần mở form và xác nhận.

## Đội ngũ giảng viên

Mục Đội ngũ giảng viên & chuyên gia nằm dưới danh sách lớp, cùng phạm vi admin xem trước. Nội dung trong `src/classInstructors.ts` lấy từ bốn hồ sơ public, nhóm `home`, của dự án `/home/ubuntu/Duadata` ngày 17/10/2026: DUA Edu (tên hiển thị của Dứa Data), Mạnh Tuấn, Nhã Lê, Việt Trần. Ảnh nguồn được lưu vào `public/images/instructors/`; các hồ sơ có LinkedIn hợp lệ có nút mở trang cá nhân. Không gán đội ngũ này thành giảng viên chính cho một lớp cụ thể.


## Popup lộ trình

Nút Xem lộ trình trên thẻ Bình Dân học Data dùng dialog native, đóng bằng nút X, nút Đóng, phím Esc hoặc bấm nền ngoài. Nội dung cuộn trong popup, mỗi buổi là một details/summary mở rộng chủ đề. Dữ liệu `src/classCurriculum.json` gồm 15 buổi theo `course_curriculum` của DuaData, slug `binh-dan-hoc-data`, thứ tự `sort_order`, lấy ngày 17/10/2026. Cập nhật file này khi lộ trình nguồn thay đổi. Test kiểm tra đủ 15 buổi, chủ đề buổi cuối, khôi phục focus, giữ URL và mobile.

## Các lớp tháng 11 và 12/2026

Hai lớp `classes/binh-dan-hoc-data-2026-11` và `classes/binh-dan-hoc-data-2026-12` dùng chung lộ trình 15 buổi, có yêu cầu Zalo và duyệt admin, ghi danh và thống kê tách biệt. Giá gốc 5.000.000đ; ưu đãi 3.500.000đ trước 15/11/2026 và 2.900.000đ trước 15/12/2026. Hạn trước ngày 15 kết thúc lúc 00:00 ngày 15 theo UTC+7. Thông tin ngày/giờ học chi tiết không được tự suy đoán.

Catalog khai báo giá gốc và thời hạn. Khởi tạo chỉ đặt chính sách cho lớp mới, giữ thay đổi admin trên lớp cũ. API công khai dùng `applyClassOffer` để trả giá ưu đãi khi còn hạn và giá gốc khi hết hạn; giá gốc quản trị vẫn là 5.000.000đ. Khi admin đặt một giá khác giá gốc, ưu đãi mặc định không áp dụng. Thẻ lớp dùng dữ liệu giá từ API và hiển thị hạn ưu đãi. Test `server/class-pricing.test.mjs` kiểm tra ranh giới ngày theo giờ Việt Nam và danh sách ghi danh độc lập.

## Quyền lợi chung

Mục Đặc quyền học viên DUA Edu nằm giữa lộ trình/danh sách lớp và đội ngũ giảng viên. Sáu quyền lợi theo nội dung người dùng cung cấp: hội viên DUA Edu, giảng viên đồng hành, video học lại, thực hành dự án, tài nguyên học tập, cộng đồng Data. Áp dụng chung cho các lớp; nội dung trong `classBenefits` tại `src/ClassLearningPage.tsx`. Desktop hai cột, mobile một cột.

## Giao diện card theo tháng

Chọn tháng 10/11/12 để xem một card lớn; hash trong URL giữ tháng đã chọn khi tải lại. Tab hỗ trợ phím mũi tên và Home/End. Học phí hiển thị giá gốc, giá hiện tại và số tiền tiết kiệm; banner ưu đãi dùng phần trăm (22%, 30%, 42%) khi API báo còn hạn. Quà tặng tháng 10/11 hiển thị thành ba ô, giữ thời hạn VIP 1 năm và Power BI 6 tháng. Lớp tháng 12 giữ nguyên quyền lợi đã khai báo, không tự thêm quà tặng.

Khối Đi từ nền tảng đến đồ án cuối khóa mở popup lộ trình. Xem đặc quyền cuộn tới khung quyền lợi chung và đưa focus tới tiêu đề. Nút Ghi danh ngay tiếp tục dùng luồng Zalo/chờ duyệt hiện có, không thay đổi ghi danh khi chuyển tháng. Mobile quà tặng một cột, nút ghi danh toàn chiều rộng. Minh họa tái sử dụng hệ SVG CourseCoverGraphic hiện có.

## Danh sách đợt tuyển sinh

Bố cục mới thay tab tháng bằng khối Lớp học đang tuyển sinh: đợt gần nhất (tháng 10) chiếm một hàng, các đợt tiếp theo (tháng 11/12) ở hai cột chung một hàng. Đợt gần nhất lấy phần tử đầu của catalog đang được xếp theo tháng; cập nhật thứ tự khi chuyển đợt tuyển sinh. Trên màn hình dưới 360px, các đợt tiếp theo xếp dọc để dễ đọc.

Xem lớp mở card chi tiết phía dưới, cuộn tới tiêu đề và lưu hash để khôi phục sau tải lại. Thu gọn ẩn chi tiết. Khi chưa mở chi tiết đợt gần nhất, có thể ghi danh trực tiếp ở thẻ tóm tắt; khi đã mở, dùng nút ghi danh ở chi tiết để tránh trùng form. Quyền lợi, phần trăm ưu đãi, Zalo và duyệt admin giữ nguyên.

## Chọn tháng theo timeline

Theo điều chỉnh mới, giữ một card chi tiết và thay tab dạng nút bằng timeline ngang Tháng 10 → Tháng 11 → Tháng 12. Mốc đang chọn có chấm xanh và tên tháng nổi bật; hỗ trợ phím mũi tên, Home/End. Chọn tháng cập nhật card và hash URL, không làm thay đổi ghi danh. Mặc định hiển thị đợt đầu trong catalog. Bố cục danh sách đợt tuyển sinh ở mục trước không còn được sử dụng.
