# Nút nhóm học tập Facebook — production 17/11/2026

Triển khai riêng nút “Tham gia nhóm học tập Facebook ↗” đến https://www.facebook.com/groups/duaeducommunity. Không đặt trên navbar. Tự học và Thực hành có nút cạnh ô tìm lớp trong cụm công cụ bên phải; trang Lộ trình Data Analyst hiện có đặt nút trong phần giới thiệu. Icon xanh đồng tông giao diện, có chế độ sáng/tối và bố cục mobile. Mở tab mới với noopener/noreferrer.

Không triển khai lộ trình SQL/Python, trang quản trị lộ trình, tài khoản preview, dữ liệu thử hoặc backend mới. Gói tạo từ web production trước đó d5b6f64cb9df; chỉ sửa vị trí JSX cần thiết trong TheoryLibrary và RoadmapPage, bổ sung component liên kết/CSS, đổi URL những asset nhập liên quan để tránh cache cũ. Asset cũ giữ lại.

Image mới dua-datalab:community-20261117, đồng thời tag production: sha256:66665bf75f7c4f784643eabb649dee997cd27f6ca6d543f5e75fedd45f421012. Auth vẫn sha256:3c5417c4c01fc66b40ca9af65c743480a9ffd106f5174398286ae6c47a36a06f. Chỉ recreate web bằng compose.production.yaml --no-build --no-deps.

Gói tái hiện: /tmp/community-production-20261117 (baseline-web, prepare.cjs, web, candidate-web, manifest.json, check.mjs, candidate-check.log, live-check.log, verify-files.cjs). Cấu hình nginx kiểm tra đạt. Kiểm thử ứng viên và sau phát hành trên https://duaedu.net đạt ở 1440/390/320px cho cả ba trang: đúng link/target/rel, một nút trong nội dung, không có trên navbar, không tràn ngang, tìm kiếm và bộ lọc hoạt động, bản đồ Data Analyst vẫn 8 chặng. Chế độ tối và trang sự kiện hiện có đạt; không lỗi JS hoặc asset. 51 tệp phát hành có SHA256 khớp manifest; web/auth healthy. Không tạo tài khoản, gửi bài hoặc sửa dữ liệu production để kiểm thử.

Rollback: tag dua-datalab:before-community-20261117 thành dua-datalab:production, recreate riêng web. Backend/DB không thay đổi.
