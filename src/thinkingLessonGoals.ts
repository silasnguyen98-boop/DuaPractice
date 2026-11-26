const dataDriven=[
 ['Giải thích tư duy ra quyết định dựa trên dữ liệu.','Nhận ra vì sao phải chốt mục tiêu trước khi chọn phương án.'],
 ['So sánh quyết định theo cảm giác với quyết định có bằng chứng.','Đọc kết quả cùng chi phí và điều kiện thực hiện.'],
 ['Nhận diện câu hỏi dữ liệu trong công việc hằng ngày.','Chọn thông tin liên quan thay vì thu thập mọi thứ.'],
 ['Viết vấn đề theo phạm vi và kỳ so sánh rõ ràng.','Tách biểu hiện của vấn đề khỏi hành động đề xuất.'],
 ['Đặt câu hỏi có đối tượng, cách đo và thời gian.','Xác định dữ liệu cần có để trả lời câu hỏi.'],
 ['Phân biệt dấu hiệu đã thấy với nguyên nhân đang nghi ngờ.','Nêu thêm bằng chứng cần kiểm tra.'],
 ['Đọc một chỉ số cùng đơn vị và cách tính.','Kiểm tra tử số, mẫu số và phạm vi đo.'],
 ['Phân biệt chỉ số theo dõi với KPI gắn mục tiêu.','Đọc kết quả cùng mốc đánh giá đã chọn.'],
 ['Chọn chỉ số phù hợp với quyết định cần đưa ra.','Nhận ra tác dụng phụ khi chỉ tối ưu một con số.'],
 ['Phân biệt dữ liệu số, nhóm và thời gian.','Chọn cách tổng hợp phù hợp với ý nghĩa cột.'],
 ['Đọc bảng và biểu đồ theo đơn vị, phạm vi và thang đo.','Nhận ra cách trình bày có thể làm lệch cảm nhận.'],
 ['Phân biệt diễn biến chung với điểm khác thường.','Kiểm tra bối cảnh trước khi coi điểm lạ là lỗi.'],
 ['Chọn kỳ so sánh có điều kiện tương đương.','Phân biệt mức giảm tuyệt đối và tương đối.'],
 ['Tính và diễn giải tỷ lệ, tỷ trọng, mức thay đổi.','Phân biệt phần trăm với điểm phần trăm.'],
 ['Tách biến động tổng thành các chỉ số thành phần.','Dùng dấu hiệu để khoanh vùng điều tra.'],
 ['Phân biệt quan sát với phát hiện có ích cho quyết định.','Nối phát hiện với bước kiểm tra tiếp theo.'],
 ['Viết một lời giải thích có thể kiểm tra.','Tìm bằng chứng có thể ủng hộ hoặc bác bỏ giả thuyết.'],
 ['Đưa ra đề xuất phù hợp với bằng chứng sẵn có.','Nêu người thực hiện và cách theo dõi kết quả.'],
 ['Khoanh vùng mức giảm doanh thu theo các thành phần.','Tách kết quả số học khỏi nguyên nhân cần xác minh.'],
 ['Phân tích mức giảm khách theo nhóm và thời gian.','Xác định phần dữ liệu cần kiểm tra thêm.'],
 ['Đánh giá chiến dịch theo mục tiêu và chi phí.','Nêu giới hạn trước khi đề nghị mở rộng chiến dịch.']
]
const growth=[
  [
    "Phân biệt traffic tăng với kết quả tăng trưởng cần đạt.",
    "Viết được câu hỏi cần kiểm tra từ báo cáo Users và người mua."
  ],
  [
    "Nhận ra phần công việc giao nhau của Data Analyst và Growth Analyst.",
    "Mô tả được công việc và deliverable để cùng phân tích một sản phẩm."
  ],
  [
    "Phân biệt sign-up, mở bài và activation event.",
    "Viết Activation Rate với event, nhóm người và thời hạn rõ ràng."
  ],
  [
    "Tính Growth Rate từ hai kỳ so sánh được.",
    "Giải thích được cách số người mua và revenue/người mua cùng tác động tới revenue."
  ],
  [
    "Phân biệt metric với KPI.",
    "Chọn đúng numerator, denominator và observation window khi báo Activation Rate."
  ],
  [
    "Tính và phân biệt CAC, cost per order, ROAS.",
    "Nêu giới hạn của attributed revenue và phạm vi chi phí."
  ],
  [
    "Đọc Customer Journey theo touchpoint.",
    "Phân biệt attribution với bằng chứng về tác động của một channel."
  ],
  [
    "Tính Step Conversion Rate và Overall Conversion Rate.",
    "Kiểm tra funnel có cùng tập người, thứ tự và window hay không."
  ],
  [
    "Dùng AARRR để rà câu hỏi còn thiếu trong sản phẩm.",
    "Chọn metric cụ thể thay vì chỉ điền tên framework."
  ],
  [
    "Đọc Acquisition cùng số lượng và hành vi có giá trị.",
    "Nêu dữ liệu còn thiếu trước khi quyết định tăng chi cho một source."
  ],
  [
    "Phân biệt Users, Sessions, Page views và New Users.",
    "Kiểm tra identity definition trước khi cộng hoặc so dữ liệu."
  ],
  [
    "So CAC theo cùng phạm vi cost và khách mới.",
    "Đề xuất một bước scale có điều kiện review thay vì chuyển toàn bộ ngân sách."
  ],
  [
    "Chọn numerator và denominator đúng cho Conversion Rate.",
    "Phân biệt buyer Conversion Rate với Orders/User."
  ],
  [
    "Đọc counts và Conversion Rates trong funnel.",
    "Tách quan sát về drop-off khỏi kết luận về nguyên nhân."
  ],
  [
    "Tính expected impact theo funnel và giả định rõ ràng.",
    "So cơ hội theo impact, effort và rủi ro thay vì chỉ nhìn drop-off."
  ],
  [
    "Viết Retention definition bằng cohort, event và time bucket.",
    "Phân biệt Weekly Retention với việc phải đi qua các bước funnel."
  ],
  [
    "Tính Customer Churn Rate bằng opening cohort.",
    "Phân biệt inactivity, Subscription Churn và Revenue Churn."
  ],
  [
    "Đọc Cohort table theo cùng cohort age.",
    "Tính rate gộp đúng và giữ bucket chưa đủ thời gian ở trạng thái pending."
  ],
  [
    "Viết Hypothesis từ một quan sát cụ thể.",
    "Chọn primary metric và guardrails, không biến nhóm lỗi thành funnel step."
  ],
  [
    "Phân biệt observed uplift với kết luận về effect.",
    "Đọc Confidence Interval cùng experiment plan và stopping rule."
  ],
  [
    "Đọc trade-off giữa Conversion Rate, AOV và Revenue Per User.",
    "Đưa ra quyết định experiment theo mục tiêu và uncertainty."
  ],
  [
    "Kết hợp source, funnel và data quality trong một readout.",
    "Dùng scenario để đặt câu hỏi mà không gán nó thành effect đã chứng minh."
  ],
  [
    "Tách Activation Rate, Retention Rate và tỷ lệ đi hết chuỗi.",
    "Chọn phân tích tiếp từ cohort comparison mà không kết luận nhân quả."
  ],
  [
    "Tách Revenue thành buyers, Orders Per Buyer và AOV.",
    "Viết đề xuất tăng trưởng có cost scope, giới hạn và bước kiểm tra tiếp theo."
  ]
]

export const thinkingLessonGoals:Record<string,string[]>=Object.fromEntries([...dataDriven.map((goals,i)=>[`data-driven-${String(i+1).padStart(2,'0')}`,goals]),...growth.map((goals,i)=>[`growth-${String(i+1).padStart(2,'0')}`,goals])])
