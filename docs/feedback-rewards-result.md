# Kết quả cấp Plus từ chương trình góp ý

Nội dung dùng tên DUA Edu, không dùng chữ Dứa hoặc icon quả dứa.

- 107 tài khoản được ghi nhận phần thưởng, mỗi tài khoản một lần.
- 83 tài khoản Free được nâng lên Plus 14 ngày.
- 20 tài khoản Plus có thời hạn được cộng thêm 14 ngày.
- 4 tài khoản giữ nguyên quyền Pro, admin hoặc Plus không giới hạn.
- 107 email được SMTP chấp nhận; 107 thông báo trong chuông, không trùng.
- silasnguyen98@gmail.com: giữ quyền admin, email đã gửi, có 1 thông báo.

## Chưa tìm thấy tài khoản

- leh806749@gmail.com
- ninma675@gmail.con
- khongthuynhung@gmail.com
- ntbthang3@gmail.com
- thaontpt259@gmail.com
- ld.khang305204@gmail.com
- pt7618114@gmail.com
- huongthuy91111@gmail.com
- phuch6926@gmail.com
- nhiyennguyen263@gmail.com

`ninma675@gmail.com` đã được xử lý; địa chỉ `.con` không được tự sửa hoặc cấp thêm lần nữa.

Email được máy chủ SMTP chấp nhận; không có xác nhận đã đến hộp thư đến.

## Bổ sung danh sách 170 email — 15/11/2026

Đối chiếu production: 97 tài khoản đã có thưởng và mail, bỏ qua để không trùng. Cấp mới 61 phần thưởng 14 ngày (59 Free, 2 Plus có hạn được cộng tiếp); 61 mail được SMTP chấp nhận, không lỗi hoặc trạng thái cần rà soát. Sau lượt này 158/170 địa chỉ trong danh sách có tài khoản, đã nhận thưởng và mail. 12 địa chỉ còn lại chưa có tài khoản, chưa cấp hoặc gửi thông báo kích hoạt; không tự sửa địa chỉ `.con`.

Danh sách: `reports/feedback-awarded-20261115.csv`, `reports/feedback-missing-20261115.txt`. Backup trước thao tác: `/data/backups/before-feedback-rewards-20261115.sqlite`. Đối chiếu với backup xác nhận sự kiện cấp mới đúng 14 ngày, không đổi dấu mốc cấp thưởng của 97 người cũ. Hạn hiện tại có thể gồm quyền lợi khác phát sinh đồng thời; không ghi đè các ngày đó. SQLite quick_check OK. SMTP accepted không xác nhận inbox.

## Thưởng bổ sung cho góp ý xây dựng — 15/11/2026

Theo danh sách 24 email do quản trị viên chỉ định: 23 tài khoản có thưởng gốc, chưa nhận bonus. Đã cấp bonus một lần cho 23 người, gồm 22 tài khoản cộng đúng 16 ngày và 1 tài khoản Plus không giới hạn (`hwangtuannn@gmail.com`) giữ nguyên quyền lợi. Gửi 23 email được SMTP chấp nhận, không lỗi. Tiêu đề: “DUA Edu tặng thêm bạn 16 ngày Plus vì những góp ý xây dựng”. Dùng format mail 14 ngày, nội dung giải thích quà bổ sung 16 ngày, tổng thưởng chương trình 30 ngày. Gửi bản thật, không có nhãn TEST.

`ninma675@gmail.con` chưa có tài khoản, không cấp hoặc gửi; không tự sửa sang `.com`. Trạng thái gửi bonus lưu riêng ở `feedback_bonus_mail_outbox`, không dùng lại outbox mail 14 ngày. Đối chiếu sau chạy xác nhận 23 grant và 23 trạng thái sent; giữ nguyên Plus không giới hạn. Báo cáo: `reports/feedback-bonus-awarded-20261115.json`. Mẫu nguồn `server/feedback-reward-mail.mjs` hỗ trợ `stage: 'bonus'`; mail base mặc định giữ nguyên. Đã gửi qua script stdin dùng mẫu mới, không cần triển khai lại dịch vụ.
