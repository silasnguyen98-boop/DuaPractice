// Refresh previous default descriptions without replacing custom admin copy.
const previousDescriptions: Record<string,string> = {
  "Đo lường thu hút, chuyển đổi, giữ chân và doanh thu; tìm điểm nghẽn và tối ưu tăng trưởng. 8 chương · 24 bài · Không yêu cầu lập trình.": "Hiểu hành vi khách hàng, tìm điểm nghẽn và cải thiện tăng trưởng.",
  "Từ yêu cầu tư duy dữ liệu trong JD đến cách đọc chỉ số, phân tích vấn đề và ra quyết định. 7 chương · 21 bài · Không yêu cầu đầu vào.": "Đọc số liệu, tìm nguyên nhân và ra quyết định có căn cứ.",

  "1 bài giới thiệu và 36 bài trong 12 nhóm, kèm 12 tình huống nhiều bước: phân tích cơ cấu, tăng trưởng, chuẩn hóa, phân rã chênh lệch và kiểm tra kết luận.": "Tính tỷ lệ, đọc tăng trưởng và so sánh dữ liệu trong công việc.",
  "Hiểu vai trò Data Analyst, KPI và quy trình phân tích.": "Hiểu nghề phân tích dữ liệu và cách đi từ câu hỏi đến kết luận.",
  "Đặt câu hỏi, đọc bằng chứng và đưa ra quyết định.": "Đặt câu hỏi sắc hơn, kiểm tra bằng chứng và tránh kết luận vội.",
  "Xác suất, suy luận thống kê và trình bày dữ liệu bằng biểu đồ.": "Hiểu biến động, kiểm chứng giả thuyết và đọc dữ liệu có căn cứ.",
  "Công thức, làm sạch và tổng hợp dữ liệu bằng bảng tính.": "Làm sạch dữ liệu, dùng công thức và tổng hợp báo cáo trên Sheets.",
  "36 bài ngắn: chọn cột, lọc dòng, tính chỉ số và kết hợp bảng. Mỗi bài một ý với dữ liệu mẫu và code chạy thử.": "Truy vấn, kết hợp bảng và tính chỉ số để trả lời câu hỏi dữ liệu.",
  "46 bài trong 8 chương: Window Functions, xử lý dữ liệu, truy vấn nâng cao, procedure, transaction, tối ưu và business analytics.": "Viết truy vấn phức tạp, tối ưu SQL và xử lý bài toán phân tích.",
  "8 chương từ làm quen Python, biến, toán tử và chuỗi đến điều kiện, vòng lặp, cấu trúc dữ liệu và hàm.": "Nắm nền tảng Python và tự viết những chương trình đầu tiên.",
  "45 bài về tối ưu, dữ liệu lớn, pipeline, kiểm định, dự báo, mô hình thống kê và báo cáo tự động.": "Xử lý dữ liệu lớn, xây luồng phân tích và tự động hóa báo cáo.",
  "42 bài về pandas nâng cao, chất lượng dữ liệu, chuỗi thời gian, thống kê và phân tích kinh doanh.": "Xử lý dữ liệu phức tạp và phân tích chuỗi thời gian với pandas.",
  "40 bài trong 8 chương: cấu trúc dữ liệu, hàm nâng cao, OOP, debugging, module, file, generator và kiểm thử.": "Tổ chức code, xử lý lỗi và xây chương trình Python dễ bảo trì.",
  "Yêu cầu đã biết Python cơ bản. 8 chương về NumPy, pandas, làm sạch, kết hợp, khám phá và trực quan hóa dữ liệu.": "Dùng NumPy và pandas để làm sạch, khám phá và phân tích dữ liệu.",
  "120 bài theo 12 nhóm, từ SELECT đến JOIN và subquery.": "Luyện truy vấn, kết hợp bảng và tổng hợp dữ liệu qua từng bài SQL.",
  "Chạy code, kiểm tra bài và luyện từng kỹ năng.": "Tự viết code, kiểm tra kết quả và rèn kỹ năng Python nền tảng.",
  "160 bài xử lý, làm sạch, phân tích dữ liệu, biểu đồ và KPI kinh doanh.": "Luyện làm sạch, phân tích dữ liệu và tính chỉ số bằng Python.",
  "Phân tích doanh thu và giải thích mức tăng trưởng.": "Phân tích doanh thu và tìm động lực tăng trưởng bằng Sheets.",
  "Giải bài toán kinh doanh trên dữ liệu mẫu.": "Giải bài toán kinh doanh và trình bày kết quả phân tích bằng Python.",
  "Từ CSV tới báo cáo có mô hình và RLS.": "Biến dữ liệu thô thành báo cáo Power BI có mô hình và phân quyền.",
  "Bài toán, mô hình và cách đánh giá kết quả.": "Hiểu cách mô hình học từ dữ liệu và đánh giá chất lượng dự đoán.",
  "Dùng AI trong quy trình phân tích và kiểm tra đầu ra.": "Dùng AI hỗ trợ phân tích dữ liệu và kiểm tra độ tin cậy của đầu ra.",
  "150 bài trong 16 nhóm: từ biến, kiểu dữ liệu đến hàm, xử lý lỗi và file.": "Luyện viết code và giải bài toán từ những kỹ năng Python cơ bản.",
  "160 bài trong 16 nhóm: xử lý, làm sạch, phân tích dữ liệu, trực quan hóa và bài toán kinh doanh.": "Luyện làm sạch, phân tích dữ liệu và tính chỉ số bằng Python.",
  "150 bài trong 16 nhóm: logic, thuật toán, tần suất, cửa sổ trượt, tổng tiền tố và kiểm thử trường hợp biên.": "Rèn tư duy logic và cách chia nhỏ bài toán khi viết Python.",
  "100 bài trong 10 nhóm: Matplotlib, Seaborn, tùy chỉnh biểu đồ, bố cục nâng cao và phân tích kinh doanh. Có biểu đồ tham chiếu và kết quả trực tiếp.": "Chọn biểu đồ phù hợp và trình bày dữ liệu rõ ràng bằng Python.",
  "120 bài trong 12 nhóm: SELECT, lọc, hàm chuỗi và ngày, CASE, tổng hợp, JOIN và subquery.": "Luyện lọc, kết hợp và tổng hợp dữ liệu bằng những truy vấn SQL.",
  "120 bài trong 12 nhóm: APPLY, CTE, window, PIVOT, biến, stored procedure, transaction và execution plan. Chạy SQL Server thật.": "Giải bài toán SQL nâng cao và tối ưu truy vấn trên SQL Server.",
  "36 bài trong 12 nhóm: phép tính, tỷ lệ, phần trăm, trung bình, tăng trưởng, chuẩn hóa và các tình huống đa ngành.": "Tính tỷ lệ, đọc tăng trưởng và so sánh dữ liệu trong công việc."
}

export function courseCardDescription(description:string) {
 return previousDescriptions[description] ?? description
}
