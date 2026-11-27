const situations = ['Mới nhận đề bài', 'Gặp số liệu bất ngờ', 'Làm việc cùng nhóm']
const reflect = (...tendencies) => situations.map((situation, index) => ({ situation, tendency: tendencies[index] }))

export const personalityReflections = {
  'data-dashboard': reflect(
    'Bạn thích chốt nhóm cần quyết định việc gì trước khi mở bảng dữ liệu.',
    'Bạn xem con số mới có làm đổi thứ tự ưu tiên của cả nhóm không.',
    'Bạn làm rõ ai cần phần nào của báo cáo và khi nào cần có số.',
  ),
  'data-python': reflect(
    'Bạn thích mở một mẫu nhỏ và làm thử để biết đề bài vướng ở đâu.',
    'Bạn thường tính lại trên vài dòng dữ liệu trước khi đọc cả bảng.',
    'Bạn hay mang một bản thử lên bàn để mọi người góp ý trên thứ cụ thể.',
  ),
  'dream-cloud': reflect(
    'Bạn muốn nghe mỗi nhóm đang hiểu đề bài và cách đếm ra sao.',
    'Bạn hỏi người tạo và người dùng số liệu xem họ có đang nói về cùng một chỉ số không.',
    'Bạn thường giúp mọi người thống nhất tên gọi và cách tính trước khi so kết quả.',
  ),
  'data-story': reflect(
    'Bạn nghĩ sớm đến người sẽ đọc báo cáo và điều họ cần hiểu.',
    'Bạn hay tìm một ví dụ thật trong dữ liệu để giải thích con số lạ.',
    'Bạn thích dẫn từ phát hiện chính đến một ví dụ dễ hình dung.',
  ),
  'data-oracle': reflect(
    'Bạn muốn biết kết quả phân tích sẽ phục vụ quyết định nào.',
    'Bạn cân nhắc con số đó có thay đổi quyết định, hay chỉ khiến cách trình bày khác đi.',
    'Bạn hay đưa cuộc trao đổi về câu hỏi: số liệu này có ý nghĩa gì với việc nhóm đang cân nhắc?',
  ),
  'data-detective': reflect(
    'Bạn thường hỏi nhóm đang tin điều gì và bằng chứng nào ủng hộ nó.',
    'Bạn nghĩ đến vài cách giải thích, kể cả khả năng dữ liệu vừa đổi cách ghi nhận.',
    'Bạn hay đặt câu hỏi làm rõ một giả định mà cả nhóm đang vô tình xem là hiển nhiên.',
  ),
  'dream-dawn': reflect(
    'Bạn hỏi cả nhóm đang vướng ở đâu rồi chọn một câu hỏi chung để bắt đầu.',
    'Bạn thường chỉ ra điểm cần chú ý nhất để cả nhóm không bị ngợp bởi nhiều con số.',
    'Bạn tóm lại điều mọi người đã thống nhất và phần còn chưa rõ.',
  ),
  'dream-stars': reflect(
    'Bạn để ý có nguồn dữ liệu nào khác có thể giải thích cùng một vấn đề.',
    'Bạn hay nối con số lạ với một dấu hiệu từng thấy ở bảng khác.',
    'Bạn thường gợi ý ghép những manh mối mà mỗi người đang giữ riêng.',
  ),
  'data-sql': reflect(
    'Bạn kiểm tra một dòng đại diện cho điều gì và nhóm đang dùng nguồn nào.',
    'Bạn dò cách lọc và đếm trước khi kết luận số liệu thật sự đã đổi.',
    'Bạn thích ghi rõ cách tính để người khác có thể làm lại và đối chiếu.',
  ),
  'data-cleaner': reflect(
    'Bạn hay nhìn qua ô trống, dòng trùng hoặc định dạng lệch trước khi tính.',
    'Bạn lần ngược từng bước xử lý để tìm chỗ bắt đầu xuất hiện khác biệt.',
    'Bạn thường đưa một dòng dữ liệu cụ thể ra để mọi người cùng nhìn thấy lỗi.',
  ),
  'dream-memory': reflect(
    'Bạn muốn biết dữ liệu bắt đầu từ khi nào và có khoảng nào ghi thiếu.',
    'Bạn nhớ đến những lần hệ thống đổi cách ghi hoặc cửa hàng đổi cách vận hành.',
    'Bạn giúp người khác hiểu hai giai đoạn có đủ giống nhau để so sánh không.',
  ),
  'dream-tears': reflect(
    'Bạn để ý những nhóm nhỏ có thể bị che mất trong số tổng.',
    'Bạn thường nhìn từng ca hoặc từng nhóm để xem khác biệt tập trung ở đâu.',
    'Bạn hay nhắc đến những trường hợp mà kết luận chung chưa giải thích được.',
  ),
  'dream-moon': reflect(
    'Bạn thường chia đề bài thành vài câu hỏi nhỏ và sắp thứ tự tìm hiểu.',
    'Bạn xem từng yếu tố riêng để biết phần nào thay đổi và phần nào vẫn ổn.',
    'Bạn hay trình bày từng bước đi đến kết luận để người khác dễ theo dõi.',
  ),
  'data-excel': reflect(
    'Bạn thích xem cùng một chỉ số theo vài góc, chẳng hạn khu vực và khung giờ.',
    'Bạn so lại bằng cách chia nhóm khác để xem dấu hiệu đó có còn hiện ra không.',
    'Bạn thường đem hai góc nhìn đặt cạnh nhau để mọi người thấy mỗi góc giải thích được gì.',
  ),
  'dream-worries': reflect(
    'Bạn hỏi xem ngoài bảng số liệu đang có chuyện gì đáng chú ý.',
    'Bạn nghĩ đến kỳ nghỉ, thay đổi ở cửa hàng hoặc thói quen của khách để hiểu con số.',
    'Bạn thường kể bối cảnh cùng kết quả để người nghe biết đoạn nào có thể so với nhau.',
  ),
  'dream-wish': reflect(
    'Bạn thích bắt đầu từ một điều khiến người dùng thấy bất tiện hoặc tò mò.',
    'Bạn hay hỏi con số đó phản ánh điều gì trong trải nghiệm thật của người dùng.',
    'Bạn diễn đạt phát hiện bằng một tình huống cụ thể để mọi người hình dung được tác động.',
  ),
}
