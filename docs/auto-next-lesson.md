# Tự chuyển bài sau khi hoàn thành

Bài thực hành Python/SQL được kiểm tra đúng toàn bộ sẽ hiện thông báo hoàn thành cùng đếm ngược 5 giây rồi chuyển bài kế tiếp ngay trong trang. Có Bài tiếp theo để chuyển ngay, Ở lại xem kết quả để dừng, Tiếp tục tự chuyển để đếm lại 5 giây. Không chuyển khi chỉ chạy thử, kiểm tra chưa đúng hoặc đã ở bài cuối.

Thông báo hoàn thành ở đầu danh sách kiểm tra để dễ thấy. Khi sửa code, đổi bài hoặc chạy lại, kết quả cũ bị xóa và timer được hủy. Timer dừng khi trang bị ẩn; trở lại mới đếm tiếp. Mỗi bài có timer riêng, chặn việc chuyển trùng khi click và timer cùng xảy ra. Tiến độ tiếp tục lưu qua provider hiện có, không đánh dấu bài kế tiếp là hoàn thành.

Bài đọc đã có callback chuyển sang bài kế sau khi xác nhận hoàn thành; giữ luồng đó và đổi nhãn thành Học xong · sang bài tiếp khi danh mục có bài kế tiếp. Bài cuối giữ nhãn hoàn thành thông thường và ở lại trang. Không tự đánh dấu đã đọc từ thời gian xem hoặc cuộn trang. E-learning giữ luồng xác nhận hoàn thành/chuyển tiếp hiện có.

Kiểm thử: practice-next kiểm tra đúng/sai, chuyển thủ công/tự động, dừng và tiếp tục, sửa code hủy timer, ẩn tab, bài cuối. progress kiểm tra tiến độ/lưu nháp/đồng bộ/bài cuối lý thuyết. Các bài thực hành dùng kết quả chấm giả lập để kiểm tra luồng UI, không thay thế kiểm thử bộ chấm.

Đã triển khai tại `https://duaedu.net`, image `dua-datalab:auto-next-20261104`; quay lui `dua-datalab:before-auto-next-20261104`. Build TypeScript/Vite và lint phần thay đổi qua; 6 kiểm tra tiến độ và 3 kiểm tra thực hành Python/SQL qua. Trên bundle production, 2 kiểm tra Python desktop/mobile có kết quả chấm giả lập đều qua; web healthy và `/health` trả ok. Không thay backend, bộ chấm hoặc database.
