# DA Interview Handbook - Intern

Khóa tự học miễn phí tại `/theory/da-interview-intern`, trong mục mới **Luyện phỏng vấn** của thư viện Tự học (`/theory?group=interview`). Tài khoản Free ghi danh vào học ngay; không yêu cầu Plus/Pro hoặc chờ admin duyệt.

Sáu chương: Hiểu về DA Interview; CV & Portfolio; HR Interview; Technical Interview; Project & Business Case; Interview Preparation. Nội dung trình bày như các lớp nhập môn DA: bài đọc theo từng mục, một tình huống Dưa – Dừa đầu bài, ví dụ diễn đạt, mẫu README, SQL/Excel, case doanh thu mô phỏng và câu hỏi tự luyện. Bỏ hội thoại lặp ở từng mục, nhãn viết hoa và các hộp ghi chú trang trí; giữ phần tự kiểm tra và điều cần nhớ ở dạng đơn giản. Không có tài liệu hoặc đọc thêm cuối bài.

Nguồn nội dung: `src/interviewHandbookLessons.json`; kiểu và metadata: `src/interviewHandbookLessons.ts`; giao diện: `src/InterviewHandbook.tsx`. Các ID `interview-intern-01` đến `interview-intern-06` ổn định. Khóa được nối vào danh mục, quyền ghi danh, tiến độ, bảng xếp hạng và trình chỉnh nội dung bài của admin qua script build hiện có. Nhóm `interview` và minh họa SVG `interview` có trong quản trị lớp.

Có nguồn gốc cho phần CV, STAR và kỹ thuật: Harvard, Amazon Jobs, PostgreSQL, Microsoft Excel và Microsoft Learn; Nguồn biên tập lưu trong tài liệu nội bộ; theo yêu cầu sản phẩm, khóa không có mục “Đọc thêm từ nguồn gốc” hoặc các liên kết nguồn ở cuối chương. Quy trình tuyển dụng là tham khảo và thay đổi theo nơi tuyển dụng, không khẳng định mọi doanh nghiệp có cùng vòng hoặc đề bài.

Kiểm thử: `server/interview-handbook.test.mjs` kiểm tra cấu trúc, SQL mẫu trên dữ liệu có khách không có đơn, quyền Free, ghi danh và lưu cả sáu chương; `tests/interview-handbook.spec.ts` kiểm tra mục mới, ghi danh, khôi phục tiến độ, đọc trên desktop/mobile và ẩn thanh bên. Build tạo metadata và nội dung đầy đủ trong `server/*catalog.json`.
