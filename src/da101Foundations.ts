type Foundation = {title:string;intro:string;knowledge:string[];contrastTitle:string;contrast:string[];scope:string}
const lessons:Foundation[] = [
 {
 title:'Phân tích dữ liệu bắt đầu từ câu hỏi cần trả lời',
 intro:'Hiểu phân tích dữ liệu là gì, cách số liệu hỗ trợ quyết định và vì sao một ví dụ chưa đủ để tạo thành quy tắc chung.',
 knowledge:[
 'Phân tích dữ liệu là quá trình dùng thông tin đã ghi nhận để trả lời một câu hỏi. Dữ liệu có thể là đơn hàng, thời gian giao, lượt sử dụng sản phẩm hoặc phản hồi khách. Công việc gồm xác định câu hỏi, kiểm tra dữ liệu, tìm những khác biệt có ý nghĩa và giải thích kết quả trong đúng bối cảnh. Vẽ biểu đồ hay viết truy vấn là phương tiện trong quá trình đó.',
 'Có những câu hỏi chỉ cần mô tả: bán được bao nhiêu, nhóm nào giảm. Câu hỏi “vì sao” cần thêm bằng chứng về các khả năng giải thích. Dự báo cần giả định về tương lai và có sai số. Đề xuất hành động còn cần xem chi phí, nguồn lực và mục tiêu. Không nên dùng một bảng mô tả để trả lời thay cả bốn loại câu hỏi.'
 ],
 contrastTitle:'Nếu doanh thu giảm nhưng lợi nhuận tăng thì sao?',
 contrast:[
 'Xét một cửa hàng khác: doanh thu từ 100 xuống 90 triệu, nhưng chi phí liên quan từ 90 xuống 70 triệu. Theo mô hình đơn giản chỉ gồm các khoản này, lợi nhuận tăng từ 10 lên 20 triệu. Cửa hàng chủ động dừng nhóm hàng doanh thu cao nhưng ít lãi. Nếu mục tiêu là lợi nhuận, việc doanh thu giảm chưa đủ để kết luận hoạt động xấu đi.',
 'Còn nếu doanh nghiệp cần giữ quy mô khách mới để mở thị trường, mức giảm có thể đáng lo theo một cách khác. Cùng một hướng biến động, quyết định phụ thuộc mục tiêu. Bởi vậy, từ case Web giảm ở trên chỉ rút ra được cách khoanh vùng vấn đề; không thể suy thành “doanh thu giảm thì luôn kiểm tra website trước”.'
 ],scope:'Điều có thể áp dụng rộng hơn là bắt đầu từ câu hỏi và mục tiêu, chọn dữ liệu phù hợp rồi tách điều đã đo được khỏi điều còn cần giải thích. Chỉ số tăng hay giảm chưa tự quyết định hành động.'
 },
 {
 title:'Nghề phân tích là tạo ra câu trả lời có thể sử dụng',
 intro:'Tìm hiểu các đầu việc của người phân tích, cách chọn đầu ra và vì sao một lịch làm việc không đại diện cho mọi vị trí.',
 knowledge:[
 'Một yêu cầu phân tích thường có người sử dụng kết quả và một quyết định cần hỗ trợ. Người phân tích làm rõ hai điều đó, kiểm tra nguồn, xử lý dữ liệu và trao đổi phát hiện. Đầu ra có thể là một bảng ngắn, một báo cáo định kỳ, một dashboard hoặc một phân tích sâu. Không phải yêu cầu nào cũng cần một sản phẩm trực quan mới.',
 'Độ sâu của câu trả lời phụ thuộc thời hạn, mức ảnh hưởng và bằng chứng sẵn có. Phân tích trong vài giờ có thể chỉ khoanh vùng được nơi cần kiểm tra; quyết định đầu tư lớn thường đòi hỏi thêm kiểm chứng. Điều cần giữ là trình bày rõ phần nào đã xác nhận, phần nào còn tạm thời và ai sẽ dùng kết quả để làm gì.'
 ],
 contrastTitle:'Một báo cáo định kỳ khác yêu cầu điều tra đột xuất thế nào?',
 contrast:[
 'Nếu nhóm vận hành cần danh sách đơn giao trễ mỗi sáng, công việc chủ yếu là thống nhất tiêu chí, bảo đảm dữ liệu cập nhật và đưa đúng danh sách cho người xử lý. Không cần mỗi ngày viết lại một câu chuyện vì sao toàn bộ doanh thu biến động. Giá trị nằm ở tính đúng giờ và khả năng dùng danh sách để làm việc.',
 'Ngược lại, khi một chỉ số bất ngờ giảm, một báo cáo cố định có thể chưa đủ. Dừa phải đặt thêm câu hỏi, chia nhóm và phối hợp điều tra. Hai loại công việc dùng chung nền tảng kiểm tra dữ liệu nhưng khác cách tổ chức thời gian và đầu ra; lịch 9 giờ đến 16 giờ trong ví dụ chỉ minh họa một yêu cầu cụ thể.'
 ],scope:'Để hiểu một công việc phân tích, hãy xem người nhận cần quyết định gì và đầu ra nào giúp họ thực hiện. Không đánh giá mức độ hoàn thành chỉ bằng số biểu đồ, số dòng SQL hoặc thời gian ngồi xử lý file.'
 },
 {
 title:'Các vai trò khác nhau ở trách nhiệm và đầu ra',
 intro:'Phân biệt vai trò trong ngành dữ liệu qua phần việc họ chịu trách nhiệm, thay vì học thuộc tên chức danh.',
 knowledge:[
 'Data Engineer thường phụ trách đưa dữ liệu từ nguồn tới nơi sử dụng, theo dõi việc cập nhật và độ tin cậy của luồng xử lý. Data Analyst dùng dữ liệu để trả lời câu hỏi và theo dõi hoạt động. Business Analyst làm rõ nhu cầu, quy trình và yêu cầu thay đổi của nghiệp vụ; công việc có thể bao gồm dữ liệu nhưng không đồng nghĩa với chỉ phân tích bảng số.',
 'Data Scientist thường dùng thống kê, lập trình và mô hình để giải những bài toán như dự báo hoặc phân loại. Ranh giới này không tuyệt đối: tùy công ty, một người có thể kiêm nhiều phần, hoặc từng phần có đội riêng. Cách phân biệt hữu ích là hỏi đầu vào của công việc là gì, đầu ra cần bàn giao là gì và ai chịu trách nhiệm khi đầu ra có vấn đề.'
 ],
 contrastTitle:'Nếu công ty nhỏ chỉ có một người làm data?',
 contrast:[
 'Một người có thể vừa lấy dữ liệu đơn hàng bằng lịch chạy tự động, vừa tính chỉ số và viết báo cáo. Khi lịch chạy hỏng, người đó đang xử lý phần cung cấp dữ liệu; khi giải thích tỷ lệ mua giảm, họ đang làm phần phân tích. Cùng một người thực hiện không khiến hai trách nhiệm trở thành một.',
 'Vì vậy, JD ghi “Data Analyst” nhưng yêu cầu vận hành hệ thống đồng bộ cần được đọc khác với JD tập trung nghiên cứu hành vi khách hàng. Người mới nên tìm hiểu nhiệm vụ, người phối hợp và đầu ra thực tế trước khi lựa chọn lộ trình kỹ năng. Bốn vai trò trong case là cách nhìn để trao đổi, không phải sơ đồ bắt buộc cho mọi doanh nghiệp.'
 ],scope:'Dùng vai trò để làm rõ trách nhiệm và bàn giao. Tên chức danh là thông tin định hướng; không đủ để suy ra toàn bộ công việc hoặc xếp mức độ quan trọng giữa các vị trí.'
 },
 {
 title:'Tư duy phân tích là kiểm tra cách hình thành một nhận định',
 intro:'Tập phân biệt con số quan sát được, cách so sánh và nhận định mà con số đó thực sự hỗ trợ.',
 knowledge:[
 'Một nhận định thường có ba phần: điều được quan sát, mốc dùng để so và cách diễn giải. “Doanh thu 120 triệu” là một số đo; “tăng 20%” đã cần một mốc; “chiến dịch hiệu quả” còn cần tiêu chí và bằng chứng về tác động. Khi đọc báo cáo, hãy thử xác định ba phần này trước khi đồng ý với nhận định.',
 'So sánh có ý nghĩa khi các nhóm hoặc thời kỳ đủ tương đồng với câu hỏi đang hỏi. Cùng số ngày, cách tính và phạm vi là các kiểm tra cơ bản, nhưng không bảo đảm mọi điều kiện khác giống nhau. Chia theo ngày, theo khách hay theo giờ công là các cách đổi góc nhìn; chọn cách nào phải gắn với điều muốn đánh giá.'
 ],
 contrastTitle:'Nếu số ngày bằng nhau nhưng điều kiện bán khác nhau?',
 contrast:[
 'Hai kỳ đều 30 ngày, kỳ trước thu 100 triệu và kỳ sau thu 120 triệu. Lúc này không còn vấn đề chênh lệch độ dài, nhưng nếu kỳ sau có một đợt lễ lớn thì vẫn chưa thể nói chiến dịch đã tạo toàn bộ 20 triệu tăng thêm. Cần xem lịch bán, giá, nguồn khách và các hoạt động khác.',
 'Ngược lại, nếu câu hỏi chỉ là tháng này có đủ tiền thu để đáp ứng một khoản chi hay không, tổng tiền có thể là thông tin cần dùng trước, còn bình quân theo ngày không thay thế được nó. Không có một phép chuẩn hóa luôn tốt hơn; có phép đo phù hợp hoặc chưa phù hợp với câu hỏi.'
 ],scope:'Trước một nhận định, kiểm tra mốc so sánh và giả định ngầm. Nếu thay mốc hoặc phạm vi mà cách diễn giải đổi, cần đưa điều kiện đó vào báo cáo thay vì chỉ giữ một kết luận thuận tai.'
 },
 {
 title:'Câu hỏi phân tích cần có đối tượng, cách đo và thời gian',
 intro:'Biến yêu cầu chung thành câu hỏi đo được mà vẫn giữ đúng quyết định kinh doanh cần hỗ trợ.',
 knowledge:[
 'Một câu hỏi phân tích đủ rõ thường xác định ai hoặc cái gì được xem, đo kết quả nào, trong khoảng thời gian nào và dùng kết quả để quyết định việc gì. Ví dụ “khách có quay lại không” chưa nói quay lại truy cập hay quay lại mua, đếm người hay đếm lần, theo dõi trong bao lâu. Mỗi lựa chọn dẫn tới dữ liệu và phép tính khác nhau.',
 'Định nghĩa nên được chốt với người sử dụng kết quả, không chỉ do người phân tích tự chọn vì dữ liệu dễ lấy. Có khi câu hỏi mong muốn chưa trả lời được từ nguồn hiện có. Khi đó cần nói rõ điều đo được thay thế khác với điều muốn biết ở đâu, thay vì đổi câu hỏi âm thầm.'
 ],
 contrastTitle:'Quay lại ứng dụng có giống mua lại không?',
 contrast:[
 'Trong 100 khách mua lần đầu, giả sử 60 người mở lại ứng dụng trong 30 ngày nhưng chỉ 20 người mua thêm. Tỷ lệ quay lại mở ứng dụng là 60%, còn tỷ lệ khách mua lại là 20%. Không có con số nào tự sai; chúng đo hai hành vi khác nhau và phục vụ hai quyết định khác nhau.',
 'Nếu đang đánh giá nhu cầu chăm sóc để tăng mua lại, dùng tỷ lệ mở ứng dụng làm kết quả cuối có thể đánh giá quá cao thành công. Nhưng với mục tiêu khách tiếp tục đọc nội dung, mở lại có thể là bước liên quan nếu được định nghĩa đúng. Phải quay về mục tiêu trước khi chọn sự kiện thuận tiện để đếm.'
 ],scope:'Trước khi lấy dữ liệu, hãy viết câu hỏi sao cho người khác nhận ra đối tượng, hành vi, đơn vị đếm và thời gian theo dõi. Nếu chưa thống nhất những điều này, chưa có cơ sở cho một tỷ lệ duy nhất.'
 },
 {
 title:'Chỉ số là một cách đo, chưa phải một đánh giá',
 intro:'Hiểu số đếm, tổng tiền, tỷ lệ và bình quân, cùng cách đọc nhiều chỉ số để tránh đánh giá từ một con số.',
 knowledge:[
 'Chỉ số là đại lượng có định nghĩa đo lường. Số đơn là một số đếm; doanh thu là tổng tiền theo quy tắc ghi nhận; tỷ lệ mua đặt số đơn cạnh số lượt có cơ hội mua; giá trị đơn bình quân chia tổng tiền cho số đơn. Mỗi loại giữ lại một phần thông tin và bỏ bớt phần khác.',
 'Để dùng được một chỉ số, cần biết tử số, mẫu số nếu có, đơn vị, kỳ quan sát và trường hợp bị loại. KPI là chỉ số được chọn để theo dõi một mục tiêu cụ thể, thường đi cùng mốc đánh giá và người phụ trách. Một chỉ số không tự trở thành KPI chỉ vì xuất hiện trên dashboard.'
 ],
 contrastTitle:'Tỷ lệ mua tăng mà số đơn vẫn giảm được không?',
 contrast:[
 'Có. Một kênh từ 1.000 lượt, 50 đơn chuyển sang 400 lượt, 40 đơn. Tỷ lệ mua tăng từ 5% lên 10% nhưng số đơn giảm từ 50 xuống 40. Nếu chỉ báo tỷ lệ, sếp có thể tưởng quy mô bán hàng đang tăng trong khi lượng khách vào đã giảm nhiều.',
 'Ngược lại, số đơn tăng có thể đi cùng tiền mỗi đơn giảm hoặc chi phí thu hút tăng. Muốn đánh giá tăng trưởng có ích, phải xem chỉ số phù hợp với mục tiêu và các chỉ số liên quan. Case hai kênh có cùng doanh thu cho thấy vai trò của phép phân rã, không chứng minh kênh có tỷ lệ cao hơn luôn nên được ưu tiên.'
 ],scope:'Dùng chỉ số để mô tả một khía cạnh rõ ràng, rồi đọc cùng quy mô và bối cảnh. Trước khi gọi một kết quả là tốt, cần biết mục tiêu, chi phí và điều kiện so sánh.'
 },
 {
 title:'Giải thích biến động khác với xác nhận nguyên nhân',
 intro:'Học cách tách một mức thay đổi thành các phần, lập giả thuyết và tìm bằng chứng phân biệt chúng.',
 knowledge:[
 'Phân rã là biểu diễn một tổng hoặc chỉ số bằng các phần có quan hệ rõ ràng, như doanh thu bằng số đơn nhân tiền bình quân mỗi đơn. Nó giúp xác định thành phần nào thay đổi và kiểm tra chênh lệch về số học. Bước này không tự cho biết cơ chế khiến thành phần đó thay đổi.',
 'Giả thuyết là một lời giải thích có thể kiểm tra. Để điều tra, cần hỏi nếu giả thuyết đúng thì sẽ nhìn thấy bằng chứng gì, và có khả năng nào khác tạo dấu hiệu tương tự không. Hai việc cùng xảy ra hoặc một chỉ số đổi sau một lần cập nhật mới là lý do để kiểm tra, chưa đủ xác nhận quan hệ nhân quả.'
 ],
 contrastTitle:'Nếu tỷ lệ mua giảm vì cơ cấu khách thay đổi?',
 contrast:[
 'Giả sử nhóm khách quen luôn mua với tỷ lệ 10%, khách mới luôn mua với tỷ lệ 2%. Kỳ trước hai nhóm đều có 500 lượt: có 50 + 10 = 60 đơn, tỷ lệ chung 6%. Kỳ sau khách quen có 200 lượt và khách mới có 800 lượt: có 20 + 16 = 36 đơn, tỷ lệ chung 3,6%. Tổng lượt vẫn 1.000 và tỷ lệ từng nhóm không đổi.',
 'Tỷ lệ chung giảm trong ví dụ này do cơ cấu khách đổi, dù không có bằng chứng về lỗi giao diện. Vì vậy, điều tra case Web cần xem cả chất lượng và cơ cấu khách, không chỉ nhật ký lỗi. Lỗi được tái hiện là bằng chứng hữu ích, nhưng vẫn cần đo phạm vi ảnh hưởng trước khi quy toàn bộ mức giảm cho nó.'
 ],scope:'Dùng phân rã để khoanh vùng và giả thuyết để tổ chức kiểm tra. Chỉ kết luận về nguyên nhân ở mức bằng chứng cho phép; số học giải thích một chênh lệch không thay thế được kiểm chứng cơ chế.'
 },
 {
 title:'Bảng dữ liệu mô tả đối tượng và quan hệ giữa các đối tượng',
 intro:'Làm quen với dòng, cột, mã định danh và quan hệ giữa các bảng trước khi gộp thông tin.',
 knowledge:[
 'Một bảng thường có các cột mô tả thuộc tính và các dòng biểu diễn một loại đối tượng hoặc sự kiện. Bảng khách có thể có một dòng cho mỗi khách, bảng đơn một dòng cho mỗi đơn. Mã định danh dùng để phân biệt đối tượng; tên thường không đủ duy nhất và có thể thay đổi.',
 'Các bảng liên hệ qua mã tham chiếu, chẳng hạn đơn mang mã khách đặt đơn. Nhưng một mã có thể xuất hiện nhiều lần tùy ý nghĩa bảng: một khách có nhiều đơn là bình thường; bảng thông tin khách được kỳ vọng một dòng cho mỗi khách lại cần kiểm tra tính duy nhất. Nối bảng phải dựa vào quan hệ và ý nghĩa dòng, không chỉ cột trùng tên.'
 ],
 contrastTitle:'Nếu một khách có nhiều dòng địa chỉ?',
 contrast:[
 'K01 có hai địa chỉ lưu trong bảng địa chỉ, và có hai đơn tổng 500.000 đồng. Nối từng đơn với mọi địa chỉ của K01 sẽ tạo bốn dòng. Nếu cộng tiền ở kết quả đó, tổng thành một triệu dù dữ liệu nguồn không có đơn nào bị ghi lặp.',
 'Đây không nhất thiết là lỗi của bảng địa chỉ: bảng đó có một dòng cho mỗi địa chỉ, không phải mỗi khách. Muốn biết nơi giao thực tế, cần nối theo mã địa chỉ trên đơn hoặc quy tắc tương ứng. Muốn chỉ xem tên khách, nên dùng bảng có cấp độ phù hợp. Thay mục đích gộp thông tin có thể làm cách nối thay đổi.'
 ],scope:'Trước khi gộp bảng, xác định mỗi dòng và mỗi mã đại diện cho gì, một dòng có thể khớp bao nhiêu dòng ở bảng kia. Sau nối, đối chiếu số dòng và tổng ở đúng cấp cần phân tích.'
 },
 {
 title:'Cấp độ dữ liệu quyết định cách đếm và cách cộng',
 intro:'Hiểu vì sao một bảng không có sẵn một phép tổng hợp đúng cho mọi câu hỏi.',
 knowledge:[
 'Cấp độ dữ liệu là điều một dòng đại diện: một khách, một đơn, một sản phẩm trong đơn hoặc một ngày theo kênh. Hai bảng đều có mã đơn nhưng có thể có cấp độ khác nhau. Đếm dòng chỉ cho số đối tượng nếu đúng một dòng cho mỗi đối tượng trong phạm vi đã chọn.',
 'Khi tổng hợp, cần chọn đại lượng cộng được ở cấp hiện tại. Tiền của từng dòng sản phẩm có thể cộng thành tiền hàng; tổng tiền cả đơn lặp trên mỗi dòng không thể cộng trực tiếp. Tỷ lệ và bình quân cũng không cộng như số tiền: thường cần quay về tổng tử số và tổng mẫu số trước khi tính lại.'
 ],
 contrastTitle:'Nếu câu hỏi đổi từ số đơn sang số sản phẩm?',
 contrast:[
 'Một đơn gồm hai dòng: dòng áo có số lượng 3 và dòng mũ có số lượng 1. Đếm mã đơn duy nhất cho một đơn, đếm dòng cho hai dòng hàng, còn tổng số lượng là bốn sản phẩm. Cả ba kết quả đều có thể đúng, nhưng mỗi kết quả trả lời một câu hỏi khác.',
 'Nếu muốn biết bao nhiêu khách đã mua, mã đơn cũng chưa đủ: cần mã khách và quy tắc xử lý khách không đăng nhập. Vì vậy, không có thao tác “xóa trùng” chung cho mọi mục tiêu. Trước mỗi phép đếm cần nói rõ đang đếm loại đối tượng nào.'
 ],scope:'Hãy viết được một câu “mỗi dòng là…” trước khi tính. Chọn mã để đếm và cột để cộng theo câu hỏi; kiểm tra cách tổng hợp lại mỗi khi chuyển sang một cấp độ khác.'
 },
 {
 title:'Chất lượng dữ liệu là mức phù hợp để trả lời câu hỏi',
 intro:'Phân biệt thiếu, trùng, không hợp lệ và không nhất quán, cùng cách xử lý mà không tạo ra sự chắc chắn giả.',
 knowledge:[
 'Dữ liệu có thể thiếu ngày, lặp giao dịch, dùng sai đơn vị hoặc không khớp giữa hai nguồn. Đây là các dạng vấn đề khác nhau, cần cách kiểm tra khác nhau. Một bảng không có ô trống vẫn có thể sai phạm vi, ghi tiền theo đơn vị khác hoặc chưa cập nhật đủ.',
 'Làm sạch không đơn giản là xóa các dòng lạ. Cần hiểu nguồn tạo dữ liệu, quy tắc nghiệp vụ và ảnh hưởng của lỗi đến câu hỏi. Giữ bản gốc, ghi cách xử lý và đối chiếu kết quả giúp người khác kiểm tra lại. Khi chưa xác nhận được một phần, có thể trình bày phần đã chắc và phần đang chờ thay vì ép thành một tổng duy nhất.'
 ],
 contrastTitle:'Hai dòng cùng mã có luôn là dữ liệu trùng?',
 contrast:[
 'Trong bảng lịch sử, một đơn có thể có hai dòng: 9 giờ “chờ thanh toán”, 10 giờ “đã thanh toán”. Hai dòng cùng mã mô tả hai thời điểm hợp lệ. Muốn tính trạng thái mới nhất, cần chọn bản cập nhật phù hợp; muốn nghiên cứu thời gian xử lý, lại cần cả hai dòng.',
 'Nếu xóa một dòng tùy ý, báo cáo có thể giữ trạng thái cũ hoặc làm mất thông tin về quá trình. Khác với bản xuất lặp hoàn toàn trong case, đây là vấn đề hiểu cấu trúc bảng. Cùng dấu hiệu “mã lặp” nhưng cách xử lý phụ thuộc ý nghĩa và mục đích sử dụng.'
 ],scope:'Kiểm tra chất lượng theo câu hỏi và cách nguồn ghi nhận. Không coi mọi ô trống là 0, mọi mã lặp là lỗi hoặc mọi giá trị lớn là cần xóa; mỗi thay đổi phải có căn cứ và có thể kiểm tra lại.'
 },
 {
 title:'Quy trình phân tích là các bước kiểm chứng có liên hệ',
 intro:'Hiểu mục đích từng chặng và cách quay lại bước trước khi dữ liệu chưa đủ hỗ trợ quyết định.',
 knowledge:[
 'Một quy trình thường gồm làm rõ câu hỏi, lấy và kiểm tra dữ liệu, khám phá và phân tích, trao đổi kết quả, rồi theo dõi hành động. Mỗi chặng tạo điều kiện cho chặng tiếp theo: định nghĩa chỉ số quyết định dữ liệu cần lấy, chất lượng dữ liệu quyết định phép so sánh nào đáng tin.',
 'Đây là một vòng có thể lặp, không phải đường thẳng phải đi hết một lần. Khám phá có thể lộ vấn đề nguồn; trao đổi với nghiệp vụ có thể làm rõ lại câu hỏi. Công việc cần để lại dấu vết về phạm vi, cách tính, giả định và phiên bản dữ liệu để khi thay đổi còn biết kết quả khác vì điều gì.'
 ],
 contrastTitle:'Nếu phát hiện lỗi dữ liệu sau khi đã làm xong biểu đồ?',
 contrast:[
 'Giả sử Dừa đã vẽ doanh thu theo ngày rồi nhận ra nguồn chỉ ghi một nửa đơn của tuần cuối. Lúc này, việc đúng là sửa hoặc giới hạn phạm vi phân tích và báo cho người nhận, không phải tiếp tục viết lý do doanh thu giảm vì đã tới hạn làm báo cáo.',
 'Một đầu ra tạm thời vẫn có thể hữu ích: báo số của các ngày đã đủ, đánh dấu phần chưa dùng được và hẹn thời điểm cập nhật. Với quyết định khó đảo ngược, có thể cần chờ thêm bằng chứng; với việc kiểm tra kỹ thuật, tín hiệu tạm thời có thể đủ để bắt đầu. Mức kiểm chứng phải gắn với quyết định.'
 ],scope:'Dùng quy trình để kiểm tra mình đã có đủ điều kiện cho bước tiếp theo chưa. Khi phát hiện bằng chứng mới, cập nhật cả phạm vi và kết luận, thay vì giữ một câu chuyện chỉ vì đã làm gần xong.'
 },
 {
 title:'Khám phá dữ liệu giúp hiểu những gì con số tổng đang che',
 intro:'Làm quen với phân bố, điểm bất thường và cách chia nhóm trước khi giải thích hoặc dùng kết quả để lập kế hoạch.',
 knowledge:[
 'Phân tích khám phá, thường gọi là EDA, là xem dữ liệu được tổ chức thế nào, giá trị trải từ đâu đến đâu, nhóm nào khác nhau và chỗ nào cần kiểm tra. Nó giúp nhận ra câu hỏi hoặc giả thuyết đáng theo đuổi. Một dấu hiệu tìm thấy trong quá trình khám phá chưa tự là kết luận đã được xác nhận.',
 'Trung bình lấy tổng chia số quan sát; trung vị là giá trị giữa sau khi sắp xếp, hoặc trung bình hai giá trị giữa nếu số quan sát chẵn. Trung bình nhạy với giá trị rất lớn hoặc nhỏ; trung vị thể hiện vị trí giữa nhưng không giữ thông tin về tổng. Nên chọn cách tóm tắt theo câu hỏi và xem thêm dữ liệu chi tiết khi cần.'
 ],
 contrastTitle:'Nếu cùng mức trung bình nhưng dữ liệu phân tán khác nhau?',
 contrast:[
 'Nhóm A có ba đơn 100, 100, 100 nghìn; nhóm B có ba đơn 10, 100, 190 nghìn. Cả hai cùng trung bình 100 nghìn và cùng trung vị 100 nghìn, nhưng B có giá trị biến động lớn hơn nhiều. Chỉ dùng hai số tóm tắt đó vẫn bỏ lỡ đặc điểm quan trọng.',
 'Nếu cần chuẩn bị hạn mức xử lý cho từng đơn, các giá trị lớn và độ biến động đáng quan tâm. Nếu chỉ đối chiếu tổng doanh thu, tổng tiền có vai trò khác. Case đơn mua sỉ cho thấy trung bình có thể bị kéo lên; ví dụ này cho thấy thêm rằng không có một cặp số tóm tắt nào thay được mọi góc nhìn.'
 ],scope:'Khám phá để hiểu cấu trúc và nhận ra điều cần kiểm tra. Xem cả số quan sát, phạm vi và cách chia nhóm trước khi chọn một con số đại diện hoặc coi điểm khác thường là lỗi.'
 },
 {
 title:'Quan sát, phát hiện và đề xuất là ba bước lập luận khác nhau',
 intro:'Đi từ điều đã đo được đến điều đáng quan tâm, rồi xây đề xuất có căn cứ và có người thực hiện.',
 knowledge:[
 'Quan sát kể điều nhìn thấy trong dữ liệu, như một mức giảm hoặc khác biệt. Phát hiện giải thích vì sao quan sát đó đáng chú ý đối với câu hỏi, chẳng hạn nơi cần tập trung. Đề xuất chọn việc nên làm tiếp dựa trên bằng chứng, mục tiêu và các ràng buộc. Không phải quan sát nào cũng cần biến thành một hành động ngay.',
 'Một đề xuất có thể là kiểm tra thêm dữ liệu, sửa một lỗi đã xác nhận hoặc thử một thay đổi trong phạm vi nhỏ. Để sử dụng được, cần người phụ trách, thời hạn và cách xem kết quả. Mức chắc chắn của lời đề xuất phải tương xứng với bằng chứng; phân biệt rõ “ưu tiên kiểm tra” với “đã tìm được nguyên nhân”.'
 ],
 contrastTitle:'Nếu số liệu cho thấy vấn đề nằm ở đâu nhưng chưa nên sửa ngay?',
 contrast:[
 'Giả sử tỷ lệ hủy đơn của một nhóm hàng cao hơn phần còn lại, nhưng nhóm này chỉ có 5 đơn, trong đó 2 đơn hủy. Con số 40% đáng kiểm tra, song chưa đủ để dừng bán toàn bộ nhóm hàng hoặc khẳng định chất lượng kém. Dừa nên tra hai đơn, lý do hủy và quan sát thêm phạm vi phù hợp.',
 'Trong trường hợp này, đề xuất tốt là bước xác minh có mục đích, không phải một thay đổi lớn. Nếu kiểm tra cho thấy cả hai đơn cùng bị ghi hủy nhầm, hành động cần làm sẽ là sửa cách ghi nhận. Phát hiện chỉ có ích khi dẫn tới bước hợp lý, không phải khi nghe có vẻ mạnh mẽ.'
 ],scope:'Khi đưa đề xuất, nêu rõ bằng chứng đang hỗ trợ điều gì và còn thiếu gì. Hành động tiếp theo cần giải quyết đúng mức bất định, có thể là kiểm chứng trước khi can thiệp.'
 },
 {
 title:'Trình bày dữ liệu là giúp người nhận hiểu và kiểm tra được',
 intro:'Chọn cách kể, bảng và biểu đồ theo nhu cầu người nhận, đồng thời giữ nguyên bằng chứng và giới hạn.',
 knowledge:[
 'Một báo cáo hữu ích kết nối câu hỏi, kết quả, bằng chứng và bước tiếp theo. Người đọc cần biết số liệu thuộc phạm vi nào, cập nhật lúc nào và cách tính có thể kiểm tra ở đâu. Viết ngắn không đồng nghĩa bỏ điều kiện khiến kết luận đúng.',
 'Biểu đồ đường thường giúp xem diễn biến theo thời gian; cột thường giúp so giá trị giữa các nhóm. Tên trục, đơn vị và thang đo ảnh hưởng cách người xem cảm nhận. Không cần dùng biểu đồ cho mọi câu hỏi: nếu người nhận cần tra giá trị chính xác của vài mục, bảng có thể phù hợp hơn.'
 ],
 contrastTitle:'Khi nào nên dùng bảng thay vì một biểu đồ đẹp?',
 contrast:[
 'Nhóm vận hành cần tra mã đơn, giờ hẹn và người giao để xử lý đơn trễ. Một bảng danh sách có bộ lọc giúp họ làm việc trực tiếp; biểu đồ tổng số đơn trễ không thay thế được danh sách. Ngược lại, sếp cần thấy số đơn trễ tăng dần qua các tuần sẽ đọc xu hướng dễ hơn từ biểu đồ theo thời gian.',
 'Hai đầu ra có thể dùng cùng nguồn nhưng phục vụ công việc khác nhau. Cần thay đổi thứ tự và mức chi tiết theo người nhận, không bỏ số liệu bất lợi hoặc biến một giả thuyết thành kết luận chắc chắn để câu chuyện gọn hơn.'
 ],scope:'Chọn hình thức theo việc người nhận cần làm. Giữ kết luận dễ tìm, bằng chứng dễ kiểm tra và điều chưa biết rõ ràng; độ đẹp của báo cáo không thay thế được tính đúng.'
 },
 {
 title:'Chọn chỉ số theo hoạt động và quyết định cần hỗ trợ',
 intro:'Hiểu vì sao cùng nghề phân tích nhưng mỗi nhóm cần cách đo khác nhau, và một chỉ số tốt lên vẫn cần được xem cùng tác động liên quan.',
 knowledge:[
 'Chỉ số nên xuất phát từ mục tiêu hoạt động và điều người nhận có thể tác động. Kho cần biết tồn và thiếu hàng để nhập; nhóm giao hàng cần biết đơn trễ để xử lý; nhóm sản phẩm cần biết khách hoàn thành tác vụ hay không. Một chỉ số doanh thu chung không đủ chỉ ra việc cần làm ở từng khâu.',
 'Định nghĩa cần gồm đối tượng, thời điểm và cách ghi nhận. Ngoài chỉ số mục tiêu, thường cần chỉ số đi kèm để nhận ra tác dụng phụ. Giảm thời gian xử lý có thể đáng mong muốn, nhưng nếu làm tăng lỗi hoặc việc phải làm lại thì chưa chắc tạo ra cải thiện cho toàn hệ thống.'
 ],
 contrastTitle:'Nếu chỉ số của một nhóm tốt lên nhưng khách chờ lâu hơn?',
 contrast:[
 'Một nhóm hỗ trợ rút thời gian đóng yêu cầu từ 10 xuống 5 phút, nhưng nhiều khách phải mở lại yêu cầu. Tốc độ đóng tốt hơn không đồng nghĩa vấn đề được giải quyết nhanh hơn. Có thể cần xem tỷ lệ liên hệ lại và tổng thời gian đến khi giải quyết xong.',
 'Tương tự, kho giảm tồn quá mạnh có thể làm tăng ngày hết hàng; giao hàng nhanh hơn bằng cách từ chối ca khó có thể thay đổi phạm vi so sánh. Người phân tích cần hỏi hành vi nào chỉ số đang khuyến khích và kết quả ở khâu khác có thay đổi không.'
 ],scope:'Một bộ chỉ số có ích phải gắn với quyết định và được định nghĩa nhất quán. Đánh giá cải thiện bằng kết quả của hoạt động cùng các ảnh hưởng liên quan, thay vì tối ưu từng con số riêng lẻ.'
 },
 {
 title:'Một phân tích hoàn chỉnh cần nối bằng chứng với quyết định',
 intro:'Tổng hợp cách làm rõ yêu cầu, kiểm tra dữ liệu, giải thích biến động và chọn hành động có điều kiện.',
 knowledge:[
 'Trong bài tổng hợp, cần giữ ba lớp riêng: điều dữ liệu cho thấy, các khả năng giải thích và quyết định đang cân nhắc. Tách ba lớp này giúp tránh dùng một phép tính đúng để bảo đảm cho một nguyên nhân chưa xác nhận. Cũng giúp người nhận biết bước tiếp theo là cần thêm thông tin hay đã đủ để thực hiện.',
 'Một câu trả lời hoàn chỉnh không nhất thiết tìm được mọi nguyên nhân. Nó cần cho biết mức ảnh hưởng, phần nào đã được kiểm tra, giới hạn nào còn tồn tại và vì sao hành động được chọn hợp lý trong điều kiện đó. Sau hành động, phải dùng cách đo nhất quán và ghi các thay đổi khác để đánh giá kết quả.'
 ],
 contrastTitle:'Nếu lượng khách vào giảm, quyết định có đổi không?',
 contrast:[
 'Xét một Web khác: kỳ trước 10.000 lượt, tỷ lệ mua 5%, tiền mỗi đơn 200.000 đồng; kỳ sau 6.000 lượt, tỷ lệ vẫn 5% và tiền mỗi đơn không đổi. Doanh thu cũng từ 100 xuống 60 triệu, nhưng lần này mức giảm nằm ở lượng truy cập. Kiểm tra nguồn khách và các thay đổi chiến dịch là hướng cần ưu tiên hơn việc mặc định luồng mua gặp lỗi.',
 'Ngay cả vậy, chưa thể lập tức tăng ngân sách: lượng khách giảm có thể do chủ động dừng nguồn kém lợi nhuận. Cần xem chi phí, mục tiêu và khả năng tạo thêm kết quả. Cùng mức hụt 40 triệu có thể dẫn tới các bước kiểm tra khác nhau; đó là lý do phải học cách lập luận, không ghi nhớ một kết luận cho mọi tình huống.'
 ],scope:'Khi gặp bài toán mới, giữ cách làm: chốt quyết định, xác nhận cách đo, phân tích thành phần, so các lời giải thích và chọn bước có căn cứ. Thay dữ liệu hoặc mục tiêu thì hành động có thể đổi, dù hình thức báo cáo và mức giảm nhìn bên ngoài giống nhau.'
 }
]
export const da101Foundations:Record<string,Foundation> = Object.fromEntries(lessons.map((lesson,i)=>[`da101-${String(i+1).padStart(2,'0')}`,lesson]))
