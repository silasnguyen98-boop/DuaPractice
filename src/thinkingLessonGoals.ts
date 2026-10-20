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
    "Giải thích Growth Analytics giúp doanh nghiệp trả lời câu hỏi gì.",
    "Nhận ra vì sao thêm người truy cập chưa chắc có thêm người mua."
  ],
  [
    "Phân biệt những câu hỏi thường gặp của Data Analyst và Growth Analyst.",
    "Nêu được các bộ phận cần phối hợp khi phân tích tăng trưởng."
  ],
  [
    "Chọn hành vi phù hợp để biết người dùng đã bắt đầu sử dụng sản phẩm.",
    "Giải thích vì sao đăng ký, mở bài và hoàn thành bài là ba mốc khác nhau."
  ],
  [
    "Tính được mức tăng hoặc giảm giữa hai kỳ.",
    "Giải thích vì sao thêm khách nhưng tổng doanh thu vẫn có thể giảm."
  ],
  [
    "Phân biệt một chỉ số thường theo dõi với KPI được chọn cho mục tiêu.",
    "Tính KPI 7 ngày bằng đúng nhóm đã được theo dõi đủ thời gian."
  ],
  [
    "Phân biệt chi phí mỗi đơn với chi phí thu hút một khách mới.",
    "Tính CAC và ROAS, đồng thời nói rõ những khoản chi chưa được tính."
  ],
  [
    "Mô tả các bước một khách có thể trải qua trước và sau khi mua.",
    "Giải thích vì sao kênh cuối cùng chưa chắc là kênh duy nhất giúp tạo đơn."
  ],
  [
    "Đọc được số người đi qua từng bước của phễu.",
    "Tính và phân biệt tỷ lệ giữa hai bước với tỷ lệ từ đầu đến cuối."
  ],
  [
    "Giải thích năm nhóm câu hỏi trong AARRR bằng tiếng Việt.",
    "Chọn một hành vi cụ thể để theo dõi ở mỗi phần."
  ],
  [
    "So số người mới với số người thực sự sử dụng hoặc mua sản phẩm.",
    "Nêu được vì sao cần biết thêm chi phí trước khi tăng ngân sách."
  ],
  [
    "Phân biệt Users, Sessions, Page views và New Users.",
    "Giải thích vì sao không được cộng những con số này thành tổng người dùng."
  ],
  [
    "So CAC của hai nguồn bằng cùng loại khách và cùng phạm vi chi phí.",
    "Giải thích vì sao kênh đang rẻ chưa chắc tiếp tục rẻ khi tăng ngân sách."
  ],
  [
    "Tính tỷ lệ chuyển đổi bằng số người hoàn thành hành động.",
    "Phân biệt tỷ lệ người mua với số đơn bình quân trên mỗi người."
  ],
  [
    "Tính được tỷ lệ đi tiếp và số người dừng ở từng bước.",
    "Nêu những việc cần kiểm tra trước khi coi tỷ lệ thấp là lỗi trải nghiệm."
  ],
  [
    "Tính được tỷ lệ người không đi tiếp giữa hai bước.",
    "So hai cơ hội cải thiện bằng số người mua ước tính và công sức cần bỏ ra."
  ],
  [
    "Tính tỷ lệ quay lại của một nhóm người trong tuần được chọn.",
    "Phân biệt quay lại đúng tuần với quay lại từ một mốc trở đi."
  ],
  [
    "Tính tỷ lệ rời bỏ bằng đúng nhóm khách có từ đầu kỳ.",
    "Phân biệt việc mất khách, mất doanh thu và người dùng tạm thời không hoạt động."
  ],
  [
    "Đọc bảng theo từng nhóm bắt đầu và từng tuần sau đó.",
    "Tính tỷ lệ gộp đúng và nhận ra ô chưa đủ thời gian theo dõi."
  ],
  [
    "Viết giả thuyết có nhóm người, khó khăn, thay đổi và kết quả cần đo.",
    "Nêu được dấu hiệu khiến bạn cần xem lại giả thuyết ban đầu."
  ],
  [
    "Giải thích vì sao cần chia ngẫu nhiên và giữ người dùng ở cùng nhóm.",
    "Phân biệt tỷ lệ quan sát cao hơn với bằng chứng đủ để kết luận phiên bản tốt hơn."
  ],
  [
    "Đọc kết quả thử nghiệm cùng với doanh thu, chi phí và mục tiêu.",
    "Giải thích vì sao kết quả tăng sau một thay đổi chưa đủ chứng minh thay đổi đó tạo ra mức tăng."
  ],
  [
    "Tính được thay đổi về số người và tỷ lệ ở từng bước của website.",
    "Chọn dữ liệu cần kiểm tra thêm trước khi đề xuất sửa một bước."
  ],
  [
    "Tính riêng tỷ lệ hoàn tất bài đầu và tỷ lệ quay lại sau đó.",
    "Nhận ra vì sao thêm đăng ký chưa đủ để kết luận người dùng mới tốt hơn."
  ],
  [
    "Tách doanh thu thành số khách, số lần mua và giá trị mỗi đơn.",
    "Giải thích doanh thu tăng nhưng tiền còn lại sau chi phí vẫn có thể giảm."
  ]
]

export const thinkingLessonGoals:Record<string,string[]>=Object.fromEntries([...dataDriven.map((goals,i)=>[`data-driven-${String(i+1).padStart(2,'0')}`,goals]),...growth.map((goals,i)=>[`growth-${String(i+1).padStart(2,'0')}`,goals])])
