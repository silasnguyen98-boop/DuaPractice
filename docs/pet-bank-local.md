# Đàn pet & hũ DUA · local / preview

Thay `bb-collection` tổng hợp theo loài và sân chăm sóc một thú lớn ở cuối Blind Box bằng danh sách từng thú đã sở hữu. Mỗi bản ghi `blind_box_pulls` là một bé riêng; thẻ trùng không gộp. Có số thứ tự, chọn bé đi cùng, gửi DUA, rút gốc và nhận lãi. Thú đồng hành cũ chưa có thẻ được giữ trong `pet_bank_legacy_pets`, không tạo giao dịch Blind Box giả và không mất hũ DUA khi chuyển sang bé khác.

## Quy tắc đã chốt với người dùng

- Dùng **DUA trong ứng dụng**. Mỗi pet có hũ riêng.
- **Lãi đơn 2,5% mỗi giờ trên tiền gốc**, để riêng, không tự nhập gốc. 100.000 DUA đủ 24 giờ = 60.000 DUA lãi.
- Nhận lãi hoặc rút một phần/toàn bộ gốc bất cứ lúc nào; rút gốc không xóa lãi đã đủ giờ.
- Mỗi lần gửi thêm tạo một khoản có mốc giờ riêng. Không đặt lại mốc giờ của khoản cũ, không tính ngược lãi cho tiền mới gửi.
- Chỉ tính các giờ gửi đã hoàn tất. Rút gốc theo khoản cũ trước; phần thời gian chưa đủ giờ của số gốc rút không sinh lãi. Phần gốc còn lại giữ mốc giờ.
- Tiền lưu theo đơn vị nguyên 1/10 DUA như ví hiện có. Lãi dùng phép tính BigInt × 10 / 400 (giữ mẫu số 400 để bảo toàn phần dư cũ), giữ lại phần dư, không làm mất các khoản lãi nhỏ. Ô nhập chấp nhận cả `100000` và cách viết Việt Nam `100.000` (cũng hỗ trợ `1.000,5`); báo rõ khi vượt số dư hoặc nhập số không hợp lệ. UI hũ dùng tối đa 1 số thập phân; ước tính lãi dùng tối đa 5 số để không báo sai các khoản rất nhỏ.

## Backend và tính nhất quán

`server/pet-bank.mjs`: `pet_bank_accounts`, `pet_bank_lots`, `pet_bank_operations`, `pet_bank_legacy_pets`. GET `/api/shop/pet-bank` chỉ trả thú, hũ và 20 giao dịch gần nhất của người đăng nhập. POST cùng URL nhận `action: deposit | withdraw | claim`, `cardId`, `requestId`, `amount` (đơn vị nguyên của ví; không cần amount khi claim).

Thời gian lấy ở server; client gửi `now` không có tác dụng. Offline vẫn tính đủ số giờ khi xem hoặc thực hiện thao tác; không cần cron từng giờ và không ghi ví từ timer trình duyệt. GET chỉ chiếu số lãi có thể nhận; giao dịch ghi nhận lãi/gốc, ví, ledger, version và receipt trong cùng `BEGIN IMMEDIATE`. Kiểm tra chủ sở hữu, tài khoản, số dư và số nguyên an toàn. `requestId` duy nhất theo user và so sánh đủ action/pet/amount, nên retry không gửi, rút hoặc nhận lãi hai lần.

Tiền gốc trả về ví dùng event `pet-bank:return:*`; các phép tính DUA kiếm được trong profile, bảng xếp hạng và thưởng tuần loại event này để không đếm lại gốc thành thu nhập. Lãi thực nhận có event riêng `pet-bank:interest:*`.

`src/PetBank.tsx` giữ giao dịch chưa nhận phản hồi trong sessionStorage theo user. Tải lại trang có thể tiếp tục đúng giao dịch cũ. UI không cho sửa tiền của lượt đang chờ, cập nhật navbar bằng garden version mới, và không áp kết quả tài khoản cũ sau khi đổi phiên. Countdown dựa trên serverNow + performance.now. Làm mới khi tới mốc giờ hoặc quay lại tab; không gọi API mỗi giây. Chọn thú tiếp tục cập nhật shortcut café.

## Preview và kiểm tra

Preview giả có POST `/__preview/pet-bank/advance?hours=24` để tăng riêng đồng hồ hũ của tài khoản thử, không đổi giờ máy hoặc sửa ngày gửi trong production. Chỉ nằm trong `scripts/preview-companion-local.mjs`; dữ liệu/offset trong RAM. Không có endpoint này trong auth server thật.

- Build TypeScript + Vite pass.
- 10 tests `server/pet-bank.test.mjs` pass: pet trùng, lãi đơn 24h, khoản gửi lệch giờ, rút một phần, phần dư, retry, ownership, forged time, tài khoản khóa, restart, legacy pet, chống tăng BXH bằng rút gốc và API auth/origin.
- Regression `server/blind-box.test.mjs`, `server/shop.test.mjs`, `server/ranking-rewards.test.mjs` và 3 test còn lại của `server/garden-coin-leaderboard.test.mjs` pass. Tổng 35/36. Test cũ “harvest and study rewards…” lỗi `Hoa đã nở. Bạn có thể thu hoạch!` tại vòng tưới ở dòng 19; đã tái hiện cùng lỗi khi bỏ toàn bộ khởi tạo pet bank và bộ lọc ranking mới bằng overlay tạm trong `/tmp`. Không sửa test/vườn ngoài phạm vi này.
- Browser: `COMPANION_PREVIEW_ORIGIN=http://localhost:4192 node scripts/check-pet-bank-local.mjs`: 3 pet riêng, hiển thị ba mèo có ID khác nhau, gửi 100.000 DUA, mô phỏng 24h, nhận 6.000 DUA lãi, rút gốc 40.000 DUA, mất phản hồi rồi tải lại/thử lại, gửi thêm và mốc giờ riêng, cập nhật ví/chọn thú, giao diện 390/320px, không lộ hũ người khác.
- Ảnh: `/tmp/dua-pet-bank-desktop.png`, `/tmp/dua-pet-bank-duplicates.png`, `/tmp/dua-pet-bank-mobile.png`, `/tmp/dua-pet-bank-claim-mobile.png`.

Chỉ cập nhật repo và preview; chưa triển khai production.

Bản cuối đã pass browser qua chính URL HTTPS chia sẻ, gồm các số tiền nhập dạng `100.000`, `40.000`, `1.000`; lãi 24 giờ, nhận lãi, rút một phần, mất phản hồi/tải lại/thử lại, navbar và chọn thú, 390/320px. Preview chia sẻ đã nạp lại backend. Container kiểm tra riêng 4192 đã dừng.

## Cập nhật lãi 2026-11-14

Pet thường: 2,5%/giờ; Secret giữ hệ số ×2, thành 5%/giờ. UI, ước tính và backend dùng mức mới. Lãi đơn, không nhập gốc. Lãi đã ghi và phần dư cũ giữ nguyên; các giờ chưa quyết toán được chiếu theo mức mới khi chạy phiên bản này. Chỉ sửa mã nguồn, chưa triển khai production.
