# CV & Portfolio for Data Analyst

Lớp tự học miễn phí tại `/theory/cv-portfolio-da`, mục **Luyện phỏng vấn** sau Giải case. Gồm 20 bài trong 5 chương (3/5/5/3/4 bài), theo đề cương: tổng quan; xây dựng CV; xây dựng portfolio; phân tích mẫu; tối ưu hồ sơ trước khi ứng tuyển.

Nguồn bài `src/cvPortfolioLessons.json`, metadata `src/cvPortfolioLessons.ts`. ID `cv-portfolio-01` đến `cv-portfolio-20` ổn định. Giao diện dùng chung `HandbookCourse` với lớp Interview, gồm bài đọc, tình huống Dưa–Dừa ngắn, bảng so sánh, ví dụ, tự kiểm tra và câu hỏi mở gợi ý. Cùng font IBM Plex Sans, nội dung 15px desktop / 14px mobile; code dùng font monospace. Không có mục tài liệu hoặc đọc thêm cuối bài.

Mẫu CV Minh An, dự án SQL và dashboard đều giả lập. Ví dụ doanh thu 100 → 80 triệu: web 60 → 40, cửa hàng 40 → 40; web giảm 33,33%, tổng giảm 20%. Phân biệt quan sát, giả thuyết, đề xuất và tác động đã đo. Không bảo đảm kết quả tuyển dụng, không bịa kinh nghiệm làm việc. CV/portfolio không có thao tác gửi thư tự động.

Lớp nối vào route, thẻ thư viện, ghi danh Free, tiến độ, XP và trình sửa nội dung admin qua build catalog. Dùng tiến độ riêng với lớp Interview.

Nguồn biên tập nội bộ đối chiếu ngày 28/10/2026 (không hiển thị dưới bài):

- [Harvard Extension: viết resume và cover letter](https://extension.harvard.edu/blog/how-to-write-a-great-resume-and-cover-letter/): nội dung liên quan, hành động cụ thể và khả năng đọc. Không áp đặt quy chuẩn resume Hoa Kỳ cho mọi nơi ứng tuyển.
- [Greenhouse: unsuccessful resume parse](https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse): trích xuất thông tin có thể sai do bố cục và tệp; không suy ra một điểm ATS chung hay công thức vượt mọi hệ thống.
- [GitHub: quản lý profile README](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme): README giới thiệu trên hồ sơ. Bài học không yêu cầu tài khoản trả phí hoặc tên miền riêng.

Kiểm tra: Node 24 `node --test --test-isolation=none server/cv-portfolio.test.mjs server/interview-handbook.test.mjs`; Playwright `tests/cv-portfolio.spec.ts` và `tests/interview-handbook.spec.ts`; `npm run build`.
