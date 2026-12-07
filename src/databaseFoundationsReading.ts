type LessonReading = {
  heading: string
  paragraphs: string[]
  theory: string
  example: string
  walkthrough: string
}

export const databaseFoundationsReading: Record<number, LessonReading> = {
  1: {
    heading: 'Một giá trị có nghĩa khi ta biết nó mô tả điều gì',
    paragraphs: [
      'Dữ liệu là những giá trị được ghi lại về sự vật hay sự kiện. Một mã đơn, giờ thanh toán và số tiền đều là dữ liệu. Khi các giá trị ấy mô tả cùng một đơn, chúng tạo thành một bản ghi. Tên cột và đơn vị giúp người đọc biết 320.000 là số tiền tính bằng đồng, còn 03/12 là ngày nào trong quy trình.',
      'Cơ sở dữ liệu tổ chức nhiều bản ghi để có thể tìm và cập nhật theo quy tắc chung. Khi lưu đơn hàng, ta cần biết mã nào đại diện cho từng đơn, cột ngày đang ghi ngày đặt hay ngày trả tiền, và đơn thuộc về khách nào. Những quy tắc này giúp cùng một tập dữ liệu trả lời được nhiều câu hỏi.',
    ],
    theory: 'Một giá trị được ghi lại về người, vật hoặc sự kiện gọi là dữ liệu (data). Khi nhiều giá trị cùng mô tả một đối tượng, chúng tạo thành một bản ghi (record). Cơ sở dữ liệu (database) tổ chức các bản ghi để ta có thể tìm và cập nhật chúng.',
    example: 'Nhìn từ giá trị 320.000 ₫ đến bản ghi O101 để xem thêm tên trường và mã đơn giúp ta hiểu con số ra sao.',
    walkthrough: 'Khi biết đây là số tiền của O101, ta có thể tra riêng đơn này hoặc cộng với những đơn cùng ngày.',
  },
  2: {
    heading: 'Một đơn hàng đi qua nhiều bộ phận',
    paragraphs: [
      'Khi mỗi bộ phận giữ một bản excel riêng, trạng thái của một đơn có thể khác nhau giữa bán hàng, kho và chăm sóc khách. Bản sao ra lúc 9 giờ chỉ phản ánh những gì hệ thống biết lúc đó. Nếu chăm sóc khách dùng bản sao cũ, họ có thể báo đơn còn chờ dù kho đã bàn giao.',
      'Một cơ sở dữ liệu dùng chung cho phép các bộ phận tra cùng mã đơn và cập nhật phần việc của mình. Doanh nghiệp còn có thể đặt quyền và lưu lịch sử thay đổi để biết ai cập nhật, vào lúc nào. Nhà phân tích nhờ đó có thể phân biệt trạng thái hiện tại với các mốc đã xảy ra.',
    ],
    theory: 'Doanh nghiệp thường cần nhiều bộ phận cùng làm việc trên một bản ghi. Mã định danh (ID) giúp mọi người tìm đúng bản ghi đó để xem hoặc cập nhật trạng thái. Nếu cần biết trạng thái đã đổi khi nào, hệ thống phải lưu thêm các mốc thời gian.',
    example: 'Theo mã O101 qua bán hàng, kho và chăm sóc khách để thấy mỗi bộ phận dùng cùng bản ghi theo cách nào.',
    walkthrough: 'Kho cập nhật O101 sau khi đóng gói. Chăm sóc khách dùng chính mã đó để xem trạng thái mới.',
  },
  3: {
    heading: 'Bảng tính và cơ sở dữ liệu phục vụ hai kiểu công việc',
    paragraphs: [
      'Excel tổ chức dữ liệu theo ô, phép tính và trang tính. Bạn có thể thử một giả định, sửa công thức và xem kết quả ngay. Khi dữ liệu gốc nằm trong hệ thống bán hàng, bảng Excel xuất ra là ảnh chụp tại thời điểm xuất, trừ khi đã thiết lập kết nối để làm mới.',
      'Ứng dụng dùng hệ quản trị cơ sở dữ liệu để nhiều người và chương trình cùng đọc, ghi dữ liệu theo quy tắc. Ví dụ, mỗi mã đơn phải duy nhất và số lượng bán phải hợp lệ ở mọi luồng nhập. Excel vẫn hữu ích khi phân tích dữ liệu đã xuất hoặc kết nối vào nguồn.',
    ],
    theory: 'Excel là bảng tính, thuận tiện khi bạn muốn đổi công thức hoặc thử một giả định. Khi một website có nhiều người cùng đặt hàng, dữ liệu cần được cập nhật theo quy tắc dùng chung. Lúc đó, hệ quản trị cơ sở dữ liệu giúp kiểm soát cách các thay đổi được ghi.',
    example: 'Cùng dùng dữ liệu bán hàng để xem hai việc khác nhau ra sao khi thử giảm giá và khi ghi một đơn thật.',
    walkthrough: 'Thử giảm 5% trên bản xuất Excel. Khi cần áp dụng giá mới cho khách, cập nhật qua hệ thống bán hàng.',
  },
  4: {
    heading: 'DBMS là phần mềm đứng giữa ứng dụng và dữ liệu',
    paragraphs: [
      'Cơ sở dữ liệu chứa các bản ghi. Hệ quản trị cơ sở dữ liệu, viết tắt là DBMS, cung cấp cách đọc, cập nhật và quản lý các bản ghi đó. PostgreSQL và SQLite đều là DBMS. PostgreSQL thường chạy như dịch vụ, còn SQLite thường được nhúng trực tiếp vào ứng dụng và có thể lưu trong một tệp.',
      'Khi nhận một truy vấn, DBMS xác định các bảng, cột và điều kiện cần dùng. Sau đó nó chọn cách tìm dữ liệu và trả các dòng phù hợp. Một số hệ còn quản lý quyền truy cập ở cấp tài khoản cơ sở dữ liệu. Với hệ nhúng, quyền của người dùng ứng dụng thường do chính ứng dụng kiểm tra.',
    ],
    theory: 'Cơ sở dữ liệu chứa các bản ghi, còn hệ quản trị cơ sở dữ liệu (DBMS) là phần mềm làm việc với chúng. Khi ứng dụng gửi truy vấn (query), tức yêu cầu lấy hoặc xử lý dữ liệu, DBMS thực hiện yêu cầu rồi trả kết quả về ứng dụng.',
    example: 'Theo yêu cầu tra O101 qua ứng dụng và DBMS để thấy ai gửi câu hỏi, ai tìm dữ liệu và ai hiện kết quả.',
    walkthrough: 'DBMS tìm O101 và trả trạng thái. Ứng dụng dùng giá trị đó để hiện “Đã giao”.',
  },
  5: {
    heading: 'Cách ứng dụng đọc và cập nhật dữ liệu ảnh hưởng đến mô hình lưu',
    paragraphs: [
      'Mô hình quan hệ tổ chức dữ liệu thành bảng. Mỗi bảng lưu một nhóm thông tin có cấu trúc và có thể nối với bảng khác qua khóa. Cách này thuận tiện khi cần lọc và ghép thông tin theo nhiều hướng, chẳng hạn tìm mọi đơn đã mua cùng một sản phẩm.',
      'NoSQL là tên gọi chung cho nhiều mô hình như tài liệu, khóa-giá trị và đồ thị. Trong mô hình tài liệu, một bản ghi đơn hàng có thể chứa sẵn danh sách món. Cách lưu này thuận tiện khi ứng dụng thường mở cả đơn. Việc sao chép thông tin dùng chung vào nhiều tài liệu lại cần quy tắc cập nhật rõ ràng.',
    ],
    theory: 'Cơ sở dữ liệu quan hệ (relational database) chia dữ liệu thành bảng và dùng khóa để liên kết các dòng. Trong họ NoSQL, cơ sở dữ liệu tài liệu (document database) có thể lưu các thông tin thường đọc cùng nhau trong một tài liệu. Cách tổ chức quyết định đường ta đi để tìm dữ liệu.',
    example: 'Cùng tìm hai món của O101. Trong cách lưu quan hệ, hãy tìm mã nối các bảng. Trong cách lưu tài liệu, hãy tìm danh sách món nằm trong đơn.',
    walkthrough: 'Dùng order_id để tra hai dòng hàng ở mô hình quan hệ. Với tài liệu, mở O101 rồi đọc mảng items.',
  },
  6: {
    heading: 'Đọc một bảng từ ý nghĩa của dòng và cột',
    paragraphs: [
      'Table là một tập các dòng có chung cấu trúc. Mỗi row là một bản ghi, còn mỗi column là một thuộc tính. Một giá trị như 180.000 chỉ có nghĩa cụ thể khi ta biết nó nằm trong cột nào và thuộc bản ghi nào.',
      'Trước khi tính toán, hãy diễn đạt “mỗi dòng là một …”. Bảng orders có thể lưu một dòng cho mỗi đơn. Bảng lịch sử trạng thái có thể lưu nhiều dòng của cùng một đơn, mỗi dòng đại diện cho một lần đổi trạng thái. Cùng gặp mã O101 nhưng hai bảng đem lại hai phép đếm khác nhau.',
    ],
    theory: 'Một bảng (table) có nhiều dòng dùng chung cấu trúc. Mỗi dòng (row) là một bản ghi, còn mỗi cột (column) là một thuộc tính mà ta muốn biết về bản ghi đó. Để hiểu một giá trị, hãy đọc cả tên cột lẫn dòng mà nó thuộc về.',
    example: 'Tìm ô 180.000 trong orders. Đọc tên cột để biết đó là giá trị gì, rồi đọc cả dòng để biết nó thuộc đơn nào.',
    walkthrough: 'Ô này thuộc O102, cột amount_vnd. Dòng ghi đang chờ trả nên chưa đủ điều kiện tính doanh thu đã trả.',
  },
  7: {
    heading: 'Kiểu dữ liệu quyết định cách lưu và cách xử lý',
    paragraphs: [
      'Khi thiết kế cột, hãy hỏi giá trị dùng để tính, để sắp thứ tự hay để nhận diện. Số lượng phù hợp với số nguyên vì cần cộng và so sánh. Mã sản phẩm 0012 dùng để nhận diện nên giữ dạng chữ để giữ số 0 đầu. Giá tiền cần kiểu biểu diễn chính xác như NUMERIC hoặc số nguyên theo đơn vị tiền đã quy định.',
      'Ngày và thời điểm có ý nghĩa khác nhau. DATE phù hợp khi chỉ cần ngày. Nếu cần biết khách thanh toán trước hay sau giờ chốt, phải lưu thời điểm và thống nhất múi giờ. Kiểu dữ liệu tạo ra một hàng rào đầu tiên, sau đó quy tắc nghiệp vụ quyết định thêm phạm vi giá trị hợp lệ.',
    ],
    theory: 'Kiểu dữ liệu (data type) cho DBMS biết cách lưu và xử lý giá trị trong cột. Số dùng để tính và mã dùng để tra có thể trông giống nhau, nhưng phục vụ hai việc khác nhau. Vì vậy, hãy chọn kiểu theo ý nghĩa của cột.',
    example: 'So mã 0012 với cột số lượng. Một cột cần giữ nguyên cách viết, cột kia cần cộng được.',
    walkthrough: 'TEXT giữ nguyên 0012. INTEGER cho phép cộng số lượng. DATE lưu ngày lịch của đơn.',
  },
  8: {
    heading: 'Giá trị thiếu ảnh hưởng đến điều kiện lọc và mẫu số',
    paragraphs: [
      'NULL thường biểu thị thông tin đang thiếu hoặc chưa áp dụng. Ý nghĩa cụ thể phụ thuộc vào nghiệp vụ. Trong cột discount, 0 có thể nghĩa là hệ thống đã xác nhận đơn không được giảm. NULL có thể nghĩa là chưa ghi nhận mức giảm.',
      'Trong SQL, biểu thức discount = NULL cho kết quả không xác định. Dùng IS NULL để tìm dòng thiếu. COUNT(*) đếm mọi dòng, còn COUNT(discount) chỉ đếm những dòng có giá trị discount. Vì AVG cũng bỏ qua NULL, hai báo cáo dùng mẫu số khác nhau có thể trả kết quả khác nhau.',
    ],
    theory: 'NULL biểu thị một giá trị chưa có hoặc chưa áp dụng. Số 0 vẫn là một giá trị đã biết, nên SQL đối xử với hai trường hợp khác nhau. COUNT(*) đếm mọi dòng, còn COUNT(cột) và AVG(cột) bỏ qua các giá trị NULL trong cột đó.',
    example: 'Dùng cùng ba giá trị NULL, 0 và 20.000 ₫ rồi đổi phép tính để xem phép nào đếm dòng, phép nào chỉ dùng giá trị đã biết.',
    walkthrough: 'AVG chỉ chia cho 2 giá trị đã biết. Kết quả là 10.000 ₫.',
  },
  9: {
    heading: 'Khóa chính cho biết chính xác dòng đang được nhắc đến',
    paragraphs: [
      'Trong bảng khách hàng, tên có thể trùng và số điện thoại có thể thay đổi. Nếu tìm theo tên, bạn có thể thấy hai dòng khác nhau cùng khớp. Cửa hàng dùng customer_id làm mã ổn định để đơn hàng cũ và mới đều trỏ về đúng người.',
      'Với bảng chi tiết, đôi khi phải dùng nhiều cột. Nếu một đơn có các dòng được đánh số 1, 2, 3, line_number riêng lẻ sẽ lặp giữa các đơn. Cặp order_id và line_number mới đủ để nhận diện một dòng. Việc biết khóa thực tế giúp bạn kiểm tra các dòng tưởng là bị trùng.',
    ],
    theory: 'Khóa chính (Primary Key, PK) nhận diện duy nhất một dòng. Vì vậy, khóa không được trùng hay thiếu giá trị. Nếu một cột riêng lẻ chưa đủ phân biệt các dòng, ta có thể dùng một tổ hợp cột làm khóa chính.',
    example: 'Nhìn hai cột đánh dấu PK. Bảng Khách hàng dùng một mã cho mỗi khách, còn bảng Đơn hàng cần một mã riêng cho mỗi đơn.',
    walkthrough: 'O101 và O102 cùng thuộc C01. Mã khách có thể lặp ở bảng đơn, còn order_id khác ở từng dòng.',
  },
  10: {
    heading: 'Khóa ngoại giữ cho liên kết giữa hai bảng hợp lệ',
    paragraphs: [
      'Khóa ngoại là ràng buộc yêu cầu một giá trị tham chiếu phải tìm được khóa hợp lệ trong bảng đích. Với orders.customer_id, bảng đích là customers và khóa được tham chiếu là customer_id. Nếu nghiệp vụ cho phép đơn chưa gắn khách, cột có thể nhận NULL. Nếu khách là bắt buộc, thiết kế thêm NOT NULL.',
      'Khóa ngoại có thể lặp ở bảng đơn. C01 xuất hiện hai lần có nghĩa cùng một khách đặt hai đơn. Khi xóa khách, quy tắc phân tích và chính sách dữ liệu cần quyết định hệ thống nên từ chối xóa, giữ tham chiếu bằng cơ chế phù hợp, hay xử lý các dòng liên quan theo quy tắc được cấu hình.',
    ],
    theory: 'Khóa ngoại (Foreign Key, FK) kiểm tra giá trị dùng để tham chiếu đến bảng khác. Nhiều dòng có thể trỏ tới cùng một bản ghi, nên giá trị khóa ngoại có thể lặp. Nếu quan hệ là bắt buộc, thêm NOT NULL để cột tham chiếu phải có giá trị.',
    example: 'Dò C01 từ bảng đơn sang bảng khách, sau đó chọn thử C99 để xem điều gì xảy ra khi mã khách chưa tồn tại.',
    walkthrough: 'O101 và O102 cùng trỏ về C01. C99 không có trong bảng khách, nên bị từ chối khi ràng buộc áp dụng.',
  },
  11: {
    heading: 'Ràng buộc biến quy tắc nhập liệu thành điều kiện có thể kiểm tra',
    paragraphs: [
      'Khi dữ liệu đến từ web, hệ thống kho và công cụ quản trị, kiểm tra ở giao diện thôi vẫn có thể bỏ sót một luồng. Ràng buộc đặt ở cơ sở dữ liệu để các luồng ghi cùng chịu một quy tắc. NOT NULL bắt buộc có giá trị, UNIQUE kiểm tra tính duy nhất, CHECK kiểm tra điều kiện và FOREIGN KEY kiểm tra tham chiếu.',
      'Các điều kiện bổ sung cho nhau. Với nhiều hệ SQL, CHECK (quantity > 0) có thể chấp nhận dòng có NULL vì phép so sánh cho kết quả không xác định. Để số lượng vừa bắt buộc vừa dương, cần hai ràng buộc riêng.',
    ],
    theory: 'Ràng buộc (constraint) là quy tắc DBMS kiểm tra khi dữ liệu được ghi. Mỗi ràng buộc chặn một loại lỗi. Chẳng hạn, NOT NULL yêu cầu có giá trị, trong khi CHECK kiểm tra điều kiện của giá trị đó. Một cột có thể cần cả hai.',
    example: 'Chọn lần lượt lỗi bỏ trống và số lượng âm để xem vì sao hai lỗi này cần hai quy tắc khác nhau.',
    walkthrough: 'Muốn số lượng luôn dương và bắt buộc phải nhập, cần cả CHECK và NOT NULL.',
  },
  12: {
    heading: 'Mức độ chi tiết cho biết chính xác một dòng đại diện cho cái gì',
    paragraphs: [
      'Granularity thường được gọi là mức chi tiết hoặc grain. Ở bảng orders, một dòng là một đơn. Ở order_items, một dòng là một dòng hàng trong đơn. Khi thay đổi mức chi tiết, cùng một phép COUNT hoặc SUM có thể trả lời câu hỏi khác.',
      'Trước khi nối hay cộng, hãy xác định cột tiền thuộc mức nào. Tổng tiền đơn thuộc bảng đơn. Thành tiền từng món thuộc bảng dòng hàng. Nếu sau JOIN một dòng đơn tách thành nhiều dòng hàng, cột tổng tiền đơn sẽ bị lặp theo số dòng khớp.',
    ],
    theory: 'Mức độ chi tiết (granularity hoặc grain) cho biết một dòng đại diện cho cái gì. Câu hỏi này đặc biệt quan trọng sau JOIN, tức nối bảng, vì một dòng có thể ghép với nhiều dòng khác. Khi đó, số tiền ở dòng gốc có thể xuất hiện nhiều lần.',
    example: 'So số dòng của O101 ở hai bảng trước. Sau đó nhìn biểu đồ để xem chuyện gì xảy ra nếu cộng tổng tiền đơn ở mức dòng hàng.',
    walkthrough: 'Cộng 250.000 và 70.000 ở mức dòng hàng được 320.000 ₫. Cộng tổng tiền đơn trên cả hai dòng ra sai 640.000 ₫.',
  },
  13: {
    heading: 'Mỗi thông tin nên có một nơi lưu chính',
    paragraphs: [
      'Nếu tên và địa chỉ hiện tại của khách lặp trên mọi đơn, mỗi lần khách đổi địa chỉ sẽ phải sửa nhiều dòng. Sửa thiếu một dòng khiến hệ thống trả hai “địa chỉ hiện tại” cho cùng một người. Tách thông tin khách sang customers giúp các đơn chỉ cần lưu mã khách.',
      'Có những giá trị trông giống nhau nhưng mang ý nghĩa khác. Địa chỉ hiện tại thuộc hồ sơ khách. Địa chỉ giao hàng đã chốt là một phần lịch sử của đơn. Giữ cả hai là hợp lý vì chúng trả lời hai câu hỏi khác nhau.',
    ],
    theory: 'Tách bảng giúp lưu mỗi thông tin ở nơi dễ quản lý nhất. Khi một giá trị thay đổi, ta cập nhật nơi lưu chính và dùng mã để tra. Riêng thông tin cần giữ theo lịch sử có thể nằm ở bảng giao dịch để phản ánh đúng việc đã xảy ra.',
    example: 'Theo hai nhánh khi An chuyển nhà. Một nhánh là địa chỉ đang dùng, nhánh kia là địa chỉ đã giao của O101.',
    walkthrough: 'Cập nhật địa chỉ hiện tại của C01. Giữ nguyên địa chỉ giao thực tế của O101 để tra lịch sử.',
  },
  14: {
    heading: 'Cardinality xuất phát từ quy tắc nghiệp vụ',
    paragraphs: [
      'Một relationship mô tả hai bảng liên hệ với nhau. Cardinality cho biết một dòng ở mỗi phía có thể đi với bao nhiêu dòng phía kia. Nên hỏi riêng mức tối đa và tối thiểu. Một khách có thể có từ 0 đến nhiều đơn, còn mỗi đơn trong mô hình này phải có đúng một khách.',
      'Dữ liệu hiện tại chỉ là những trường hợp đã xảy ra. Nếu hôm nay mỗi khách mới mua đúng một lần, ảnh chụp dữ liệu trông như quan hệ một-một. Quy tắc của cửa hàng vẫn cho phép mua thêm, nên khi thiết kế phải xét cả trường hợp ngày mai.',
    ],
    theory: 'Một mối quan hệ (relationship) cho biết hai bảng liên kết ra sao. Cardinality mô tả có thể khớp tối đa bao nhiêu dòng ở mỗi phía, còn mức tối thiểu cho biết liên kết có bắt buộc không. Các con số này đến từ quy tắc nghiệp vụ.',
    example: 'Đổi giữa ba kiểu quan hệ rồi đọc theo cả hai hướng. Ví dụ, một khách có thể có nhiều đơn, nhưng một đơn trong mô hình chỉ thuộc một khách.',
    walkthrough: 'Một khách có thể chưa có đơn hoặc có nhiều đơn. Mỗi đơn trong mô hình này thuộc đúng một khách.',
  },
  15: {
    heading: 'Một-một cần giới hạn tính duy nhất ở cả hai phía',
    paragraphs: [
      'Nếu bảng invoices có một khóa ngoại order_id thông thường, nhiều hóa đơn vẫn có thể dùng chung mã đơn. Để mỗi đơn có tối đa một hóa đơn, thêm UNIQUE cho order_id hoặc dùng order_id làm khóa chính đồng thời là khóa ngoại trong invoices.',
      'Quan hệ một-một thường tách thông tin có vòng đời hoặc quyền truy cập khác nhau. Đơn được tạo khi khách đặt, còn hóa đơn được tạo sau. Bảng đơn vẫn có thể tồn tại trước khi bảng hóa đơn có dòng liên quan.',
    ],
    theory: 'Quan hệ một-một (one-to-one) giới hạn mỗi dòng có tối đa một dòng liên kết ở phía kia. Khóa ngoại xác nhận liên kết trỏ đúng bản ghi. Thêm ràng buộc UNIQUE hoặc dùng chính khóa ngoại làm khóa chính sẽ ngăn liên kết bị lặp.',
    example: 'Tìm O101 và O102 trong bảng hóa đơn. Đơn nào đã có hóa đơn, đơn nào vẫn được phép chưa có?',
    walkthrough: 'O102 vẫn tồn tại ở orders. Thêm hóa đơn thứ hai cho O101 sẽ trùng khóa của invoices.',
  },
  16: {
    heading: 'Một-nhiều đặt khóa ngoại ở phía có thể lặp',
    paragraphs: [
      'Một khách có thể tạo nhiều đơn, nhưng mỗi đơn tham chiếu một khách. Vì vậy customer_id nằm trong bảng orders. Ta không tạo các cột đơn thứ nhất, thứ hai, thứ ba trong customers. Một dòng mới ở orders đủ để biểu diễn thêm một lần mua.',
      'Quan hệ này ảnh hưởng đến cách tính. Nối khách với đơn cho ra một dòng mỗi cặp khớp. Thuộc tính của khách xuất hiện lại cho từng đơn. Khi muốn đếm khách hoặc cộng một giá trị chỉ có một lần cho mỗi khách, cần đưa kết quả về đúng mức chi tiết.',
    ],
    theory: 'Trong quan hệ một-nhiều (one-to-many), một dòng ở bảng gốc có thể liên kết với nhiều dòng ở bảng kia. Vì mỗi dòng ở phía nhiều cần chỉ ra nó thuộc bản ghi nào, khóa ngoại đặt ở phía đó và có thể lặp.',
    example: 'Tìm C01 trong bảng Khách hàng rồi đếm các dòng mang C01 ở bảng Đơn hàng để thấy một mã xuất hiện ở hai phía ra sao.',
    walkthrough: 'C01 xuất hiện một lần ở customers và hai lần ở orders. JOIN theo C01 tạo hai dòng kết quả.',
  },
  17: {
    heading: 'Bảng trung gian lưu từng lần hai thực thể gặp nhau',
    paragraphs: [
      'Một đơn chứa nhiều sản phẩm và mỗi sản phẩm có thể xuất hiện ở nhiều đơn. Bảng order_items biểu diễn quan hệ đó bằng hai khóa ngoại. Nó cũng lưu thuộc tính của sự kết hợp, chẳng hạn số lượng mua và đơn giá đã áp dụng cho dòng hàng.',
      'Cần chốt xem cùng một sản phẩm xuất hiện hai lần trong một đơn có hợp lệ không. Ví dụ hai dòng áp dụng hai ưu đãi khác nhau có thể cùng mang một product_id. Khi đó line_id nhận diện từng dòng, còn cặp order_id và product_id dùng để phân nhóm.',
    ],
    theory: 'Trong quan hệ nhiều-nhiều (many-to-many), mỗi bên đều có thể nối với nhiều dòng bên kia. Bảng trung gian (junction table) ghi từng lần hai đối tượng liên kết. Nhờ có dòng riêng, ta còn lưu được thông tin của từng lần liên kết.',
    example: 'Theo các dòng L1, L2 và L3 để xem một đơn chứa nhiều sản phẩm và một sản phẩm có mặt trong nhiều đơn như thế nào.',
    walkthrough: 'P01 nằm ở L1 của O101 và L3 của O102. Đếm đơn dùng mã đơn, còn đếm số món dùng cột số lượng.',
  },
  18: {
    heading: 'ERD cho biết cần nối qua đâu và mỗi bước có thể tạo bao nhiêu dòng',
    paragraphs: [
      'Sơ đồ thực thể liên kết, viết tắt là ERD, thể hiện các thực thể và mối liên hệ của chúng. Với sơ đồ mức bảng, hãy tìm tên bảng, khóa chính (PK), khóa ngoại (FK) rồi xem số lượng cho phép ở hai đầu liên kết.',
      'Khi đọc một chỉ số, bắt đầu từ bảng có đối tượng cần lọc và đi đến bảng chứa dữ liệu cần tính. Nếu đi qua phía nhiều, một dòng ban đầu có thể sinh nhiều dòng. Đó là nơi phải kiểm tra lại mức chi tiết trước khi SUM hoặc COUNT.',
    ],
    theory: 'Sơ đồ thực thể liên kết (ERD) cho thấy các bảng, khóa và đường nối giữa chúng. Đọc sơ đồ từ đối tượng bạn biết đến dữ liệu bạn cần. Ở mỗi đường nối, kiểm tra khóa nào dùng để ghép và phía nào có thể làm kết quả tăng số dòng.',
    example: 'Bắt đầu từ khách C01 trên sơ đồ và lần theo các khóa đến tên sản phẩm, thay vì nhảy thẳng từ khách sang bảng sản phẩm.',
    walkthrough: 'Từ customers qua orders, đến order_items rồi tra tên ở products. Mỗi đường dùng cặp khóa riêng.',
  },
  19: {
    heading: 'Chuẩn hóa đặt mỗi thuộc tính cạnh khóa mà nó phụ thuộc',
    paragraphs: [
      'Trong bảng phẳng có cả line_id, product_id, tên sản phẩm và số lượng, tên hiện tại được quyết định bởi product_id, còn số lượng được quyết định bởi dòng hàng. Lưu hai thuộc tính cùng bảng khiến tên lặp lại ở tất cả lần bán và có thể sai lệch khi đổi tên.',
      'Có thể nhận biết vấn đề bằng ba thao tác. Khi thêm sản phẩm mới, ta có lưu được trước khi có đơn không? Khi đổi tên, cần sửa bao nhiêu dòng? Khi xóa đơn cuối cùng, tên sản phẩm có biến mất không? Việc tách bảng theo phụ thuộc giúp xử lý cả ba.',
    ],
    theory: 'Chuẩn hóa (normalization) đưa thuộc tính về bảng có khóa quyết định giá trị của nó. Khi mỗi thông tin dùng chung có một nơi lưu chính, ta giảm những lần phải sửa cùng một giá trị và tránh để các dòng mâu thuẫn với nhau.',
    example: 'Quan sát dòng L1. Tên hiện tại của đèn đi theo mã sản phẩm, còn số lượng đã mua đi theo dòng hàng.',
    walkthrough: 'Tên hiện tại của Đèn thuộc P01 trong products. Số lượng và giá lúc bán thuộc dòng L1 trong order_items.',
  },
  20: {
    heading: 'Phi chuẩn hóa đổi thêm chi phí cập nhật lấy việc đọc đơn giản hơn',
    paragraphs: [
      'Một báo cáo thường xuyên nhóm doanh thu theo ngày và nhóm hàng có thể phải nối nhiều bảng rồi cộng lại mỗi lần mở. Có thể chuẩn bị sẵn dữ liệu cho đúng nhu cầu ấy, chẳng hạn một bảng tổng hợp một dòng mỗi ngày và nhóm sản phẩm. Báo cáo chỉ đọc số đã chuẩn bị.',
      'Quyết định này tạo thêm một bản dữ liệu cần theo dõi. Đội vận hành phải định nghĩa nguồn chính, lịch làm mới và cách xử lý giao dịch đến muộn. Bảng đã tổng hợp cũng loại bớt mức chi tiết, nên có thể không dùng được cho các câu hỏi chi tiết theo đơn.',
    ],
    theory: 'Phi chuẩn hóa (denormalization) chủ động lưu thêm thuộc tính hoặc số liệu đã tính để việc đọc dễ hơn. Vì có thêm bản dùng cho báo cáo, ta cần biết nguồn nào là gốc, bản báo cáo đang ở mức chi tiết nào và khi nào nó được làm mới.',
    example: 'So đường đọc từ các bảng nguồn với đường đọc bảng tổng theo ngày và nhóm. Tìm xem chỗ nào còn giữ mã đơn.',
    walkthrough: 'Bảng tổng dễ đọc hơn nhưng đã bỏ mã đơn. Muốn đối soát từng đơn phải quay lại bảng chi tiết.',
  },
  21: {
    heading: 'SQL mô tả kết quả cần lấy',
    paragraphs: [
      'SQL là ngôn ngữ để truy vấn và quản lý dữ liệu trong hệ quan hệ. Với SELECT, bạn khai báo muốn lấy dữ liệu từ đâu, giữ những dòng nào và trả các cột nào. Hệ quản trị sẽ chọn cách tìm các dòng, chẳng hạn quét bảng hay dùng chỉ mục.',
      'Để đọc một truy vấn cơ bản, xem FROM trước để biết bảng nguồn. Đọc WHERE để biết dòng nào đủ điều kiện. Cuối cùng xem SELECT để biết thông tin nào xuất hiện ở kết quả. Khi tìm lỗi, có thể kiểm tra từng bước xem số dòng thay đổi ở đâu.',
    ],
    theory: 'SQL là ngôn ngữ dùng để hỏi và quản lý dữ liệu. Với truy vấn đọc, FROM chỉ bảng nguồn, WHERE quyết định dòng nào được giữ, còn SELECT chọn cột trả về. Đọc theo thứ tự đó để thấy dữ liệu thay đổi qua từng phần.',
    example: 'Tìm FROM, WHERE và SELECT trong câu truy vấn bên dưới, rồi đối chiếu hai cột còn lại ở kết quả.',
    walkthrough: 'orders là nguồn. WHERE chỉ giữ đơn paid. Kết quả hiện mã và số tiền, dù điều kiện đã dùng cột status.',
  },
  22: {
    heading: 'JOIN tạo cặp dòng theo một điều kiện',
    paragraphs: [
      'Khi nối hai bảng, điều kiện ON kiểm tra dòng bên trái có khớp dòng bên phải hay không. Một dòng có thể tạo nhiều cặp nếu có nhiều kết quả khớp. Với INNER JOIN, kết quả chỉ gồm những cặp tìm được. Với LEFT JOIN, một dòng bên trái không khớp vẫn được giữ và các cột bên phải nhận NULL.',
      'Nên chọn kiểu nối theo đối tượng cần có mặt trong báo cáo. Danh sách đơn đã phát sinh chỉ cần các cặp khớp. Báo cáo cần cả khách chưa mua nên bắt đầu từ customers và giữ những khách đó. Nếu thêm WHERE lọc trên cột bên phải, các dòng NULL có thể lại bị loại.',
    ],
    theory: 'JOIN là phép nối tạo cặp dòng theo điều kiện ON. INNER JOIN giữ các cặp tìm được. LEFT JOIN còn giữ dòng ở bảng trái chưa có cặp và điền NULL vào cột của bảng phải. Vì vậy, chọn kiểu nối dựa trên đối tượng bạn muốn giữ.',
    example: 'Đổi kiểu JOIN và theo dõi hai việc. An có hai đơn thì ra mấy dòng? Bình chưa có đơn thì còn xuất hiện không?',
    walkthrough: 'An có hai dòng ở cả hai kiểu nối. LEFT JOIN có thêm Bình. COUNT(order_id) của Bình vẫn bằng 0.',
  },
  23: {
    heading: 'View đặt tên cho một cách đọc dữ liệu',
    paragraphs: [
      'Table lưu các dòng dữ liệu. View thường lưu định nghĩa của truy vấn để nhiều người dùng lại cùng một cách lọc hay chọn cột. Khi đọc view, DBMS lấy dữ liệu từ các bảng mà view tham chiếu theo quy tắc của truy vấn.',
      'Một view paid_orders có thể giúp đội báo cáo dùng chung định nghĩa đơn đã thanh toán. Cũng có thể chỉ đưa ra các cột cần dùng. View vật hóa (materialized view) là một dạng khác, có lưu kết quả và thường cần được làm mới theo cơ chế của DBMS.',
    ],
    theory: 'Bảng (table) lưu các dòng dữ liệu. View thường lưu một truy vấn dưới tên riêng để nhiều báo cáo dùng chung cách đọc. Khi gọi view, DBMS dùng truy vấn đã lưu để đọc dữ liệu nguồn mà phiên hiện tại nhìn thấy.',
    example: 'So câu lệnh tạo paid_orders với câu lệnh đọc view để thấy phần nào giữ điều kiện paid và phần nào gọi lại điều kiện đó.',
    walkthrough: 'Khi O102 chuyển sang paid và phiên đọc thấy thay đổi, view thường trả thêm O102.',
  },
  24: {
    heading: 'Chỉ mục tạo đường tìm nhanh cho một số điều kiện',
    paragraphs: [
      'Khi cần tìm vài đơn của một khách trong một bảng lớn, quét bảng phải xem nhiều dòng. Chỉ mục trên customer_id có thể giúp DBMS tìm vùng chứa các giá trị khớp rồi đọc các dòng cần thiết. Chỉ mục giống phần tra cứu theo tên chủ đề ở cuối sách.',
      'Tạo chỉ mục làm tốn thêm dung lượng. Mỗi lần thêm, sửa hoặc xóa giá trị liên quan, DBMS phải duy trì chỉ mục. Nếu truy vấn cần đọc phần lớn bảng, quét bảng có thể rẻ hơn. Người làm dữ liệu xem kế hoạch truy vấn và đo trên dữ liệu thực trước khi kết luận.',
    ],
    theory: 'Chỉ mục (index) tạo một đường tra theo cột thường dùng trong điều kiện tìm. Nó có thể giúp DBMS tránh đọc nhiều dòng không khớp. Khi truy vấn cần gần hết bảng, đọc tuần tự có thể rẻ hơn. Chỉ mục cũng cần được cập nhật khi ghi dữ liệu.',
    example: 'Đổi từ tra vài đơn của C01 sang đọc gần hết bảng để xem vì sao đường tìm hiệu quả có thể thay đổi.',
    walkthrough: 'Chỉ mục có thể nhanh hơn khi lấy ít dòng. Khi lấy gần hết bảng, DBMS có thể chọn đọc tuần tự.',
  },
  25: {
    heading: 'Transaction giữ nhiều bước thay đổi trong cùng một lần ghi',
    paragraphs: [
      'Một lần đặt hàng có thể sửa hai nơi, tạo đơn và trừ tồn kho. Nếu chỉ một bước được lưu, hệ thống có thể nhận đơn mà không giữ tồn. Transaction gom các thay đổi vào một đơn vị. COMMIT xác nhận giao dịch, còn ROLLBACK hủy các thay đổi của giao dịch.',
      'ACID mô tả bốn tính chất. Tính nguyên tử giữ cho cả nhóm thay đổi cùng thành công hoặc cùng bị hủy. Tính nhất quán giữ các quy tắc như tồn không âm. Tính cô lập điều chỉnh cách các giao dịch đồng thời nhìn thấy nhau. Tính bền vững giúp thay đổi đã xác nhận được giữ khi hệ thống gặp sự cố theo thiết lập lưu trữ.',
    ],
    theory: 'Giao dịch (transaction) gom các thao tác phải cùng thành công hoặc cùng bị hủy. COMMIT xác nhận thay đổi, còn ROLLBACK hủy chúng. ACID gọi tên bốn tính chất của giao dịch là nguyên tử, nhất quán, cô lập và bền vững.',
    example: 'Chọn xem chuyện gì xảy ra với cả đơn và tồn kho khi hai bước thành công hoặc khi bước trừ kho gặp lỗi.',
    walkthrough: 'COMMIT lưu đơn và giảm tồn. Nếu bước trừ tồn lỗi, ROLLBACK hủy cả đơn vừa ghi trong giao dịch.',
  },
  26: {
    heading: 'Dữ liệu đúng cấu trúc vẫn cần đối chiếu với nghiệp vụ',
    paragraphs: [
      'Tính toàn vẹn giúp dữ liệu tuân thủ quy tắc. Ví dụ đơn phải tham chiếu một khách hợp lệ và số lượng phải nằm trong phạm vi cho phép. Dữ liệu vẫn có thể vượt qua tất cả ràng buộc mà không chính xác, chẳng hạn đơn lưu 320.000 ₫ trong khi cổng thanh toán chỉ ghi 300.000 ₫.',
      'Kiểm tra chất lượng thường xem dữ liệu có đầy đủ, đúng giá trị và cập nhật đúng lúc không. Hãy chọn một nguồn đối chiếu đáng tin và thống nhất khóa, mốc thời gian, đơn vị trước khi so sánh. Nếu hai nguồn chốt giờ khác nhau, chênh lệch chưa chắc là lỗi nhập liệu.',
    ],
    theory: 'Tính toàn vẹn dữ liệu (data integrity) giữ cho các bản ghi tuân thủ quy tắc, như đúng kiểu và đúng khóa. Chất lượng dữ liệu (data quality) còn xét giá trị có phản ánh đúng thực tế không. Muốn biết, thường phải đối soát với một nguồn liên quan.',
    example: 'Đặt số tiền của O101 ở bảng đơn cạnh số thực thu. Cả hai đều là số hợp lệ, nhưng biểu đồ cho thấy vẫn cần kiểm tra chênh lệch.',
    walkthrough: 'Hai số đều hợp lệ về kiểu, nhưng lệch 20.000 ₫. Cần tra thêm giảm giá hay hoàn tiền trước khi sửa.',
  },
  27: {
    heading: 'Một bên xử lý từng giao dịch, một bên phân tích nhiều giao dịch',
    paragraphs: [
      'OLTP xử lý công việc vận hành như tạo đơn, cập nhật thanh toán và trừ tồn. Mỗi lần thường tác động một nhóm dòng nhỏ và người dùng cần phản hồi nhanh. Hệ thống phải xử lý nhiều yêu cầu ngắn trong lúc chúng xảy ra.',
      'OLAP phục vụ phân tích, chẳng hạn đọc nhiều tháng dữ liệu rồi nhóm doanh thu theo cửa hàng, thời gian và sản phẩm. Một truy vấn đọc có thể chạm nhiều dòng. Doanh nghiệp thường chuyển dữ liệu sang môi trường phân tích để các báo cáo nặng ít cạnh tranh tài nguyên với hệ thống bán hàng.',
    ],
    theory: 'OLTP xử lý các giao dịch vận hành, chẳng hạn ghi một đơn và trả kết quả nhanh. OLAP phục vụ phân tích bằng cách đọc và tổng hợp nhiều giao dịch. Vì mục đích khác nhau, hai kiểu tải cũng cần cách tổ chức và xử lý dữ liệu khác nhau.',
    example: 'So phạm vi đọc, ghi của một lần thanh toán O101 với phạm vi dữ liệu để lập báo cáo doanh thu 20 cửa hàng.',
    walkthrough: 'Xác nhận O101 là OLTP. Tổng hợp doanh thu theo quý và cửa hàng là OLAP.',
  },
  28: {
    heading: 'Nơi lưu dữ liệu phụ thuộc vào việc bạn định dùng dữ liệu để làm gì',
    paragraphs: [
      'Database vận hành lưu trạng thái mà ứng dụng đang dùng. Data Warehouse thường tập hợp dữ liệu có cấu trúc từ nhiều nguồn theo mô hình phục vụ báo cáo. Data Lake có thể lưu nhiều loại dữ liệu, gồm tệp gốc và dữ liệu đã xử lý, phục vụ nhiều nhu cầu khai thác.',
      'Ba vai trò có thể nằm ở các hệ thống khác nhau hoặc được kết hợp. Khi chọn nguồn, hỏi bạn cần trạng thái mới nhất, số đã chuẩn hóa giữa nhiều hệ thống hay dữ liệu gốc để điều tra. Nơi lưu nào cũng cần ghi rõ lịch cập nhật và ý nghĩa của các trường.',
    ],
    theory: 'Cơ sở dữ liệu vận hành giữ dữ liệu ứng dụng đang dùng. Kho dữ liệu (Data Warehouse) tập hợp dữ liệu từ nhiều nguồn theo quy ước chung để báo cáo. Hồ dữ liệu (Data Lake) có thể lưu nhiều dạng dữ liệu, kể cả log hoặc tệp gốc để điều tra khi cần.',
    example: 'Chọn công việc cần làm để xem nơi nào có dữ liệu phù hợp cho việc tra đơn, so doanh thu hoặc điều tra lỗi.',
    walkthrough: 'Tra trạng thái ở nguồn vận hành, đọc số đã chuẩn hóa từ kho, và dùng log gốc để điều tra nếu có lưu.',
  },
  29: {
    heading: 'ETL và ELT khác nhau ở thời điểm biến đổi',
    paragraphs: [
      'Extract lấy dữ liệu từ nguồn. Transform thay đổi dữ liệu để phục vụ mục đích sau đó, chẳng hạn đổi múi giờ, chuẩn tên trạng thái hay khử trùng. Load nạp dữ liệu vào nơi đích. Trong ETL, biến đổi xảy ra trước lần nạp đang nói tới. Trong ELT, dữ liệu được nạp rồi mới biến đổi ở hệ đích.',
      'Hai cách có thể cùng xuất hiện trong một hệ thống. Chẳng hạn bỏ thông tin nhạy cảm trước khi nạp vào kho, sau đó dùng SQL trong kho để tạo bảng theo ngày. Muốn xác định cách đang dùng, hãy nhìn từng luồng và ghi rõ đích của bước nạp.',
    ],
    theory: 'ETL và ELT đều gồm ba việc là lấy dữ liệu (Extract), biến đổi (Transform) và nạp (Load). Trong ETL, ta biến đổi trước khi nạp vào đích. Trong ELT, ta nạp trước rồi biến đổi ở hệ đích. Hai luồng có thể cho cùng một kết quả.',
    example: 'Theo vị trí đổi múi giờ ở từng luồng, rồi dùng bảng bên dưới để kiểm tra ngày báo cáo của O101.',
    walkthrough: '18:30 UTC ngày 02/12 là 01:30 ngày 03/12 ở Việt Nam. Trong cả hai luồng, ngày báo cáo vẫn là 03/12.',
  },
  30: {
    heading: 'Fact giữ sự kiện hoặc phép đo, dimension tạo góc nhìn',
    paragraphs: [
      'Trong mô hình phân tích, bảng fact ghi các sự kiện hay phép đo ở một mức chi tiết xác định. Bảng fact_sales có thể ghi một dòng mỗi dòng hàng với số lượng và doanh thu. Các khóa như product_key cho phép nối dòng fact với thông tin phân loại.',
      'Dimension mô tả đối tượng dùng để lọc và nhóm. dim_product cung cấp tên, nhóm và các thuộc tính sản phẩm. Một dòng fact nối đến đúng một dòng dimension theo khóa trong ví dụ. Khi cùng một khóa dimension có nhiều dòng, phép nối có thể nhân đôi số liệu.',
    ],
    theory: 'Bảng sự kiện (Fact Table) lưu các sự kiện hoặc phép đo ở cùng một mức chi tiết. Bảng chiều (Dimension Table) mô tả đối tượng để lọc và nhóm. Khóa nối giúp chọn đúng các dòng fact thuộc nhóm gặp trong dimension.',
    example: 'Tìm Chiếu sáng trong dim_product, dùng các khóa đó để chọn dòng trong fact_sales, rồi mới cộng cột tiền.',
    walkthrough: 'Khóa 501 và 502 chọn hai dòng bán. Tổng doanh thu của hai dòng là 320.000 ₫.',
  },
  31: {
    heading: 'Star và snowflake khác nhau ở cấu trúc các bảng mô tả',
    paragraphs: [
      'Trong star schema, bảng fact nối trực tiếp với các dimension như ngày, sản phẩm và cửa hàng. Tên sản phẩm và tên nhóm có thể cùng nằm trong dim_product. Trong snowflake, một dimension có thể tách thành nhiều bảng, chẳng hạn dim_product nối sang dim_category.',
      'Tách nhóm ra một bảng riêng làm rõ chỗ quản lý tên nhóm và giảm lặp thuộc tính. Khi truy vấn doanh thu theo nhóm, mô hình này cần đi qua thêm một quan hệ. Với mô hình báo cáo, cần cân nhắc cả cách người đọc lọc số liệu lẫn cách hệ thống cập nhật danh mục.',
    ],
    theory: 'Trong mô hình hình sao (Star Schema), bảng fact nối trực tiếp đến các bảng chiều. Mô hình bông tuyết (Snowflake Schema) tách một số chiều thành các bảng liên kết tiếp. Khi cần thuộc tính đã tách, đường lọc sẽ đi qua thêm một quan hệ.',
    example: 'Nhìn mô hình star trước, rồi lần riêng nhánh sản phẩm trong hai dạng để tìm chỗ lưu tên nhóm hàng.',
    walkthrough: 'Star tìm tên nhóm ngay ở dim_product. Snowflake đi thêm từ mã nhóm đến dim_category.',
  },
  32: {
    heading: 'Mỗi chỉ số trên dashboard cần lần được về giao dịch nguồn',
    paragraphs: [
      'Trước khi dựng dashboard, hãy chốt định nghĩa chỉ số. Doanh thu trong ví dụ tính theo ngày thanh toán tại Việt Nam và chỉ cộng các dòng hàng của đơn đã trả. Một đơn tạo trước nửa đêm nhưng thanh toán hôm sau chỉ xuất hiện vào ngày thanh toán theo định nghĩa này.',
      'Mỗi bước nên giúp trả lời một câu hỏi đối soát. Hệ thống bán hàng có ghi giao dịch chưa? Bản nạp đã đọc tới thời điểm đó chưa? Đơn được tách thành mấy dòng và có bị nạp trùng không? Dashboard có lọc đúng ngày và trạng thái không? Lần theo thứ tự này giúp khoanh vùng sai lệch.',
    ],
    theory: 'Chỉ số trên dashboard cần có điều kiện tính, mốc thời gian và mức chi tiết rõ ràng. Khi một số liệu bị lệch, đối chiếu lần lượt từ giao dịch nguồn, lần nạp, bảng phân tích đến bộ lọc báo cáo để biết sai lệch bắt đầu ở bước nào.',
    example: 'Theo O101 qua từng bước, rồi so hai khoản tiền của dòng hàng với số trên dashboard.',
    walkthrough: 'Hai dòng 250.000 và 70.000 cùng thuộc ngày thanh toán 03/12. Cộng đúng một lần được 320.000 ₫.',
  },
}
