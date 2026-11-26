# CTA hoàn thành và thưởng bài mới — production

Nút hoàn thành hiển thị “Hoàn thành · Nhận 1.000 DUA” cho lý thuyết, 2.000 DUA cho thực hành sử dụng nút này. Bài đã xong hiển thị “Đã học xong” và vô hiệu hóa nút. Dòng mô tả nêu thưởng một lần cho mỗi bài mới. Cấu hình chung src/lessonDuaRewards.json dùng đơn vị kế toán (10 đơn vị = 1 DUA). Admin không nhận khoản thưởng này.

Backend đồng bộ thưởng theo bài hợp lệ trong catalog, chỉ một lần. Khi cài tính năng, lesson_dua_claims ghi nhận các bài đã hoàn thành với amount=0 để không truy lĩnh toàn bộ lịch sử. Bài mới nhận thưởng cùng transaction với ví, sổ giao dịch và lịch sử vườn. Lỗi ghi ví rollback cả claim để lần đồng bộ sau có thể thử lại. Hoàn thành rồi gửi lại, đổi về chưa xong, tải lại hoặc khởi động lại không nhận lần nữa. Sau lưu tiến độ thành công, navbar tải lại số dư. Quà nhiệm vụ ngày vẫn riêng.

Điều kiện hoàn thành giữ theo luồng hiện tại của từng khóa học; thay đổi này không bổ sung bài kiểm tra cuối bài cho các bài đọc chưa có kiểm tra.

Đã triển khai production ngày 07/11/2026. Build và kiểm thử được chạy trên local.

Xác minh: TypeScript/Vite build đạt; 132 kiểm thử backend liên quan đạt (59 vườn/thưởng/migration, 37 shop/đáp án/đội và 36 Arena); 7 kiểm thử giao diện đánh giá/CTA desktop và mobile đạt. Demo local đã cập nhật, production đã cập nhật ngày 07/11/2026.
