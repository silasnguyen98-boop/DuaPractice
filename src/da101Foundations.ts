type Foundation = {title:string;intro:string;knowledge:string[];contrastTitle:string;contrast:string[];scope:string}
const lessons:Foundation[] = [
  {
    "title": "Từ một con số đến một việc nên làm",
    "intro": "Cửa hàng Dưa hụt 40 triệu doanh thu. Sếp muốn tăng quảng cáo ngay. Nếu là người được hỏi ý kiến, bạn sẽ nhìn vào đâu trước? Hãy cùng Dừa tìm một câu trả lời có căn cứ.",
    "knowledge": [
      "Khi nghe “doanh thu giảm”, ta rất dễ nghĩ ngay đến một cách sửa: chạy quảng cáo, giảm giá hoặc gọi khách cũ. Nhưng mỗi cách đều tốn công và tiền. Trước khi chọn, ta cần biết chuyện gì đang xảy ra. Đây là lúc phân tích dữ liệu giúp ích: dùng thông tin đã ghi lại để trả lời một câu hỏi cụ thể.",
      "Trong lớp này, Dừa là người phân tích ở cửa hàng Dưa. Sếp cần quyết định có nên tăng quảng cáo; Dừa cần xem số tiền giảm nằm ở website hay ứng dụng. Bạn chưa phải học code hay vẽ biểu đồ ở bước này. Chỉ cần đọc bảng dưới đây và thử trả lời: mình nên kiểm tra phần nào trước?",
      "Từ một tình huống, ta có thể đi qua bốn câu hỏi: chuyện gì đã xảy ra, vì sao có thể xảy ra, sắp tới có thể thế nào và nên làm gì tiếp. Chúng thường được gọi là mô tả, tìm lời giải thích, dự báo và đề xuất hành động. Bài đầu này chỉ cần trả lời câu hỏi thứ nhất để chọn nơi kiểm tra; một bảng doanh thu chưa tự trả lời được cả bốn."
    ],
    "contrastTitle": "Thử đổi mục tiêu: doanh thu giảm có luôn là xấu?",
    "contrast": [
      "Một cửa hàng khác thu từ 100 xuống 90 triệu, nhưng chi phí liên quan cũng giảm từ 90 xuống 70 triệu. Trong ví dụ đơn giản này, phần còn lại tăng từ 10 lên 20 triệu. Nếu chủ cửa hàng đang muốn tăng lợi nhuận, doanh thu giảm chưa chắc là một kết quả xấu.",
      "Vì vậy, hãy hỏi “người xem số liệu cần quyết định điều gì?” trước khi kết luận một con số là tốt hay xấu. Với cửa hàng Dưa, việc trước mắt là chọn nơi cần kiểm tra để quyết định ngân sách quảng cáo."
    ],
    "scope": "Phân tích dữ liệu bắt đầu từ một câu hỏi cần trả lời. Công cụ giúp xử lý số liệu; mục tiêu mới giúp chọn số liệu nào đáng xem."
  },
  {
    "title": "Một ngày làm việc bắt đầu bằng hỏi, không phải bằng vẽ",
    "intro": "Ở bài trước, Dừa đã khoanh vùng được phần doanh thu giảm. Nhưng để có câu trả lời đó trước 16 giờ, Dừa thực sự làm những việc gì? Ta cùng đi qua một ngày làm việc.",
    "knowledge": [
      "Bạn có thể hình dung người phân tích dữ liệu, hay Data Analyst, là người giúp đồng nghiệp hiểu số liệu để làm việc. Khi nhận yêu cầu “xem vì sao doanh thu giảm”, Dừa chưa mở biểu đồ ngay. Dừa hỏi sếp đang so hai khoảng thời gian nào, tính những đơn nào và chiều nay cần chốt việc gì.",
      "Sau đó mới đến lấy dữ liệu, kiểm tra, so sánh và trao đổi kết quả. Mỗi việc phục vụ câu hỏi ban đầu. Nếu thời gian chỉ đủ khoanh vùng website, Dừa cần nói rõ điều đó thay vì hứa tìm được mọi nguyên nhân. Bảng lịch dưới đây cho thấy từng chặng tạo ra đầu ra gì."
    ],
    "contrastTitle": "Không phải ngày nào cũng cần tìm một phát hiện mới",
    "contrast": [
      "Có hôm nhóm giao hàng chỉ cần danh sách đơn trễ trước 9 giờ để gọi khách. Khi đó, công việc có ích là đưa đúng danh sách, đủ thông tin và đúng giờ. Không cần thêm một dashboard, tức bảng báo cáo trực quan, nếu nó không giúp nhóm xử lý đơn.",
      "Có hôm sếp lại cần điều tra một biến động bất thường. Dừa phải dành nhiều thời gian hỏi và kiểm tra hơn. Cùng nghề phân tích, cách làm thay đổi theo câu hỏi và người dùng kết quả."
    ],
    "scope": "Đầu ra tốt là thứ người nhận dùng được: một bảng, một lời giải thích hoặc một bước kiểm tra rõ ràng. Không nhất thiết là một báo cáo dài."
  },
  {
    "title": "Ai làm phần nào khi cùng giải một vấn đề dữ liệu?",
    "intro": "Dừa vừa mở báo cáo thì phát hiện số liệu chưa cập nhật. Lúc này nên tiếp tục phân tích hay nhờ ai kiểm tra nguồn? Bài này giúp bạn phân biệt những phần việc thường gặp trong một nhóm data.",
    "knowledge": [
      "Hãy tách hai câu hỏi: “Đã có đủ dữ liệu chưa?” và “Dữ liệu đang nói điều gì?”. Nếu đơn hôm nay chưa vào báo cáo, ta cần xử lý việc đưa dữ liệu về trước. Data Engineer, thường gọi là kỹ sư dữ liệu, làm những việc như lấy dữ liệu từ các hệ thống, kiểm tra và cập nhật bảng đúng giờ.",
      "Khi dữ liệu đã dùng được, Data Analyst tìm các thay đổi và giải thích chúng cho người cần quyết định. Business Analyst thường làm rõ yêu cầu và quy trình làm việc; Data Scientist có thể xây mô hình dự báo hoặc phân loại. Đây là cách nhận diện phần việc, không phải ranh giới cố định ở mọi công ty. Cùng xem ai có thể hỗ trợ Dừa trong bảng dưới."
    ],
    "contrastTitle": "Nếu một người kiêm cả việc lấy và phân tích dữ liệu?",
    "contrast": [
      "Ở cửa hàng nhỏ, Dừa có thể tự lấy file đơn hàng mỗi sáng rồi tính doanh thu. Khi sửa lịch lấy file bị lỗi, Dừa đang lo phần cung cấp dữ liệu. Khi so website với ứng dụng, Dừa đang làm phần phân tích.",
      "Một người kiêm nhiều việc không làm mất nhu cầu bàn giao rõ ràng. Dù ai làm, vẫn cần biết dữ liệu cập nhật đến lúc nào và kết quả phân tích đang dựa trên phạm vi nào."
    ],
    "scope": "Khi tìm hiểu một vị trí, hãy hỏi công việc và đầu ra thực tế. Tên chức danh chỉ là điểm bắt đầu để hiểu trách nhiệm."
  },
  {
    "title": "Trước khi tin một mức tăng, hãy nhìn lại cách so",
    "intro": "Bạn đã biết người phân tích cần hỏi và kiểm tra. Giờ thử một bảng mới: doanh thu tăng từ 100 lên 120 triệu. Nghe có vẻ tốt, nhưng Dừa nhận ra một chi tiết khiến câu trả lời đổi khác.",
    "knowledge": [
      "Để nói một kết quả tăng hay giảm, ta luôn đặt nó cạnh một mốc khác. Nhưng hai mốc phải so được với nhau. Một tháng bán 30 ngày thường có lợi thế hơn một kỳ chỉ bán 20 ngày. Nếu bỏ qua điều này, ta có thể khen một chiến dịch chỉ vì nó diễn ra lâu hơn.",
      "Cách bắt đầu rất đơn giản: đọc tên chỉ số, đơn vị và khoảng thời gian trước khi đọc phần trăm thay đổi. Với bảng dưới đây, hãy thử tính cả tổng doanh thu lẫn doanh thu mỗi ngày. Hai con số không mâu thuẫn; chúng trả lời hai câu hỏi khác nhau."
    ],
    "contrastTitle": "Chia cho số ngày rồi đã so công bằng chưa?",
    "contrast": [
      "Chưa hẳn. Nếu kỳ này có nhiều ngày cuối tuần, trong khi cửa hàng thường bán mạnh vào cuối tuần, bình quân ngày vẫn chịu ảnh hưởng của lịch bán. Có thể cần xem riêng ngày thường và cuối tuần, hoặc so các khoảng tương đương.",
      "Bạn chưa cần kiểm tra mọi điều cùng lúc. Hãy bắt đầu từ khác biệt rõ nhất, tính lại và nói điều còn chưa chắc. Đây là cách tư duy phân tích: kiểm tra lời giải thích trước khi tin nó."
    ],
    "scope": "Trước một mức tăng hoặc giảm, hỏi: đang so cái gì, trong bao lâu và theo cùng cách tính chưa?"
  },
  {
    "title": "Biến một yêu cầu mơ hồ thành câu hỏi có thể trả lời",
    "intro": "“Xem giúp anh khách hàng có ổn không.” Nếu nhận câu này, bạn có biết phải lấy bảng nào chưa? Dừa sẽ hỏi thêm vài điều để biến yêu cầu rộng thành một việc cụ thể.",
    "knowledge": [
      "Một yêu cầu mơ hồ không có nghĩa người hỏi làm sai. Họ thường biết mình đang lo chuyện gì nhưng chưa diễn đạt thành câu hỏi về dữ liệu. Việc của Dừa là nối mối lo đó với quyết định: sếp muốn dành người gọi chăm sóc khách cũ, nên cần biết khách có quay lại mua hay không.",
      "Để trả lời, hai bên cần thống nhất đang xem ai, xem hành vi gì và theo dõi bao lâu. Ví dụ: trong nhóm mua lần đầu tháng 6, có bao nhiêu khách mua thêm trong 30 ngày sau lần đầu? Từ câu này, Dừa biết cần mã khách và ngày mua, thay vì gom mọi thông tin có thể tìm được."
    ],
    "contrastTitle": "Nếu khách mua hôm qua chưa quay lại thì sao?",
    "contrast": [
      "Một khách mới mua hôm qua chưa có đủ 30 ngày để quay lại. Nếu đưa họ vào phép so với khách đã được theo dõi cả tháng, tỷ lệ của nhóm mới có thể thấp chỉ vì chưa đủ thời gian.",
      "Với câu hỏi trong bài, Dừa chờ mọi khách đủ 30 ngày theo dõi. Một người mua thêm ba lần vẫn chỉ được tính là một khách quay lại. Như vậy, cả thời gian lẫn cách đếm đều bám đúng câu hỏi."
    ],
    "scope": "Viết câu hỏi bằng một câu có đủ nhóm người, hành vi và thời gian. Nếu chưa viết được, hãy hỏi thêm trước khi lấy dữ liệu."
  },
  {
    "title": "Đọc doanh thu cùng số đơn và tiền mỗi đơn",
    "intro": "Sau khi chốt câu hỏi, Dừa cần chọn con số để trả lời. Trong ví dụ mới, website và ứng dụng cùng thu 20 triệu. Liệu hai kênh đang bán giống nhau? Ta thử tách tổng tiền thành những phần dễ hiểu.",
    "knowledge": [
      "Chỉ số là một con số được dùng để theo dõi một việc. Ở cửa hàng, doanh thu cho biết thu được bao nhiêu tiền; số đơn cho biết có bao nhiêu lần mua. Tiền trung bình mỗi đơn được tính bằng doanh thu chia số đơn. Chẳng hạn 20 triệu từ 100 đơn nghĩa là trung bình 200 nghìn mỗi đơn.",
      "Ta còn muốn biết trong những lượt ghé vào, có bao nhiêu lượt tạo đơn. Trong ví dụ này, mỗi lượt tạo tối đa một đơn đã thanh toán, nên tỷ lệ mua bằng số đơn chia số lượt truy cập. Hãy đọc ba số cùng nhau: bao nhiêu lượt vào, bao nhiêu đơn và mỗi đơn bao nhiêu tiền."
    ],
    "contrastTitle": "Tỷ lệ mua cao hơn có nghĩa nên dồn tiền vào kênh đó?",
    "contrast": [
      "App có tỷ lệ mua 10%, còn Web là 5%. Nhưng khách cài App có thể đã quen cửa hàng hơn. So hai tỷ lệ chưa cho biết điều gì sẽ xảy ra nếu chuyển ngân sách từ Web sang App.",
      "Khi quyết định ngân sách, Dừa cần xem thêm chi phí và số tiền còn lại sau chi phí liên quan. Ở bước nhập môn, điều cần nhớ là một chỉ số không kể hết câu chuyện; hãy đọc nó cùng cách tính và các số đi kèm."
    ],
    "scope": "Doanh thu = số đơn × tiền trung bình mỗi đơn. Tỷ lệ mua giúp nhìn thêm mối liên hệ giữa số lượt vào và số đơn."
  },
  {
    "title": "Tìm chỗ thay đổi trước, tìm nguyên nhân sau",
    "intro": "Quay lại cửa hàng Dưa: doanh thu website giảm đúng lúc đổi banner. Có phải banner làm khách bỏ mua? Dừa dùng các chỉ số vừa học để tách điều đã thấy khỏi điều mới nghi ngờ.",
    "knowledge": [
      "Hãy xem lần lượt lượng truy cập, tỷ lệ mua và tiền mỗi đơn. Lượng truy cập không đổi nhưng đơn giảm, nên tỷ lệ mua giảm. Điều này giúp Dừa biết cần tìm hiểu quá trình từ lúc khách vào đến lúc mua, thay vì lập tức tìm cách kéo thêm khách.",
      "Tuy nhiên, “giảm ở bước mua” chưa trả lời được “vì sao giảm”. Có thể khách gặp lỗi, hàng hết, nhóm khách thay đổi hoặc dữ liệu chưa được ghi đủ. Mỗi khả năng là một giả thuyết: lời giải thích cần được kiểm tra bằng thông tin phù hợp."
    ],
    "contrastTitle": "Cùng 10.000 lượt vào nhưng nhóm khách có thể đã khác",
    "contrast": [
      "Ví dụ minh họa riêng: Web trước đây có nhiều khách quen, kỳ này có thêm khách mới và ít khách quen hơn. Dù tổng lượt vào giữ nguyên, tỷ lệ mua chung vẫn có thể đổi vì hai nhóm có hành vi khác nhau.",
      "Vì thế, Dừa xem thêm nguồn khách, thiết bị, tồn kho và nhật ký lỗi. Thời điểm đổi banner là một dấu hiệu để hỏi tiếp, không phải bằng chứng đủ để quy toàn bộ phần giảm cho banner."
    ],
    "scope": "Phép tính giúp khoanh vùng. Muốn giải thích nguyên nhân, cần thông tin phân biệt các khả năng đang cạnh tranh với nhau."
  },
  {
    "title": "Bắt đầu từ bảng, dòng, cột và mã",
    "intro": "Muốn kiểm tra sâu hơn, Dừa phải mở dữ liệu chi tiết. Trong đó có hai khách cùng tên Mai. Làm sao biết mỗi người đã mua bao nhiêu? Đây là lúc bạn cần hiểu cách thông tin được tổ chức.",
    "knowledge": [
      "Một bảng có các cột và các dòng. Cột cho biết từng thông tin, như mã đơn, mã khách và số tiền. Dòng ghi lại một đối tượng hoặc sự kiện; trong ví dụ dưới, mỗi dòng là một đơn hàng. Hãy đọc tên cột rồi thử kể lại một dòng bằng lời của mình.",
      "Tên người có thể trùng, nên hệ thống dùng mã để phân biệt: K01 và K02 là hai khách khác nhau dù đều tên Mai. Bảng đơn có thể lưu mã khách để tìm thêm thông tin từ bảng khách. Việc ghép thông tin đó thường được gọi là nối bảng; bạn chưa cần viết SQL để hiểu ý tưởng này."
    ],
    "contrastTitle": "Tại sao nối thêm tên khách lại có thể làm tăng số dòng?",
    "contrast": [
      "Giả sử bảng khách có hai dòng cho K01. Khi một đơn của K01 được ghép với cả hai dòng ấy, đơn có thể xuất hiện hai lần trong kết quả. Cộng tiền ngay sau đó sẽ làm tăng doanh thu trên báo cáo, dù cửa hàng không bán thêm gì.",
      "Trước khi ghép, Dừa kiểm tra bảng khách có đúng một dòng cho mỗi mã khách không. Sau khi ghép, Dừa kiểm tra ba đơn ban đầu vẫn là ba dòng và tổng tiền không đổi."
    ],
    "scope": "Mã giúp nhận diện đối tượng; ý nghĩa của mỗi dòng giúp biết nên nối và tính thế nào. Đừng dùng tên thay cho mã chỉ vì dễ đọc hơn."
  },
  {
    "title": "Hai dòng chưa chắc là hai đơn hàng",
    "intro": "Ở bài trước, mỗi dòng là một đơn. Nhưng file tiếp theo lại có hai dòng cùng mã O01. Đây có phải hai đơn, hay chỉ là hai sản phẩm trong một đơn? Câu trả lời quyết định cách cộng tiền.",
    "knowledge": [
      "Trước khi đếm hay cộng, hãy hoàn thành câu “mỗi dòng trong bảng này là…”. Một bảng có thể ghi từng khách, từng đơn hoặc từng sản phẩm trong đơn. Cách gọi chuyên môn là cấp độ dữ liệu; bạn có thể hiểu đơn giản là bảng đang kể chi tiết đến mức nào.",
      "Trong bảng dưới đây, đơn O01 có một áo và một mũ. Tiền của từng dòng lần lượt là 200 nghìn và 100 nghìn, còn tổng đơn 300 nghìn được ghi lại trên cả hai dòng. Chúng ta cần chọn cột đúng, không phải cứ thấy cột tiền là cộng tất cả."
    ],
    "contrastTitle": "Đổi câu hỏi thì cách đếm cũng đổi",
    "contrast": [
      "Một đơn có hai dòng hàng: áo với số lượng 3, mũ với số lượng 1. Có một đơn, hai dòng hàng và bốn sản phẩm. Ba kết quả đều đúng, nhưng mỗi kết quả trả lời một câu hỏi khác.",
      "Nếu muốn biết số khách, ta còn cần mã khách. Do đó, không có thao tác “đếm dòng” hay “xóa trùng” đúng cho mọi báo cáo. Hãy gọi tên đối tượng cần đếm trước."
    ],
    "scope": "Viết “mỗi dòng là gì?” trước khi tính. Đếm mã đơn để tìm số đơn; chỉ cộng những khoản tiền không bị lặp ở cấp dữ liệu đang dùng."
  },
  {
    "title": "Dữ liệu chưa rõ thì đừng vội làm cho nó có vẻ đúng",
    "intro": "Dừa đã biết cách đọc một dòng. Nhưng file mới có đơn lặp và đơn chưa có trạng thái. Cộng tất cả sẽ sai; xóa tất cả những dòng lạ cũng có thể sai. Ta nên làm gì trước?",
    "knowledge": [
      "Kiểm tra chất lượng dữ liệu là xem nó có đủ đáng tin cho câu hỏi đang trả lời không. Với doanh thu đã thanh toán, Dừa cần biết đơn nào thực sự thanh toán, có bị ghi lặp và có thiếu ngày nào không. Một bảng nhìn gọn, không có ô trống vẫn có thể thiếu cả một phần dữ liệu.",
      "Đừng biến điều chưa biết thành một con số chắc chắn. Nếu chưa rõ trạng thái một đơn, ta không tự coi nó là đã thanh toán hoặc là 0. Giữ file gốc, hỏi lại nguồn và ghi cách xử lý sẽ giúp báo cáo có thể kiểm tra lại. Bảng dưới đây cho thấy phần nào dùng được ngay, phần nào cần chờ."
    ],
    "contrastTitle": "Hai dòng cùng mã có phải lúc nào cũng nên xóa bớt?",
    "contrast": [
      "Một bảng lịch sử có thể ghi O01 lúc 9 giờ đang chờ thanh toán, lúc 10 giờ đã thanh toán. Hai dòng này mô tả hai thời điểm hợp lệ. Nếu cần trạng thái mới nhất, Dừa phải chọn đúng lần cập nhật, không xóa ngẫu nhiên.",
      "Vì vậy, “mã lặp” là tín hiệu để kiểm tra, chưa đủ để kết luận có lỗi. Cần biết hệ thống tạo dòng như thế nào và mình đang muốn tính điều gì."
    ],
    "scope": "Phần chắc thì dùng, phần chưa chắc thì nêu rõ và xác minh. Làm sạch dữ liệu không có nghĩa xóa mọi điểm khác thường."
  },
  {
    "title": "Ghép những việc đã học thành một quy trình",
    "intro": "Bạn đã biết hỏi, chọn chỉ số, đọc bảng và kiểm tra lỗi. Bài này nối các việc ấy thành một hành trình: từ câu hỏi của sếp đến một việc có người thực hiện và được theo dõi.",
    "knowledge": [
      "Hãy xem quy trình như một chuỗi câu hỏi: cần quyết định gì, dữ liệu đã đủ chưa, thay đổi nằm ở đâu, nên kiểm tra hay làm gì tiếp? Mỗi câu trả lời chuẩn bị cho câu sau. Nhờ vậy, Dừa biết mình đang làm một phép tính để phục vụ việc gì.",
      "Một vòng làm việc thường gồm làm rõ yêu cầu, chuẩn bị dữ liệu, phân tích, trao đổi và theo dõi. Bạn không cần học thuộc tên từng bước. Quan trọng hơn là nhận ra khi nào chưa đủ điều kiện đi tiếp. Nếu số đơn chưa khớp nguồn, hãy quay lại kiểm tra trước khi giải thích mức giảm."
    ],
    "contrastTitle": "Đã vẽ xong rồi mới thấy dữ liệu thiếu thì sao?",
    "contrast": [
      "Giả sử biểu đồ cho thấy tuần cuối bán rất ít, nhưng Dừa phát hiện file mới lấy được một nửa số đơn. Việc cần làm là sửa hoặc giới hạn phần dữ liệu sử dụng, rồi báo lại cho người nhận. Không nên giữ một lời giải thích chỉ vì đã viết gần xong báo cáo.",
      "Nếu chưa sửa kịp, Dừa có thể báo phần đã xác nhận, ghi phần còn thiếu và hẹn cập nhật. Kết quả tạm thời vẫn hữu ích nếu người dùng hiểu rõ giới hạn của nó."
    ],
    "scope": "Quy trình giúp bạn biết bước tiếp theo và biết lúc nào phải quay lại. Đích đến là một quyết định có căn cứ, không phải một biểu đồ đã hoàn thành."
  },
  {
    "title": "Một con số trung bình có thể che mất điều gì?",
    "intro": "Dữ liệu đã được kiểm tra, Dừa bắt đầu nhìn kỹ hơn. Trong năm đơn có một đơn rất lớn. Nếu chỉ báo tiền trung bình mỗi đơn, người nghe sẽ hình dung việc bán hàng ra sao?",
    "knowledge": [
      "Khám phá dữ liệu, thường viết tắt là EDA, là nhìn dữ liệu từ vài góc trước khi giải thích: có bao nhiêu dòng, giá trị nhỏ và lớn ra sao, nhóm nào khác nhau, điều gì cần kiểm tra? Mục đích là hiểu mình đang cầm bảng gì, thay vì vội chọn một con số đại diện.",
      "Bạn đã biết trung bình là tổng chia số quan sát. Thêm một cách nhìn là trung vị: sắp các giá trị từ nhỏ đến lớn rồi lấy giá trị ở giữa; nếu có hai giá trị giữa thì lấy trung bình của chúng. Với năm đơn dưới đây, hãy thử đoán đơn thường gặp gần 200 nghìn hay gần 2 triệu, rồi đối chiếu hai phép tính."
    ],
    "contrastTitle": "Trung bình và trung vị giống nhau thì đã đủ hiểu dữ liệu chưa?",
    "contrast": [
      "Nhóm A có ba đơn 100, 100, 100 nghìn; nhóm B có ba đơn 10, 100, 190 nghìn. Cả hai có trung bình và trung vị 100 nghìn. Nhưng nhóm B có đơn chênh nhau nhiều hơn, nên hai số tóm tắt chưa kể hết đặc điểm của nhóm.",
      "Tương tự, một đơn lớn có thể là khách mua sỉ thật. Dừa cần kiểm tra hóa đơn và đơn vị tiền trước khi sửa hoặc loại bỏ. Khám phá là để tìm điều đáng hỏi tiếp, không phải để xóa mọi số khác số đông."
    ],
    "scope": "Đọc con số tóm tắt cùng các giá trị bên dưới nó. Chọn cách mô tả theo câu hỏi, đừng để một mức trung bình thay cho cả bức tranh."
  },
  {
    "title": "Từ “tôi thấy gì” đến “chúng ta nên làm gì”",
    "intro": "Dừa đã tính và kiểm tra được nhiều con số. Bây giờ sếp hỏi: “Vậy anh nên làm gì?”. Bài này giúp bạn nối kết quả với hành động mà không nói quá điều dữ liệu cho phép.",
    "knowledge": [
      "Hãy chia câu trả lời thành ba phần. Quan sát là điều đo được: doanh thu giảm 40 triệu. Phát hiện là điều đáng chú ý với câu hỏi: phần giảm nằm ở Web, trong khi lượng truy cập không đổi. Đề xuất là bước tiếp theo: ưu tiên kiểm tra quá trình mua trước khi quyết định tăng quảng cáo.",
      "Ba phần này nối nhau nhưng không thay thế nhau. “Cần bán nhiều hơn” chỉ nhắc lại mong muốn, chưa chỉ ra ai làm gì. Một đề xuất dùng được cần có người phụ trách, việc cụ thể và lúc xem lại kết quả. Nếu chưa biết nguyên nhân, bước hợp lý có thể là kiểm tra thêm, chưa phải thay đổi lớn."
    ],
    "contrastTitle": "Thấy tỷ lệ cao có nên can thiệp ngay không?",
    "contrast": [
      "Một nhóm hàng có 2 đơn hủy trên tổng 5 đơn, tức 40%. Tỷ lệ này đáng chú ý, nhưng số đơn còn ít. Dừng bán cả nhóm hàng ngay có thể là một quyết định quá mạnh so với bằng chứng đang có.",
      "Dừa có thể tra hai đơn, xem lý do hủy và hỏi người xử lý trước. Nếu phát hiện trạng thái bị ghi nhầm, việc cần làm sẽ là sửa ghi nhận. Đề xuất tốt giúp giảm điều chưa biết, không nhất thiết phải nghe thật quyết liệt."
    ],
    "scope": "Nêu điều đã thấy, vì sao nó đáng chú ý và bước cụ thể tiếp theo. Giữ mức chắc chắn của câu nói ngang với mức chắc chắn của bằng chứng."
  },
  {
    "title": "Giúp người đọc hiểu điều quan trọng trước",
    "intro": "Dừa sắp gửi kết quả. Sếp có ba phút để đọc, còn nhóm website cần chi tiết để kiểm tra. Cùng một phân tích, ta nên kể thế nào để mỗi người biết việc của mình?",
    "knowledge": [
      "Đặt câu trả lời người nhận cần lên trước: kết quả chính và việc đề nghị làm. Sau đó mới đưa bảng hoặc biểu đồ làm bằng chứng. Người đọc không cần đi qua mọi thao tác xử lý file mới được biết doanh thu giảm ở đâu.",
      "Với sếp, Dừa mở bằng mức ảnh hưởng và ưu tiên kiểm tra. Với nhóm kỹ thuật, Dừa đưa thời gian, thiết bị và bước mua cần xem. Phạm vi và số liệu phải nhất quán ở cả hai bản; chỉ thứ tự và mức chi tiết thay đổi. Bảng dưới đây giúp bạn thử chọn thông tin cho từng người."
    ],
    "contrastTitle": "Có phải báo cáo nào cũng cần biểu đồ?",
    "contrast": [
      "Nếu nhóm vận hành cần mã đơn trễ và người giao để gọi xử lý, một bảng danh sách sẽ giúp họ làm việc trực tiếp. Nếu sếp cần xem số đơn trễ thay đổi qua các tuần, biểu đồ đường có thể giúp đọc xu hướng nhanh hơn.",
      "Chọn hình thức theo việc người nhận cần làm. Khi so doanh thu bằng cột, bắt đầu trục từ 0 để không phóng đại mức chênh lệch. Dù dùng bảng hay biểu đồ, hãy ghi đơn vị, thời gian và điều còn chưa xác nhận."
    ],
    "scope": "Câu trả lời ở đầu, bằng chứng ngay sau, việc cần làm thật rõ. Viết ngắn bằng cách chọn đúng thông tin, không bằng cách bỏ các điều kiện quan trọng."
  },
  {
    "title": "Đổi người nhận, đổi cả con số cần theo dõi",
    "intro": "Bạn đã biết trình bày cho từng người. Vậy nhóm kho, giao hàng và chăm sóc khách có cần cùng một bộ chỉ số không? Ta rời bài toán doanh thu một lúc để xem dữ liệu giúp từng nhóm làm việc ra sao.",
    "knowledge": [
      "Hãy bắt đầu từ quyết định của mỗi nhóm. Kho cần biết nhập gì; giao hàng cần biết tuyến nào đang trễ; chăm sóc khách cần biết có phải thêm người trực. Doanh thu tổng không tự trả lời được những việc này. Vì vậy, người phân tích chọn chỉ số theo hoạt động và điều người nhận có thể tác động.",
      "Tên chỉ số chưa đủ để tính giống nhau. “Giao trễ” phải nói trễ so với giờ hẹn nào và tính trên những đơn nào. Ta cũng cần xem tác dụng phụ: xử lý nhanh hơn nhưng nhiều lỗi hơn chưa chắc là cải thiện. Bảng dưới đây nối mỗi quyết định với những số nên xem."
    ],
    "contrastTitle": "Đóng yêu cầu nhanh gấp đôi có nghĩa hỗ trợ tốt hơn?",
    "contrast": [
      "Một nhóm rút thời gian đóng yêu cầu từ 10 xuống 5 phút, nhưng khách phải mở lại yêu cầu nhiều hơn. Chỉ số tốc độ tốt lên, trong khi vấn đề của khách có thể chưa được giải quyết.",
      "Dừa xem thêm tỷ lệ liên hệ lại và thời gian đến khi xử lý xong. Tương tự, giảm tồn kho quá mạnh có thể làm tăng ngày hết hàng. Cần đọc kết quả của một khâu cùng ảnh hưởng đến các khâu khác."
    ],
    "scope": "Chọn số liệu theo việc cần quyết định. Đọc chỉ số mục tiêu cùng các dấu hiệu về chất lượng và tác dụng phụ."
  },
  {
    "title": "Tự nối toàn bộ câu chuyện của cửa hàng Dưa",
    "intro": "Quay lại câu hỏi mở đầu lớp: doanh thu hụt 40 triệu, có nên tăng quảng cáo? Lần này bạn đã có đủ cách đặt câu hỏi, đọc bảng và lập luận để tự chuẩn bị một câu trả lời.",
    "knowledge": [
      "Trước khi xem lời giải, hãy thử ghi ba dòng: điều bảng số liệu xác nhận, điều còn phải kiểm tra và việc nên làm tiếp. Dùng đúng phạm vi của case: hai kỳ đều đủ 30 ngày, chỉ tính đơn đã thanh toán; Web và App không tính trùng nhau, tiền trung bình mỗi đơn giữ ở 200 nghìn.",
      "Bạn không cần đoán trúng một nguyên nhân được giấu sẵn. Mục tiêu là giải thích từng bước vì sao mình ưu tiên một việc. Bảng dưới chỉ đủ khoanh vùng; khi có thêm bằng chứng từ kỹ thuật, hãy nói rõ đó là thông tin mới. Đừng biến điều mới biết thành điều đã suy ra từ đầu."
    ],
    "contrastTitle": "Cũng hụt 40 triệu, nhưng lượng khách vào giảm thì sao?",
    "contrast": [
      "Thử một Web khác: lượt vào giảm từ 10.000 xuống 6.000; tỷ lệ mua vẫn 5%, tiền mỗi đơn vẫn 200 nghìn. Doanh thu cũng từ 100 xuống 60 triệu, nhưng lần này phần thay đổi nằm ở lượng truy cập. Dừa sẽ ưu tiên xem nguồn khách và lịch thay đổi quảng cáo.",
      "Ngay cả vậy, vẫn cần hỏi vì sao lượng khách giảm: có thể cửa hàng chủ động dừng một nguồn tốn tiền mà ít lãi. Bạn vừa thấy cùng một mức giảm có thể dẫn tới các câu hỏi khác nhau. Điều cần mang theo sau DA101 là cách kiểm tra và lập luận, không phải một lời giải thuộc lòng."
    ],
    "scope": "Bắt đầu từ quyết định, xác nhận dữ liệu, khoanh vùng thay đổi rồi chọn bước có căn cứ. Khi dữ liệu hoặc mục tiêu đổi, hãy sẵn sàng đổi kết luận."
  }
]
export const da101Foundations:Record<string,Foundation> = Object.fromEntries(lessons.map((lesson,i)=>[`da101-${String(i+1).padStart(2,'0')}`,lesson]))
