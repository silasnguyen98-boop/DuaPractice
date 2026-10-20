export type Da101Table = { caption: string; columns: string[]; rows: string[][] }
export type Da101Lesson = {
  id: string; title: string; category: string; intro: string
  sections: { title: string; text: string; example?: string }[]
  table?: Da101Table; visual?: boolean
  exercise: string; answer: string; takeaway: string
  sources?: { title: string; url: string }[]
}
const groups = ['Tổng quan về phân tích dữ liệu', 'Tư duy phân tích dữ liệu', 'Hiểu và làm việc với dữ liệu', 'Quy trình phân tích và diễn giải dữ liệu', 'Phân tích dữ liệu trong doanh nghiệp']
const analytics = { title: 'AWS — Data Analytics và các loại phân tích', url: 'https://aws.amazon.com/what-is/data-analytics/' }
const eda = { title: 'NIST — Exploratory Data Analysis', url: 'https://www.itl.nist.gov/div898/handbook/eda/section1/eda11.htm' }
const quality = { title: 'Government Data Quality Framework', url: 'https://www.gov.uk/government/publications/the-government-data-quality-framework/the-government-data-quality-framework' }
const constraints = { title: 'PostgreSQL — Primary key và foreign key', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html' }

// Original fictional case: equal-length 30-day periods, disjoint Web/App sessions,
// at most one Paid order per session; no refunds, taxes or discounts in this model.
export const da101Case = [
  { period: 'Kỳ trước', channel: 'Web', sessions: 10000, paidOrders: 500, aov: 200000 },
  { period: 'Kỳ trước', channel: 'App', sessions: 5000, paidOrders: 250, aov: 200000 },
  { period: 'Kỳ này', channel: 'Web', sessions: 10000, paidOrders: 300, aov: 200000 },
  { period: 'Kỳ này', channel: 'App', sessions: 5000, paidOrders: 250, aov: 200000 },
]
export const da101CaseTable: Da101Table = {
  caption: 'Cửa hàng Dưa — dữ liệu giả lập, mỗi kỳ 30 ngày. Web = website; App = ứng dụng.',
  columns: ['Kỳ', 'Kênh', 'Lượt truy cập', 'Đơn đã thanh toán', 'Trung bình mỗi đơn (nghìn đồng)', 'Doanh thu (triệu đồng)'],
  rows: da101Case.map(row => [row.period, row.channel, row.sessions.toLocaleString('vi-VN'), String(row.paidOrders), String(row.aov / 1000), String(row.paidOrders * row.aov / 1000000)]),
}

export const da101Lessons: Da101Lesson[] = [
  {
    id: 'da101-01', category: groups[0], title: 'Phân tích dữ liệu là gì? Doanh nghiệp sử dụng dữ liệu để làm gì?',
    intro: 'Phân tích dữ liệu (Data Analytics) là dùng thông tin đã ghi lại, như đơn hàng và số tiền bán được, để trả lời câu hỏi và chọn việc nên làm tiếp. Bạn chưa cần biết lập trình để bắt đầu tìm hiểu.',
    sections: [
      { title: 'Dữ liệu giúp chọn việc cần làm ra sao?', text: 'Cửa hàng Dưa bán ít tiền hơn tháng trước. Chủ cửa hàng muốn biết nên tăng quảng cáo hay kiểm tra việc mua hàng. Người phân tích xem số đơn, số tiền mỗi đơn và nơi khách mua để giúp chủ cửa hàng chọn bước tiếp theo.', example: 'Doanh thu từ 150 xuống 110 triệu đồng: giảm 40 triệu, tương đương 26,67%. Đây là số liệu mô phỏng, chưa nói lên nguyên nhân.' },
      { title: 'Bốn câu hỏi thường gặp', text: 'Bạn có thể hỏi: chuyện gì đã xảy ra, vì sao xảy ra, sắp tới có thể thế nào và nên làm gì tiếp. Ví dụ: doanh thu giảm bao nhiêu → giảm ở đâu → tháng tới có thể ra sao → nên kiểm tra việc gì trước. Mỗi câu hỏi cần dữ liệu phù hợp; dự đoán không phải lời hứa chắc chắn.' },
      { title: 'Dữ liệu được dùng vào việc gì?', text: 'Một cửa hàng xem mặt hàng nào sắp hết để nhập thêm. Nhóm giao hàng xem đơn nào thường giao chậm để tìm cách cải thiện. Trước khi làm báo cáo, hãy hỏi: ai sẽ xem và họ cần quyết định việc gì?' },
      { title: 'Biết điều gì, còn phải kiểm tra điều gì?', text: 'Doanh thu giảm là điều nhìn thấy trong số liệu. “Khách gặp lỗi khi thanh toán” mới là một khả năng cần kiểm tra. Hai việc xảy ra cùng lúc chưa đủ để nói việc này gây ra việc kia.' },
    ],
    table: { caption: 'Cùng một tình huống, bốn cách đặt câu hỏi', columns: ['Loại', 'Câu hỏi tại cửa hàng Dưa'], rows: [['Mô tả điều đã xảy ra', 'Doanh thu giảm bao nhiêu, ở kênh nào?'], ['Tìm lời giải thích', 'Đơn đã thanh toán trên Web giảm vì điều gì?'], ['Dự đoán', 'Nếu điều kiện giữ nguyên, doanh thu kỳ tới có thể là bao nhiêu?'], ['Đề xuất hành động', 'Sửa bước thanh toán hay tăng quảng cáo có lợi hơn, với ngân sách hiện có?']] },
    exercise: '“Doanh thu tuần tới sẽ đạt 40 triệu” và “doanh thu tuần trước đạt 35 triệu” thuộc hai loại phân tích nào?', answer: 'Câu đầu là dự đoán nếu dựa trên dự báo; câu sau là mô tả. Dự báo cần nêu giả định, sai số và cách kiểm tra với dữ liệu mới.', takeaway: 'Bắt đầu bằng quyết định cần hỗ trợ, rồi mới chọn dữ liệu và công cụ.', sources: [analytics],
  },
  {
    id: 'da101-02', category: groups[0], title: 'Người phân tích dữ liệu (Data Analyst) làm gì mỗi ngày?',
    intro: 'Người phân tích dữ liệu vừa làm việc với số liệu, vừa tìm hiểu cách doanh nghiệp hoạt động và trao đổi với đồng nghiệp. Một ngày minh họa giúp bạn thấy báo cáo chỉ là một phần của quy trình.',
    sections: [
      { title: 'Hỏi rõ yêu cầu', text: 'Quản lý hỏi “vì sao doanh thu giảm?”. Người phân tích hỏi lại: giảm so với lúc nào, cần tính những đơn nào và khi nào cần câu trả lời. Người cần dùng kết quả có thể là chủ cửa hàng, quản lý kinh doanh hoặc nhóm vận hành.' },
      { title: 'Lấy và kiểm tra số liệu', text: 'Lấy danh sách đơn hàng rồi kiểm tra có đủ ngày, có đơn bị ghi hai lần và tổng tiền có khớp báo cáo bán hàng không. Nếu tháng này mới có 20 ngày dữ liệu, chưa thể so thẳng với 30 ngày của tháng trước.', example: 'Trước khi so hai kỳ của cửa hàng Dưa, xác nhận cả hai đều đủ 30 ngày, cùng múi giờ và chỉ gồm đơn đã thanh toán.' },
      { title: 'Tìm phần thay đổi', text: 'Chia doanh thu thành website và ứng dụng, rồi xem số đơn và số tiền trung bình mỗi đơn. Nếu chỉ website giảm, trao đổi với người phụ trách website để kiểm tra thêm. Biểu đồ chỉ giúp thấy dấu hiệu; vẫn cần tìm bằng chứng.' },
      { title: 'Gửi kết quả và hẹn kiểm tra lại', text: 'Báo cáo ngắn cần nói: điều gì thay đổi, bằng chứng ở đâu, còn điều gì chưa biết và nên làm gì tiếp. Sau đó thống nhất ai thực hiện, khi nào xem lại số liệu. Công việc không kết thúc ở việc vẽ xong biểu đồ.' },
    ], exercise: 'Người cần dùng kết quả nói “gửi bảng báo cáo trực quan ngay chiều nay”. Ba thông tin cần làm rõ đầu tiên là gì?', answer: 'Quyết định bảng báo cáo trực quan phải hỗ trợ; định nghĩa/phạm vi chỉ số mục tiêu và kỳ so sánh; mức dữ liệu sẵn có cùng đầu ra tối thiểu trước hạn. Sau đó thống nhất phần có thể hoàn thành và các giới hạn.', takeaway: 'Làm rõ yêu cầu và kiểm chứng số liệu là công việc phân tích, không phải phần phụ của việc viết SQL.',
  },
  {
    id: 'da101-03', category: groups[0], title: 'Các công việc trong ngành dữ liệu khác nhau thế nào?',
    intro: 'Tên vị trí giúp định hướng trách nhiệm, nhưng phạm vi thực tế phụ thuộc từng công ty. Hãy nhìn vào vấn đề được giao và sản phẩm bàn giao để hiểu vai trò.',
    sections: [
      { title: 'Bốn công việc khác nhau', text: 'Data Analyst là người phân tích số liệu để trả lời câu hỏi. Business Analyst làm rõ nhu cầu và cách làm việc của doanh nghiệp. Data Engineer xây hệ thống đưa dữ liệu về nơi cần dùng. Data Scientist dùng thống kê và lập trình để xây mô hình, chẳng hạn dự đoán nhu cầu mua hàng.' },
      { title: 'Cùng giải một vấn đề', text: 'Nếu khách thường bỏ dở lúc thanh toán, người phân tích đo xem khách dừng ở bước nào. Người làm nghiệp vụ làm rõ quy trình cần sửa. Kỹ sư dữ liệu chuẩn bị số liệu đáng tin cậy. Khi cần dự đoán, người làm khoa học dữ liệu có thể xây mô hình hỗ trợ.' },
      { title: 'Người mới nên học gì trước?', text: 'Với hướng phân tích dữ liệu, hãy bắt đầu từ đọc bảng, đặt câu hỏi, kiểm tra số liệu và trình bày kết quả. Bảng tính, SQL để lấy dữ liệu và công cụ vẽ báo cáo là những kỹ năng học dần sau đó. Bạn chưa cần thành thạo mọi công cụ để hiểu nghề.' },
      { title: 'Trách nhiệm phụ thuộc công ty', text: 'Một công ty nhỏ có thể giao nhiều phần việc cho cùng một người. Khi phối hợp, cần thống nhất ai cung cấp dữ liệu, ai xác nhận cách tính và ai quyết định hành động. Đừng chỉ nhìn tên chức danh để đoán toàn bộ công việc.' },
    ],
    table: { caption: 'Bốn vai trò trong cùng một dự án', columns: ['Vai trò', 'Việc thường làm'], rows: [['Phân tích dữ liệu', 'Đo khách dừng ở bước mua hàng nào và báo phần cần kiểm tra'], ['Phân tích nghiệp vụ', 'Làm rõ quy trình mua hàng và yêu cầu thay đổi'], ['Khoa học dữ liệu', 'Xây mô hình dự đoán nếu bài toán cần'], ['Kỹ sư dữ liệu', 'Đưa dữ liệu đơn hàng về nơi phân tích và theo dõi cập nhật']] },
    exercise: 'Dữ liệu đơn hàng chưa được cập nhật đúng giờ và định nghĩa “khách mới” chưa rõ. Nên phối hợp với ai?', answer: 'Làm việc với kỹ sư dữ liệu/người phụ trách nguồn để xử lý độ trễ, và với người cần dùng kết quả/người sở hữu chỉ số mục tiêu để chốt định nghĩa khách mới. Người phân tích dữ liệu kiểm tra ảnh hưởng tới báo cáo và thông báo phạm vi bị tác động.', takeaway: 'Học cách phối hợp và bàn giao rõ ràng thay vì xem chức danh là những hộp tách biệt.',
  },
  {
    id: 'da101-04', category: groups[1], title: 'Tập tư duy phân tích: hỏi rõ và kiểm tra lại',
    intro: 'Tư duy phân tích là khả năng biến một vấn đề rộng thành các câu hỏi có thể kiểm tra, rồi cập nhật nhận định khi có bằng chứng mới.',
    sections: [
      { title: 'Chia vấn đề thành câu hỏi nhỏ', text: 'Doanh thu giảm có thể vì ít đơn hơn hoặc mỗi đơn có giá trị thấp hơn. Hãy xem từng phần thay vì đoán ngay một nguyên nhân. Với cùng nhóm đơn, doanh thu = số đơn đã thanh toán × số tiền trung bình mỗi đơn.', example: 'Cửa hàng Dưa: số đơn giảm từ 750 xuống 550, giá trị trung bình mỗi đơn giữ 200 nghìn đồng. Vì vậy phần giảm 40 triệu được giải thích về mặt số học bởi việc giảm 200 đơn.' },
      { title: 'Đưa ra một khả năng có thể kiểm tra', text: '“Khách không thích cửa hàng” rất khó kiểm tra. “Khách dùng điện thoại có gặp lỗi ở bước thanh toán không?” rõ hơn: bạn có thể xem số người hoàn tất mua hàng và nhờ kỹ thuật thử lại. Luôn tìm cả bằng chứng ủng hộ lẫn bằng chứng cho thấy mình có thể đoán sai.' },
      { title: 'So sánh cho công bằng', text: 'So hai khoảng thời gian dài bằng nhau, dùng cùng cách tính. Một nhóm chỉ có 5 khách sẽ dễ biến động tỷ lệ hơn nhóm có 5.000 khách. Vì vậy cần xem cả số người, số đơn và tỷ lệ, thay vì chỉ nhìn phần trăm.' },
      { title: 'Tách điều đã biết và điều phỏng đoán', text: '“Website giảm 200 đơn” là điều đo được. “Có thể do lỗi thanh toán” là điều cần kiểm tra. “Nhờ kỹ thuật thử quy trình thanh toán” là bước đề xuất. Viết riêng ba phần này giúp người đọc hiểu bạn chắc chắn đến đâu.' },
    ], visual: true, exercise: 'Giá trị trung bình mỗi đơn không đổi, số đơn giảm 20%. Có thể kết luận giá bán giảm là nguyên nhân không?', answer: 'Không. Về số học, doanh thu giảm cùng tỷ lệ nếu giá trị trung bình mỗi đơn không đổi. Cần kiểm tra số đơn, lượt truy cập, tỷ lệ mua hàng, tồn kho và dữ liệu để tìm cơ chế; giá trị trung bình mỗi đơn còn chịu ảnh hưởng của cơ cấu sản phẩm.', takeaway: 'Một giải thích tốt phải có bằng chứng và nêu được điều gì có thể khiến bạn đổi ý.',
  },
  {
    id: 'da101-05', category: groups[1], title: 'Đặt câu hỏi rõ trước khi phân tích',
    intro: 'Yêu cầu “phân tích doanh thu” chưa chỉ rõ một bài toán. Bạn cần biến mong muốn kinh doanh thành một câu hỏi có phạm vi, chỉ số và quyết định cụ thể.',
    sections: [
      { title: 'Mục tiêu khác với vấn đề', text: '“Muốn bán được nhiều hơn” là mục tiêu. “Doanh thu giảm từ 150 xuống 110 triệu trong hai kỳ 30 ngày” là vấn đề đã đo được. Còn “quảng cáo kém” là một cách giải thích cần bằng chứng, chưa phải kết luận.' },
      { title: 'Hỏi người cần dùng kết quả', text: 'Hỏi ai cần câu trả lời, họ có thể thay đổi việc gì và cần quyết định khi nào. Nếu họ chỉ phụ trách thanh toán, cần ưu tiên tìm hiểu quá trình mua hàng. Câu hỏi phải gắn với việc người nhận có thể làm.' },
      { title: 'Viết một câu hỏi rõ', text: 'Nêu rõ xem ai hoặc nhóm nào, đo điều gì và trong thời gian nào. Ví dụ: “Trong hai kỳ đều đủ 30 ngày, doanh thu giảm ở website hay ứng dụng? Số đơn giảm hay mỗi đơn ít tiền hơn?” Câu hỏi này chỉ rõ cần lấy và so sánh những số liệu nào.' },
      { title: 'Thống nhất kết quả cần gửi', text: 'Có thể chỉ cần một bảng so sánh, một đoạn kết luận và danh sách việc cần kiểm tra tiếp. Nếu chưa đủ dữ liệu để biết nguyên nhân, nói rõ phần đã biết và phần cần tìm thêm. Không hứa tìm chắc chắn nguyên nhân trước khi xem số liệu.' },
    ], exercise: 'Chuyển “khách hàng đang rời bỏ chúng ta” thành một câu hỏi cần trả lời bằng dữ liệu.', answer: 'Ví dụ: trong 100 khách mua lần đầu tháng 1, có bao nhiêu người mua tiếp trong 30 ngày? Tỷ lệ này có thấp hơn nhóm mua lần đầu tháng 12 không? Cần theo dõi đủ 30 ngày cho cả hai nhóm.', takeaway: 'Một câu hỏi tốt chỉ rõ đo gì, trên ai, trong kỳ nào và để quyết định điều gì.',
  },
  {
    id: 'da101-06', category: groups[1], title: 'Hiểu chỉ số: doanh thu, số đơn và tỷ lệ mua hàng',
    intro: 'Cùng một từ “tỷ lệ mua hàng” có thể được tính theo nhiều cách. Định nghĩa chỉ số rõ ràng giúp các nhóm hiểu và kiểm tra cùng một con số.',
    sections: [
      { title: 'Chỉ số, mục tiêu và cách chia nhóm', text: 'Chỉ số là con số dùng để theo dõi, như doanh thu hoặc số đơn; tiếng Anh là metric. KPI là chỉ số được chọn để đánh giá một mục tiêu, chẳng hạn đạt 200 triệu doanh thu trong tháng. Kênh bán, khu vực và ngày là cách chia nhóm để so sánh; bạn có thể gặp tên dimension cho các thuộc tính này.' },
      { title: 'Số tiền trung bình mỗi đơn', text: 'Lấy tổng tiền chia cho số đơn đã thanh toán. Ví dụ 10 đơn thu được 2 triệu đồng thì trung bình mỗi đơn là 200 nghìn đồng. Chỉ số này thường được gọi là AOV. Khi gộp nhiều nhóm, hãy lấy tổng tiền của tất cả nhóm chia tổng số đơn; không cộng rồi chia đều các số trung bình của nhóm.', example: 'Kênh A có 1 đơn giá 100 nghìn; kênh B có 9 đơn, mỗi đơn 300 nghìn. Trung bình chung = (100 + 9 × 300) / 10 = 280 nghìn, không phải (100 + 300) / 2 = 200 nghìn.' },
      { title: 'Tỷ lệ mua hàng và tỷ lệ quay lại', text: 'Trong ví dụ này, 100 lượt truy cập tạo ra 5 đơn đã thanh toán thì tỷ lệ mua hàng là 5%; tên thường gặp là conversion. Ta giả định mỗi lượt tạo tối đa một đơn. Tỷ lệ quay lại cho biết bao nhiêu khách mua tiếp trong thời gian đã chọn, ví dụ trong 30 ngày sau lần mua đầu.' },
      { title: 'Theo dõi cả kết quả và tác dụng phụ', text: 'Doanh thu cho biết kết quả bán hàng. Số người hoàn tất bước thanh toán có thể báo trước thay đổi ở doanh thu. Khi thử cách bán mới, cần xem thêm lỗi, hoàn tiền và phản hồi khách, để tránh doanh thu tăng nhưng trải nghiệm mua hàng xấu đi.' },
    ],
    table: { caption: 'Các cách tính dùng trong ví dụ cửa hàng Dưa', columns: ['Chỉ số', 'Cách tính', 'Ví dụ'], rows: [['Doanh thu', 'Cộng tiền các đơn đã thanh toán', '10 đơn, mỗi đơn 200 nghìn → 2 triệu'], ['Trung bình mỗi đơn (AOV)', 'Doanh thu ÷ số đơn', '2 triệu ÷ 10 đơn = 200 nghìn/đơn'], ['Tỷ lệ mua hàng', 'Số đơn ÷ lượt truy cập, rồi nhân 100%', '5 đơn / 100 lượt = 5%; mỗi lượt tối đa một đơn'], ['Tỷ lệ mua lại trong 30 ngày', 'Khách mua lại ÷ số khách ban đầu, rồi nhân 100%', '20 trong 100 khách mua lại → 20%; phải theo dõi đủ 30 ngày']] },
    exercise: 'Tỷ lệ mua hàng tăng từ 3% lên 5% là tăng 2% hay tăng bao nhiêu?', answer: 'Tăng 2 điểm phần trăm; tăng tương đối (5 − 3) / 3 = 66,67%. Luôn nói rõ bạn đang dùng cách diễn đạt nào.', takeaway: 'Trước khi so một con số, hãy hiểu nó đếm ai, tính bằng cách nào và trong thời gian nào.',
  },
  {
    id: 'da101-07', category: groups[1], title: 'Tìm nguyên nhân khi số liệu thay đổi',
    intro: 'Biết website ít đơn hơn chưa cho biết vì sao. Bài này giúp bạn đặt các câu hỏi nhỏ và tìm bằng chứng trước khi chọn cách xử lý.',
    sections: [
      { title: 'Vẽ các hướng cần kiểm tra', text: 'Bắt đầu bằng hai câu hỏi: số đơn có giảm không, số tiền trung bình mỗi đơn có giảm không? Với số đơn, xem lượt truy cập và tỷ lệ mua hàng. Đồng thời kiểm tra dữ liệu có thiếu ngày hoặc ghi sai không. Mỗi hướng nên có số liệu để đối chiếu.' },
      { title: 'Tìm nơi thay đổi nhiều nhất', text: 'Website giảm từ 100 xuống 60 triệu đồng, còn ứng dụng giữ 50 triệu. Như vậy mức giảm 40 triệu nằm ở website. Đây là nơi nên kiểm tra trước; chỉ các con số này chưa cho biết vì sao khách mua ít đi.' },
      { title: 'Hỏi “vì sao” và kiểm tra từng bước', text: 'Có thể đặt chuỗi câu hỏi: vì sao ít đơn → khách không hoàn tất thanh toán? → có lỗi ở bước xác nhận? Mỗi câu trả lời đều cần số liệu, nhật ký lỗi hoặc thử lại thực tế. Không biến một chuỗi phỏng đoán thành kết luận.' },
      { title: 'Kiểm tra điều mình nghi ngờ', text: 'Nếu số đơn giảm đúng ngày website cập nhật, hãy xem khách bị ảnh hưởng ở thiết bị nào và thử lại lỗi. Cũng cần xem thay đổi quảng cáo, tồn kho hoặc việc ghi nhận dữ liệu. Cùng xảy ra một ngày chưa đủ chứng minh bản cập nhật gây giảm đơn.' },
    ], visual: true, exercise: 'Tỷ lệ mua hàng trên website giảm đúng ngày ra bản mới. Có thể khẳng định bản mới là nguyên nhân chưa?', answer: 'Chưa. Cần kiểm tra việc ghi nhận hoạt động người dùng, thay đổi cơ cấu lượt truy cập, sự cố thanh toán, tái hiện lỗi và so nhóm phù hợp. Sự trùng thời điểm giúp ưu tiên giả thuyết nhưng không tự chứng minh nhân quả.', takeaway: 'Chia nhỏ giúp tìm nơi cần kiểm tra. Muốn biết vì sao, phải tìm thêm bằng chứng.', sources: [{ title: 'Atlassian — Hướng dẫn 5 Whys', url: 'https://www.atlassian.com/team-playbook/plays/5-whys' }],
  },
  {
    id: 'da101-08', category: groups[2], title: 'Dữ liệu trong doanh nghiệp được tổ chức như thế nào?',
    intro: 'Hiểu một bảng đại diện cho điều gì và kết nối với bảng nào giúp bạn lấy đúng dữ liệu trước khi viết truy vấn.',
    sections: [
      { title: 'Bảng, dòng và cột là gì?', text: 'Hãy hình dung một trang tính: mỗi dòng ghi một đơn hàng, mỗi cột ghi một thông tin như mã đơn, ngày mua hoặc số tiền. Nhiều bảng được lưu và quản lý cùng nhau trong cơ sở dữ liệu. Bảng đơn hàng thường có tên Orders; bảng khách hàng là Customers.' },
      { title: 'Mã nào để nhận diện, mã nào để liên kết?', text: 'Mã đơn giúp phân biệt từng đơn, giống số trên hóa đơn; đây là khóa chính. Mã khách trong đơn cho biết ai mua và giúp tìm khách đó trong bảng khách hàng; đây là khóa liên kết. Một khách có thể mua nhiều đơn, nên mã khách có thể lặp trong bảng đơn hàng.' },
      { title: 'Vì sao cần nhiều bảng?', text: 'Thông tin khách thường lưu riêng để không phải nhập lại tên và địa chỉ ở mỗi lần mua. Khi cần xem khách nào mua đơn nào, ta ghép hai bảng bằng mã khách. Dữ liệu còn có thể đến từ kế toán, quảng cáo, khảo sát và tệp nhập tay.' },
      { title: 'Đọc mô tả trước khi dùng bảng', text: 'Hỏi mỗi dòng ghi một đơn hay một sản phẩm trong đơn, bảng cập nhật lúc nào và số tiền tính theo đơn vị gì. Tên cột giống nhau chưa chắc có cùng ý nghĩa. Chỉ lấy thông tin cá nhân cần thiết cho câu hỏi đang làm.' },
    ],
    table: { caption: 'Các bảng thường gặp trong cửa hàng', columns: ['Tên bảng', 'Mỗi dòng ghi gì?', 'Mã để phân biệt'], rows: [['Customers — khách hàng', 'Một khách hàng', 'customer_id: mã khách'], ['Orders — đơn hàng', 'Một đơn hàng', 'order_id: mã đơn; customer_id cho biết người mua'], ['OrderItems — sản phẩm trong đơn', 'Một dòng sản phẩm của một đơn', 'line_id: mã dòng; order_id cho biết thuộc đơn nào'], ['Products — sản phẩm', 'Một sản phẩm', 'product_id: mã sản phẩm']] },
    exercise: 'Có thể dùng customer_id làm khóa chính của Orders không?', answer: 'Không nếu một khách có nhiều đơn. order_id xác định đơn, còn customer_id dùng để liên kết và phân tích theo khách.', takeaway: 'Hiểu từng bảng và mã liên kết trước khi ghép dữ liệu.', sources: [constraints],
  },
  {
    id: 'da101-09', category: groups[2], title: 'Một dòng dữ liệu là gì? Vì sao cộng số có thể sai?',
    intro: 'Trước khi cộng hay đếm, hãy xem mỗi dòng ghi một đơn, một sản phẩm hay tổng một ngày. Cùng một con số xuất hiện hai lần chưa chắc là hai lần bán hàng.',
    sections: [
      { title: 'Mỗi dòng đang ghi điều gì?', text: 'Một dòng có thể là một đơn, một sản phẩm trong đơn hoặc tổng bán hàng trong ngày. Đây là mức độ chi tiết của dữ liệu, thường gọi là grain. Trước khi cộng hoặc đếm, hãy nói được một dòng đại diện cho điều gì.' },
      { title: 'Một đơn có hai sản phẩm', text: 'Đơn O01 tổng tiền 300 nghìn, gồm sản phẩm 100 nghìn và sản phẩm 200 nghìn. Khi ghép thông tin đơn với hai dòng sản phẩm, tổng tiền đơn 300 nghìn có thể xuất hiện hai lần. Cộng cột tổng tiền lúc này sẽ thành 600 nghìn dù chỉ có một đơn.' },
      { title: 'Chọn đúng số để cộng', text: 'Muốn biết tổng doanh thu đơn hàng, dùng bảng mỗi đơn một dòng. Muốn biết sản phẩm nào bán được bao nhiêu, dùng tiền của từng dòng sản phẩm. Không gán toàn bộ tiền của đơn cho từng sản phẩm trong đơn đó.' },
      { title: 'So lại trước và sau khi ghép bảng', text: 'Kiểm tra số đơn riêng biệt và tổng tiền trước, sau khi ghép. Nếu tổng tiền tự tăng từ 300 lên 600 nghìn, hãy tìm xem thông tin có bị lặp không. Hai đơn khác nhau cùng có giá 300 nghìn vẫn phải tính đủ cả hai, không xóa một đơn vì số tiền giống nhau.' },
    ],
    table: { caption: 'Một đơn 300 nghìn có hai dòng sản phẩm: đừng cộng lặp tiền đơn', columns: ['Mã đơn', 'Dòng sản phẩm', 'Tổng tiền đơn (nghìn)', 'Tiền dòng sản phẩm (nghìn)'], rows: [['O01', 'L01', '300', '100'], ['O01', 'L02', '300', '200']] },
    exercise: 'Hai đơn O01 và O02 đều có giá 300 nghìn. Xóa một đơn vì số tiền trùng nhau rồi báo doanh thu 300 nghìn có đúng không?', answer: 'Không. Đây là hai đơn khác nhau, nên tổng là 600 nghìn. Hãy phân biệt đơn bằng mã đơn, không bằng số tiền.', takeaway: 'Muốn cộng đúng, trước hết phải hiểu mỗi dòng ghi điều gì.', sources: [constraints],
  },
  {
    id: 'da101-10', category: groups[2], title: 'Chất lượng dữ liệu: Khi dữ liệu sai khiến quyết định kinh doanh sai',
    intro: 'Chất lượng dữ liệu phải được đánh giá theo mục đích sử dụng. Một bảng đầy đủ cột vẫn có thể chứa giá trị sai, không nhất quán hoặc cập nhật quá trễ.',
    sections: [
      { title: 'Dữ liệu tốt cần những gì?', text: 'Cần đủ thông tin, đúng thực tế, thống nhất giữa các nguồn, đúng định dạng, không bị ghi trùng và cập nhật kịp lúc. Ví dụ ngày mua có thể đúng kiểu ngày tháng nhưng nhập nhầm ngày. Vì vậy kiểm tra định dạng thôi chưa đủ.' },
      { title: 'Ô trống và dòng trùng', text: 'Ô giá bị trống không có nghĩa sản phẩm miễn phí. Hai dòng cùng mã đơn có thể là nhập trùng, nhưng cũng có thể ghi hai sản phẩm của một đơn. Hãy hiểu bảng trước khi điền số 0 hoặc xóa dòng, và luôn giữ bản dữ liệu gốc.' },
      { title: 'Con số khác thường có thể là thật', text: 'Giữa nhiều đơn vài trăm nghìn, một đơn 50 triệu có thể là khách mua sỉ. Cần kiểm tra hóa đơn, số lượng và đơn vị tiền trước khi gọi đó là lỗi. Không sửa một con số chỉ vì nó làm biểu đồ khó nhìn.' },
      { title: 'Báo rõ lỗi ảnh hưởng đến đâu', text: 'Nếu thiếu ba ngày cuối tháng, tổng doanh thu có thể thấp hơn thực tế. Hãy bổ sung dữ liệu hoặc so cùng số ngày với tháng trước và ghi rõ giới hạn. Khi sửa xong, tính lại kết quả và báo cho người đang dùng báo cáo.' },
    ],
    table: { caption: 'Kiểm tra dữ liệu bán hàng', columns: ['Cần kiểm tra', 'Câu hỏi dễ đối chiếu'], rows: [['Đầy đủ', 'Có đủ ngày và số tiền các đơn chưa?'], ['Chính xác', 'Số tiền có khớp giao dịch thanh toán không?'], ['Nhất quán', 'Các nguồn có dùng cùng đơn vị tiền và nghĩa trạng thái không?'], ['Hợp lệ', 'Ngày tháng và trạng thái có đúng quy tắc không?'], ['Không trùng', 'Một đơn có bị ghi hai lần không?'], ['Kịp thời', 'Bảng đã cập nhật đến ngày cần báo cáo chưa?']] },
    exercise: 'Dữ liệu đúng định dạng và không trùng, nhưng thiếu ba ngày cuối kỳ. Có thể dùng để kết luận doanh thu giảm không?', answer: 'Chưa thể so với toàn kỳ trước như dữ liệu đầy đủ. Cần bổ sung, hoặc so cùng khoảng thời gian theo dõi và ghi rõ giới hạn.', takeaway: 'Đo và thông báo tác động của lỗi dữ liệu trước khi đề xuất quyết định.', sources: [quality],
  },
  {
    id: 'da101-11', category: groups[3], title: 'Quy trình phân tích dữ liệu từ A đến Z',
    intro: 'Quy trình giúp biến một yêu cầu mơ hồ thành kết quả có thể kiểm tra và hành động. Các bước thường lặp lại khi bạn học thêm về dữ liệu và nghiệp vụ.',
    sections: [
      { title: '1. Hỏi rõ và lấy dữ liệu', text: 'Xác định ai cần câu trả lời, cần quyết định gì và so khoảng thời gian nào. Sau đó lấy đúng bảng và cột cần dùng. Ví dụ tìm vì sao ít đơn hơn thì cần số đơn, lượt truy cập và thời điểm mua, chưa cần lấy mọi thông tin khách.' },
      { title: '2. Kiểm tra và chuẩn bị', text: 'Giữ một bản gốc, kiểm tra ngày bị thiếu, dòng trùng và đơn vị tiền. Đọc thử vài dòng để biết mỗi dòng đang ghi gì. Nếu bảng chưa đủ dữ liệu để trả lời câu hỏi, quay lại bổ sung trước khi phân tích tiếp.' },
      { title: '3. So sánh và trình bày', text: 'Chia số liệu theo nhóm phù hợp như website và ứng dụng, rồi xem phần nào thay đổi. Dùng bảng hoặc biểu đồ để làm rõ điều tìm thấy. Lưu cách tính để người khác có thể kiểm tra lại kết quả.' },
      { title: '4. Đề xuất và theo dõi', text: 'Nêu việc nên làm, người phụ trách và thời điểm xem lại. Ghi số liệu trước khi thay đổi để có mốc so sánh. Nếu kết quả không như dự kiến, kiểm tra lại cách giải thích thay vì cố giữ kết luận ban đầu.' },
    ], exercise: 'Sau khi có bảng báo cáo trực quan, còn thiếu gì để vòng phân tích tạo ra quyết định?', answer: 'Cần kết luận gắn mục tiêu, khuyến nghị khả thi, người phụ trách, mốc kiểm tra và cách đo hiệu quả so với mức trước khi thay đổi hoặc nhóm so sánh phù hợp.', takeaway: 'Quy trình kết thúc bằng theo dõi hiệu quả và cập nhật hiểu biết, không chỉ xuất báo cáo.',
  },
  {
    id: 'da101-12', category: groups[3], title: 'Làm quen với dữ liệu trước khi phân tích (EDA)',
    intro: 'Trước khi tính toán, hãy đọc thử dữ liệu, tìm chỗ thiếu hoặc khác thường và xem từng nhóm. Bước tìm hiểu ban đầu này thường gọi là EDA.',
    sections: [
      { title: 'Đọc dữ liệu trước khi tính', text: 'Kiểm tra bảng có bao nhiêu dòng, từ ngày nào đến ngày nào và mỗi dòng ghi điều gì. Có ô trống hoặc dòng trùng không? Nếu nguồn chỉ gồm khách còn mua hàng, không thể dùng nó để mô tả đầy đủ cả khách đã ngừng mua.' },
      { title: 'Xem số nhỏ, số lớn và số thường gặp', text: 'Đừng chỉ nhìn số trung bình. Nếu 9 đơn đều 100 nghìn và 1 đơn là 1 triệu, trung bình là 190 nghìn nhưng phần lớn khách chỉ chi 100 nghìn. Xem thêm giá trị nhỏ nhất, lớn nhất và số ở giữa danh sách đã sắp xếp, gọi là trung vị.' },
      { title: 'Tách nhóm để thấy rõ hơn', text: 'Tổng lượt truy cập không đổi nhưng website có ít người hoàn tất mua hàng hơn, còn ứng dụng giữ nguyên. Nhìn riêng hai kênh giúp thấy điều số tổng che mất. Chỉ chia nhỏ tiếp khi mỗi nhóm có đủ dữ liệu để so sánh.' },
      { title: 'Điều vừa thấy chưa chắc luôn đúng', text: 'Khi xem rất nhiều nhóm, đôi lúc bạn sẽ gặp một nhóm tăng giảm mạnh do ngẫu nhiên. Ghi rõ đã xem những nhóm nào và có bao nhiêu quan sát. Muốn kết luận chắc hơn, cần kiểm tra thêm dữ liệu khác hoặc tổ chức thử nghiệm phù hợp.' },
    ], table: da101CaseTable, exercise: 'Tổng tỷ lệ mua hàng giảm. Trước khi kết luận người dùng không thích sản phẩm, cần xem những gì?', answer: 'Kiểm tra việc ghi nhận hoạt động người dùng và độ đủ kỳ; xem tử số/mẫu số, tỷ lệ mua hàng theo kênh/thiết bị/nhóm khách, cơ cấu lượt truy cập và thay đổi quy trình. Tách giả thuyết khỏi điều đã đo được.', takeaway: 'Đọc vài dòng, xem chỗ thiếu và so từng nhóm trước khi kết luận từ số tổng.', sources: [eda],
  },
  {
    id: 'da101-13', category: groups[3], title: 'Quan sát, rút ra phát hiện và đề xuất hành động',
    intro: 'Một phát hiện có thể đúng nhưng chưa giúp ra quyết định. Ba lớp điều quan sát được, phát hiện đáng chú ý và đề xuất hành động giúp bạn trình bày đúng phần bằng chứng và phần lựa chọn.',
    sections: [
      { title: 'Quan sát: điều số liệu cho thấy', text: '“Doanh thu kỳ này 110 triệu, giảm 40 triệu” là một quan sát có thể kiểm tra từ bảng. “Khách không thích bước thanh toán” không thể đọc ra chỉ từ số doanh thu. Muốn nói vậy cần thêm phản hồi hoặc bằng chứng khác.' },
      { title: 'Phát hiện: điều đáng chú ý cho quyết định', text: 'Toàn bộ mức giảm nằm ở website, số đơn giảm còn lượt truy cập và tiền trung bình mỗi đơn không đổi. Điều này giúp chọn nơi cần tìm hiểu trước: quá trình mua trên website. Ta vẫn chưa biết nguyên nhân cụ thể.' },
      { title: 'Đề xuất: ai nên làm gì tiếp?', text: 'Đề nghị nhóm sản phẩm và kỹ thuật kiểm tra từng bước mua hàng, xem nhật ký lỗi và thử lại trong hai ngày. Nếu xác nhận lỗi thì sửa và đo lại. Một đề xuất cần người làm, thời hạn và cách kiểm tra kết quả.' },
      { title: 'Đừng bỏ qua điều chưa biết', text: '“Doanh thu giảm nên tăng quảng cáo” quá vội khi lượt truy cập không giảm. Nếu có lỗi mua hàng, đưa thêm khách vào website chưa chắc giúp bán thêm. Khi chưa rõ nguyên nhân, bước hợp lý có thể là tìm thêm bằng chứng trước.' },
    ],
    table: { caption: 'Cùng một vấn đề, ba phần cần nói rõ', columns: ['Phần', 'Ví dụ'], rows: [['Quan sát', 'Website giảm từ 100 xuống 60 triệu, ứng dụng vẫn 50 triệu'], ['Phát hiện đáng chú ý', 'Website ít đơn hơn dù lượt truy cập và tiền trung bình mỗi đơn không đổi'], ['Đề xuất', 'Nhóm sản phẩm và kỹ thuật kiểm tra quá trình mua trên website']] },
    exercise: '“Doanh thu giảm, cần bán nhiều hơn” thiếu những gì?', answer: 'Thiếu phần đóng góp theo nhóm, diễn giải có bằng chứng, hành động cụ thể, người chịu trách nhiệm và tiêu chí đánh giá. Đây chưa phải một phát hiện đáng chú ý hoặc khuyến nghị đủ để ra quyết định.', takeaway: 'Nói rõ điều đã đo được, điều được diễn giải và điều được đề xuất.',
  },
  {
    id: 'da101-14', category: groups[3], title: 'Trình bày kết quả để người nghe dễ hiểu',
    intro: 'Một báo cáo dễ hiểu cho biết chuyện gì xảy ra, bằng chứng ở đâu và nên làm gì tiếp. Người đọc cần kiểm tra lại được các con số bạn dùng.',
    sections: [
      { title: 'Người nghe cần biết điều gì?', text: 'Quản lý muốn biết mức ảnh hưởng và việc nên ưu tiên. Kỹ thuật cần biết lỗi xảy ra ở đâu và khi nào. Dùng cùng số liệu nhưng chọn mức chi tiết phù hợp với người nghe, thay vì kể toàn bộ quá trình làm bài.' },
      { title: 'Đặt kết luận ở đầu', text: 'Ví dụ: “Doanh thu giảm 40 triệu, tập trung ở website. Lượt truy cập không giảm nhưng ít người hoàn tất mua hàng hơn; cần kiểm tra quá trình thanh toán trước khi tăng quảng cáo.” Sau đó mới đưa bảng số liệu và cách tính.' },
      { title: 'Chọn biểu đồ dễ đọc', text: 'Dùng biểu đồ đường để xem thay đổi theo thời gian, biểu đồ cột để so các nhóm. Ghi rõ đơn vị tiền, khoảng thời gian và nhóm đang xem. Biểu đồ cột nên bắt đầu từ 0 để không làm chênh lệch trông lớn hơn thực tế.' },
      { title: 'Nói rõ điều chưa biết', text: 'Báo cáo nên có: vấn đề → phát hiện → số liệu chứng minh → giới hạn → bước tiếp theo. Nếu được hỏi điều chưa có dữ liệu, nói rõ chưa biết và đề xuất cách kiểm tra. Ghi ngày cập nhật để người nhận biết báo cáo còn mới hay không.' },
    ], exercise: 'Viết hai câu báo cáo cho trưởng kinh doanh từ ví dụ Web/App.', answer: '“Doanh thu đã thanh toán giảm 40 triệu, tương đương 26,67%, tập trung ở Web; App giữ nguyên. Do lượt truy cập và tiền trung bình mỗi đơn trên website không đổi, đề xuất ưu tiên kiểm tra tỷ lệ mua hàng và chất lượng việc ghi nhận hoạt động người dùng trước khi điều chỉnh ngân sách.”', takeaway: 'Đưa kết luận và quyết định lên trước, giữ bằng chứng và giới hạn ngay bên cạnh.',
  },
  {
    id: 'da101-15', category: groups[4], title: 'Mỗi ngành cần xem những con số nào?',
    intro: 'Cửa hàng, ngân hàng và phòng nhân sự cần trả lời các câu hỏi khác nhau. Hãy bắt đầu từ việc họ cần quyết định, rồi chọn con số phù hợp để theo dõi.',
    sections: [
      { title: 'Bán lẻ và quảng cáo', text: 'Cửa hàng xem doanh thu, tiền còn lại sau giá vốn và hàng tồn để quyết định nhập hàng. Nhóm quảng cáo xem số tiền bỏ ra và doanh thu được ghi nhận từ quảng cáo. Thu 4 đồng doanh thu trên 1 đồng quảng cáo chưa có nghĩa lãi 3 đồng: còn giá vốn, vận hành và hoàn hàng.' },
      { title: 'Ứng dụng và sản phẩm số', text: 'Nhóm làm ứng dụng xem người dùng có hoàn thành việc họ cần và có quay lại không. Phải nói rõ “có sử dụng” là làm gì, chẳng hạn tạo báo cáo chứ không chỉ mở ứng dụng. Nhiều lượt bấm chưa chắc có nghĩa sản phẩm hữu ích hơn.' },
      { title: 'Ngân hàng và nhân sự', text: 'Ngân hàng có thể xem thời gian xử lý hồ sơ hoặc tỷ lệ khoản vay trả chậm. Nhân sự có thể xem mất bao lâu để tuyển đủ người và có bao nhiêu người nghỉ việc. Cần thống nhất cách tính và xem bối cảnh trước khi đánh giá một nhóm hay cá nhân.' },
      { title: 'Hiểu cách tính trước khi so sánh', text: 'Với mỗi chỉ số, ghi đo điều gì, tính thế nào, lấy ở đâu và dùng để quyết định việc gì. Không so doanh thu đã trừ hoàn tiền với doanh thu chưa trừ. Mức tốt hay xấu phụ thuộc doanh nghiệp; hãy xem lịch sử của chính đơn vị trước.' },
    ],
    table: { caption: 'Con số cần xem tùy việc cần quyết định', columns: ['Lĩnh vực', 'Con số thường xem', 'Để trả lời'], rows: [['Bán lẻ', 'Doanh thu, lợi nhuận sau giá vốn, hàng tồn', 'Nên nhập thêm mặt hàng nào?'], ['Bán hàng trực tuyến', 'Số đơn, tỷ lệ mua hàng, hoàn/hủy', 'Khách dừng mua ở bước nào?'], ['Quảng cáo', 'Chi phí quảng cáo và doanh thu được ghi nhận', 'Chi phí này có phù hợp với kết quả không?'], ['Ứng dụng', 'Số người sử dụng và quay lại', 'Người dùng có thấy hữu ích và tiếp tục dùng không?'], ['Ngân hàng', 'Thời gian xử lý, khoản vay trả chậm', 'Khâu nào đang chậm và cần xem thêm?'], ['Nhân sự', 'Thời gian tuyển, tỷ lệ nghỉ việc', 'Vị trí nào tuyển chậm hoặc nhiều người nghỉ?']] },
    exercise: 'Chi 1 triệu quảng cáo và ghi nhận 4 triệu doanh thu. Đã đủ để nói có lãi chưa?', answer: 'Không. Cần giá vốn, chi phí vận hành, giảm giá/hoàn tiền và quy tắc quy gán doanh thu. Tỷ lệ doanh thu trên chi phí quảng cáo chưa tính hết những khoản chi này.', takeaway: 'Chỉ số có ý nghĩa khi gắn với mô hình kinh doanh và định nghĩa đo lường cụ thể.',
  },
  {
    id: 'da101-16', category: groups[4], title: 'Case study: Từ doanh thu sụt giảm đến quyết định kinh doanh',
    intro: 'Bạn nhận yêu cầu từ chủ cửa hàng Dưa: “Doanh thu giảm, có nên tăng quảng cáo để kéo khách không?” Hãy đi từ định nghĩa chỉ số mục tiêu tới đề xuất có thể kiểm chứng.',
    sections: [
      { title: '1. Hỏi rõ yêu cầu', text: 'Chủ cửa hàng Dưa hỏi: doanh thu giảm, nên tăng quảng cáo không? Ví dụ so hai kỳ đều đủ 30 ngày, chỉ tính đơn đã thanh toán và tạm bỏ qua hoàn tiền, thuế, giảm giá. Website và ứng dụng có lượt truy cập riêng; mỗi lượt tạo tối đa một đơn.' },
      { title: '2. Kiểm tra và tính lại', text: 'Kỳ trước có 750 đơn, trung bình 200 nghìn mỗi đơn: doanh thu 150 triệu. Kỳ này 550 đơn, vẫn 200 nghìn mỗi đơn: doanh thu 110 triệu. Mức giảm là 40 triệu, tương đương 26,67%. Website giảm từ 100 xuống 60 triệu; ứng dụng giữ 50 triệu.' },
      { title: '3. Tìm nơi cần kiểm tra', text: 'Website vẫn có 10.000 lượt truy cập nhưng số đơn giảm từ 500 xuống 300: tỷ lệ mua hàng từ 5% xuống 3%. Đây là giảm 2 điểm phần trăm, tức từ 5 người mua trên 100 lượt xuống còn 3. Cần xem cách ghi dữ liệu, nguồn khách, hàng còn bán và bước thanh toán.' },
      { title: '4. Tìm thêm bằng chứng', text: 'Giả sử kiểm tra tiếp thấy một trình duyệt gặp lỗi xác nhận và kỹ thuật có thể thử lại lỗi đó. Đây là thông tin bổ sung giả định, không đọc được từ bảng doanh thu. Cần xác nhận lỗi ảnh hưởng những ai; chưa thể gán toàn bộ 200 đơn giảm cho lỗi này.' },
      { title: '5. Đề xuất việc cần làm', text: 'Ưu tiên kiểm tra khả năng mua hàng trên website trước khi đưa thêm khách vào. Nhóm sản phẩm và kỹ thuật kiểm tra lỗi, nhóm quảng cáo ghi lại thay đổi chiến dịch, người phân tích theo dõi số liệu. Nếu tỷ lệ mua hàng trở lại 5% và các điều kiện khác giữ nguyên, doanh thu có thể thêm 40 triệu theo phép tính; đây chưa phải lời hứa kết quả.' },
      { title: '6. Xem lại sau khi thay đổi', text: 'Theo dõi số đơn, tỷ lệ mua hàng, tiền mỗi đơn, lỗi và hoàn tiền bằng cùng cách tính như trước. Số liệu tăng sau khi sửa chưa đủ chứng minh chỉ việc sửa gây ra mức tăng; có thể còn mùa vụ hoặc quảng cáo thay đổi. Nêu rõ phần đã biết và quyết định bước tiếp theo.' },
    ], table: da101CaseTable, visual: true,
    exercise: 'Viết một điều quan sát được, một phát hiện đáng chú ý và một đề xuất hành động. Nêu thêm một kết luận chưa thể rút ra.',
    answer: 'Điều quan sát được: doanh thu 150 → 110 triệu, Web đóng góp mức giảm ròng 40 triệu. Phát hiện đáng chú ý: giảm tập trung ở tỷ lệ mua hàng Web khi lượt truy cập/giá trị trung bình mỗi đơn không đổi, nên ưu tiên điều tra các bước từ xem hàng đến mua hàng. Đề xuất hành động: kiểm tra việc ghi nhận hoạt động người dùng và nhật ký hệ thống, tái hiện rồi xử lý vấn đề được xác nhận; đo lại tỷ lệ mua hàng cùng chỉ số cần theo dõi để tránh tác dụng phụ. Chưa thể kết luận quảng cáo kém hoặc toàn bộ giảm do bước thanh toán chỉ từ bảng tổng hợp.', takeaway: 'Một phân tích hoàn chỉnh nối câu hỏi, dữ liệu, bằng chứng, quyết định và kế hoạch theo dõi.',
  },
]
