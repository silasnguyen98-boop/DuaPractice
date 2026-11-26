# Thưởng nhiệm vụ hàng ngày ×5 — production

Cấu hình chung src/dailyMissionRewards.json dùng cho backend và nội dung khách chưa đăng nhập. Đơn vị hiển thị: tự học 10.000 DUA, thực hành 20.000, 50 XP 20.000, ghé vườn 5.000, gói đủ 4 nhiệm vụ 50.000. Tổng 105.000 DUA/ngày, tăng từ 21.000. Không đổi XP, điều kiện nhiệm vụ, thưởng từng bài hay nhiệm vụ sự kiện.

Giao diện gói lấy số từ API thay vì hardcode. Claim trước đó giữ nguyên amount đã trả và UI hiển thị số thực nhận; không cấp bù hay cho nhận lại. Claim mới dùng mức mới. Không chỉnh số dư hiện tại.

10 kiểm thử backend đạt, gồm cộng ví/ledger đúng tổng, lỗi rollback, nhận lặp, qua ngày, giữ claim cũ và thưởng từng bài độc lập. Đã triển khai production ngày 07/11/2026.

TypeScript/Vite build đạt; 2 kiểm thử giao diện/giao dịch trên build đạt: gói hiển thị 50.000, tổng cộng vào ví 105.000, tải lại và thử lại không nhận trùng. Demo local đã cập nhật. Đã triển khai production ngày 07/11/2026.
