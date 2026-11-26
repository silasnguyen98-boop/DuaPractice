# Production — toàn bộ thay đổi đang chờ — 07/11/2026

Image web dua-datalab:all-pending-20261107; auth dua-datalab-auth:all-pending-20261107. Snapshot /tmp/dua-release-all-pending-20261107. Image trước phát hành giữ ở tag before-all-pending-20261107.

Đã phát hành:
- CTA hoàn thành ghi rõ 1.000 DUA lý thuyết / 2.000 DUA thực hành. Thưởng một lần cho bài mới; bài cũ được ghi nhận baseline, không trả lại toàn bộ lịch sử.
- Nhiệm vụ ngày ×5: 10.000 / 20.000 / 20.000 / 5.000 và gói 50.000 DUA, tổng 105.000/ngày. Giữ nguyên phần thưởng đã nhận trước đó.
- Dark mode chỉ trong Tự học/Thực hành; sửa khối nội dung nền sáng/chữ sáng ở Sheets, Excel, Thống kê, ML, AI, Toán và các trạng thái hover/open/focus trên navbar; editor đổi theme không mất code.
- Chọn đội cả khi trận đang diễn ra, đóng đúng giờ kết thúc; XP chỉ sau lúc vào đội. Giữ cân bằng, giới hạn đội và không đổi đội.

Đối chiếu cuối khi tạm dừng backend: 4.776 ví và tổng DUA tích lũy giữ nguyên, sổ giao dịch khớp. 17 thành viên/lịch trận giữ nguyên; 30.107 lượt hoàn thành cũ được loại khỏi thưởng mới. 329 đơn shop, 2 đơn Plus, 38 mở đáp án và 104.403 bút toán giữ nguyên. Backup nhất quán /data/backups/before-all-pending-final2-20261107.sqlite; baseline /data/backups/all-pending-baseline-20261107.json.

134 kiểm thử tích hợp backend đạt; TypeScript/Vite build đạt. Các kiểm thử UI đã đạt trong quá trình chuẩn bị: CTA/feedback 7, phạm vi và editor dark 7, nội dung dark 26, navbar hover 4, nhiệm vụ giao dịch 2, vào đội live 2.

Bước backup đầu bị lỗi I/O do ổ đĩa đầy. Backend cũ được mở lại; chỉ dọn bản sao build/DB thử trong /tmp và cache Docker không dùng hơn 24 giờ (4,684 GB), không xóa dữ liệu hay backup học viên. Sau khi có dung lượng, tạo backup mới và triển khai thành công. Migration chỉ thêm bảng lesson_dua_claims; image cũ vẫn có thể chạy với bảng này nếu cần quay lui. Không phục hồi DB sau khi có giao dịch mới nếu chưa đối chiếu dữ liệu.

Kiểm tra sau phát hành: web/auth healthy; public /api/health trả ok; asset JS ở trang public trùng bản build; API trận hiện tại trả status=live và có đội canJoin=true. SQLite PRAGMA quick_check=ok. Thưởng nhiệm vụ runtime đúng 10.000/20.000/20.000/5.000 và bundle 50.000 DUA. Ổ đĩa còn khoảng 3,7 GB sau triển khai.
