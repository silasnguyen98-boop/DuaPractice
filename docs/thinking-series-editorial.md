# Data-Driven và Growth Analytics: biên tập lại nội dung

Hai series giữ nguyên 21 và 24 bài, ID, route và tiến độ. Chế độ ghi danh production vẫn là `approval`.

## Nội dung

`thinkingLessonDetails.ts` bổ sung cho từng bài: giải thích theo tình huống, bảng dữ liệu, cách tính/diễn giải, lỗi dễ nhầm và kết luận từ tình huống. `thinkingCaseWorkshops.ts` mở rộng sáu case cuối khóa thành quy trình kiểm tra nguồn, phân tích bổ sung và đề xuất cho người ra quyết định.

Không dùng số lượng chữ để thay cho nội dung. Các đoạn thêm phải giải quyết một chỗ người học có thể mắc: cấp độ dữ liệu, mẫu số, điểm phần trăm, phân rã khi cả số đơn và AOV thay đổi, cohort chưa đủ tuổi, giới hạn gán nguồn và khoảng bất định A/B. Các số liệu và JD đều giả lập, không phải khảo sát thị trường hay kết quả doanh nghiệp thật.

Mỗi bài có một CSV UTF-8 tại `public/datasets/thinking/` khớp bảng hiển thị. Một số bảng là bảng định nghĩa, không phải dữ liệu giao dịch thô. Chú thích trong bài phân biệt ví dụ mở rộng và dữ liệu case gốc.

## Minh họa

Bỏ banner khẩu hiệu, tổng quan khóa lặp mỗi bài và các hàng icon chỉ nhắc lại tiêu đề. `ThinkingVisual.tsx` dùng biểu đồ so sánh, đường thời gian, phễu, heatmap cohort, sơ đồ cấp độ bảng, phân số chỉ số, form lỗi và sơ đồ giả thuyết tùy bài. Bảng và biểu đồ có nhãn, đơn vị, mẫu số và nguồn giả lập.

Phễu có chiều dài tỷ lệ với số người. Khi ẩn chuỗi so sánh, miền giá trị biểu đồ giữ nguyên. Bài đọc biểu đồ có tương tác cắt trục 150 triệu và giải thích sai lệch cảm giác. Hình khoảng bất định A/B dùng chênh 2 điểm phần trăm, khoảng xấp xỉ 95% −0,74 đến +4,74 theo giả định mẫu độc lập và xấp xỉ chuẩn; không khuyến nghị cỡ mẫu từ ví dụ. SVG có văn bản thay thế; biểu đồ rộng và bảng cuộn trong vùng riêng trên mobile.

## Tài liệu đối chiếu

- [Amplitude: cách đếm phễu](https://amplitude.com/docs/analytics/charts/funnel-analysis/funnel-analysis-how-amplitude-computes): đọc thêm về thứ tự sự kiện và đơn vị chuyển đổi.
- [Amplitude: thời gian retention](https://www.amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-time): phân biệt thời gian trôi qua và lịch, các cửa sổ quay lại.
- [Microsoft Research: Sample Ratio Mismatch](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/): kiểm tra chất lượng phân nhóm trước khi diễn giải A/B.
- [NIST: Scatter Plot](https://itl.nist.gov/div898/handbook/eda/section3/eda33q.htm): liên hệ quan sát chưa tự chứng minh nhân quả.

Nguồn dùng để bổ trợ định nghĩa, không xác nhận các số liệu giả lập hoặc mọi công thức của cả hai series.

## Kiểm tra

`npm run check:thinking-series`: đủ 45 bài, dữ liệu bảng/CSV, render các hình, số hữu hạn và đối chiếu các phép tính trọng yếu. `tests/thinking-series.spec.ts`: duyệt toàn bộ 45 bài ở 1440/390px, tải CSV, kiểm tra kết luận sẵn có và việc bỏ bài thực hành, kiểm tra lỗi JS và tràn trang; kiểm tra tương tác cắt trục, ẩn chuỗi và reset khi đổi bài. Build và lint kiểm tra tích hợp.

## Hiển thị tài liệu bổ trợ

Theo yêu cầu ngày 18/10/2026, bỏ các khối Đọc thêm/Tài liệu đọc thêm và các liên kết mục lục tương ứng khỏi giao diện bài học toàn website. Danh sách đối chiếu trong tài liệu biên tập này chỉ dùng nội bộ.

## Dạy qua case thay cho giao bài

Hai series không còn phần Thực hành hoặc gợi ý đối chiếu bài làm. Bỏ yêu cầu tự làm khỏi dữ liệu 45 bài; mỗi tình huống có kết luận diễn giải sẵn trong `conclusion`, bên cạnh phần phân tích số liệu và sáu case mở rộng. Chương 7 Data-Driven đổi thành Case study Data-Driven. CSV tiếp tục dùng để xem dữ liệu minh họa, không phải đầu vào bài cần nộp.

## Nhân vật trong tình huống

`ThinkingCharacters.tsx` vẽ 10 cảnh người que nét đen bằng SVG, dùng hai vai Dưa (quản lý) và Dừa (phân tích dữ liệu). `thinkingCharactersContent.ts` gắn cảnh, câu hỏi và câu trả lời riêng cho từng bài trong 45 bài. Các nhân vật xuất hiện bên cạnh phần dẫn vào ví dụ, không thay biểu đồ hoặc nội dung giải thích. Hình có tên truy cập và co giãn trên mobile; không có chuyển động tự chạy.

Lời thoại dùng quan hệ sếp/cấp dưới: Dưa xưng anh, gọi Dừa là em; Dừa xưng em, gọi anh. Giọng văn có đùa và cà khịa nhẹ trong ngữ cảnh công việc, đồng thời giữ nguyên số liệu, phạm vi và giới hạn kết luận. Nhãn hiển thị của Dưa là Sếp Dưa.

Tên nhân vật dùng họ tên thương hiệu Dưa / Dứa / Dừa. Hai vai hiện tại là Sếp Dưa và Dừa (phân tích dữ liệu); lời gọi trực tiếp trong hội thoại dùng cùng tên hiển thị.

Lời đáp của Dừa ưu tiên dễ hiểu cho người mới: trả lời trực tiếp, giải thích bằng số liệu hoặc hành động cụ thể, diễn giải thuật ngữ ngay khi dùng. Tránh ẩn dụ thay cho ý chính; phần hài chủ yếu nằm ở câu hỏi của Sếp Dưa.
