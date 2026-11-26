# Thành viên không giới hạn và quyền chỉnh admin — production

Trận hiện tại 74a9ae28-ce6c-49cd-92e6-3d1421a75a99 đã đổi sang không giới hạn số thành viên mỗi đội. Giữ nguyên lịch, quỹ 1.000.000 DUA, XP, chia thưởng và điều kiện cân bằng hai đội.

Admin → Đấu đội: checkbox “Không giới hạn thành viên” khi tạo trận; trong bảng trận có cột Thành viên mỗi đội, checkbox “Không giới hạn”, số lượng hữu hạn và nút “Lưu giới hạn”. Sửa được trước khi kết thúc, không cho giảm xuống dưới số thành viên đang có, không cho ghi đè bản sửa của admin khác. API PATCH chỉ admin và cùng origin, ghi audit event. Giá trị 0 là sentinel không giới hạn trong API/DB, giao diện không hiển thị “tối đa 0”.

Đã cập nhật join, canJoin và popup onboarding để không coi 0 là đội đầy. Cân bằng đội vẫn áp dụng độc lập; không thay đổi sang chênh 20 người hoặc công thức XP khác khi chưa có yêu cầu chốt.

28 kiểm thử backend và 3 kiểm thử UI admin đạt. TypeScript/Vite build đạt. Bản sao DB giữ nguyên ví/thành viên/DUA tích lũy qua cập nhật và mở lại.

Image dua-datalab:team-unlimited-20261107 và dua-datalab-auth:team-unlimited-20261107. Backup cuối /data/backups/before-team-unlimited-final-20261107.sqlite; baseline /data/backups/team-unlimited-baseline-20261107.json. Trận hiện tại được cập nhật qua updateCapacity của admin tạo trận, có audit log. Đối chiếu trước/sau: 4.798 ví và DUA tích lũy giữ nguyên, 78 thành viên giữ nguyên, quỹ vẫn 1 triệu, SQLite quick_check=ok. Snapshot /tmp/dua-release-team-unlimited-20261107; image trước giữ ở before-team-unlimited-20261107.

Public API sau phát hành xác nhận capacity=0, trạng thái live, quỹ 10.000.000 đơn vị kế toán = 1 triệu DUA; frontend asset đúng bản build; web/auth healthy. Demo dữ liệu giả cũng đã đồng bộ code mới.
