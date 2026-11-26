# Growth Analytics: bản biên tập local 05/11/2026

24 bài dùng cùng bối cảnh website bán đồ gia dụng: đăng ký, xem sản phẩm, thanh toán đơn đầu và quay lại mua. Dừa là Data Analyst, sếp Dưa giao bài toán tăng trưởng. Mỗi bài có câu hỏi gắn với việc trước, giải thích, hồ sơ số liệu, worked example, deliverable và đoạn nối sang việc tiếp theo. Bản này chỉ build local, chưa cập nhật production.

Tám phần: Growth Analytics và công việc; metric/KPI; Customer Journey/Funnel/AARRR; Acquisition; Conversion/prioritization; Retention/Churn/Cohort; Hypothesis/Experiment; ba Case Study. Giữ Growth Analytics, metric, KPI, activation, funnel, Retention, cohort, attribution, Hypothesis, A/B test, Confidence Interval, AOV và Contribution bằng tiếng Anh; giải thích ý nghĩa trong tình huống thay vì đổi sang tên tiếng Việt.

Bài 1 và 22 dùng cùng website report: 10.000/15.000 Users, 500/450 Buyers, Conversion Rate 5%/3%. Bài 3 và 23 dùng cùng onboarding cohort A: 1.000 sign-ups, 600 activated users. Hai bảng mở đầu và chart/CSV tương ứng được cập nhật để nối đúng với capstone; không ghép số của các bảng có phạm vi khác nhau. Retention sample R1/R2 ở bài 16/18 khác cohort onboarding A/B. Sources A/B ở bài 10 được dùng lại đúng counts ở bài 12. Funnel audit bài 14 được dùng lại ở scenario bài 15. Experiment X ở bài 20 khác Experiment Y ở bài 21.

Mọi bảng ghi rõ cohort/window hoặc phạm vi. Counts và các phép tính còn lại giữ nguyên, gồm CI xấp xỉ của A/B, rate gộp có trọng số, các scenario funnel và cost scope. Contribution trong case cuối là phần còn lại sau net revenue trừ cost of revenue và marketing được nêu, không gọi đó là net profit. Hypothesis và attribution không bị diễn giải thành causal effect.

Nguồn: growthLessons.ts, growthJourney.ts, thinkingLessonDetails.ts; đồng bộ goals, character stories, charts, workshops và 24 CSV. GrowthLessonBody lấy reply trực tiếp từ journey thay cho một mảng câu trả lời riêng. Các bảng mô tả công việc/Customer Journey/AARRR không còn hiển thị lại một evidence map giống nguyên bảng; bản mobile xếp mô tả theo dòng để đọc đủ chữ.

Kiểm tra: check-thinking-series.mjs kiểm tra 45 bài/figure cùng math; growth-course-local.spec.ts kiểm tra 24 IDs, continuity, thuật ngữ, CSV, math và cả 24 bài ở desktop/mobile; growth-02-feedback.spec.ts và growth-reading-layout.spec.ts kiểm tra các phần bố cục liên quan. Giữ IDs growth-01 đến growth-24, không đổi enrollment hay tiến độ học.

Bàn giao local: http://localhost:4174/theory/growth-analytics?lesson=growth-01. Tài khoản preview trong RAM đã được duyệt riêng cho lớp Growth để bắt đầu checkout trực tiếp; không sửa quyền học production. Build và lint đạt; check-thinking-series kiểm tra 45 bài/figure và math đạt; 11 kiểm thử nội dung/bố cục đạt, gồm cả 24 bài ở 1440px và 390px, cùng reading layout ở 1060px. Đã bắt đầu checkout và capstone onboarding bằng API preview thật để xác nhận không vướng màn ghi danh. Không phát hành curriculum mới lên production.

Theo góp ý tiếp theo, khối “Đến lượt bạn” và phần mở gợi ý trả lời đã được bỏ khỏi giao diện cả 24 bài. Phần worked example, kết quả bàn giao và đoạn nối bài vẫn nằm trong nội dung đọc. Bản thay đổi này tiếp tục chỉ cập nhật local.

## Bản local: bổ sung cách dẫn cho người mới

- Cả 24 bài đi từ câu hỏi và bảng dữ liệu, sau đó giải thích khái niệm, phân tích từng bước và câu trả lời Dừa gửi lại cho sếp.
- Mỗi bảng có hướng dẫn đọc nhóm người, kỳ quan sát và quan hệ giữa các dòng để tránh cộng lặp hoặc chọn sai mẫu số.
- Mỗi bài có bốn bước minh họa: đọc số, tính hoặc đối chiếu, giải thích và chọn việc kiểm tra tiếp. Giữ giới hạn suy luận, không coi tương quan là nguyên nhân.
- Bài 20 giữ công thức Confidence Interval trong phần mở rộng thu gọn; phần chính giải thích ý nghĩa kết quả trước.
- Không có khối “Đến lượt bạn”. Thuật ngữ chuyên ngành giữ tiếng Anh và được giải thích khi dùng.
- Chỉ cập nhật và build local, chưa triển khai production.


Bối cảnh local đổi sang công ty bán đồ gia dụng online (hộp đựng, khăn bếp, đồ vệ sinh). Activation: đơn đầu thanh toán trong 7 ngày sau đăng ký. Monthly Retention: đơn mua tiếp trong các khoảng 30 ngày sau đơn đầu. Inactivity Churn: quá 90 ngày chưa mua lại, là quy ước minh họa, không phải hủy thuê bao. Giữ số liệu và ID bài; CSV và biểu đồ đồng bộ bối cảnh.

## Biên tập giọng văn toàn khóa trên local

Cả 24 bài được viết lại phần mở đầu, trao đổi Dưa/Dừa, giải thích khái niệm, phân tích bốn bước, kết luận và đoạn nối bài. Mở bài bằng một vướng mắc trong cuộc họp hoặc lúc đối chiếu báo cáo; lời thoại ngắn như trao đổi công việc. Bỏ cách dẫn lặp “Dừa cần…”, “Bài tiếp theo giúp…” và các cụm trộn nhiều từ tiếng Anh thông thường. Thuật ngữ chuyên ngành vẫn giữ nguyên và giải thích lúc dùng.

Các mục tiêu bài học, mô tả bảng, lưu ý dễ nhầm, lời giới thiệu khóa và ba case tổng hợp cũng được biên tập cùng giọng. Số liệu, ID bài, CSV, Activation 7 ngày, Retention theo khoảng 30 ngày và quy ước inactivity Churn 90 ngày được giữ nhất quán. Giữ phần công thức CI thu gọn và không đưa lại mục “Đến lượt bạn”. Chỉ build local, chưa triển khai production.

Điều chỉnh trình bày local: bỏ ngắt dòng cố định và white-space: pre-line ở lời mở bài. Câu tự xuống dòng theo màn hình; các bước phân tích và đoạn chuyển ý trong thân bài vẫn giữ riêng.
