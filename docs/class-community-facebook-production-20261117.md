# Nút Facebook trong trang lớp — production 17/11/2026

Bổ sung nút “Tham gia nhóm học tập Facebook ↗” cạnh BXH lớp trong trang thực hành, và bên phải thanh tên lớp ở Tự học. Nút một dòng gọn, icon xanh đồng tông; mobile cho cụm hành động xuống hàng trong thanh lớp. Các nút thư viện/lộ trình đã phát hành trước giữ nguyên. Không đặt nút trong navigation-primary.

Thay đổi local: CommunityGroupLink nhận compact, AppNavigation gộp BXH và link nhóm trong theory-course-context-actions; CSS chỉ giới hạn thanh lớp. Production phát hành bằng patch JSX đúng vị trí trong module AppNavigation đang chạy; không thay toàn bộ AppNavigation local vì có thay đổi khác chưa phát hành. Thêm component compact và CSS vào web hiện có, đổi tên các asset phụ thuộc để tránh cache. Không triển khai lộ trình SQL/Python mới hoặc tối ưu hiệu năng/API/nông trại đang local.

Image trước 66665bf75f7c; mới dua-datalab:class-community-20261117, cũng tag production, sha256:86ca292cf77e0512996c911943f737dca24a3c34cc572561fa4a9761963ad57f. Chỉ recreate web; auth giữ nguyên 3c5417c4c01f, DB không thay đổi.

Gói /tmp/community-class-production-20261117 có baseline-web, prepare.cjs, manifest.json, candidate-web/web, Dockerfile, cấu hình kiểm thử và log. 66 tệp phát hành khớp SHA256 manifest; nginx -t và web/auth healthy.

Kiểm thử ứng viên và live: ba kịch bản ở 1440/390/320px với bốn lớp SQL/Python thực hành, SQL/Toán tự học; vị trí đúng, liên kết/target đúng, BXH mở và đóng bình thường, nút không nằm trên navbar chính, cụm nút trong giới hạn viewport, chế độ tối hoạt động. Phiên học dùng API fixture trong trình duyệt, không tạo tài khoản hoặc ghi dữ liệu production. Kiểm tra công khai riêng giữ nguyên các nút thư viện, bản đồ Data Analyst cũ và tab sự kiện mặc định.

Trong kiểm tra local 320px, trang thực hành Python có tràn nội dung ở carousel bài học vốn có; xác định phần tràn là lesson-link/lesson-link-title, không phải cụm nút mới. Kiểm thử phát hành kiểm tra hình học thanh nút riêng; không sửa layout lớp ngoài phạm vi.

Rollback: tag dua-datalab:before-class-community-20261117 thành production và recreate riêng web bằng compose.production.yaml --no-build --no-deps --force-recreate web; không khôi phục DB.
