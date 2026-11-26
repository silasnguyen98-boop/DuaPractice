# Thưởng theo hạng: hạng trên không ít hơn hạng sau

Giữ giới hạn thưởng nhóm sau không vượt người nhận ít nhất của nhóm trên; phân bổ 50/30/20 là ban đầu, không hứa tỷ lệ cố định khi ít người. Quỹ nhóm trống và phần vượt giới hạn chuyển lên Top 10, chia theo XP. Bỏ ngoại lệ lấy hết quỹ 31+ khi chỉ có một người, vì giới hạn chung đã ngăn vượt nhóm trên và người thứ 31 vẫn nên được chia phần hợp lệ.

Ví dụ quỹ 1.000.000 DUA, 12 người đều đủ điều kiện và có cùng XP: Top 10 mỗi người 86.000; hạng 11–12 mỗi người 70.000. Tổng đúng 1 triệu. Với 31 người cùng XP: Top 10 mỗi người 68.500; hạng 11–31 mỗi người 15.000. Không có trường hợp người hạng thấp nhận cao hơn người phía trên.

Popup ưu tiên nêu nguyên tắc thưởng theo hạng. Trang trận/BXH dùng chung lời giải thích tỷ lệ dự kiến và điều chỉnh giới hạn. Badge thứ hạng bỏ phần trăm cố định để không gây hiểu nhầm. Quy tắc hòa lấy nửa quỹ thực tế của trận thay vì số viết cố định.

26 test backend đạt: đầy đủ mốc, 1.000 bộ XP ngẫu nhiên, bảo toàn quỹ, ví dụ 12 người và các biên 11/20/21/30/31/32/33/50/100. Các trận đã chốt giữ phần thưởng được lưu, không tính lại hay trả lại quà cũ.

TypeScript/Vite build đạt, 3 UI tests popup/BXH desktop/mobile đạt. Phát hành production image dua-datalab:team-rank-rewards-20261107 và dua-datalab-auth:team-rank-rewards-20261107; snapshot /tmp/dua-release-team-rank-rewards-20261107. Backup trước phát hành /data/backups/before-team-rank-rewards-20261107.sqlite. Không có migration dữ liệu hoặc thay đổi số dư trực tiếp; chỉ áp dụng khi chốt các trận chưa kết thúc. Quỹ mỗi trận vẫn lấy giá admin đã lưu.

Production health và asset mới đã xác minh; helper runtime trả 12 người: 86.000/70.000 DUA; 31 người: 68.500/15.000 DUA, tổng đều đúng 1 triệu. Kiểm tra sổ ví không lệch; quỹ trận đang chạy vẫn 1 triệu DUA. Demo dữ liệu giả được đồng bộ cùng bản này.
