Cập nhật 07/11/2026: các tính năng trong đợt này đã lên production, xem release-all-pending-2026-11-07.md. Demo tiếp tục dùng dữ liệu giả độc lập.

# Xem thử tính năng chưa lên production

Build riêng local ngày 06/11/2026. Chạy `npm run build`, sau đó `node scripts/preview-unreleased-local.mjs` (Node 24). Cổng 4185 chỉ bind 127.0.0.1, SQLite RAM, tài khoản giả, không mail workers hoặc database production.

Mở `http://localhost:4185/__preview/missions`. Thanh LOCAL DEMO chuyển giữa:

- `/__preview/missions`: quầy Tiệm Dứa có sẵn 3/4 nhiệm vụ; vào vườn để hoàn thành nhiệm vụ còn lại.
- `/__preview/bundle`: cả 4 nhiệm vụ hoàn thành, thử nhận quà lẻ và mở rương 100.000 DUA.
- `/__preview/welcome`: popup chọn đội với quote, xác nhận gia nhập đội.
- `/__preview/live`: BXH đội đang thi đấu, điểm có sẵn, chọn xem trận khác; tab cá nhân vẫn hoạt động.
- `/__preview/results`: popup kết quả của thành viên trận đã chốt, phần thưởng có sẵn từ transaction chốt demo.
- `/__preview/attendance`: popup quà điểm danh riêng, không có popup chọn đội.
- `/__preview/admin`: quản trị đấu đội với các trận mẫu.

Mỗi lần chuyển scenario tạo tài khoản xem thử mới (riêng kết quả dùng lại một thành viên giả đã nhận thưởng trong trận mẫu). Các scenario nhiệm vụ, welcome/live/results suppress popup điểm danh trong trình duyệt chỉ để dễ xem; scenario attendance cho xem popup thật. Nhận quà, XP, quyền đội và lựa chọn chỉ lưu trong RAM, mất khi server khởi động lại. Nút chuyển scenario reset tiến độ demo và không đại diện cho thao tác trên tài khoản thật.

Bản đang phục vụ được snapshot từ source/server/dist để các build tiếp theo trong workspace không làm mất file giữa lúc xem. Container `dua-unreleased-local-preview` chỉ chạy preview loopback, không thay thế các container production.

## Link HTTPS xem trực tiếp

`https://def-mentioned-requirements-furthermore.trycloudflare.com/__preview/missions`

Container `dua-unreleased-preview-link` dùng Cloudflare Quick Tunnel, chuyển HTTPS đến loopback 4185. Không sửa nginx hoặc DNS production. Link thuộc vòng đời tunnel hiện tại; nếu recreate tunnel cần cập nhật URL. Dữ liệu vẫn là RAM/tài khoản giả như bản local.

Trang nhiệm vụ mới: `/__preview/missions` → `/missions` (hàng ngày), `/__preview/events` → `/missions?tab=events` (feedback + Threads mở lại 150 suất). Scenario events dùng tài khoản Free và không ghi danh lớp yêu cầu Pro, để có thể thử form Threads. Navbar hiện BXH, Vườn Dứa, Nhiệm vụ. Backend preview được cập nhật với community-missions.mjs; production giữ nguyên.
