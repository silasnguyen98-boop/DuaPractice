# Data Mindset — Biên tập và kiểm chứng

15 bài theo syllabus người dùng cung cấp, 5 chuyên mục, mỗi chuyên mục 3 bài. Tập trung Critical Thinking, Business Thinking và Decision Making. Nội dung mới viết bằng tiếng Việt, các case và sơ đồ do DataLab biên soạn; không dùng ảnh roadmap hay hình từ nguồn ngoài.

## Phân biệt với DA101

Không giảng lại thuật ngữ đơn thuần. Mỗi bài bắt đầu từ một tình huống, phân tích cách kết luận có thể sai, áp dụng cách lập luận và đề xuất quyết định có điều kiện. Bài 06 tập trung bằng chứng trên từng mắt xích của root cause; bài 08 tập trung quyết định can thiệp; bài 13 tập trung bàn giao một đề xuất có người phụ trách và điều kiện đổi hướng. Không có mục Tự kiểm tra, lời giải hay khối Key Takeaways theo yêu cầu trước đó của người dùng.

## Tài liệu đọc thêm đã đối chiếu

- [AQuA Book](https://www.gov.uk/guidance/the-aqua-book): tài liệu bổ trợ về chất lượng phân tích, phạm vi, giả định và giao tiếp kết quả. Không phải nguồn khẳng định đã kiểm chứng các tình huống giả lập hoặc tất cả framework trong series.
- [NIST — Scatter Plot](https://www.itl.nist.gov/div898/handbook/eda/section3/scatterp.htm): mối liên hệ quan sát không tự chứng minh nhân quả.
- [NIST — Choosing an experimental design](https://www.itl.nist.gov/div898/handbook/pri/section3/pri3.htm): tài liệu đọc sâu về thiết kế thử nghiệm.
- [HM Treasury — Green Book](https://www.gov.uk/government/publications/the-green-book--2): tài liệu bổ trợ về đánh giá phương án theo chi phí, lợi ích và rủi ro.

## Ví dụ số học và hình minh họa

Tất cả số liệu đều giả lập, không mô tả kết quả doanh nghiệp thực tế. 15 sơ đồ lập luận HTML/CSS có văn bản đọc được, bố cục xếp dọc trên mobile và tôn trọng reduced motion. Tương tác ở các bài 04/15 (phân rã doanh thu theo kênh), 07 (Simpson, đổi trọng số), 12 (EV và giá trị thông tin), 14 (đóng góp tích lũy Pareto).

- Revenue case: Web 100→60 triệu, App 100→100 triệu; tổng giảm 40 triệu/20%. Traffic và AOV giữ nguyên. Chỉ là phân rã số học, chưa chứng minh cơ chế gây giảm.
- Simpson: khách mới 10/100→60/500; khách cũ 80/100→45/50. Tổng 45%→19,09%, chuẩn hóa 50/50 cho 45%→51%. Không nhầm tỷ lệ chuẩn hóa với tỷ lệ thực tế.
- Trade-off: 1.000→1.350 đơn, 200→224 triệu doanh thu, 50→41 triệu lợi nhuận đóng góp. +35%, +12%, −18%; chi phí phạm vi được nêu trong caption.
- EV: lợi ích thành công trước chi phí là 30 triệu, chi phí 10 triệu; EV=30p−10, ngưỡng 1/3. p=0,4 cho EV=2 triệu; thông tin hoàn hảo có giá trị 6 triệu so lựa chọn tốt nhất hiện tại. Không đồng nhất EV với lợi nhuận bảo đảm.
- Pareto: 48,24,12,10,6; hai trong năm nhóm chiếm 72% tác động. Không ép thành 80/20.

## Kiểm tra

`npm run check:mindset` kiểm tra cấu trúc, bảng, render 15 sơ đồ, số học và các trường hợp biên của tương tác, route trực tiếp và chuyển sang luyện tập. `npm run build`, `npm run lint` kiểm tra tích hợp. Server render không thay thế kiểm tra tương tác trong trình duyệt.
