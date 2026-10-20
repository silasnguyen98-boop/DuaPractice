# Data-Driven cho người mới bắt đầu

Đường dẫn: `/theory/data-driven`. 7 chương, 21 bài, không yêu cầu đầu vào.

Mục tiêu: dùng dữ liệu để hiểu vấn đề, phân tích nguyên nhân và đưa ra quyết định có cơ sở. Phần mở đầu lấy tình huống JD yêu cầu tư duy dữ liệu; không khẳng định mọi JD đều yêu cầu kỹ năng này. Câu JD và số liệu đều giả lập, không đại diện cho khảo sát thị trường tuyển dụng.

Ba case cuối: doanh thu cửa hàng giảm, lượng khách hàng giảm, đánh giá hiệu quả chiến dịch. Mỗi bài dùng tình huống, bảng số liệu và phân tích có sẵn để giải thích khái niệm, rồi kết luận cách hiểu và quyết định phù hợp. Không giao bài tự làm. Tiến độ lưu độc lập với Data Mindset.

Hai series Data-Driven và Growth Analytics mặc định cần admin duyệt ghi danh (`approval`). Cấu hình mặc định nằm trong `scripts/build-ranking-catalog.mjs`; thiết lập production đã tồn tại phải cập nhật qua store/API, vì build không ghi đè chính sách trong SQLite.
