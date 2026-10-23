# Nhiệm vụ cộng đồng — Threads

- Trang nhiệm vụ: `/community/missions`. Lối vào tại trang chủ, trang cộng đồng, menu tài khoản và trang nâng cấp.
- Duyệt bài tại `/admin?tab=community-missions`. Admin mở link, xác minh tác giả, nội dung trải nghiệm thật, ảnh chụp trên trang DUA Edu và tên DUA Edu trong bài. Không yêu cầu khen hoặc lượt tương tác.
- Đợt đầu giới hạn 100 suất (hằng `limit` trong `server/community-missions.mjs`). Gửi thành công giữ suất; yêu cầu bổ sung trả suất. Người dùng có thể gửi lại nếu còn suất.
- Plus được cấp 30 ngày từ lúc duyệt. Plus có thời hạn được cộng 30 ngày, Plus vĩnh viễn hoặc quyền Pro có sẵn được giữ nguyên. Pro/admin không được gửi yêu cầu mới.
- Dữ liệu lưu trong SQLite `community_mission_claims`; mỗi tài khoản và URL bài đăng chỉ có một yêu cầu. Link `threads.net` và `threads.com` được chuẩn hóa. Không tự truy cập hay thu thập nội dung bài Threads.
- Duyệt có kiểm tra phiên bản yêu cầu, không cấp lặp khi bấm duyệt lại; ghi nhật ký admin và thông báo cá nhân. Trả bài cần lý do, được hiển thị cho người gửi.
- Plus có thời hạn lưu ở `users.plus_expires_at`, kiểm tra khi xác thực/quyền truy cập, tự chuyển về Free khi hết hạn. Admin cấp gói trực tiếp sẽ thay thế thời hạn cũ. Cơ sở dữ liệu được bổ sung bảng/cột khi auth server khởi động.

Kiểm tra với Node 24:

```sh
node --test --test-isolation=none server/community-missions.test.mjs server/plus-membership.test.mjs server/gift-campaigns.test.mjs
npx playwright test tests/community-missions.spec.ts
npm run build
```

## Danh sách nhận thưởng

Trang nhiệm vụ hiển thị tối đa 10 người được duyệt gần nhất (tên, avatar, ngày nhận), ẩn mục khi chưa có người nhận. API công khai không trả email, ID, link bài hay thời hạn tài khoản của người nhận; tài khoản bị khóa không xuất hiện. Admin xem danh sách đầy đủ qua bộ lọc “Đã nhận thưởng”, có email, ngày duyệt và thời hạn phần thưởng đã cấp. Danh sách chỉ tính nhiệm vụ Threads này, không liệt kê các tài khoản được cấp Plus bằng cách khác.

Chương trình diễn ra từ 00:00 ngày 22/10/2026 đến hết ngày 23/11/2026 (Asia/Ho_Chi_Minh). API chặn yêu cầu mới ngoài thời gian này; admin vẫn có thể duyệt bài đã gửi trong đợt.

Link gửi bài hỗ trợ cả `/@tên/post/ID` và link rút gọn `/share/TOKEN` trên `threads.com`/`threads.net` (có hoặc không `www`). Chuẩn hóa sang `https://www.threads.com`, bỏ query theo dõi, fragment và dấu `/` cuối; token chia sẻ được giữ nguyên. Không tự tải hay đi theo URL người dùng nhập. Link được lưu cho BTC mở kiểm tra trong quy trình duyệt hiện có; vẫn giới hạn HTTPS, tên miền và đường dẫn hợp lệ. Kiểm thử có gửi link share qua API, duyệt/cấp Plus, chống trùng cùng token và gửi từ form mobile.
