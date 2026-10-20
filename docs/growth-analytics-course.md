# Growth Analytics – Phân tích dữ liệu tăng trưởng

Đường dẫn `/theory/growth-analytics`. Beginner, 8 chương × 3 bài = 24 bài, không yêu cầu lập trình. Mỗi bài có khái niệm, case minh họa, phân tích số liệu và kết luận được giải thích sẵn. Không có phần thực hành hay yêu cầu nộp bài. Ba case cuối: website, hành vi người dùng ứng dụng, doanh thu. Tất cả số liệu là giả lập.

Quy ước: chỉ số luôn có đơn vị đếm, tập người đủ điều kiện và cửa sổ đo. Cohort chưa đủ thời gian không ghi bằng 0. Phân bổ nguồn truy cập không đồng nghĩa nhân quả; kết quả A/B mẫu nhỏ không tự chứng minh cải thiện. CAC, ROAS và lợi nhuận đóng góp đều nêu rõ phạm vi chi phí. Tiến độ học độc lập với các khóa khác.

## Cách viết cho người mới

Đã biên tập lại 24 bài: mở đầu bằng tình huống cụ thể, giải thích thuật ngữ tiếng Anh khi dùng, chia phép tính thành từng bước rồi mới kết luận. Các phần case, mục tiêu bài, hội thoại và chú thích biểu đồ dùng cách gọi nhất quán. Tránh dùng riêng những cụm như “cohort chưa trưởng thành”, “phân rã”, “cửa sổ đo” hoặc “tác động tăng thêm” mà chưa giải thích bằng tiếng Việt.

Giữ mã bài, tên bài, thứ tự chương, dữ liệu trong bảng/CSV và giá trị biểu đồ. Giữ các điều kiện quan trọng: đủ thời gian theo dõi, cùng nhóm đem chia, cùng phạm vi chi phí, phân biệt quan sát với nguyên nhân. Bài A/B giữ phép tính khoảng tin cậy, có phần diễn giải ý nghĩa cho người chưa học thống kê. Ví dụ tỷ lệ mua × giá trị đơn ở bài 21 nói rõ giả định một đơn trên mỗi người mua.

Phần đọc Growth dùng cùng độ rộng cho mở đầu và thân bài, không còn giới hạn riêng 740px ở đoạn văn. Phần khái niệm gộp các ý liên quan để bớt ngắt vụn; các đoạn chuyển ý hoặc phép tính vẫn tách riêng. Kiểm tra độ rộng/căn trái và không tràn ngang tại 1440px, 1060px, 390px bằng tests/growth-reading-layout.spec.ts.
