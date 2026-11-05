export type GrowthJourney = {intro:string;question:string;exercise:string;answer:string;bridge:string}
export const growthJourney:Record<string,GrowthJourney> = {
  "growth-01": {
    "intro": "Sáng đầu tuần, sếp Dưa gửi Dừa báo cáo website của cửa hàng: người ghé tăng từ 10.000 lên 15.000, nhưng vẫn chỉ có 200 người mua. Anh định tăng ngân sách để kéo thêm khách. Dừa cần trả lời một câu trước: thêm người đến có thật sự giúp cửa hàng tăng trưởng?",
    "question": "Người vào tăng một nửa rồi. Mình tăng ngân sách tiếp nhé?",
    "exercise": "Nếu chỉ báo lượng người dùng tăng 50%, Dừa đã bỏ sót điều gì?",
    "answer": "Số người mua vẫn là 200; tỷ lệ mua giảm từ 2% xuống khoảng 1,33%. Chưa thể kết luận quảng cáo hay website có lỗi. Cần tách nguồn khách và các bước họ đã đi qua.",
    "bridge": "Dừa chưa đề nghị chi thêm. Nhưng ai sẽ kiểm tra dữ liệu, ai sẽ tìm điểm nghẽn? Bài sau bắt đầu từ việc chia công việc."
  },
  "growth-02": {
    "intro": "Sau cuộc họp, Dừa được giao tìm lý do khách chưa mua. Bạn phụ trách dữ liệu nhận việc đối soát đơn hàng; Dừa cùng marketing xem hành vi trên website. Hai người cần thống nhất cách đếm trước khi ghép báo cáo.",
    "question": "Em phân tích tăng trưởng, vậy phần kiểm tra dữ liệu để người khác lo được không?",
    "exercise": "Trước khi đề xuất sửa trải nghiệm, Dừa cần thống nhất những gì với người kiểm tra dữ liệu?",
    "answer": "Cần thống nhất sự kiện, người được tính, cửa sổ theo dõi và nguồn đối soát. Sai số ghi nhận có thể trông giống một điểm nghẽn thật; chức danh không thay thế việc kiểm tra này.",
    "bridge": "Đã rõ cách phối hợp, Dừa cần chọn hành vi nào thể hiện khách thực sự nhận được giá trị. Nhóm sẽ nhìn thêm một sản phẩm học tập."
  },
  "growth-03": {
    "intro": "Bên cạnh website bán hàng, nhóm của sếp Dưa đang thử sản phẩm học trực tuyến Dưa Học. Báo cáo ghi 1.000 tài khoản mới, nhưng chỉ 400 người hoàn tất bài đầu. Dừa nhận ra: ở mỗi sản phẩm, một hành vi có ích lại khác nhau.",
    "question": "Cứ có tài khoản mới là có người học mới rồi chứ?",
    "exercise": "Trong bảng 1.000 đăng ký, 800 mở bài và 400 hoàn tất, Dừa nên chọn dấu hiệu kích hoạt nào?",
    "answer": "Nếu mục tiêu là trải nghiệm một bài học, chọn hoàn tất bài đầu: 400/1.000 = 40%. Mở bài là tín hiệu trung gian, chưa chứng minh đã học; cần tiếp tục xem người đó có quay lại.",
    "bridge": "Dừa đã tách được đến và sử dụng. Trở lại cửa hàng, sếp hỏi: nếu thêm khách mua thì doanh thu chắc phải tăng chứ?"
  },
  "growth-04": {
    "intro": "Dừa mang cách đặt câu hỏi vừa học trở lại báo cáo cửa hàng. Ở kỳ đối soát doanh thu này, khách mua tăng từ 1.000 lên 1.200, nhưng mỗi khách chi ít hơn. Sếp Dưa muốn biết vì sao đông khách hơn mà tổng tiền lại giảm.",
    "question": "Thêm 20% khách mà doanh thu giảm, có phải báo cáo nhầm không?",
    "exercise": "Hãy tính doanh thu hai kỳ rồi viết một câu trả lời cho sếp Dưa.",
    "answer": "Kỳ trước: 1.000 × 100.000 = 100 triệu đồng. Kỳ sau: 1.200 × 80.000 = 96 triệu đồng, giảm 4%. Số khách tăng chưa bù được mức giảm doanh thu mỗi khách.",
    "bridge": "Không thể lấy một con số tăng để kết luận cả hoạt động tốt hơn. Dừa cần chốt chỉ số nào thực sự đại diện cho mục tiêu."
  },
  "growth-05": {
    "intro": "Sau hai báo cáo khác nhau, Dừa đề nghị mỗi nhóm chọn một mục tiêu rõ. Nhóm Dưa Học chọn tỷ lệ hoàn tất bài đầu trong 7 ngày. Đến ngày chốt, một số tài khoản vừa đăng ký hôm qua; Dừa phải quyết định có đưa họ vào mẫu số hay không.",
    "question": "Sao báo cáo chỉ tính 80 người, trong khi có 100 người đăng ký?",
    "exercise": "Tính KPI từ 32 người hoàn tất trong 80 người đã đủ 7 ngày. Xử lý 20 người còn lại thế nào?",
    "answer": "KPI là 32/80 = 40%. Báo riêng 20 người chưa đủ thời gian, chưa tính họ là không hoàn tất. Cần giữ nguyên tiêu chuẩn loại tài khoản thử và thời hạn 7 ngày.",
    "bridge": "Đã có KPI đủ rõ, Dừa bước vào cuộc họp ngân sách. Lần này mọi người đang dùng nhiều tên chỉ số chi phí khác nhau."
  },
  "growth-06": {
    "intro": "Trong cuộc họp ngân sách cửa hàng, marketing báo chi phí mỗi đơn thấp, còn tài chính nói có khách mới vẫn đắt. Dừa xin cùng một bảng chi phí để hiểu vì sao hai bên đều có phép tính đúng nhưng kết luận khác nhau.",
    "question": "Cùng 20 triệu quảng cáo, sao mỗi người đưa một chi phí khác nhau?",
    "exercise": "Từ bảng, hãy phân biệt chi phí mỗi đơn và chi phí có một khách mới khi tính thêm nội dung.",
    "answer": "20 triệu/140 đơn ≈ 142.857 đồng mỗi đơn. CAC chỉ tính quảng cáo là 20 triệu/100 = 200.000 đồng; cộng 5 triệu nội dung thì CAC là 250.000 đồng. Không thay khách mới bằng số đơn.",
    "bridge": "Biết cách tính chi phí vẫn chưa đủ: một khách có thể đi qua nhiều nơi trước khi mua. Dừa cần lần theo hành trình ấy."
  },
  "growth-07": {
    "intro": "Dừa chọn một hành trình mua để cùng sếp xem lại: khách biết cửa hàng qua video, đọc đánh giá rồi quay lại bằng email trước khi mua. Báo cáo gán đơn cho email, nhưng Dừa chưa vội đề nghị dừng video.",
    "question": "Đơn đều ghi nhận từ email, vậy video không giúp gì à?",
    "exercise": "Nếu dùng quy tắc điểm chạm cuối, Dừa có được kết luận email tạo ra toàn bộ tác động không?",
    "answer": "Không. Email được ghi nhận theo quy tắc đã chọn; video và đánh giá có thể hỗ trợ trước đó. Cần nêu phần hành trình chưa quan sát được, nhất là khi khách đổi thiết bị.",
    "bridge": "Dừa đã có bản đồ các điểm chạm. Tiếp theo, cần một cách đếm xem có bao nhiêu người đi qua từng bước."
  },
  "growth-08": {
    "intro": "Từ câu chuyện của một khách, Dừa chuyển sang một nhóm người xem sản phẩm trong cùng 7 ngày. Bạn xếp ba bước xem → thêm giỏ → mua để sếp nhìn được khách dừng ở đâu, thay vì chỉ thấy tổng người ghé.",
    "question": "Trong 1.000 người xem, cuối cùng có bao nhiêu người mua?",
    "exercise": "Tính tỷ lệ từ xem đến mua và từ thêm giỏ đến mua trong bảng.",
    "answer": "Từ xem đến mua: 100/1.000 = 10%. Từ thêm giỏ đến mua: 100/200 = 50%. Các bước sau phải thuộc cùng tập người, diễn ra đúng thứ tự trong 7 ngày.",
    "bridge": "Phễu giúp nhìn một lần mua. Sếp còn muốn biết chuyện gì xảy ra sau đó: khách có quay lại và giới thiệu người khác không?"
  },
  "growth-09": {
    "intro": "Dừa ghép bảng phễu vào bức tranh rộng hơn. Với Dưa Học, đăng ký chỉ là điểm bắt đầu: người mới cần học bài đầu, học tiếp, có thể mời bạn rồi mua gói. Bạn dùng AARRR để cuộc họp không chỉ xoay quanh quảng cáo.",
    "question": "Nếu chỉ được xem số đăng ký, anh đang bỏ lỡ những phần nào?",
    "exercise": "Chọn một hành vi cụ thể cho từng phần AARRR của Dưa Học.",
    "answer": "Có thể dùng đăng ký mới; hoàn tất bài đầu trong 7 ngày; quay lại học tuần sau; bạn được mời hoàn tất bài đầu; mua gói học. Mỗi phần cần định nghĩa và mẫu số riêng.",
    "bridge": "Đã có khung chung, Dừa quay lại từng mắt xích. Bắt đầu là người mới đến từ đâu và họ có phù hợp không."
  },
  "growth-10": {
    "intro": "Marketing cửa hàng muốn chọn giữa hai nguồn khách. Kênh A mang đến 1.000 người mới, kênh B chỉ 300. Nếu chỉ khoanh con số lớn nhất, Dừa sẽ bỏ qua chuyện B có nhiều người mua hơn.",
    "question": "Kênh A đông hơn ba lần, sao em còn muốn xem kênh B?",
    "exercise": "So hai kênh theo người mua và tỷ lệ mua. Bảng còn thiếu gì để chia ngân sách?",
    "answer": "A có 20 người mua, tỷ lệ 2%; B có 30 người mua, tỷ lệ 10%. B tốt hơn về hai số này, nhưng còn thiếu chi phí, giá trị khách và khả năng mở rộng.",
    "bridge": "Trước khi xin chi phí, Dừa phát hiện các báo cáo còn đang lẫn người dùng với phiên truy cập. Bạn phải sửa đơn vị đếm trước."
  },
  "growth-11": {
    "intro": "Khi ghép báo cáo nguồn khách, Dừa thấy một bản ghi 100 người, một bản ghi 150 phiên và một bản khác ghi 450 lượt xem. Sếp Dưa tưởng hệ thống làm mất người. Dừa cần giải thích ba con số có thể cùng đúng.",
    "question": "Có 450 lượt xem mà chỉ 100 người, vậy 350 người đâu rồi?",
    "exercise": "Trong 100 người dùng có 60 người mới. Có được cộng thành 160 người không?",
    "answer": "Không. 60 người mới đã nằm trong 100 người dùng. Một người có thể tạo nhiều phiên và nhiều lượt xem; phải kiểm tra cách hệ thống nhận diện người trước khi so báo cáo.",
    "bridge": "Đơn vị đếm đã khớp. Dừa có thể bổ sung chi phí vào hai kênh A, B để so việc thu hút khách công bằng hơn."
  },
  "growth-12": {
    "intro": "Dừa quay lại đúng hai kênh A, B ở bài trước về nguồn khách, lần này đã có số chi: A dùng 10 triệu, B dùng 6 triệu. Bạn cần đưa ra một bước thử hợp lý, không chỉ xếp hạng kênh nào rẻ.",
    "question": "Kênh B rẻ hơn rồi, chuyển hết tiền sang B nhé?",
    "exercise": "Tính CAC từng kênh và đề xuất bước tiếp theo có giới hạn.",
    "answer": "A: 10 triệu/20 = 500.000 đồng; B: 6 triệu/30 = 200.000 đồng. Có thể thử tăng B từng bước, theo dõi CAC khi tăng chi và chất lượng khách; chưa đủ căn cứ chuyển toàn bộ tiền.",
    "bridge": "Chọn được nguồn đáng thử, Dừa chuyển sang người đã đến website: họ thực sự chuyển đổi ra sao?"
  },
  "growth-13": {
    "intro": "Dừa mở một đợt dữ liệu chuyển đổi của cửa hàng. Bảng đơn có 120 dòng từ 80 người mua, còn báo cáo website có 1.000 người xem. Trước khi báo tỷ lệ mua, bạn phải tránh lấy đơn hàng chia cho người rồi gọi đó là tỷ lệ người mua.",
    "question": "120 đơn trên 1.000 người, vậy 12% người đã mua đúng không?",
    "exercise": "Tính tỷ lệ người mua và giải thích con số 120 đơn.",
    "answer": "Tỷ lệ người mua là 80/1.000 = 8%. 120/1.000 = 0,12 đơn mỗi người, là chỉ số khác vì một người có thể mua nhiều đơn. Cần cùng nhóm và cửa sổ 7 ngày.",
    "bridge": "Đã thống nhất đếm người, Dừa thêm bước bắt đầu thanh toán để xem phần nào của quá trình mua cần chú ý."
  },
  "growth-14": {
    "intro": "Dừa và nhóm website chọn một đợt đo đầy đủ bốn bước: 1.000 người xem, 200 thêm giỏ, 120 bắt đầu thanh toán và 90 mua. Đây là mẫu phân tích mới, không ghép vào đợt 80 người mua ở bài trước.",
    "question": "Biết có 90 người mua rồi, thêm các bước ở giữa để làm gì?",
    "exercise": "Tính ba tỷ lệ đi tiếp và tỷ lệ mua toàn phễu.",
    "answer": "Xem → giỏ: 20%; giỏ → thanh toán: 60%; thanh toán → mua: 75%; toàn phễu: 90/1.000 = 9%. Cần đối soát sự kiện trước khi xem chỗ giảm là vấn đề trải nghiệm.",
    "bridge": "Bảng đã cho thấy nơi người dùng dừng. Nhưng bước mất nhiều người nhất có chắc là việc nên sửa trước?"
  },
  "growth-15": {
    "intro": "Giữ nguyên phễu 1.000 → 200 → 120 → 90, nhóm website muốn sửa ngay bước đầu vì mất 800 người. Dừa đề nghị tính thử tác động của hai phương án trước khi dùng thời gian kỹ thuật.",
    "question": "Chỗ mất 800 người chắc phải ưu tiên số một chứ?",
    "exercise": "So phương án tăng xem → giỏ từ 20% lên 21% với tăng thanh toán → mua từ 75% lên 80%.",
    "answer": "Nếu các tỷ lệ khác giữ nguyên, phương án đầu thêm kỳ vọng 4,5 người mua; phương án cuối thêm 6. Đây là kịch bản, không phải kết quả đã xảy ra; còn cần xem chi phí và tính khả thi.",
    "bridge": "Dừa đã có cách ưu tiên việc sửa. Nhưng thu hút và giúp mua lần đầu chưa kết thúc câu chuyện: người dùng có quay lại không?"
  },
  "growth-16": {
    "intro": "Nhóm Dưa Học nhờ Dừa xem việc học tiếp. Trong một nhóm 100 người đã hoàn tất bài đầu, 40 người học ở tuần 1 và 30 người học ở tuần 2. Sếp muốn biết gửi email nhắc học có được tính là giữ chân không.",
    "question": "Mở email nhắc học cũng là quay lại rồi nhỉ?",
    "exercise": "Tính retention hai tuần và nêu hành vi được tính.",
    "answer": "Với mẫu số cố định 100 người kích hoạt, retention tuần 1 là 40%, tuần 2 là 30%. Hành vi là học bài trong cửa sổ tương ứng; chỉ mở email chưa đạt. Không mặc định 30 người tuần 2 đều thuộc 40 người tuần 1.",
    "bridge": "Việc quay lại học đã rõ. Ở nhóm thuê bao trả phí, Dừa còn cần nhìn riêng những khách đã rời đi."
  },
  "growth-17": {
    "intro": "Báo cáo thuê bao của Dưa Học cho thấy khách cuối tháng tăng lên 230. Sếp Dưa thấy yên tâm, nhưng Dừa nhận ra khách mới đang che mất một phần khách cũ đã hủy.",
    "question": "Cuối tháng đông hơn đầu tháng thì chuyện giữ khách ổn rồi phải không?",
    "exercise": "Từ 200 khách đầu kỳ, 20 người hủy và 50 khách mới, tính churn và khách cuối kỳ.",
    "answer": "Churn của nhóm đầu kỳ là 20/200 = 10%. Cuối kỳ có 200 − 20 + 50 = 230 khách nếu không có biến động khác. Khách mới không làm thay đổi tỷ lệ rời của nhóm đầu kỳ.",
    "bridge": "Sếp hỏi trải nghiệm mới có giúp giữ khách tốt hơn không. Dừa cần so các nhóm ở cùng tuổi sử dụng trước khi trả lời."
  },
  "growth-18": {
    "intro": "Nhóm Dưa Học đưa Dừa hai nhóm bắt đầu vào thời điểm khác nhau. A đã đủ hai tuần, còn B mới đủ tuần đầu. Dừa muốn so công bằng mà không biến phần dữ liệu chưa đến thành số 0.",
    "question": "B chưa có số tuần 2, vậy ghi 0% cho đủ bảng được không?",
    "exercise": "So retention tuần 1 của A, B và xử lý ô tuần 2 còn thiếu.",
    "answer": "A: 40/100 = 40%; B: 100/200 = 50%, cao hơn 10 điểm phần trăm ở cùng tuần 1. Tuần 2 của B chưa đủ thời gian, không phải 0%. Chênh lệch này chưa chứng minh trải nghiệm mới là nguyên nhân.",
    "bridge": "Đã biết cách đọc các nhóm, Dừa cần biến một quan sát thành giả thuyết có thể thử, thay vì chỉ nói trải nghiệm chưa tốt."
  },
  "growth-19": {
    "intro": "Quay lại luồng đăng ký Dưa Học, nhóm hỗ trợ ghi nhận lỗi nhập số điện thoại. Dừa có bảng 1.000 người xem form và 120 người gặp lỗi. Sếp muốn bỏ ngay ô điện thoại; Dừa muốn hiểu lỗi trước khi đổi quy trình.",
    "question": "Bỏ ô điện thoại đi thì chắc sẽ có thêm người đăng ký?",
    "exercise": "Viết một giả thuyết có thay đổi cụ thể, chỉ số chính và điều kiện cần theo dõi.",
    "answer": "Ví dụ: hướng dẫn định dạng số điện thoại rõ hơn sẽ tăng tỷ lệ hoàn tất đăng ký của người dùng điện thoại. Theo dõi thêm kích hoạt và tài khoản rác. 120 người gặp lỗi có thể vẫn đăng ký xong, không được coi là 120 người bỏ cuộc.",
    "bridge": "Giả thuyết đã rõ. Để biết thay đổi có ích hay chỉ gặp một đợt khách thuận lợi, Dừa cần thiết kế phép so."
  },
  "growth-20": {
    "intro": "Sau khi học cách viết giả thuyết, Dừa cùng nhóm cửa hàng đọc một thử nghiệm mua hàng riêng: A có 100 người mua trên 1.000 người, B có 120 trên 1.000. Sếp háo hức chọn B, nhưng Dừa cần xem độ chắc chắn của chênh lệch.",
    "question": "B được 12%, A chỉ 10%. Mình chốt B luôn được chưa?",
    "exercise": "Phân biệt mức tăng tương đối với điểm phần trăm, rồi nêu điều chưa thể kết luận.",
    "answer": "B cao hơn 2 điểm phần trăm, tương đối là 20% so với A. Đây là tỷ lệ quan sát; khoảng ước tính còn đi qua 0 nên chưa đủ căn cứ khẳng định B tốt hơn. Cần tuân thủ kế hoạch và quy tắc kết thúc thử nghiệm.",
    "bridge": "Ngay cả khi có thêm người mua, phương án còn phải qua một câu hỏi: mỗi người mang lại bao nhiêu giá trị?"
  },
  "growth-21": {
    "intro": "Trong một phép so khác về giá trị đơn, Dừa thấy tỷ lệ mua của B cao hơn nhưng khách chi ít hơn. Đây là bảng đánh đổi riêng, không phải kết quả tiếp theo của thử nghiệm 10% và 12%. Bạn cần đọc đúng mục tiêu trước khi khuyến nghị.",
    "question": "Tăng được tỷ lệ mua rồi, sao em chưa muốn triển khai?",
    "exercise": "Tính doanh thu mỗi người được phân bổ của A và B. Chỉ số nào đang đi ngược nhau?",
    "answer": "A: 10% × 200.000 = 20.000 đồng/người. B: 11% × 170.000 = 18.700 đồng/người, thấp hơn 6,5%. Tỷ lệ mua tăng nhưng doanh thu/người giảm; còn cần chi phí và độ chắc chắn trước khi quyết định.",
    "bridge": "Dừa đã có bộ câu hỏi đủ dùng. Ba bài cuối là ba hồ sơ tổng hợp để bạn tự ghép các bước thành một đề xuất."
  },
  "growth-22": {
    "intro": "Đến buổi tổng kết, sếp Dưa giao hồ sơ website mới: 10.000 → 15.000 người xem nhưng 500 → 450 người mua. Dừa phải kết hợp nguồn khách, phễu và cách đo để đề xuất việc kiểm tra trước, không gán nguyên nhân từ một bảng.",
    "question": "Lần này người vào tăng mà người mua còn giảm. Em bắt đầu ở đâu?",
    "exercise": "Viết ba bước kiểm tra và một kết luận mà bảng đã hỗ trợ được.",
    "answer": "Đối soát sự kiện và cửa sổ; tách nguồn cùng thiết bị; kiểm tra từng bước phễu. Bảng cho thấy xem → giỏ giảm 20% xuống 14%, giỏ → mua giảm 25% xuống khoảng 21,43%; chưa xác định nguyên nhân. Không dùng số của hồ sơ mở đầu thay cho bảng này.",
    "bridge": "Hồ sơ website đã có hướng kiểm tra. Tiếp theo là hồ sơ Dưa Học: đăng ký tăng có kéo theo học và quay lại không?"
  },
  "growth-23": {
    "intro": "Hồ sơ thứ hai đến từ Dưa Học. Hai cohort A và B đều đã đủ thời gian theo dõi: B có thêm 500 đăng ký nhưng vẫn chỉ 600 người hoàn tất bài đầu. Dừa cần chỉ ra chỗ tăng trưởng bị đứt, rồi chọn dữ liệu xin thêm.",
    "question": "Chiến dịch B mang về 1.500 đăng ký. Mình có nên tiếp tục đẩy mạnh?",
    "exercise": "Tính tỷ lệ đi từ đăng ký đến quay lại của hai cohort, rồi nêu việc cần tìm hiểu.",
    "answer": "A: 240/1.000 = 24%; B: 180/1.500 = 12%. B có cùng 600 người kích hoạt nhưng ít người quay lại hơn. Cần tách chất lượng nguồn khách và trải nghiệm học, không chỉ nhìn số đăng ký.",
    "bridge": "Đã xem cả việc mua và quay lại, Dừa còn một hồ sơ cuối: doanh thu cao hơn có để lại nhiều tiền hơn không?"
  },
  "growth-24": {
    "intro": "Ở cuộc họp cuối, sếp Dưa đặt hai kỳ kinh doanh lên bàn: doanh thu tăng từ 300 lên 330 triệu đồng. Dừa chưa đóng báo cáo; bạn nối số khách, số đơn, giá trị đơn và chi phí để trả lời câu hỏi ngân sách đã theo cả lớp.",
    "question": "Doanh thu thêm 30 triệu rồi, lần này anh tăng ngân sách được chứ?",
    "exercise": "Viết khuyến nghị ngắn gồm kết quả, giới hạn và bước tiếp theo.",
    "answer": "Doanh thu tăng 10% nhưng đóng góp sau giá vốn và marketing giảm từ 80 xuống 62 triệu, tức giảm 18 triệu. Chưa gọi đây là lợi nhuận ròng. Chưa tăng ngân sách đại trà; tách chi phí và giá trị khách theo nguồn, theo dõi mua lại rồi thử phân bổ từng bước.",
    "bridge": "Bạn đã đi từ một báo cáo đông người ghé đến một đề xuất có thể kiểm tra. Khi gặp bài toán mới, hãy chốt quyết định, định nghĩa chỉ số, kiểm tra dữ liệu, khoanh vùng và đo lại sau thay đổi."
  }
}
