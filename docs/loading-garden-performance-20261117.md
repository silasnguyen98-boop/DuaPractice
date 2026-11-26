# Tải dữ liệu và chuyển động nông trại — 17/11/2026

Trạng thái: sửa và kiểm tra ở local, chưa phát hành production. Production hiện vẫn là bản chỉ thêm nút Facebook.

Cập nhật cuối ngày 17/11: phần tối ưu thống kê backend đã được mở rộng và triển khai riêng, xem [đo production](production-data-performance-20261117.md). Cache hiện dùng revision của các bảng liên quan thay vì total_changes/data_version để tránh mất cache do ghi tiến độ. Các thay đổi chuyển động nông trại bên dưới vẫn chỉ ở local.

Đo chỉ đọc qua loopback production: auth/session khoảng 96 ms, danh mục lớp khoảng 320–494 ms. Đây là mẫu đo tại thời điểm kiểm tra, không kết luận toàn bộ tính năng có cùng nguyên nhân. Auth dùng khoảng 40% CPU trong một lần lấy mẫu.

## Thống kê lớp

publicCourseCommunity trước đây xếp hạng toàn bộ avatar ghi danh để lấy ba ảnh mỗi lớp. Nay truy vấn giới hạn theo lớp; thống kê được dùng lại tối đa 5 giây. Cache vô hiệu hóa bằng total_changes và data_version khi DB thay đổi, cũng như hạn gần nhất của quyền tặng lớp. Metadata/chính sách lớp đọc mới ở mỗi lần gọi, quyền học vẫn được kiểm tra độc lập; cache không chứa thông tin cá nhân riêng. Trả bản sao mảng avatar để tránh người gọi sửa cache.

Dữ liệu tổng hợp 3.000 tài khoản, 75.000 ghi danh, không lấy DB hay thông tin production: trước 679–814 ms/lần; truy vấn giới hạn theo lớp khoảng 531–669 ms/lần. Sau cache, lần đầu khoảng 598 ms, các lần tiếp theo 1,4–2,4 ms. Số liệu này chỉ áp dụng cho thống kê danh mục trong benchmark, không phải toàn bộ độ trễ API hay thời gian tải trang.

## Chuyển động

herdPoint trước đây tạo hai DOMMatrixReadOnly cho mỗi phép nội suy; dự đoán vị trí bị lặp lại cho từng cặp pet. Nay phân tích keyframe một lần bằng WeakMap, nội suy số trực tiếp và dùng lại các mẫu dự đoán theo từng pet trong mỗi frame. Cơ chế nhường đường và tốc độ không đổi.

Benchmark trình duyệt 16 pet/120 lượt cập nhật: trước 582,7 ms và 291.840 lần tạo matrix; sau 12,7 ms và không tạo matrix thêm trong vòng cập nhật. Các điểm nội suy kiểm tra trước/sau trùng nhau. Đây là phép đo phần tính toán, không phải FPS của cả trang.

useGardenExplorer tái sử dụng bản đồ va chạm, chỉ làm mới khi cấu trúc khu vườn hoặc kích thước đổi; không dựng lại mỗi lần bấm đất. Khi không đi dạo, bỏ các lần đọc layout không cần thiết. Chỉ ghi transform/data-x/data-y khi vị trí thực sự đổi. Observer được hủy khi unmount.

## Kiểm chứng

22 kiểm thử backend thống kê/avatar/quyền tặng đạt, gồm cache đọc lặp, ghi danh/ảnh thay đổi, quyền tặng hết hạn trong thời gian cache. Bốn kiểm thử trình duyệt đạt: khớp chuyển động, nhường đường, không phân tích lại path theo frame, đứng yên không ghi DOM và vẫn đi/dừng theo điều khiển.

Chạy rộng hơn gặp ba kiểm thử quyền/ghi danh cũ thất bại (open/approval, PRO_REQUIRED, HTTP403). Đã chạy đối chiếu bằng store.mjs trước sửa và tái hiện đúng ba lỗi đó; không sửa quy tắc quyền ngoài phạm vi.

Artifacts đo tại /tmp/dua-perf: catalog-bench.mjs, catalog-profile.mjs, herd-bench.cjs, bản source trước sửa và các log. Full build kiểm tra TypeScript và Vite.
