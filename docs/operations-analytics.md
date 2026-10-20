# Operations Data Analytics

Khóa `theory/operations-analytics` thuộc Domain Knowledge cho Data Analyst, đủ 15 chương theo đề cương: giới thiệu, dữ liệu, KPI, chuẩn bị dữ liệu, hiệu suất quy trình, bottleneck, năng suất, workload/capacity, SLA, chất lượng, chi phí, xu hướng/dự báo, nguyên nhân gốc, Power BI và case tổng hợp. Có 7 bài thực hành/đồ án mở rộng.

Tập trung Business Operations trong doanh nghiệp, không chuyên sâu sản xuất, logistics hoặc chuỗi cung ứng. Tình huống bộ phận hỗ trợ nội bộ Mầm xử lý mua sắm, cấp quyền và hành chính là dữ liệu biên soạn. Dành cho người học DA, Kinh tế, Quản trị kinh doanh, Hệ thống thông tin và người hướng đến Operations Data Analyst/Business Operations Analyst. Kiến thức nền: Excel, SQL cơ bản; Power BI để xây dashboard.

Dùng khung Growth Analytics với mục tiêu, giải thích, Sếp Dưa–Dừa, bảng CSV từ API, sơ đồ/biểu đồ, lời giải và kết luận. Khóa chỉ admin thấy/học như Domain Knowledge hiện có. API `/api/admin/operations-analytics` kiểm tra phiên/role; nội dung ở `server/operations-analytics.json`, metadata ở `src/operationsAnalyticsCatalog.ts`. 15 ID `operations-01`…`operations-15` có tiến độ độc lập, không đưa nội dung đầy đủ vào bundle/public.

Ví dụ cơ sở: tồn 40 + vào 100 − hoàn tất 90 = cuối 50. Cohort đến hạn 100: 80 đúng hạn, 10 xong trễ, 10 mở quá hạn; SLA theo cohort đến hạn 80% khác theo hoàn tất 88,89%. 9 trong 90 hồ sơ hoàn tất phải xử lý lại, rework 10%. Giờ trực tiếp 27/giờ khả dụng 30, utilization 90%; 2,7 giờ sửa nằm trong 27 giờ. Chi phí phạm vi 9 triệu/90 đầu ra = 100 nghìn/việc. Các ví dụ thời gian bước, hàng chờ và dự báo có cohort/phạm vi riêng.

Lead từ tiếp nhận đến hoàn tất; cycle trong khóa từ bắt đầu xử lý đến hoàn tất, gồm chờ bên trong; effort là giờ thực làm. R01 09:00 nhận, 09:30 bắt đầu, 10:00 hoàn tất: lead 60, cycle 30 phút. Nếu effort 20 phút tuần tự, tổng chờ 40. Không trừ person-hours song song trực tiếp khỏi lead time. Giữ lịch làm việc, timezone, tạm dừng, mở lại và event đến muộn rõ ràng.

Capacity 5 người × 6 giờ, effort 18 phút: lý thuyết 100 việc/ngày; kế hoạch minh họa 80% cho 80 việc/ngày, không coi 80% là chuẩn tối ưu chung. Case giảm 1,35 giờ sửa chỉ giải phóng tương đương lý thuyết 4,5 việc/ngày, vẫn thiếu so với 100 việc vào; không hứa sửa form là xử lý hết tồn. Giờ công giải phóng khác tiền tiết kiệm và khác đầu ra thực tăng.

Kiểm tra: `server/operations-analytics-content.test.mjs` kiểm tra số liệu/công thức; `server/domain-knowledge.test.mjs` kiểm tra quyền và tiến độ; `tests/marketing-classroom.spec.ts -g operations-analytics` kiểm tra 15 bài trên desktop/mobile.
