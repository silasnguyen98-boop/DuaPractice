# Financial Data Analytics

Khóa `theory/financial-analytics` thuộc nhóm `domain` — Domain Knowledge cho Data Analyst. Gồm 13 chương theo đề cương: giới thiệu, nguồn dữ liệu, KPI, chuẩn bị dữ liệu, doanh thu, chi phí, khả năng sinh lời, báo cáo tài chính, chênh lệch ngân sách, dòng tiền, dự báo, Power BI dashboard và case tổng hợp. Có 7 bài thực hành/đồ án mở rộng.

Hiển thị và học chỉ dành cho admin như các khóa Domain Knowledge hiện có. API `/api/admin/financial-analytics` kiểm tra phiên và role. Nội dung đầy đủ ở `server/financial-analytics.json`; bundle chỉ có metadata chương tại `src/financialAnalyticsCatalog.ts`. Route dùng chung `DomainKnowledgeCourse` và `MarketingLessonBody`: mục tiêu, Sếp Dưa–Dừa, bảng CSV tải theo nội dung, sơ đồ/biểu đồ, lời giải và kết luận như Growth Analytics. Tiến độ có ID khóa và 13 ID `finance-01`…`finance-13` độc lập.

Ví dụ shop áo thun Mầm là dữ liệu biên soạn. P&L tháng: doanh thu 300, giá vốn 180, hoạt động 80 (khấu hao 10), lãi vay 5, thuế giả định 7, lợi nhuận ròng 28 triệu. Tiền kinh doanh 8, mua thiết bị 20, vay thêm 15, tiền từ 50 lên 53 triệu. Bảng cân đối từ 300 lên 363 triệu, vốn chủ từ 150 lên 178; không chia cổ tức hay góp vốn trong ví dụ. DPO dùng mua chịu 190 triệu; các tỷ lệ ROA/ROE là kỳ tháng, chưa quy đổi năm. Mô hình hòa vốn là case riêng với giá 300 nghìn, biến phí 180 nghìn và cố định 60 triệu; không gán lại thành P&L của tháng.

Nguồn biên tập: [SEC — Beginners' Guide to Financial Statements](https://www.sec.gov/about/reports-publications/investorpubsbegfinstmtguide) để đối chiếu quan hệ giữa kết quả kinh doanh, số dư và tiền; [IFRS — IAS 7](https://www.ifrs.org/issued-standards/list-of-standards/ias-7-statement-of-cash-flows.html/) để đối chiếu ba nhóm dòng tiền. Các ví dụ là mô hình quản trị rút gọn, không triển khai biểu mẫu pháp định hay khẳng định tuân thủ một chuẩn kế toán cụ thể. Không hiển thị mục tài liệu tham khảo trong khóa.

Kiểm tra: `server/financial-analytics-content.test.mjs` kiểm tra công thức và đối soát; `server/domain-knowledge.test.mjs` kiểm tra quyền và tiến độ; `tests/marketing-classroom.spec.ts` kiểm tra cả 13 bài trên desktop/mobile.
