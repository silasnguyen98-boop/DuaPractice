# Ba lớp bổ sung trong Học tư duy

Mỗi lớp gồm 12 bài, 4 chương, miễn phí sau ghi danh:

- `/theory/data-storytelling`: **Data Storytelling - Kể chuyện bằng dữ liệu**. Người nghe và thông điệp; chọn bằng chứng; cách trình bày; giới hạn và bài tổng hợp.
- `/theory/business-thinking`: **Business Thinking for Data Analyst**. Mô hình thu tiền; chi phí và đóng góp; phương án, công suất và rủi ro; giá trị dữ liệu và bài tổng hợp.
- `/theory/kpi-metrics`: **KPI & Metrics Fundamentals**. Định nghĩa; đơn vị và mẫu số; chất lượng, kỳ và mục tiêu; guardrail, phiên bản và bài tổng hợp.

Nội dung `src/thinkingFoundationCourses.json`, kiểu/metadata `src/thinkingFoundationCourses.ts`. ID bài `story-01`…`story-12`, `business-01`…`business-12`, `metrics-01`…`metrics-12`; tiến độ và XP theo course riêng. Lớp nằm trong nhóm mindset, dùng subject da101 và route theoryCourse riêng.

Dùng chung `ThinkingCourse` với Growth Analytics, cùng CSS classroom-reading/thinking-growth, cỡ chữ, chiều rộng bài, mục tiêu, tiến độ và điều hướng. `ThinkingFoundationLessonBody` trình bày kiến thức → tình huống Dưa–Dừa → bảng CSV → biểu đồ tương tác → giải thích phép tính → điểm dễ nhầm → kết luận. Không có danh sách nguồn/đọc thêm ở cuối bài.

`ThinkingFoundationVisual` tạo biểu đồ trực tiếp từ cột số trong bảng, có trục 0, số âm, nhãn số, bảng thay thế, nút bật/tắt chuỗi và đổi cột/đường cho chuỗi có thứ tự. Không dùng màu làm tín hiệu duy nhất. Trạng thái minh họa đặt lại khi đổi bài. CSV UTF-8 có BOM được sinh từ chính bảng bởi `scripts/build-thinking-foundations.mjs`, gọi trong build catalog.

Mọi doanh nghiệp, dữ liệu, mục tiêu và tình huống đều giả lập. Doanh thu, đóng góp, kết quả sau chi phí và tiền thu được phân biệt. Hòa vốn nêu giả định giá/chi phí/công suất; kịch bản kỳ vọng không phải kết quả đã đạt. Bộ KPI có tử số, mẫu số, kỳ, định danh, chất lượng và phiên bản; MRR/NRR/GRR ở bài cuối dùng quy ước minh họa công khai trong bài, không áp đặt chuẩn chung.

Nguồn biên tập nội bộ đối chiếu 28/10/2026, không sao chép ví dụ, số liệu hoặc hình của nguồn:

- [Government Analysis Function: Data visualisation — charts](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/): đối chiếu cách trình bày biểu đồ và bảng thay thế. Các tình huống, cách viết thông điệp và dữ liệu của lớp là tự soạn.
- [OpenStax: Break-even point](https://openstax.org/books/principles-managerial-accounting/pages/3-2-calculate-a-break-even-point-in-units-and-dollars): đối chiếu công thức hòa vốn và giả định phạm vi chi phí. Không dùng lại hình, ví dụ hay dữ liệu của sách.
- [GOV.UK: Measuring the success of your service](https://www.gov.uk/service-manual/measuring-success/measuring-the-success-of-your-service): đối chiếu nguyên tắc chọn đo lường theo mục tiêu và dùng thêm nguồn bằng chứng. Không trình bày hướng dẫn khu vực công Anh thành yêu cầu cho mọi doanh nghiệp.

Kiểm tra: `python3 scripts/check-thinking-foundations.py` đối chiếu đủ 36 CSV, đầu vào chart và các phép tính; Node 24 `server/thinking-foundations.test.mjs` kiểm tra catalog, quyền Free, tiến độ riêng và nội dung admin; Playwright `tests/thinking-foundations.spec.ts` mở đủ 36 bài trên desktop/mobile, kiểm tra chart/CSV, ghi danh, tiếp tục học và so computed typography với Growth Analytics. `npm run build` kiểm tra TS và bundle.

## Biên tập lại ngày 29/10/2026

Bổ sung lời giải thích riêng cho cả 36 bài trong `detail.explanation.text`, nối nguyên tắc với cách suy luận trước khi đọc bảng. Mỗi bài có thêm một đoạn phân tích áp dụng trong `detail.worked.text`: ví dụ thay câu hỏi của người quản lý, kiểm tra ngược phép tính, đổi giả định để xem quyết định có thay đổi hay không, hoặc mẫu email/báo cáo hoàn chỉnh. Giải nghĩa các thuật ngữ như AOV, unit economics, trung vị, cohort, guardrail và giá trị kỳ vọng ngay trong ngữ cảnh. Giữ ID, bảng dữ liệu và tiến độ. Không thêm bài cần nộp hoặc khối đọc thêm.

Bài metrics-05 chốt quy ước minh họa ngày 1–7 là bảy khoảng 24 giờ đầu sau đăng ký, chỉ tính lần quay lại sau phiên đăng ký, giúp làm rõ thời điểm nhóm đủ điều kiện quan sát.

## Viết lại KPI & Metrics ngày 29/10/2026

Viết lại toàn bộ 12 bài theo câu hỏi cụ thể → giải thích khái niệm → dữ liệu → lời giải từng bước → kết luận. Thay bản cũ thay vì nối thêm các đoạn giải thích trùng ý. Bài đầu dùng ba bước bắt đầu/gửi form/hoàn tất để giải thích trực tiếp vì sao 90% và 72% đều đúng. Các bài sau nối sang KPI/target, metric tree, data grain, cohort và observation window, gộp rate, timezone, data quality, baseline/target/alert threshold, leading/lagging metric/guardrail, metric owner/version và MRR/NRR/GRR.

Giữ thuật ngữ chuyên ngành bằng tiếng Anh, giải thích ý nghĩa qua ví dụ; không dùng các cách dịch như “cây chỉ số”, “chỉ số dẫn dắt”, “chủ sở hữu” hoặc “bản định nghĩa có thể tái hiện”. Nhãn bảng, biểu đồ, CSV, hội thoại và lời mở đầu được biên tập cùng nội dung bài. Dữ liệu số và ID giữ nguyên. Retention trong bài 5 là ít nhất một lần quay lại sau session đăng ký trong 168 giờ đầu, không phải day-7 retention.

## Viết lại Data Storytelling và Business Thinking ngày 29/10/2026

Thay toàn bộ nội dung 24 bài theo cách biên tập KPI & Metrics: câu hỏi cụ thể → khái niệm trong ngữ cảnh → bảng → lời giải từng bước → điều cần kiểm tra trước quyết định. Không nối thêm các đoạn vào bản cũ. Lời mở đầu, mục tiêu, chương, hội thoại Dưa–Dừa và kết luận được sửa cùng nội dung bài.

Data Storytelling giữ các thuật ngữ audience, key message, story structure, observation, hypothesis, chart, annotation, median và sample; mỗi thuật ngữ được giải thích khi dùng. Business Thinking giữ business model, GMV, commission revenue, AOV, revenue, cash collection, accounts receivable, fixed/variable cost, contribution margin, break-even, unit economics, CAC, bottleneck, capacity, throughput, expected value và automation. Phân biệt contribution margin với profit, công tiết kiệm với cash saving và dự kiến với kết quả đã đạt. Nhãn bảng, CSV và chart được đổi để khớp bài; giữ nguyên số liệu, ID, chart inputs, ngày mở lớp và tiến độ. Nội dung KPI & Metrics không thay đổi trong lần biên tập này.

## Viết lại Storytelling và Business Thinking ngày 29/10/2026

Viết lại cả 24 bài theo cùng cách của KPI & Metrics: câu hỏi cụ thể của Dưa–Dừa → giải thích khái niệm → bối cảnh và bảng dữ liệu → lời giải chia bước → kết luận trả lời câu hỏi. Thay nội dung cũ trong phần kiến thức và lời giải; cập nhật tiêu đề, lời mở đầu, hội thoại và ghi chú biểu đồ cùng nhau.

Storytelling đi từ audience, key message và mạch kể đến observation/hypothesis, chọn chart, thang đo, annotation, slide, email, small sample và phản biện. Bài cuối có mẫu báo cáo doanh thu giảm với phép đối chiếu tổng và từng kênh. Business Thinking giải thích business model, GMV/take rate, revenue drivers/AOV, revenue/cash collection, fixed/variable cost, contribution, break-even, unit economics/CAC/LTV, discount, bottleneck, expected value và giá trị tự động hóa qua từng phép tính. Các thuật ngữ tiếng Anh được giải thích trong ngữ cảnh.

Giữ nguyên 24 ID, chương, bảng số, CSV và cấu hình chart; giữ nguyên toàn bộ KPI & Metrics. Bài cash collection nêu đủ giả định để đối chiếu khoản phải thu; bài dự án phân biệt xác suất giả định với kết quả thật; bài tổng hợp tìm ngưỡng 1.063 đơn để kiểm tra kịch bản quy trình mới. Không thay đổi cách lưu tiến độ hoặc quyền học.

## Triển khai production ngày 29/10/2026

Đã cập nhật `web` và `auth` của project `dua-datalab-prod`. Web dùng bundle đã build và kiểm tra; auth kế thừa image đang chạy và chỉ thay `server/lesson-content-catalog.json`. Đối chiếu với production trước triển khai cho thấy chỉ hai course `theory/data-storytelling` và `theory/business-thinking` đổi nội dung trong catalog.

Image quay lui: `dua-datalab:before-thinking-20261029` và `dua-datalab-auth:before-thinking-20261029`. SQLite được sao lưu nhất quán bằng `node:sqlite` backup tại `/data/before-thinking-20261029.sqlite` trong volume auth-data. Không thay đổi schema hoặc khôi phục database.

Sau triển khai, hai container healthy; `/health` và `/api/health` trên `https://duaedu.net` trả thành công. Route roadmap và hai lớp tham chiếu đúng asset mới. Hash bundle chứa bài viết lại khớp bản dựng local; CSV bài đầu/cuối mỗi lớp khớp dữ liệu đã kiểm tra. Hash catalog trong auth khớp catalog local. Kiểm tra HTML dựa vào danh sách asset vì proxy bổ sung nội dung vào HTML công khai.

## Đưa bài học về bối cảnh công việc ngày 29/10/2026

Biên tập lại bối cảnh và hội thoại của 24 bài Storytelling/Business Thinking theo đầu việc cụ thể ở Dưa Home, Dưa Care, Dưa Club, Dưa Market và Dưa Supply. Người học đọc yêu cầu của quản lý, báo cáo bộ phận và đề xuất tiếp theo; hội thoại không lặp nguyên kết luận giáo trình. Thay các cách mở đầu như “theo mô hình giả lập” bằng kết quả trực tiếp kèm điều kiện giá, chi phí, công suất hoặc dự toán liên quan. Giữ các giả định có ý nghĩa cho phép tính và phân biệt dự toán với kết quả đã đạt.

Nguồn gốc tình huống và số liệu được nói một lần trong lời mở đầu mỗi lớp. Bỏ nhãn “Số liệu giả lập” lặp lại ở caption 24 bảng và đổi nhãn chung phía trên bảng thành “Bảng dữ liệu”. Giữ nguyên ID bài, các số trong bảng, cách tính và tiến độ học. Các doanh nghiệp là bối cảnh biên soạn cho bài học, không trình bày thành nguồn báo cáo doanh nghiệp thật.

Bản biên tập bối cảnh công việc đã triển khai lên `https://duaedu.net`: thay bundle web và catalog auth trên image nền đang chạy. Image quay lui trước bản này là `dua-datalab:before-workplace-20261029` và `dua-datalab-auth:before-workplace-20261029`. Kiểm tra dữ liệu/CSV, build và hai API tests đều qua. Playwright có 10 kiểm tra qua ở lượt đầu; kiểm tra ghi danh/tiến độ vượt 60 giây khi chạy cùng build, chạy lại riêng đã qua (43,8 giây). Hai dịch vụ healthy; route công khai, hash bundle có bối cảnh mới, CSV và hash catalog trong auth đã đối chiếu thành công. Không thay đổi database.

## Biên tập lại lộ trình cho người mới ngày 29/10/2026

Biên tập lại nội dung cả 36 bài và cách trình bày chung. Dưa Home là cửa hàng đồ dùng gia đình xuyên suốt; Dưa giao việc, người học cùng Dừa đọc báo cáo và chuẩn bị câu trả lời. Các bảng là những báo cáo riêng theo câu hỏi trong bài, không phải một sổ dữ liệu cộng dồn giữa các bài.

Thứ tự đọc mới: bối cảnh công việc và câu hỏi → khái niệm cần cho câu hỏi → hướng dẫn đọc dòng/cột/đơn vị → bảng và cách đọc chart → lời giải → kết luận → đầu ra công việc → lý do chuyển sang bài tiếp. Bổ sung `detail.tableGuide`, `detail.application`, `detail.bridge`; renderer vẫn hỗ trợ bài chỉnh sửa cũ chưa có các trường này. Tiêu đề và mục tiêu dùng câu hỏi gần công việc, thuật ngữ được giải thích ở thời điểm dùng. Cập nhật lời mở đầu và bốn chương của từng khóa theo đường học tăng dần.

Business Thinking bài đầu chuyển từ nền tảng/GMV/hoa hồng sang cách một cửa hàng bán hàng: doanh thu 500 triệu, giá vốn 450 triệu, còn 50 triệu trước các chi phí khác. Giữ số trong hai hàng 500/50, đổi nhãn và CSV tương ứng. Không bắt đầu bằng thêm một mô hình doanh nghiệp khác. Bài 10 về xác suất dự án và KPI bài 12 về thuê bao là phần mở rộng có thể đọc lại sau. Giải thích median bằng 1, 2, 3, 4, 20 giờ; giải thích đơn/khách là số bình quân; gộp rate kiểm tra lại với số người thực; bài tổng hợp kinh doanh tìm mốc 1.063 đơn bằng tiền cần bù thay cho nhảy thẳng sang bất phương trình.

Giữ nguyên ID và số liệu số của 36 bài, quyền học và cách lưu tiến độ. Thay nhãn/diễn giải khi cần để phù hợp nội dung. `tests/thinking-foundations.spec.ts` kiểm tra thứ tự đọc mới, nội dung bối cảnh, hướng dẫn bảng, đầu ra công việc và kết nối bài trên cả 36 bài desktop/mobile, ngoài chart, CSV, ghi danh và typography đang có. Kiểm tra kỹ thuật không thay thế việc người mới phản hồi về độ dễ hiểu.

Đường tải CSV có phiên bản suy ra từ nhãn cột và các dòng dữ liệu, để khi biên tập bảng người học không tải nhầm file cũ còn cache tại cùng URL. Kiểm tra UI tải đúng href người học thấy và đối chiếu cả nhãn cột lẫn giá trị trong file.

Bản dành cho người mới đã triển khai lên `https://duaedu.net` bằng bundle web cùng `lesson-content-catalog.json` và `theory-catalog.json` mới trong auth. Đối chiếu catalog trước triển khai chỉ ba khóa này đổi; không có chỉnh sửa bài trong database ghi đè bản biên tập. Giữ các tùy chỉnh thẻ khóa đã có của admin (thẻ Storytelling vẫn dùng mô tả admin lưu trước đó).

Xác minh: build, lint các file sửa, kiểm tra 36 dataset/CSV và phép tính, 4 kiểm tra API/catalog đều qua. Playwright 11 kiểm tra qua (2,8 phút), gồm thứ tự đọc và nội dung hỗ trợ mới trên đủ 36 bài ở 1440px/390px. Sau bổ sung phiên bản CSV, hai kiểm tra toàn bộ Business Thinking trên desktop/mobile qua, tải file bằng đúng href của người học và đối chiếu các giá trị trong bảng. Đã kiểm tra HTTPS: health thành công, bundle công khai chứa giải thích/hướng dẫn đọc/đầu ra/kết nối bài mới của cả ba khóa, CSV có phiên bản khớp bản dựng; hash hai catalog trong auth khớp local. Image quay lui: `dua-datalab:before-beginner-20261029`, `dua-datalab-auth:before-beginner-20261029`. Không thay đổi schema, ghi danh hoặc tiến độ database.
