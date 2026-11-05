# Bố cục mobile

Navbar dưới 700px mặc định thu gọn vào nút Menu để dành chỗ cho nội dung. Menu tự đóng khi chuyển mục hoặc nhấn Escape (trả focus về nút Menu). Khi mở, các mục chia hai nhóm bốn mục: học tập và hoạt động. Sự kiện đứng ngay trước BXH; hành động Zoom nằm một hàng riêng. Quy tắc sắp xếp nhóm do NavigationRefresh.css quản lý; NavigationExplore.css giữ giao diện dropdown, tránh các quy tắc cũ ẩn icon hoặc chia nhóm thành 2/3 cột tùy thứ tự tải CSS.

Tiêu đề nhóm trong thư viện được xuống dòng, không dùng nowrap đẩy chiều rộng trang. Footer thẻ lớp trên mobile có một cột, số người tham gia và hàng nút chia sẻ/ghi danh tách riêng. Lời mở đầu và tiến độ vẫn cho phép xuống hàng.

Nút chat đóng là nút tròn 44px trên điện thoại, có tên truy cập Mở chat Thế giới. Trên trang chủ, thư viện, Sự kiện và BXH, nút nằm gần đáy màn hình; các màn hình có thanh công cụ phía dưới tiếp tục giữ khoảng cách cũ. Icon cúp BXH được giới hạn trong tiêu đề, các tab có icon phía trên nhãn.

`tests/mobile-layout.spec.ts` chạy với isMobile/hasTouch ở 320, 390, 430px. Kiểm tra innerWidth và scrollWidth đúng bằng chiều rộng thiết bị, thay vì chỉ so sánh hai giá trị với nhau (trình duyệt có thể tự mở rộng cả hai nếu trang bị tràn). Kiểm tra thêm chiều cao menu, nhóm mục, nút chat và các hành động trong thẻ lớp.
