# Banking Data Analytics

Khóa `theory/banking-analytics` thuộc Domain Knowledge cho Data Analyst, gồm đủ 14 chương: giới thiệu ngành, dữ liệu, KPI, chuẩn bị dữ liệu, khách hàng, tiền gửi, danh mục cho vay, rủi ro tín dụng, giao dịch, sản phẩm, chi nhánh, retention, Power BI và case tổng hợp. Có 7 bài thực hành/đồ án mở rộng.

Dùng ngân hàng minh họa An Tín, số liệu biên soạn, đối thoại Sếp Dưa–Dừa và cách trình bày Growth Analytics. Mỗi bài có mục tiêu, giải thích nghiệp vụ, bảng CSV tải từ API, sơ đồ/biểu đồ, lời giải và kết luận. Khóa chỉ admin thấy/học như các Domain Knowledge hiện có; API `/api/admin/banking-analytics` kiểm tra phiên và role. Nội dung ở `server/banking-analytics.json`, metadata ở `src/bankingAnalyticsCatalog.ts`; 14 ID `banking-01`…`banking-14` và tiến độ độc lập. Không đưa nội dung đầy đủ hay dữ liệu khách thật vào bundle/public.

Quy mô minh họa: tiền gửi 1.000 tỷ (CASA 300), dư nợ gốc 800, NPL do nguồn rủi ro xác nhận 24 tỷ. Sản phẩm và chi nhánh cộng khớp tổng. A/B có dư nợ 480/320, NPL 9,6/14,4; khách 600/400, hoạt động 420/240. LDR là tỷ lệ quản trị đơn giản, không khẳng định tỷ lệ pháp định. NIM tháng khoảng 0,3333%, năm hóa đơn giản 4% bằng nhân 12; quy ước báo cáo thực tế có thể khác. DPD là bucket phân tích, không phải năm nhóm nợ pháp định. PD/LGD/EAD cho trước chỉ minh họa EL, không triển khai mô hình dự phòng hay quy tắc cấp tín dụng.

Nguồn biên tập: [IMF — 2019 Financial Soundness Indicators Compilation Guide, chương 7](https://www.elibrary.imf.org/display/book/9781484396209/ch07.xml) để đối chiếu các khái niệm tỷ lệ và NPL; [BIS — IRB risk components](https://www.bis.org/basel_framework/chapter/CRE/32.htm?inforce=20230101&published=20200327) để đối chiếu PD/LGD/EAD. Cờ NPL và quy định nghiệp vụ thực tế cần được bộ phận rủi ro xác nhận theo quy định áp dụng; bài học không tự suy ra phân loại từ DPD. Không hiển thị mục tài liệu tham khảo trong trang khóa.

Kiểm tra nội dung/công thức: `server/banking-analytics-content.test.mjs`. Quyền và tiến độ: `server/domain-knowledge.test.mjs`. Giao diện, 14 bài, điều hướng và tiến độ trên desktop/mobile: `tests/marketing-classroom.spec.ts -g banking-analytics`.
