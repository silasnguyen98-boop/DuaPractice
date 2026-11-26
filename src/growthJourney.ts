export type GrowthJourney = {intro:string;question:string;exercise:string;answer:string;reply:string;context:string;deliverable:string;bridge:string}
export const growthJourney:Record<string,GrowthJourney> = {
  "growth-01": {
    "intro": "Trong buổi họp đầu tuần, sếp Dưa nhìn báo cáo rồi nói: “Lượt truy cập tăng 50% đấy. Hay tháng tới mình tăng thêm tiền quảng cáo?” Dừa phụ trách phân tích dữ liệu cho website bán đồ gia dụng của công ty. Nhìn xuống dòng bên dưới, Dừa thấy số người mua lại giảm từ 500 còn 450, dù số người ghé website tăng từ 10.000 lên 15.000. Người ghé đông hơn, nhưng người mua ít đi. Trước khi bàn chuyện chi thêm tiền, Dừa muốn biết chuyện gì đang xảy ra.",
    "question": "Lượt truy cập tăng thế này, tăng tiền quảng cáo được rồi nhỉ?",
    "exercise": "Tính Conversion Rate của hai kỳ. Báo cáo này đã đủ để quyết định tăng ngân sách chưa?",
    "answer": "Kỳ A: 500/10.000 = 5%. Kỳ B: 450/15.000 = 3%. Traffic tăng nhưng người mua giảm 10%; Conversion Rate giảm 2 percentage points. Chưa biết nguyên nhân nên chưa có cơ sở tăng ngân sách đại trà.",
    "reply": "Em thấy người mua đang giảm anh ạ. Để em xem khách đến từ đâu và dừng ở bước nào đã.",
    "context": "Bảng dưới so hai kỳ báo cáo website dài bằng nhau, gọi là A và B. Bài 22 sẽ dùng lại đúng hai kỳ này, có thêm số người vào giỏ.",
    "deliverable": "“Người ghé tăng 50%, nhưng người mua giảm 10%. Em muốn xem thêm nguồn khách và các bước mua trước khi đề xuất chi thêm.” Báo cáo hiện tại cho Dừa lý do để đặt câu hỏi, chưa cho câu trả lời về nguyên nhân.",
    "bridge": "Để tìm câu trả lời, Dừa cần nhờ đồng nghiệp kiểm tra số liệu và marketing cung cấp nguồn khách. Nhưng trước hết, mọi người phải thống nhất sẽ làm gì và bàn giao cho nhau thứ gì."
  },
  "growth-02": {
    "intro": "Sau buổi họp, Dừa ngồi lại với một đồng nghiệp Data Analyst và nhóm marketing. Mỗi người hiểu yêu cầu “tìm lý do người mua giảm” một kiểu: người định kiểm tra đơn hàng, người muốn xem quảng cáo, người đã nghĩ tới sửa website. Sếp Dưa hỏi: “Vậy cuối tuần anh sẽ nhận được gì?” Câu hỏi khiến cả nhóm phải nói rõ công việc của mình, thay vì chỉ chia theo chức danh.",
    "question": "Em với bạn Data Analyst cùng làm, thế ai làm phần nào?",
    "exercise": "Một người có ba đơn đã thanh toán trong kỳ. Hai đồng nghiệp cần thống nhất cách đếm và bàn giao gì trước khi ghép báo cáo?",
    "answer": "Nếu metric là người mua, chỉ đếm người đó một lần; nếu là số đơn thì đếm ba đơn. Cần dùng cùng kỳ, cùng nhóm khách và cùng quy tắc nhận diện người. Người kiểm tra bàn giao bảng đối chiếu; người phân tích tiếp bàn giao funnel theo nhóm và đề xuất cần kiểm chứng.",
    "reply": "Bạn ấy đối chiếu số người mua với đơn thanh toán. Em xem khách dừng ở đâu. Nhưng hai đứa phải dùng chung cách đếm, nếu không ghép báo cáo sẽ lệch.",
    "context": "Nhóm cần chia việc để kiểm tra báo cáo website ở bài 1. Bảng dưới ghi công việc và thứ cần bàn giao, không phải mô tả cứng của từng chức danh.",
    "deliverable": "“Cuối tuần anh sẽ có bảng đối chiếu số người mua, bảng các bước mua và đề xuất chỗ cần xem kỹ. Em với bạn cùng chốt cách đếm trước, rồi mới chia việc.”",
    "bridge": "Đã chia được việc, Dừa thử tự mua một món trên website. Có tài khoản, bắt đầu thanh toán và mua thành công là ba chuyện khác nhau. Nhóm sẽ chọn mốc nào để theo dõi khách mới?"
  },
  "growth-03": {
    "intro": "“Tuần này có thêm 1.000 tài khoản”, nhóm marketing báo. Sếp Dưa mừng vì nghĩ cửa hàng có thêm 1.000 khách. Dừa mở tiếp dữ liệu: 800 người đã bắt đầu checkout, nhưng chỉ 600 người thanh toán đơn đầu trong vòng 7 ngày sau đăng ký. Dừa gọi nhóm 1.000 tài khoản này là cohort A và giữ lại để theo dõi về sau. Trước mắt, cần phân biệt ai mới tạo tài khoản và ai đã mua lần đầu.",
    "question": "Đăng ký xong thì tính là khách mới được chưa?",
    "exercise": "Tính tỷ lệ bắt đầu checkout và Activation Rate của cohort A. Vì sao không dùng chúng thay cho nhau?",
    "answer": "Bắt đầu checkout: 800/1.000 = 80%. Activation Rate: 600/1.000 = 60%. Bắt đầu checkout và thanh toán đơn đầu là hai event khác nhau, cho thấy hai mức tham gia khác nhau. Nhóm chọn thanh toán đơn đầu vì muốn người mới hoàn tất một lần mua, rồi kiểm tra họ có quay lại.",
    "reply": "Nếu anh muốn biết có bao nhiêu người mua lần đầu, mình phải đợi tới đơn đã thanh toán. Tạo tài khoản chưa tới bước đó.",
    "context": "Cohort A gồm 1.000 tài khoản đăng ký trong cùng một đợt. Mỗi người được theo dõi 7 ngày sau đăng ký. Nhóm này sẽ xuất hiện lại ở bài 23.",
    "deliverable": "“Trong 1.000 tài khoản của cohort A, có 600 người thanh toán đơn đầu trong 7 ngày, tức Activation Rate là 60%. Em sẽ theo dõi thêm giao hàng, hoàn trả và mua lại để xem mốc này có phản ánh trải nghiệm tốt không.”",
    "bridge": "Có thêm người mua là điều nhóm mong muốn. Nhưng khi mở báo cáo doanh thu, Dừa lại gặp một chuyện khác: người mua tăng mà tổng tiền thu về vẫn giảm."
  },
  "growth-04": {
    "intro": "“Tháng này có 1.200 người mua, tháng trước chỉ có 1.000. Sao Revenue lại thấp hơn?” Sếp Dưa hỏi khi xem báo cáo bán hàng. Dừa kiểm tra số tiền bình quân mỗi người: từ 100.000 đồng xuống còn 80.000 đồng. Đơn hàng có thể nhỏ hơn, khách mua ít lần hơn hoặc ưu đãi nhiều hơn. Dừa tính lại tổng tiền trước rồi mới tìm lý do.",
    "question": "Khách tăng 20% mà doanh thu giảm, có nhầm số không em?",
    "exercise": "Tính revenue hai kỳ và Growth Rate. Dừa cần xin thêm thông tin gì để tìm nguyên nhân?",
    "answer": "Revenue là 100 triệu và 96 triệu, giảm 4%. Số người mua tăng 20% nhưng revenue/người mua giảm 20%; 1,2 × 0,8 = 0,96. Cần xem nhóm sản phẩm, số lần mua, ưu đãi và hành vi khách mới/cũ.",
    "reply": "Chưa chắc nhầm anh ạ. Có thêm khách, nhưng bình quân mỗi người mua ít tiền hơn. Mình nhân hai phần này lại sẽ thấy.",
    "context": "Đây là báo cáo bán hàng của hai kỳ dài bằng nhau. Số người mua trong bảng là toàn bộ Buyers của mỗi kỳ, không phải cohort A ở bài 3.",
    "deliverable": "“Người mua tăng 20%, nhưng Revenue giảm từ 100 xuống 96 triệu. Bình quân mỗi người chi ít hơn. Em sẽ xem theo nhóm sản phẩm và khách mới, khách cũ để biết phần giảm nằm ở đâu.”",
    "bridge": "Cùng một báo cáo mà số người mua tăng, doanh thu lại giảm. Đến lúc giao KPI, nhóm cần nói rõ mình muốn cải thiện điều gì và sẽ tính bằng cách nào."
  },
  "growth-05": {
    "intro": "Nhóm chọn Activation Rate trong 7 ngày làm KPI. Đến ngày báo cáo, file có 100 tài khoản mới và 32 người đã mua lần đầu. Một bạn tính ngay: “32% nhé.” Dừa nhìn cột ngày đăng ký và nhận ra 20 tài khoản mới tạo hôm qua. Họ vẫn còn gần cả tuần để mua. Nếu chốt luôn trên 100 người, nhóm đang tính cả những người chưa hết thời hạn.",
    "question": "File có 100 tài khoản, sao em chỉ lấy 80 để tính?",
    "exercise": "Trong 80 người đủ thời gian, 32 người đã thanh toán đơn đầu tiên đúng hạn. Dừa nên báo KPI và phần còn chờ thế nào?",
    "answer": "Activation Rate 7 ngày = 32/80 = 40%. Báo riêng 20 tài khoản chưa đủ observation window. 32/100 = 32% dùng sai denominator cho một KPI đã chốt đủ 7 ngày.",
    "reply": "Vì mình đã hẹn theo dõi mỗi người đủ 7 ngày. Hai mươi người còn thời gian, em để riêng chứ chưa chốt là họ không mua.",
    "context": "Đợt đăng ký này có 100 tài khoản. Tại ngày làm báo cáo, 80 tài khoản đã có đủ 7 ngày theo dõi; 20 tài khoản vẫn còn thời gian.",
    "deliverable": "“Activation Rate là 40% trên 80 tài khoản đã đủ 7 ngày. Còn 20 tài khoản chưa đủ thời gian, em sẽ cập nhật khi hết hạn theo dõi.”",
    "bridge": "KPI đã có cách tính chung. Nhưng sang cuộc họp marketing, Dừa lại thấy cùng một campaign mà ba người báo ba mức chi phí khác nhau."
  },
  "growth-06": {
    "intro": "Marketing báo một campaign tốn khoảng 143.000 đồng cho mỗi order. Finance lại đưa con số 250.000 đồng cho mỗi khách mới. Sếp Dưa tưởng hai bên tính sai. Dừa xin bảng gốc: 20 triệu tiền quảng cáo, 5 triệu làm nội dung, 100 khách mua lần đầu và 140 orders. Hai bên đang chia cho hai thứ khác nhau, lại chưa tính cùng các khoản chi.",
    "question": "Cùng một campaign, sao mỗi người báo một giá?",
    "exercise": "Tính cost per order, CAC theo ad spend, CAC gồm nội dung và ROAS. Mỗi số cần ghi chú gì?",
    "answer": "Cost per order ≈ 142.857 đồng. CAC theo ad spend = 200.000 đồng; gồm nội dung = 250.000 đồng. ROAS = 60/20 = 3. Cần ghi phạm vi chi phí, định nghĩa khách mới và attribution rule; chưa kết luận profit.",
    "reply": "Một bên tính tiền quảng cáo cho mỗi order, một bên tính cả nội dung cho mỗi khách mới. Em ghi rõ từng phép chia để mình dùng đúng số.",
    "context": "Các khoản chi và giao dịch dưới đây thuộc cùng một campaign. “Khách mới” là người mua lần đầu; một người có thể tạo nhiều orders.",
    "deliverable": "“Tính cả nội dung, CAC là 250.000 đồng. Nếu chỉ tính quảng cáo trên số orders, cost per order khoảng 142.857 đồng. ROAS bằng 3, nhưng chưa trừ giá vốn nên chưa nói campaign có lãi.”",
    "bridge": "Bảng còn ghi 60 triệu Revenue cho campaign. Dừa muốn biết hệ thống đã gán các đơn hàng đó cho quảng cáo như thế nào, nhất là khi khách có thể thấy cửa hàng ở nhiều nơi."
  },
  "growth-07": {
    "intro": "Một khách kể: chị biết cửa hàng qua video, lên mạng đọc review rồi vài ngày sau mới bấm email để đặt hàng. Trong báo cáo, order ấy được ghi cho email. “Video không ra đơn thì cắt bớt nhé?”, sếp Dưa hỏi. Dừa thấy cần phân biệt cách hệ thống ghi nhận với những gì đã khiến khách quyết định mua.",
    "question": "Đơn này tính cho email rồi, vậy video có giúp gì đâu?",
    "exercise": "Dừa có được đề xuất dừng video chỉ từ báo cáo last-touch không? Cần kiểm tra thêm gì?",
    "answer": "Chưa. Email được ghi nhận theo attribution rule, còn video và review có thể hỗ trợ trước đó. Cần kiểm tra tracking, identity, nguồn người mới và cách đánh giá đóng góp của từng channel trước khi cắt ngân sách.",
    "reply": "Khách biết đến mình qua video trước anh ạ. Email là lần bấm cuối, chứ chưa chắc là lý do duy nhất khiến chị ấy mua.",
    "context": "Bảng kể lại các lần tiếp xúc của một khách trước lúc mua. Các dòng nêu điều muốn tìm hiểu, chưa phải kết luận khách đã nghĩ gì.",
    "deliverable": "“Theo last-touch attribution, order được ghi cho email. Em chưa đề nghị cắt video từ số này. Mình cần xem thêm khách biết tới cửa hàng bằng cách nào và dữ liệu đang bỏ sót đoạn nào.”",
    "bridge": "Câu chuyện của một khách giúp Dừa hiểu đường đi tới lúc mua. Còn nếu muốn biết có bao nhiêu người đi tiếp và bao nhiêu người dừng lại, Dừa cần đếm các bước trên một nhóm lớn hơn."
  },
  "growth-08": {
    "intro": "Dừa cùng kỹ sư lấy thử một nhóm 1.000 người đã xem sản phẩm. Trong 7 ngày, 200 người thêm hàng vào giỏ; trong nhóm đó, 100 người mua. Sếp Dưa nhìn bảng và hỏi: “Vậy tỷ lệ mua là 50% hay 10%?” Cả hai số đều tính được, nhưng mỗi số đang bắt đầu từ một nhóm khác nhau.",
    "question": "100 người mua thì tỷ lệ là 50% hay 10%?",
    "exercise": "Tính hai Step Conversion Rates và Overall Conversion Rate. Vì sao có thể nhân hai step rates trong sample này?",
    "answer": "200/1.000 = 20%; 100/200 = 50%; overall = 100/1.000 = 10%. 20% × 50% = 10% vì đây là các tập người lồng nhau, đúng thứ tự và cùng window.",
    "reply": "Nếu bắt đầu từ người đã thêm giỏ thì là 50%. Nếu hỏi từ tất cả người xem sản phẩm thì là 10%. Mình phải nói rõ đang hỏi từ bước nào.",
    "context": "Nhóm lấy riêng 1.000 người xem sản phẩm và theo dõi 7 ngày. Đây là ví dụ tập đọc funnel, không phải số toàn website trong báo cáo đầu khóa.",
    "deliverable": "“Trong nhóm này, 20% người xem thêm giỏ. Một nửa số người thêm giỏ mua hàng. Tính từ đầu tới cuối, Overall Conversion Rate là 10% trong 7 ngày.”",
    "bridge": "Funnel vừa rồi chỉ theo tới lúc mua. Sếp Dưa còn muốn biết khách có quay lại không, có giới thiệu bạn bè không. Dừa cần một cách nhìn rộng hơn luồng mua đầu tiên."
  },
  "growth-09": {
    "intro": "Dừa rà lại dashboard: có tiền quảng cáo, người mới và đơn hàng, nhưng gần như không có gì về khách sau lần mua đầu. Khách hài lòng rồi quay lại, hay mua một lần rồi thôi, cả nhóm chưa trả lời được. Dừa thử xếp các câu hỏi vào AARRR để xem đang thiếu thông tin ở đâu. Không cần thêm thật nhiều chỉ số; cần biết mỗi chỉ số sẽ giúp trả lời câu hỏi nào.",
    "question": "Dashboard có người mới và doanh thu rồi, còn thiếu gì nữa?",
    "exercise": "Chọn một event hoặc metric cho từng phần AARRR. Với Referral, vì sao không chỉ đếm lượt chia sẻ?",
    "answer": "Có thể chọn New Users theo source; Activation Rate 7 ngày; Monthly Retention; người được mời thanh toán đơn đầu tiên; người mua và net revenue. Lượt chia sẻ chưa cho biết có ai được mời đến và nhận được giá trị.",
    "reply": "Mình chưa biết khách mua lần đầu xong có quay lại không, cũng chưa biết người được giới thiệu có tới mua không. Em muốn theo dõi thêm hai phần đó.",
    "context": "Bảng dưới gắn AARRR với các câu hỏi của cửa hàng. Mỗi dòng là một phần cần theo dõi, không phải một nhóm người để cộng thành tổng.",
    "deliverable": "“Dashboard đang cho biết khách đến và mua bao nhiêu, nhưng chưa cho thấy họ có quay lại. Em sẽ bổ sung theo dõi mua lần đầu, mua lại và khách được giới thiệu, rồi chọn phần cần phân tích theo mục tiêu hiện tại.”",
    "bridge": "Nhìn lại từ đầu, câu hỏi đầu tiên vẫn là khách tới từ đâu. Marketing gửi Dừa hai nguồn khách và khen nguồn A vì mang về nhiều người hơn hẳn."
  },
  "growth-10": {
    "intro": "“Nguồn A tốt nhất tuần này”, một bạn marketing nói. A mang về 1.000 New Users, còn B chỉ có 300. Dừa nhìn thêm cột người mua: A có 20, B có 30. Nguồn ít người hơn lại có nhiều người mua hơn. Trước khi đánh giá A tốt hơn B, cả nhóm cần đặt hai cột cạnh nhau.",
    "question": "A mang khách tới đông hơn ba lần, sao em vẫn chú ý B?",
    "exercise": "Tính Conversion Rate của A và B. Bảng đã đủ để chọn ngân sách chưa?",
    "answer": "A: 20/1.000 = 2%; B: 30/300 = 10%. B có cả số người mua và Conversion Rate cao hơn trong bảng. Chưa có cost, giá trị khách hay khả năng scale nên chưa đủ để phân bổ ngân sách.",
    "reply": "Vì B có 30 người mua, còn A có 20. Em tính thêm Conversion Rate để so, rồi xin chi phí của từng nguồn.",
    "context": "Nguồn A và B cùng đếm New Users và số người mua trong 7 ngày từ lần ghé đầu. Chưa có chi phí; bài 12 sẽ bổ sung cho đúng hai nguồn này.",
    "deliverable": "“B có 30 Buyers trên 300 New Users, còn A có 20 trên 1.000. B đáng tìm hiểu thêm. Chưa có chi phí nên em chưa đề nghị chuyển hết ngân sách sang B.”",
    "bridge": "Khi xin thêm file từ marketing, Dừa nhận ra một bảng đếm Users, bảng kia đếm Sessions. Trước khi ghép nguồn với chi phí, cần chắc rằng mình đang đọc đúng đơn vị."
  },
  "growth-11": {
    "intro": "Sếp Dưa mở hai file rồi hỏi: “Bên này có 150 lượt ghé, sao bên kia chỉ có 100 người? Mất dữ liệu à?” Dừa nhìn tên cột: một bên là Sessions, một bên là Users. Một người có thể ghé website buổi sáng, quay lại buổi tối và xem nhiều trang mỗi lần. Các số khác nhau chưa có nghĩa là một file bị thiếu.",
    "question": "450 Page views mà chỉ có 100 Users, những người còn lại đâu?",
    "exercise": "Tính Sessions/User và Page views/Session. Có được lấy 100 + 60 thành tổng Users không?",
    "answer": "Sessions/User = 150/100 = 1,5; Page views/Session = 450/150 = 3. 60 New Users đã nằm trong 100 Users nên không cộng thêm. Cần giữ đúng identity definition khi so kỳ hoặc source.",
    "reply": "Page views đếm lượt xem trang anh ạ. Một người xem nhiều trang vẫn chỉ là một User. Mình không lấy số lượt xem trừ số người được.",
    "context": "Bảng này nhìn hoạt động truy cập trong cùng một kỳ bằng bốn cách đếm. Chúng mô tả cùng website, nhưng không cộng với nhau để tính số khách.",
    "deliverable": "“100 Users tạo ra 150 Sessions và 450 Page views. Đây là ba đơn vị khác nhau. Trong 100 Users đã có 60 New Users, nên không cộng thêm 60 vào tổng.”",
    "bridge": "Giờ có thể đọc các file bằng cùng đơn vị. Dừa quay lại hai nguồn ở bài 10; lần này marketing đã bổ sung tiền chi để tính CAC."
  },
  "growth-12": {
    "intro": "Marketing gửi thêm chi phí cho hai nguồn ở bài 10: A chi 10 triệu để có 20 khách mua lần đầu; B chi 6 triệu để có 30 khách. “Thế chuyển hết sang B đi”, sếp Dưa nói. Dừa đồng ý B đáng thử thêm, nhưng chưa biết khi tăng chi thì còn giữ được mức chi phí hiện tại không.",
    "question": "CAC của B thấp hơn nhiều, chuyển hết sang B nhé?",
    "exercise": "Tính CAC hai sources. Một đề xuất thử hợp lý nên ghi thêm những gì?",
    "answer": "A = 10 triệu/20 = 500.000 đồng; B = 6 triệu/30 = 200.000 đồng. Có thể thử tăng B từng bước, giữ cùng cách tính và theo dõi CAC cùng chất lượng khách. Chưa chuyển toàn bộ vì chưa biết capacity, overlap và giá trị sau mua.",
    "reply": "Em muốn thử tăng từng đợt nhỏ trước. Nếu chi thêm mà khách không tăng tương ứng thì CAC sẽ khác, mình cần xem phần tiền tăng thêm hoạt động ra sao.",
    "context": "Giữ nguyên hai nguồn ở bài 10: A có 20 khách mua lần đầu, B có 30. Bảng mới thêm chi phí theo nguồn để tính CAC trên cùng nhóm khách.",
    "deliverable": "“CAC hiện tại của B là 200.000 đồng, A là 500.000 đồng. Em đề xuất thử tăng B trong mức chi được duyệt, ghi ngày xem lại và theo dõi cả khách mua lần đầu lẫn mua lại.”",
    "bridge": "Báo cáo thử ngân sách sẽ cần Conversion Rate. Trước khi dùng số trên dashboard, Dừa kiểm tra một lần nữa: dòng đó đang đếm người mua hay đếm orders?"
  },
  "growth-13": {
    "intro": "Dashboard ghi Conversion Rate là 12%: có 120 orders từ 1.000 Users. Dừa mở file orders ra đối chiếu thì chỉ thấy 80 mã người mua khác nhau. Một số người đã đặt nhiều đơn. Nếu câu hỏi là “bao nhiêu phần trăm người ghé đã mua”, 120 chưa phải con số để đặt lên tử số.",
    "question": "120 orders trên 1.000 Users thì 12% người đã mua chứ?",
    "exercise": "Tính buyer Conversion Rate và Orders/User. Hai kết quả khác nhau ở đâu?",
    "answer": "Buyer Conversion Rate = 80/1.000 = 8%. Orders/User = 120/1.000 = 0,12. Không gọi 0,12 orders/user là 12% người mua vì một người có thể có nhiều orders.",
    "reply": "Có người mua hơn một đơn anh ạ. File này có 80 người mua, nên Buyer Conversion Rate là 8%. Số orders em báo riêng.",
    "context": "Trong 1.000 New Users được theo dõi 7 ngày, có 80 người mua và 120 orders. Bảng còn ghi số người đã bắt đầu checkout để thấy một bước ở giữa.",
    "deliverable": "“Buyer Conversion Rate là 8%. Còn Orders/User là 0,12, tức bình quân 0,12 order mỗi User. Em sẽ để hai tên riêng trên dashboard để tránh đọc nhầm.”",
    "bridge": "Đếm đúng người mua mới trả lời được phần cuối. Để tìm nơi khách dừng, Dừa xin thêm các bước trước đó: xem sản phẩm, thêm giỏ và bắt đầu thanh toán."
  },
  "growth-14": {
    "intro": "“Khách bỏ ở đâu?”, sếp Dưa hỏi. Chỉ có số người xem và người mua thì Dừa chưa trả lời được. Kỹ sư gửi thêm dữ liệu của một nhóm 1.000 người: 200 thêm giỏ, 120 bắt đầu checkout và 90 mua. Giờ Dừa có thể nhìn từng đoạn thay vì coi tất cả người chưa mua là một nhóm giống nhau.",
    "question": "Có số người mua rồi, cần thêm các bước giữa để làm gì?",
    "exercise": "Tính Step Conversion Rates và Overall Conversion Rate. Bảng đủ để nói checkout bị lỗi chưa?",
    "answer": "Các step rates là 20%, 60%, 75%; overall = 90/1.000 = 9%. Số người không đi tiếp là 800, 80, 30. Bảng giúp khoanh vùng nhưng chưa xác nhận lỗi; cần kiểm tra tracking và thực hiện flow thực tế.",
    "reply": "Để biết nên xem chỗ nào trước. Nhưng em vẫn phải thử luồng mua và đối chiếu dữ liệu, không thấy tỷ lệ thấp là kết luận nút đó bị lỗi.",
    "context": "Đây là nhóm khác với bài 13: 1.000 người xem sản phẩm, 200 thêm giỏ, 120 bắt đầu checkout và 90 mua trong 7 ngày. Bài 15 dùng tiếp nhóm này.",
    "deliverable": "“Trong nhóm này, tỷ lệ đi tiếp lần lượt là 20%, 60% và 75%. Em sẽ đối chiếu purchase với đơn thanh toán, rồi tách theo thiết bị và nguồn khách để chọn nơi cần kiểm tra.”",
    "bridge": "Nhìn funnel, một người muốn sửa ngay chỗ có 800 khách dừng. Người khác nói sửa bước thanh toán cuối dễ hơn. Dừa cần cách so hai ý tưởng trước khi nhóm bắt tay làm."
  },
  "growth-15": {
    "intro": "Nhóm đang tranh luận nên sửa bước nào. “800 người xem mà không thêm giỏ, sửa chỗ đó trước”, một bạn nói. Kỹ sư lại thấy bước thanh toán cuối có thể cải thiện nhanh hơn. Dừa lấy bảng ở bài 14 ra tính thử. Tăng một bước có thể giúp bao nhiêu người đi tới lúc mua? Và để có mức tăng ấy, nhóm phải bỏ bao nhiêu công?",
    "question": "Chỗ mất nhiều người nhất thì đáng sửa trước nhất nhỉ?",
    "exercise": "So mức tăng từ 20% lên 21% ở bước đầu với từ 75% lên 80% ở bước cuối. Cần biết thêm gì để chọn?",
    "answer": "Kịch bản đầu thêm 1.000 × 1% × 60% × 75% = 4,5 người mua kỳ vọng. Kịch bản cuối thêm 120 × 5% = 6. Cần so effort, cost, rủi ro và độ hợp lý của mức tăng giả định trước khi chọn.",
    "reply": "Chưa chắc anh ạ. Thêm người vào giỏ vẫn còn vài bước mới tới mua. Em tính thử cả chuỗi rồi so với công sức sửa.",
    "context": "Hai phương án đều tính từ funnel ở bài 14. Mỗi phương án chỉ đổi một tỷ lệ và tạm giữ các tỷ lệ còn lại như cũ để tính thử.",
    "deliverable": "“Theo giả định đang dùng, hai cách có thể thêm bình quân 4,5 và 6 người mua. Em cần nhóm kỹ thuật ước lượng công sức và rủi ro trước khi chọn. Đây là số để so phương án, chưa phải kết quả đã đạt.”",
    "bridge": "Giả sử đã giúp khách mua lần đầu dễ hơn, công việc vẫn chưa xong. Dừa muốn biết sau đơn đầu, khách có quay lại cửa hàng không."
  },
  "growth-16": {
    "intro": "Marketing muốn gửi email để kéo khách quay lại. Một bạn đề nghị dùng lượt mở email để đánh giá; sếp Dưa lại muốn biết có thêm người mua lần nữa không. Dừa lấy 100 khách đã thanh toán đơn đầu làm nhóm theo dõi. Trong 30 ngày tiếp theo, 40 người mua lại; từ ngày 31 đến 60, có 30 người mua. Hai con số này gần với điều sếp đang hỏi hơn lượt mở email.",
    "question": "Khách mở email thì tính là đã quay lại được không?",
    "exercise": "Tính Monthly Retention của hai tháng. Có được khẳng định 30 người tháng 2 đều nằm trong 40 người tháng 1 không?",
    "answer": "Month 1 = 40/100 = 40%; Month 2 = 30/100 = 30%. Không được mặc định hai tập lồng nhau: người nghỉ tháng 1 vẫn có thể mua tháng 2. Cohort này đã đủ thời gian theo dõi.",
    "reply": "Nếu mình đang muốn biết mua lại thì chưa anh ạ. Em đếm đơn mua tiếp, còn mở email để xem riêng hiệu quả email.",
    "context": "Nhóm R1 có 100 khách đã thanh toán đơn đầu. Tất cả đã được theo dõi đủ 60 ngày sau đơn đó để đọc riêng hai khoảng 30 ngày.",
    "deliverable": "“Trong 100 khách này, 40% mua lại ở Month 1 và 30% ở Month 2. Hai nhóm người có thể khác nhau. Em đang đo Monthly Retention theo mua lại, không theo mở email.”",
    "bridge": "Một tháng chưa mua lại có đủ để gọi khách đã rời bỏ cửa hàng không? Trước khi tính Churn, Dừa và sếp cần thống nhất thế nào là không còn hoạt động."
  },
  "growth-17": {
    "intro": "“Khách active từ 200 lên 230 rồi, chắc giữ khách ổn”, sếp Dưa nhận xét. Dừa tách bảng ra: có 50 khách mua lần đầu, nhưng 20 khách cũ vừa chuyển sang nhóm không hoạt động. Ở cửa hàng này, nhóm tạm gọi khách không hoạt động khi quá 90 ngày chưa mua lại. Đây là quy ước để theo dõi, không phải biết chắc khách sẽ không bao giờ quay lại.",
    "question": "Tổng khách vẫn tăng, mình cần lo Churn nữa không?",
    "exercise": "Tính Customer Churn Rate và số khách cuối kỳ. Vì sao không chia 20 cho 230?",
    "answer": "Churn = 20/200 = 10%; khách cuối kỳ = 200 - 20 + 50 = 230. 50 khách mới không làm thay đổi Churn của cohort đầu kỳ. Chia 20/230 sẽ dùng sai denominator.",
    "reply": "Vẫn cần anh ạ. Năm mươi khách mới làm tổng tăng, nhưng mình vẫn có 20 khách cũ quá 90 ngày chưa mua lại. Em muốn xem riêng nhóm đó.",
    "context": "Theo quy ước active của cửa hàng, đầu kỳ có 200 khách. Cuối kỳ, 20 người trong nhóm này quá 90 ngày chưa mua; có 50 khách mua lần đầu và không có khách cũ quay lại.",
    "deliverable": "“Có 20 trong 200 khách đầu kỳ chuyển sang không hoạt động, tức Customer Churn Rate là 10% theo mốc 90 ngày của cửa hàng. Tổng active tăng lên 230 nhờ khách mới; nhóm cũ vẫn cần được xem riêng.”",
    "bridge": "Dừa đã giữ riêng nhóm khách đầu kỳ khi tính Churn. Với Retention cũng vậy: nếu muốn so hai đợt khách mới, cần theo dõi mỗi đợt đủ cùng một khoảng thời gian."
  },
  "growth-18": {
    "intro": "Bảng Retention mới có một ô trống. Nhóm R2 mua lại nhiều hơn R1 trong Month 1, nhưng chưa đi hết Month 2. “Điền 0 cho biểu đồ đủ cột nhé?”, sếp Dưa hỏi. Dừa giữ ô đó là pending. Chưa chờ hết thời gian và đã chờ hết mà không ai mua là hai chuyện khác nhau.",
    "question": "Ô Month 2 chưa có số thì điền 0 được không?",
    "exercise": "So Month 1 của R1 và R2, rồi tính Retention Rate gộp. Xử lý Month 2 của R2 thế nào?",
    "answer": "R1 = 40%, R2 = 50%, chênh 10 percentage points và cao hơn 25% tương đối. Rate gộp = (40 + 100)/(100 + 200) ≈ 46,67%, không phải 45%. Month 2 của R2 để pending.",
    "reply": "Chưa được anh ạ. Nhóm R2 còn thời gian để mua. Điền 0 sẽ làm người đọc tưởng mình đã theo dõi xong mà không ai quay lại.",
    "context": "R1 có 100 khách, R2 có 200 khách. Cả hai đã đủ Month 1, nhưng R2 chưa hết Month 2. R1/R2 khác với cohort A/B của bài 3 và 23.",
    "deliverable": "“Month 1 của R2 là 50%, cao hơn R1 10 percentage points. Gộp hai nhóm là 46,67%. Month 2 của R2 còn pending; em chưa dùng bảng này để khẳng định thay đổi mới đã cải thiện Retention.”",
    "bridge": "Các bảng giúp khoanh chỗ cần tìm hiểu. Khi mở dữ liệu đăng ký, Dừa thấy nhiều người gặp cùng một lỗi điện thoại. Giờ nhóm phải chọn cách xử lý có lý do, thay vì sửa theo cảm giác."
  },
  "growth-19": {
    "intro": "Trong 1.000 người xem form đăng ký, có 120 người từng nhận lỗi ở trường điện thoại. Một bạn đề nghị bỏ hẳn trường này cho nhanh. Dừa thử nhập vài kiểu số trước. Có thể khách không hiểu định dạng, cũng có thể hệ thống đang từ chối số hợp lệ. Hai trường hợp cần xử lý khác nhau; số 120 chưa nói được nên chọn cách nào.",
    "question": "120 người gặp lỗi, bỏ trường điện thoại luôn nhé?",
    "exercise": "Viết một Hypothesis và hai metric để kiểm tra thay đổi hướng dẫn trường điện thoại.",
    "answer": "Với người mới gặp khó ở trường điện thoại, hướng dẫn định dạng rõ hơn có thể giảm nhập sai và giúp hoàn tất sign-up. Theo dõi Sign-up Conversion Rate cùng valid-account rate và Activation Rate; trước hết xác nhận lỗi thực tế.",
    "reply": "Để em thử lỗi trước đã. Nếu chỉ cần ghi rõ cách nhập thì mình chưa phải bỏ thông tin dùng để liên hệ khách.",
    "context": "Trong cùng nhóm xem form đăng ký, hệ thống ghi người bắt đầu nhập, người nhận lỗi điện thoại và người hoàn tất. Một người có thể thuộc nhiều dòng.",
    "deliverable": "“Em sẽ kiểm tra các số bị từ chối và thông báo lỗi. Nếu thử cách hướng dẫn mới, nhóm đo cả Sign-up Conversion Rate, tài khoản hợp lệ và mua lần đầu. Tăng đăng ký mà thêm nhiều tài khoản sai thì chưa đạt mục tiêu.”",
    "bridge": "Sửa một lỗi đã xác nhận là một việc. Với ý tưởng chưa biết có giúp khách hay không, nhóm cần cách so sánh. Dừa chuẩn bị đọc kết quả một A/B test ở luồng mua."
  },
  "growth-20": {
    "intro": "“B được 12%, A chỉ 10%. Dùng B luôn nhé?”, sếp Dưa nhắn khi xem Experiment X. Mỗi nhóm có 1.000 người; A có 100 người mua, B có 120. Dừa thấy B cao hơn trong lần đo này. Nhưng nếu chia một nhóm khách khác để thử, khoảng cách có thể thay đổi. Trước khi chọn, cần đọc cả mức chênh và độ không chắc chắn của nó.",
    "question": "B hơn A rồi, mình kết thúc test được chưa?",
    "exercise": "Tính observed uplift tuyệt đối và tương đối. Confidence Interval trong bài có đủ để tuyên bố B tốt hơn không?",
    "answer": "B hơn 2 percentage points, tương đối là 20% so với A. Normal-approximation 95% Confidence Interval của chênh lệch khoảng -0,74 đến +4,74 percentage points, còn chứa 0. Chưa đủ cơ sở chọn B là winner theo cách đánh giá này.",
    "reply": "B đang cao hơn trong dữ liệu này. Em cần xem Confidence Interval, cách chia nhóm và mốc kết thúc mình đã chốt trước khi chọn anh ạ.",
    "context": "Experiment X chia ngẫu nhiên 1.000 người vào A và 1.000 người vào B. Mỗi nhóm được theo dõi mua hàng trong cùng một khoảng thời gian.",
    "deliverable": "“B cao hơn 2 percentage points trong dữ liệu quan sát. Nhưng 95% Confidence Interval còn chứa 0, nên chưa đủ cơ sở chọn B theo cách đánh giá này. Em sẽ kiểm tra chất lượng test và đọc kết quả theo kế hoạch đã chốt.”",
    "bridge": "Ngay cả khi thêm người mua thật, ưu đãi vẫn có thể làm tổng tiền thấp đi. Dừa xem một test khác để trả lời câu hỏi: tỷ lệ mua cao hơn có đáng đánh đổi không?"
  },
  "growth-21": {
    "intro": "Ở một test ưu đãi khác, B có tỷ lệ mua 11%, cao hơn A là 10%. Nhóm định dùng ưu đãi của B cho toàn website. Finance gửi thêm một cột: AOV của B chỉ 170.000 đồng, trong khi A là 200.000 đồng. Dừa tính số tiền bình quân trên tất cả người được chia vào mỗi nhóm, kể cả những người không mua.",
    "question": "Thêm người mua rồi, ưu đãi này thành công chứ?",
    "exercise": "Theo giả định mỗi buyer có một order, tính Revenue Per User của A và B. Cần thêm gì để chọn rollout?",
    "answer": "A = 10% × 200.000 = 20.000 đồng; B = 11% × 170.000 = 18.700 đồng, giảm 6,5%. Còn cần cost, Contribution, uncertainty và guardrails trước khi quyết định.",
    "reply": "Em tính ra tiền bình quân trên mỗi người ở B lại thấp hơn. Mình cần xem cả doanh thu, chi phí ưu đãi và mức dao động của kết quả trước khi dùng rộng.",
    "context": "Experiment Y thử ưu đãi, khác Experiment X ở bài 20. Ví dụ giả sử mỗi Buyer có đúng một order để tách ảnh hưởng của tỷ lệ mua và AOV.",
    "deliverable": "“B có Conversion Rate cao hơn nhưng Revenue Per User quan sát thấp hơn 6,5%. Em chưa đề nghị áp dụng rộng chỉ từ tỷ lệ mua. Nhóm cần xem chi phí, hoàn trả và độ không chắc chắn của kết quả tiền.”",
    "bridge": "Hai test cho Dừa thêm cách đọc kết quả mà không vội chọn một con số đẹp. Giờ quay lại câu hỏi đầu khóa: người ghé đông hơn, vì sao người mua lại ít đi?"
  },
  "growth-22": {
    "intro": "Sếp Dưa mở lại báo cáo đầu khóa: 10.000 lên 15.000 Users, nhưng Buyers từ 500 còn 450. “Giờ em sẽ bắt đầu kiểm tra từ đâu?” Lần này Dừa có thêm số người thêm giỏ của từng kỳ. Thay vì đoán ngay quảng cáo hay checkout có vấn đề, Dừa tách đường đi tới lúc mua để biết cần xin dữ liệu gì tiếp.",
    "question": "Với bảng mới này, em kiểm tra việc gì trước?",
    "exercise": "Viết một readout gồm kết quả đã biết, ba việc kiểm tra tiếp và một điều chưa thể kết luận.",
    "answer": "Overall Conversion Rate giảm 5% xuống 3%; add-to-cart rate giảm 20% xuống 14%, cart-to-purchase từ 25% xuống khoảng 21,43%. Kiểm tra tracking, tách source/device rồi rà flow thực tế. Chưa thể nói lỗi checkout hoặc source nào gây ra toàn bộ mức giảm.",
    "reply": "Em đối chiếu cách ghi nhận hai kỳ, rồi xem từng nguồn khách và thiết bị. Bảng tổng cho thấy cả hai bước đều giảm, nhưng chưa chỉ ra lý do.",
    "context": "Đúng hai kỳ A/B ở bài 1, giờ có thêm số người thêm giỏ. Các phần trăm trong bảng đều tính từ số người, dùng cùng cách ghi nhận và thời hạn.",
    "deliverable": "“Tỷ lệ từ xem tới thêm giỏ và từ giỏ tới mua đều giảm. Em sẽ xác nhận tracking, tách nguồn khách và thiết bị rồi thử luồng mua ở nhóm có thay đổi lớn. Chưa đủ dữ liệu để kết luận checkout hay quảng cáo gây ra toàn bộ mức giảm.”",
    "bridge": "Báo cáo website chỉ theo tới lúc mua. Dừa còn giữ cohort A từ bài 3 để xem người mới có mua lần đầu và quay lại không. Đợt đăng ký tiếp theo vừa đủ thời gian để đem ra so."
  },
  "growth-23": {
    "intro": "“Đợt này thêm được 500 tài khoản”, marketing báo. Sếp Dưa hỏi Dừa có nên đẩy mạnh thu hút khách mới nữa không. Dừa mở cohort A đã lưu ở bài 3: 1.000 đăng ký, 600 người mua lần đầu. Cohort B có 1.500 đăng ký nhưng vẫn chỉ 600 người mua lần đầu. Số người mua lại còn từ 240 xuống 180. Thêm tài khoản chưa mang tới kết quả nhóm mong đợi.",
    "question": "Thêm 500 đăng ký rồi, sao em chưa muốn tăng Acquisition?",
    "exercise": "Tính ba rates của từng cohort và đề xuất một phân tích tiếp theo.",
    "answer": "A: Activation 60%, Retention sau activation 40%, hết chuỗi/sign-ups 24%. B: 40%, 30%, 12%. Repeat buyers giảm từ 240 xuống 180, tức 25%. Tách theo source và rà onboarding/purchase flow để phân biệt user mix với vấn đề trải nghiệm.",
    "reply": "Vì số người mua lần đầu không tăng, còn người mua lại đang giảm. Em muốn biết khách mới tới từ đâu và họ gặp gì khi mua trước đã.",
    "context": "A là cohort 1.000 đăng ký từng theo dõi ở bài 3; B là đợt tiếp theo. Cả hai đã đủ 7 ngày để mua lần đầu và thêm 30 ngày để đo mua lại sau đơn đầu.",
    "deliverable": "“B có thêm đăng ký nhưng vẫn chỉ 600 người mua lần đầu, bằng A; người mua lại giảm từ 240 còn 180. Em sẽ tách theo nguồn khách và thiết bị để tìm nơi thay đổi, rồi xem phản hồi và luồng mua ở nhóm đó.”",
    "bridge": "Dừa đã theo được từ lúc khách tới, mua lần đầu tới mua lại. Còn một phần phải ghép vào trước khi trả lời chuyện tăng ngân sách: sau giá vốn và marketing, cửa hàng còn lại bao nhiêu tiền?"
  },
  "growth-24": {
    "intro": "“Lần này doanh thu tăng thật rồi nhé”, sếp Dưa nói. Báo cáo ghi Revenue từ 300 lên 330 triệu đồng. Dừa nhìn xuống hai khoản bên dưới: giá vốn tăng từ 180 lên 198 triệu, marketing từ 40 lên 70 triệu. Thu thêm 30 triệu nhưng chi thêm 48 triệu. Trước khi trả lời có tăng ngân sách hay không, Dừa tính phần còn lại trong đúng các khoản của bảng.",
    "question": "Doanh thu tăng rồi, lần này tăng ngân sách được chứ?",
    "exercise": "Viết một đề xuất ngân sách gồm kết quả, giới hạn và bước tiếp theo có owner.",
    "answer": "Revenue tăng 10% nhưng Contribution trong phạm vi đã chọn giảm từ 80 xuống 62 triệu, tức giảm 18 triệu. Chưa gọi là net profit. Đề xuất marketing và finance tách cost/value theo source, product theo dõi repeat purchase/Retention, rồi thử budget nhỏ có thời điểm review.",
    "reply": "Doanh thu tăng 30 triệu, nhưng giá vốn và marketing cộng lại tăng 48 triệu. Em muốn xem khoản chi thêm mang về nhóm khách nào trước khi đề xuất tăng tiếp.",
    "context": "Bảng bán hàng của hai kỳ dài bằng nhau, gồm Buyers, Orders, AOV, Revenue, giá vốn và marketing. Ví dụ chỉ trừ hai khoản chi đã ghi, chưa gồm mọi chi phí của công ty.",
    "deliverable": "“Revenue tăng 10%, nhưng Contribution sau giá vốn và marketing giảm từ 80 còn 62 triệu. Em đề nghị tách chi phí và khách mua lần đầu theo nguồn, theo dõi mua lại và hoàn trả, rồi xem một phương án tăng chi có giới hạn. Đây chưa phải net profit vì còn các chi phí khác.”",
    "bridge": "Ở báo cáo đầu tiên, một dòng Users tăng khiến cả nhóm muốn chi thêm. Đến đây, Dừa đã biết cần hỏi tiếp về người mua, mua lại, doanh thu và chi phí. Khi gặp báo cáo khác, bạn có thể bắt đầu từ điều người ra quyết định đang hỏi rồi lần theo số liệu như vậy."
  }
}
