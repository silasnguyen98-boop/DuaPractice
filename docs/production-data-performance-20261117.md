# Chậm tải dữ liệu toàn site — production 17/11/2026

Đã triển khai backend `dua-datalab-auth:query-perf-20261117`, đồng thời tag production, ID `f2880c62dbd54c8a3be141b217d5f50b3545e2cc3f0080cf08c47f075c91b216`. Web giữ nguyên bản sửa đăng nhập đã phát hành. Không phát hành các tính năng khác trong workspace.

## Nguyên nhân đo được

CPU auth liên tục gần 100% một lõi dù RAM/ổ đĩa còn chỗ. Phép đo SQL tổng hợp tự tắt sau 2 phút, không ghi bindings/row values, không mở Inspector. Trong cửa sổ đầu 15 giây:

- 22 truy vấn avatar dùng ROW_NUMBER trên toàn bộ ghi danh: tổng 4.377 ms.
- 547 lần kiểm tra/duyệt ghi danh eLearning từ kiểm tra phiên: tổng 3.594 ms. Mệnh đề IN tạo danh sách người đủ quyền trên toàn bảng lặp lại.
- 22 lần tổng hợp số người theo lớp: tổng 1.538 ms.
- Truy vấn XP đội khoảng 1.241 ms; chưa thay đổi trong bản phát hành này.

SQLite chạy đồng bộ trong tiến trình Node phục vụ các API, nên các truy vấn nặng trì hoãn cả health, session và danh mục lớp. Đo ba request đồng thời qua loopback: health 5,863 s, session 5,852 s, courses 6,149 s.

## Thay đổi

- Thay IN bằng EXISTS tương quan trên ID người dùng; thêm partial index cho ghi danh pending. Giữ nguyên điều kiện Pro/Admin, tài khoản bị khóa, thời hạn và loại lớp.
- Lấy tối đa ba avatar theo từng lớp thay vì xếp hạng mọi ghi danh; thêm index approved theo lớp và thời điểm.
- Cache số người/avatar công khai tối đa 5 giây, kết thúc sớm khi quà lớp hết hạn. Chỉ cache thống kê, không cache quyết định quyền học.
- Revision trong DB và trigger chỉ vô hiệu hóa thống kê khi ghi danh, grant lớp hoặc ảnh người dùng thay đổi. Ghi tiến độ, điểm danh và các thao tác không liên quan không làm mất cache. Cập nhật từ kết nối SQLite khác được nhận biết ngay; rollback transaction không làm sai kết quả. Metadata/chính sách lớp vẫn được đọc mới mỗi lần.
- Bản đo tạm thời đã được thay bằng image sạch xây từ backend production gốc; không giữ bộ đo hoặc endpoint debug trong image mới.

Index, bảng revision và trigger là thay đổi schema bổ sung, không xóa hay chuyển dữ liệu học viên. Xây image chỉ thay `store.mjs` và thêm `course-community-revision.mjs` trên image production trước đó. Diff phát hành nằm trong artifacts.

## Kiểm chứng

30 kiểm thử đạt trên đúng image ứng viên: thống kê/avatar, cache dưới tải ghi, cập nhật từ kết nối khác và rollback, quà/hạn/quyền, Pro và eLearning. Source mới cũng qua lint.

Benchmark dữ liệu giả 3.000 người/75.100 ghi danh, so sánh cùng dữ liệu:

- 100 lần kiểm tra quyền: 3.551 ms → 85 ms.
- Thống kê trước: 859–959 ms/lần. Sau: lần đầu 618 ms, các lần có ghi tiến độ giữa lượt đọc 1,46–6,45 ms.
- Kết quả số người, ba ảnh và cờ phổ biến trước/sau giống nhau.

Sau triển khai, ba đợt đo loopback: session 6–17 ms, courses 11–12 ms, health 4–19 ms; tất cả 200. Trình duyệt truy cập production ẩn danh: API session/courses 84–111 ms; Tự học hiển thị trong 1.315 ms, Thực hành 1.107 ms, Lộ trình 1.465 ms, không lỗi JS/asset. Mọi ghi API trong phép thử trình duyệt bị chặn; không dùng tài khoản thật. Đây là các mẫu đo, không đại diện mọi mạng/thiết bị hay bảo đảm hết mọi nguyên nhân lag. Theo dõi qua nhiều chu kỳ cache nằm trong `steady-state-api.json`.

Theo dõi thêm 12 đợt trong hơn 22 giây, qua nhiều chu kỳ cache: 24/24 request thành công. Session trung vị 5,25 ms, cao nhất 58,9 ms; courses trung vị 8,85 ms, cao nhất 249,6 ms qua loopback. CPU auth mẫu cuối 6,51%, RAM 337 MiB; web/auth healthy. SHA256 hai tệp phát hành khớp manifest, không còn runtime-metrics.mjs trong container.

## Tái hiện và rollback

Artifacts tại `/tmp/dua-production-perf-20261117`: metrics-baseline.log, before-api.json, after-api.json, browser-after.json, steady-state-api.json, benchmark-before.json, benchmark-after.json, production-candidate-tests.log, store-production.diff, release-manifest.json và Dockerfile.

Rollback: tag `dua-datalab-auth:before-perf-20261117` thành production, recreate riêng auth bằng compose.production.yaml --no-build --no-deps. Schema bổ sung tương thích với image cũ; không cần xóa index/trigger để rollback. DB/volume giữ nguyên.
