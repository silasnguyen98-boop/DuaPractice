# Data Mindset & Data-Driven

Hai lớp `theory/data-mindset` (15 bài) và `theory/data-driven` (21 bài) được gộp tại `/theory/data-driven`, còn 23 bài trong 6 nhóm. Phần giới thiệu, đặt câu hỏi, metric/KPI, dấu hiệu/nguyên nhân, insight và case doanh thu không lặp thành hai chương trình. Giữ 8 bài riêng của Mindset: First Principles, MECE, diễn giải dữ liệu, nhân quả, confirmation bias, trade-off, bất định và Pareto. Nội dung bổ sung vào các bài tương ứng nằm trong `src/mergedThinkingLessons.ts`; nguồn cũ vẫn giữ trong repo để đối chiếu.

Bảng đối chiếu đầy đủ 36 mã cũ trong `server/thinking-course-merge.json`. Giữ mã bài đích ổn định, URL cũ chuyển về mã tương ứng và giữ query referral/hash. Thẻ Mindset cũ và bộ lọc riêng được gộp; roadmap dẫn về lớp chung. Lớp chung mở Free để giữ quyền học của lớp Mindset trước đây.

Migration `server/merge-thinking-courses.mjs`, gọi khi store đã khởi tạo các bảng. Chạy một lần trong transaction có ledger `app_migrations` với scope `course-merge`; mọi bản ghi liên quan trước chuyển đổi được lưu tại `course_merge_archive` (payload JSON). Không thay đổi bảng users hoặc sessions.

- Ghi danh lấy hợp của hai lớp theo user_id; giữ ngày sớm nhất, approved ưu tiên pending rồi rejected. Người có lịch sử học hợp lệ nhưng không còn ghi danh được khôi phục quyền học.
- Tiến độ ánh xạ theo bài tương đương, completed lấy OR, completed_at lấy lần hoàn thành sớm nhất; bản nháp có nội dung lấy bản mới nhất. Không cộng hai lần XP cho bài trùng. Tỷ lệ hoàn thành tính theo tổng 23 bài mới, không bảo đảm giữ phần trăm cũ.
- Giữ vật phẩm/DUA đã nhận. Sao chép khóa ledger phần thưởng sang bài mới để không nhận lại vì đổi mã; không thu hồi phần thưởng cũ.
- Quyền học từ promo lấy hạn dài hơn. Giữ mã referral cũ và tính tổng theo lớp chung. Giữ chỉnh sửa admin cho 8 bài chuyển nguyên trạng; chỉnh sửa ở bài trùng đã bỏ vẫn nằm trong archive/lịch sử để đối chiếu, không ghi đè mù lên một bài khác.
- Hoạt động hoàn thành cũ chỉ còn hiển thị khi đã đủ chương trình mới; không tạo thông báo hay gửi thư cho người học.

Trước production đã backup SQLite bằng Node `backup`, chạy thử trên bản sao, so tập hợp bài hoàn thành theo user, quyền approved, số users/sessions, khóa ngoại và khả năng chạy lại. Thống kê snapshot: 1.088 ghi danh → 763 học viên; 1.482 dòng tiến độ → 1.245 dòng không trùng, gồm 686 bài hoàn thành theo user sau ánh xạ; 4.395 users và 4.983 sessions không đổi. Đây là số ở thời điểm snapshot, có thể tăng khi người học tiếp tục sử dụng.

Kiểm tra: `server/thinking-course-merge.test.mjs`, `tests/thinking-course-merge.spec.ts`, hồi quy `tests/thinking-series.spec.ts`, lesson-content và referral API. Build lại web và auth cùng nhau; không khôi phục toàn bộ database cũ lên database đang có dữ liệu mới. Image rollback riêng không tự đảo migration; cần dùng archive hoặc bản sao nhất quán trong cửa sổ bảo trì nếu thực sự cần phục hồi.

## Biên tập theo hành trình của Dừa

Nội dung đang hiển thị của 23 bài lấy từ `src/thinkingCourseEditorial.json`, ghép với mã bài và nhóm ổn định trong `src/mergedThinkingLessons.ts`. `ThinkingEditorialBody.tsx` hiển thị bài đã biên tập cùng bảng/CSV và hình tương tác hiện có; không nối thêm phần giảng cũ khiến người học phải đọc hai cách giải thích trùng nhau. Nội dung được đưa vào lesson-content catalog để admin vẫn sửa được tiêu đề, mở bài, mục tiêu, từng đoạn và `narrativeConclusion`.

Mạch chính: Dừa nhận yêu cầu tăng quảng cáo tại cửa hàng Dưa, làm rõ doanh thu tháng 5/6 là 200/160 triệu, xác định Web giảm 100/60 triệu còn App giữ 100 triệu, rồi chọn dữ liệu cần kiểm tra trước khi đổi ngân sách. Bài cuối quay lại hai chiến dịch A/B ở đầu khóa để khép lại cách ra quyết định. Chưa có bằng chứng xác nhận nguyên nhân Web giảm, nên bài không kể việc sửa lỗi hoặc phục hồi như sự kiện đã xảy ra.

Các bảng Android/iOS, kỳ A/B khác số ngày, đơn sỉ, AOV tăng, giảm giá, Simpson, EV và Pareto đều được giới thiệu rõ là ví dụ phụ. Giữ nguyên số liệu và công thức của bảng/hình/CSV; không ghép chúng thành diễn biến liên tiếp của cùng một vụ việc. Các thuật ngữ English như metric, KPI, AOV, grain, hypothesis, insight, guardrail, cohort và retention được giữ kèm lời giải thích bằng tiếng Việt. Mỗi bài có tình huống nối từ bài trước, hai mục tiêu cụ thể, phần giải thích, đọc số liệu và kết luận dùng vào công việc.
