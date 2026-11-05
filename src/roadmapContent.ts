import {roadmapLearning,type RoadmapPair,type RoadmapResource} from './roadmapLearning'
import type { LearningRoute } from './routeModel'

export type RoadmapTopic = { title: string; detail: string; content: { course: string; lesson: string } | null; practice?:RoadmapResource }
export type RoadmapStage = {
  id: string; title: string; subtitle: string; language: LearningRoute['language'];
  courses: string[]; learning:RoadmapPair[];
  groups: { title: string; topics: RoadmapTopic[] }[]; outcome: string; exercise: string
}
const skillStages: Omit<RoadmapStage,'courses'|'learning'>[] = [
  { id: 'foundation', title: 'Hiểu công việc Data Analyst', subtitle: 'Bắt đầu từ câu hỏi, rồi mới đến công cụ', language: 'da101',
    groups: [
      { title: 'Tư duy phân tích', topics: [
        { title: 'Câu hỏi kinh doanh', detail: 'Chuyển yêu cầu “doanh thu giảm” thành câu hỏi có phạm vi: giảm ở kỳ nào, khu vực nào, nhóm sản phẩm nào và so với mốc nào?', content: { course: 'theory/da101', lesson: 'da101-05' } },
        { title: 'KPI & đơn vị đo', detail: 'Ghi rõ định nghĩa, công thức, đơn vị, thời điểm ghi nhận và bộ lọc của mỗi KPI. Doanh thu, số đơn và giá trị đơn trung bình trả lời những câu hỏi khác nhau.', content: { course: 'theory/da101', lesson: 'da101-06' } },
        { title: 'Mô tả → chẩn đoán', detail: 'Mô tả điều đã xảy ra, sau đó chia nhóm để tìm nơi đóng góp vào thay đổi. Một nguyên nhân hợp lý vẫn cần được kiểm chứng.', content: { course: 'theory/da101', lesson: 'da101-07' } },
      ] },
      { title: 'Hiểu dữ liệu', topics: [
        { title: 'Một dòng đại diện cho gì?', detail: 'Phân biệt cấp đơn hàng, dòng sản phẩm và người dùng. Chốt cấp độ chi tiết trước khi đếm hoặc cộng để tránh nhân đôi KPI.', content: { course: 'theory/da101', lesson: 'da101-09' } },
        { title: 'Kiểu dữ liệu & khóa', detail: 'Nhận biết số, ngày, văn bản, danh mục và khóa định danh. Mã “001” thường cần được giữ dưới dạng văn bản.', content: { course: 'theory/da101', lesson: 'da101-08' } },
        { title: 'Quyền riêng tư & chia sẻ', detail: 'Chỉ dùng dữ liệu được phép truy cập; giảm thông tin cá nhân trong báo cáo và chia sẻ đúng người, đúng mục đích.', content: null },
      ] },
    ], outcome: 'Viết được yêu cầu phân tích có câu hỏi, KPI, phạm vi và nguồn dữ liệu.', exercise: 'Viết một brief cho bài toán doanh thu tháng này giảm: ai cần báo cáo, cần quyết định gì và cần những trường dữ liệu nào?' },
  { id: 'sheets', title: 'Làm việc với bảng tính', subtitle: 'Nhìn thấy dữ liệu và kiểm tra từng bước', language: 'google-sheets',
    groups: [
      { title: 'Google Sheets', topics: [
        { title: 'Bảng sạch & kiểu dữ liệu', detail: 'Một hàng tiêu đề, một cột cho một biến, không gộp ô trong nguồn. Kiểm tra ngày thật, số dạng text và những mã có số 0 đầu.', content: { course: 'theory/google-sheets', lesson: 'sheets-02' } },
        { title: 'IF · SUMIF · COUNTIF', detail: 'Viết các điều kiện nghiệp vụ thành công thức. Kiểm tra riêng những dòng Paid, Cancelled, ô trống và trường hợp không có kết quả.', content: { course: 'theory/google-sheets', lesson: 'sheets-04' } },
        { title: 'VLOOKUP & bảng danh mục', detail: 'Tra cứu chính xác theo khóa; xác nhận bảng danh mục không trùng khóa. Ghi nhận các mã chưa khớp thay vì âm thầm bỏ qua.', content: { course: 'theory/google-sheets', lesson: 'sheets-05' } },
      ] },
      { title: 'Tổng hợp nhanh', topics: [
        { title: 'FILTER · SORT · UNIQUE', detail: 'Tạo vùng kết quả động để lọc, sắp xếp và tìm giá trị duy nhất. Chừa vùng trống cho kết quả nhiều ô và kiểm tra phạm vi nguồn.', content: { course: 'theory/google-sheets', lesson: 'sheets-06' } },
        { title: 'Pivot Table', detail: 'Tổng hợp theo tháng, khu vực hoặc sản phẩm. Đối chiếu tổng của từng cách chia với tổng dữ liệu nguồn.', content: { course: 'theory/google-sheets', lesson: 'sheets-08' } },
        { title: 'Biểu đồ & báo cáo nhỏ', detail: 'Từ bảng tổng hợp, tạo biểu đồ cột hoặc đường; ghi rõ đơn vị, thời gian và bộ lọc. Tách dữ liệu gốc khỏi phần trình bày.', content: { course: 'theory/google-sheets', lesson: 'sheets-13' } },
      ] },
    ], outcome: 'Tạo được báo cáo bảng tính từ dữ liệu gốc, có công thức và tổng kiểm tra.', exercise: 'Dùng bộ Orders trong bài Sheets để tính doanh thu Paid theo tháng, theo khu vực và đối soát về cùng một tổng.' },
  { id: 'sql', title: 'Truy vấn dữ liệu bằng SQL', subtitle: 'Lấy đúng dữ liệu, tổng hợp đúng cấp độ', language: 'sql',
    groups: [
      { title: 'Ngôn ngữ truy vấn', topics: [
        { title: 'SELECT · WHERE · ORDER BY', detail: 'Chọn cột cần dùng, lọc đúng phạm vi và sắp xếp kết quả. Hiểu NULL khác 0 hoặc chuỗi rỗng và dùng IS NULL khi cần.', content: { course: 'theory/sql', lesson: 'select' } },
        { title: 'GROUP BY · HAVING', detail: 'Tổng hợp theo cấp độ cần báo cáo. WHERE lọc dòng trước tổng hợp; HAVING lọc các nhóm sau tổng hợp.', content: { course: 'theory/sql', lesson: 'sql-having' } },
        { title: 'JOIN & quan hệ bảng', detail: 'Hiểu quan hệ một-một và một-nhiều. Sau JOIN, kiểm tra số dòng, khóa duy nhất và tổng tiền để phát hiện nhân bản giao dịch.', content: { course: 'theory/sql', lesson: 'join' } },
      ] },
      { title: 'Truy vấn cho báo cáo', topics: [
        { title: 'CASE WHEN & xử lý ngày', detail: 'Phân nhóm theo quy tắc rõ ràng, tính theo tháng và xác định ranh giới thời gian. Cú pháp hàm ngày phụ thuộc hệ quản trị.', content: { course: 'theory/sql', lesson: 'sql-case' } },
        { title: 'CTE & truy vấn con', detail: 'Chia bài toán thành các bước có tên: lấy dữ liệu hợp lệ, tổng hợp và tính KPI. Kiểm tra kết quả trung gian ở mỗi bước.', content: { course: 'theory/sql', lesson: 'cte' } },
        { title: 'Window functions', detail: 'Dùng ROW_NUMBER, RANK, LAG và tổng lũy kế để phân tích trong nhóm mà vẫn giữ từng dòng. Chọn PARTITION BY và thứ tự rõ ràng.', content: { course: 'theory/sql-advanced', lesson: 'sql-da-advanced-01-01' } },
      ] },
    ], outcome: 'Viết được truy vấn KPI nhiều bảng và giải thích vì sao kết quả không bị đếm trùng.', exercise: 'Tạo bảng doanh thu tháng, số đơn và AOV. Dùng LAG để so tháng trước; kiểm tra tháng thiếu dữ liệu trước khi diễn giải.' },
  { id: 'quality', title: 'Làm sạch & kiểm chứng', subtitle: 'Biến một bảng dữ liệu thành nguồn đáng dùng', language: 'google-sheets',
    groups: [
      { title: 'Chất lượng dữ liệu', topics: [
        { title: 'Giá trị thiếu & lỗi định dạng', detail: 'Phân biệt chưa biết, không áp dụng và bằng 0. Chuẩn hóa kiểu dữ liệu trên cột phụ, giữ lại giá trị gốc để truy vết.', content: { course: 'theory/python-data-analyst', lesson: 'py-da-basic-05-01' } },
        { title: 'Bản ghi trùng & khóa', detail: 'Xác định điều gì làm một bản ghi duy nhất, rồi mới chọn quy tắc xử lý trùng. Hai dòng giống mã có thể là hai sản phẩm hợp lệ của một đơn.', content: { course: 'theory/python-data-analyst', lesson: 'py-da-basic-05-03' } },
        { title: 'Ngoại lệ & đối soát', detail: 'Điểm quá lớn cần được xem lại, không tự động xóa. Ghi số dòng, số khóa và tổng tiền trước, sau mỗi thay đổi.', content: { course: 'theory/python-data-analyst', lesson: 'py-da-basic-07-03' } },
      ] },
      { title: 'Quy trình có thể lặp lại', topics: [
        { title: 'Raw → Clean → Analysis', detail: 'Giữ bản xuất gốc, tách lớp chuẩn hóa và lớp tính toán. Tránh sửa tay trực tiếp trên dữ liệu nguồn khi cần chạy lại báo cáo.', content: { course: 'theory/python-data-analyst', lesson: 'py-da-basic-01-02' } },
        { title: 'CSV · database · API', detail: 'Kiểm tra cách mã hóa, phân cách cột, phân trang và thời điểm cập nhật. Với API, cần quyền truy cập và theo dõi lỗi tải thiếu.', content: { course: 'theory/python-data-analyst-advanced', lesson: 'py-da-advanced-03-03' } },
        { title: 'Từ điển dữ liệu', detail: 'Lưu ý nghĩa từng trường, đơn vị, khóa, giá trị trạng thái và người phụ trách. Ghi lại giả định để người khác có thể kiểm chứng.', content: null },
      ] },
    ], outcome: 'Có bộ kiểm tra dữ liệu và quy trình làm sạch có thể chạy lại.', exercise: 'Tạo một bảng có số dạng text, mã trùng và giá bị thiếu. Ghi cách xử lý từng lỗi và chứng minh phần thay đổi bằng bảng đối soát.' },
  { id: 'statistics', title: 'Thống kê & suy luận', subtitle: 'Đọc biến động, hiểu giới hạn của kết luận', language: 'statistics',
    groups: [
      { title: 'Mô tả dữ liệu', topics: [
        { title: 'Mean · median · percentile', detail: 'Đọc trung bình cùng trung vị và các phân vị. Một số giá trị lớn có thể kéo mean lên trong khi phần lớn quan sát không đổi.', content: { course: 'theory/statistics', lesson: 'statistics-04' } },
        { title: 'Phân phối & độ phân tán', detail: 'Dùng histogram, phương sai và độ lệch chuẩn để hiểu hình dạng và độ biến động. Ghi rõ tập quan sát và đơn vị.', content: { course: 'theory/statistics', lesson: 'statistics-05' } },
        { title: 'Mẫu & thiên lệch', detail: 'Một mẫu lớn vẫn có thể lệch nếu bỏ sót một nhóm người. Kiểm tra cách lấy mẫu và phạm vi có thể khái quát.', content: { course: 'theory/statistics', lesson: 'statistics-02' } },
      ] },
      { title: 'Suy luận thận trọng', topics: [
        { title: 'Khoảng tin cậy & kiểm định', detail: 'Đọc ước lượng cùng độ bất định, giả định và cỡ mẫu. P-value không phải xác suất giả thuyết đúng và không cho biết mức độ quan trọng của hiệu ứng.', content: { course: 'theory/statistics', lesson: 'statistics-11' } },
        { title: 'Tương quan & hồi quy', detail: 'Quan sát mối liên hệ, residual và phạm vi dữ liệu. Mối liên hệ không tự chứng minh nhân quả; tránh ngoại suy quá xa dữ liệu đã có.', content: { course: 'theory/statistics', lesson: 'statistics-15' } },
        { title: 'A/B test & effect size', detail: 'Chốt chỉ số, đơn vị phân nhóm, cỡ mẫu và kế hoạch dừng trước khi chạy. Đọc độ lớn tác động cùng khoảng tin cậy, không chỉ ngưỡng p-value.', content: { course: 'theory/statistics', lesson: 'statistics-14' } },
      ] },
    ], outcome: 'Diễn giải được kết quả phân tích cùng giả định và độ bất định.', exercise: 'So mean và median của một nhóm giao dịch có đơn lớn. Viết điều có thể kết luận và điều cần thêm dữ liệu để xác minh.' },
  { id: 'python', title: 'Python cho phân tích', subtitle: 'Tự động hóa khi thao tác bắt đầu lặp lại', language: 'python',
    groups: [
      { title: 'Lập trình & xử lý bảng', topics: [
        { title: 'Biến · điều kiện · hàm', detail: 'Học kiểu dữ liệu, list, dictionary, vòng lặp và hàm để chia một quy trình thành các bước nhỏ có thể kiểm tra.', content: { course: 'theory/python', lesson: 'py-zero-02-01' } },
        { title: 'pandas & DataFrame', detail: 'Đọc CSV, kiểm tra dtype, lọc dòng, tạo cột và groupby. Kiểm tra missing values trước khi tính toán.', content: { course: 'theory/python-data-analyst', lesson: 'py-da-basic-03-01' } },
        { title: 'merge & reshape', detail: 'Kết hợp bảng theo khóa, dùng pivot hoặc melt khi đổi cấu trúc. Kiểm tra số dòng và kiểu quan hệ trước, sau merge.', content: { course: 'theory/python-data-analyst-intermediate', lesson: 'py-da-intermediate-03-02' } },
      ] },
      { title: 'Phân tích có thể chạy lại', topics: [
        { title: 'EDA & trực quan hóa', detail: 'Khám phá số dòng, phân phối, các nhóm và mối liên hệ. Chọn biểu đồ để kiểm tra một câu hỏi cụ thể, không chỉ vẽ mọi cột.', content: { course: 'theory/python-data-analyst', lesson: 'py-da-basic-08-01' } },
        { title: 'Notebook & script', detail: 'Dùng notebook để khám phá và ghi diễn giải; đưa những bước ổn định vào hàm hoặc script. Chạy lại từ đầu để kiểm tra phụ thuộc ẩn.', content: null },
        { title: 'Kiểm tra & xuất kết quả', detail: 'Kiểm tra khóa, tổng tiền và kiểu dữ liệu, ghi lỗi rõ ràng rồi xuất bảng kết quả. Lưu cấu hình và tránh để mật khẩu trong mã.', content: { course: 'theory/python-data-analyst-advanced', lesson: 'py-da-advanced-08-04' } },
      ] },
    ], outcome: 'Chạy lại được một quy trình từ CSV đến bảng KPI bằng Python.', exercise: 'Dùng pandas làm lại báo cáo tháng từng tính bằng SQL hoặc Sheets. So sánh các tổng và giải thích mọi chênh lệch.' },
  { id: 'dashboard', title: 'Dashboard & kể chuyện', subtitle: 'Giúp người đọc hiểu và hành động', language: 'power-bi',
    groups: [
      { title: 'Power BI & mô hình', topics: [
        { title: 'Power Query & data model', detail: 'Chuẩn hóa nguồn, phân biệt bảng sự kiện và danh mục, thiết lập quan hệ đúng khóa. Kiểm tra khả năng lọc và cấp độ chi tiết.', content: { course: 'certification/power-bi', lesson: 'star-schema' } },
        { title: 'Measures & DAX', detail: 'Định nghĩa các phép đo theo KPI nghiệp vụ; kiểm tra ngữ cảnh lọc ở từng biểu đồ. Phân biệt measure với calculated column.', content: { course: 'certification/power-bi', lesson: 'dax-fundamentals' } },
        { title: 'Bộ lọc & cập nhật', detail: 'Thiết kế bộ lọc thời gian, phân quyền và quy trình refresh phù hợp. Hiển thị kỳ báo cáo và thời điểm dữ liệu được cập nhật.', content: { course: 'certification/power-bi', lesson: 'refresh' } },
      ] },
      { title: 'Thiết kế & truyền đạt', topics: [
        { title: 'Cột · đường · scatter', detail: 'Cột để so sánh danh mục, đường để theo dõi thời gian và scatter để xem mối liên hệ. Mỗi biểu đồ cần đơn vị và nhãn rõ ràng.', content: { course: 'certification/power-bi', lesson: 'report-design' } },
        { title: 'Phân cấp thị giác', detail: 'Đưa câu hỏi và KPI chính lên trước, dùng màu nhất quán và chừa khoảng thở. Giữ các trục so sánh trung thực, hạn chế trang trí không giúp đọc số.', content: { course: 'certification/power-bi', lesson: 'report-design' } },
        { title: 'Insight → hành động', detail: 'Nêu phát hiện, bằng chứng, giới hạn và bước tiếp theo. Phân biệt số liệu quan sát với giả thuyết về nguyên nhân.', content: { course: 'theory/data-driven', lesson: 'data-driven-16' } },
      ] },
    ], outcome: 'Tạo được dashboard trả lời câu hỏi cụ thể, có bộ lọc và phần diễn giải.', exercise: 'Thiết kế một trang gồm KPI, xu hướng và phân nhóm. Nhờ một người đọc thử và hỏi họ sẽ ra quyết định gì từ trang đó.' },
  { id: 'portfolio', title: 'Dự án & portfolio', subtitle: 'Kết nối các kỹ năng thành một sản phẩm hoàn chỉnh', language: 'da101',
    groups: [
      { title: 'Dự án từ đầu đến cuối', topics: [
        { title: 'Brief & dữ liệu hợp lệ', detail: 'Chọn một câu hỏi vừa sức và nguồn dữ liệu có quyền sử dụng. Viết mục tiêu, phạm vi, kỳ đo và tiêu chí hoàn thành.', content: { course: 'theory/da101', lesson: 'da101-05' } },
        { title: 'Phân tích & đối soát', detail: 'Lưu truy vấn, mã, bảng trung gian và các kiểm tra chất lượng. Người xem cần hiểu từ dữ liệu gốc đến kết luận như thế nào.', content: { course: 'certification/power-bi', lesson: 'case-study' } },
        { title: 'Báo cáo & đề xuất', detail: 'Trình bày 2-3 phát hiện có bằng chứng, các giới hạn và hành động đề xuất. Chỉ đề xuất điều mà dữ liệu thực sự hỗ trợ.', content: { course: 'theory/da101', lesson: 'da101-13' } },
      ] },
      { title: 'Chuẩn bị công việc', topics: [
        { title: 'README & tài liệu bàn giao', detail: 'Mô tả nguồn, cách chạy, định nghĩa KPI, kết quả và hạn chế. Dữ liệu nhạy cảm cần được loại bỏ hoặc thay bằng mẫu phù hợp.', content: null },
        { title: 'Trình bày case study', detail: 'Luyện kể câu chuyện: vấn đề, phương pháp, kiểm chứng, phát hiện và quyết định. Giải thích cả lựa chọn công cụ và những đánh đổi.', content: { course: 'theory/da101', lesson: 'da101-16' } },
        { title: 'Chứng chỉ theo mục tiêu', detail: 'Chọn chương trình dựa trên kỹ năng muốn chứng minh. Kết hợp việc học chứng chỉ với một dự án có thể giải thích và bảo vệ kết quả.', content: { course: 'certification/power-bi', lesson: 'exam-overview' } },
      ] },
    ], outcome: 'Có một case study có thể xem, chạy lại và trình bày trong phỏng vấn.', exercise: 'Hoàn thành một dự án nhỏ với README, dữ liệu mẫu được phép chia sẻ, mã phân tích và báo cáo một trang.' },
]
const topicPractice:Record<string,RoadmapResource>={
 'SELECT · WHERE · ORDER BY':{course:'practice/sql',lesson:'sql-basic-select-01'},
 'GROUP BY · HAVING':{course:'practice/sql',lesson:'sql-basic-group-having-01'},
 'JOIN & quan hệ bảng':{course:'practice/sql',lesson:'sql-basic-join-01'},
 'CASE WHEN & xử lý ngày':{course:'practice/sql',lesson:'sql-basic-case-null-01'},
 'CTE & truy vấn con':{course:'practice/sql-advanced',lesson:'sql-adv-cte-01'},
 'Window functions':{course:'practice/sql-advanced',lesson:'sql-adv-window-01'},
 'Biến · điều kiện · hàm':{course:'practice/python',lesson:'py-basic-print-variables-01'},
 'pandas & DataFrame':{course:'practice/python-data-analyst',lesson:'py-da-pandas-01'},
 'merge & reshape':{course:'practice/python-data-analyst',lesson:'py-da-merge-01'},
 'Giá trị thiếu & lỗi định dạng':{course:'practice/python-data-analyst',lesson:'py-da-cleaning-01'},
 'Bản ghi trùng & khóa':{course:'practice/python-data-analyst',lesson:'py-da-validation-02'},
}
export const roadmapStages:RoadmapStage[]=skillStages.map(stage=>{
 const learning=roadmapLearning[stage.id]
 return {...stage,learning,courses:[...new Set(learning.flatMap(p=>[...p.study,...p.practice].map(r=>r.course)))],groups:stage.groups.map(group=>({...group,topics:group.topics.map(topic=>({...topic,practice:topicPractice[topic.title]??(topic.content?.course==='theory/google-sheets'?{...topic.content,embedded:true}:undefined)}))}))}
})
export const roadmapExtensions = [
  {title:'Chứng chỉ SQL',text:'Nếu muốn luyện theo mục tiêu chứng chỉ, mở hướng dẫn HackerRank sau khi đã luyện SQL cơ bản hoặc nâng cao.',courses:['certification/hackerrank-sql','certification/hackerrank-sql-advanced']},
  { title: 'AI hỗ trợ công việc DA', text: 'Dùng AI hỗ trợ viết SQL, giải thích code và nháp báo cáo; luôn đối chiếu số liệu và bảo vệ dữ liệu.', courses:['theory/ai'] },
  { title: 'Analytics Engineering', text: 'Khi cần xây dựng dữ liệu dùng chung: tìm hiểu mô hình kho dữ liệu, kiểm thử và quy trình chuyển đổi có phiên bản. Bắt đầu với SQL nâng cao.', courses:['theory/sql-advanced'] },
  { title: 'Machine Learning ứng dụng', text: 'Khi bài toán cần dự đoán: học chia tập dữ liệu, baseline, đánh giá mô hình và tránh rò rỉ dữ liệu.', courses:['theory/machine-learning'] },
]
