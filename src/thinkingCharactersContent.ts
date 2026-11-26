export type ThinkingCharacterScene = 'question' | 'compare' | 'desk' | 'present' | 'detective' | 'team' | 'funnel' | 'cohort' | 'experiment' | 'decision'
export const thinkingCharacterStories: Record<string, {scene:ThinkingCharacterScene;question:string;answer:string;description:string}> = {
  "data-driven-01": {
    "scene": "question",
    "question": "CV em ghi data-driven. Anh đưa hai chiến dịch, em chọn bằng số liệu hay bằng niềm tin?",
    "answer": "Em cần biết anh muốn tăng lợi nhuận hay tìm thêm khách mới trước ạ. Hai mục tiêu có thể dẫn đến hai lựa chọn khác nhau, dù mình dùng cùng một bảng số liệu.",
    "description": "Hai đồng nghiệp đặt câu hỏi trước một bản báo cáo"
  },
  "data-driven-02": {
    "scene": "compare",
    "question": "Dừa, ưu đãi kéo đơn lên rồi. Anh bấm nhân rộng nhé, hay em còn định làm anh hồi hộp?",
    "answer": "Chưa nên nhân rộng ngay anh ạ. Đơn tăng nhưng tiền còn lại sau các chi phí đang tính giảm từ 30 xuống 18 triệu. Nếu mục tiêu là phần tiền còn lại trong kỳ, ưu đãi này chưa đạt.",
    "description": "Người phân tích cân nhắc hai bảng kết quả"
  },
  "data-driven-03": {
    "scene": "desk",
    "question": "Em bảo đi sớm đỡ tắc. Có số liệu không, hay đây là chiến dịch vận động anh dậy sớm?",
    "answer": "Em có ghi giờ xuất phát và thời gian đi làm từng ngày ạ. Khi so sánh, mình giữ cả những ngày mưa hoặc có sự cố để biết đi sớm có nhanh hơn và có dễ bị trễ không.",
    "description": "Người phân tích kiểm tra bảng dữ liệu trên máy tính"
  },
  "data-driven-04": {
    "scene": "question",
    "question": "Dừa ơi, doanh thu tháng này nhìn hơi tụt mood. Em soi giúp anh xem nó tụt ở đâu.",
    "answer": "Anh muốn so doanh thu với tháng trước hay với kế hoạch, và đang nói đến cửa hàng nào ạ? Biết rõ hai điều đó, em mới xác định được giảm bao nhiêu và cần kiểm tra ở đâu.",
    "description": "Hai đồng nghiệp đặt câu hỏi trước một bản báo cáo"
  },
  "data-driven-05": {
    "scene": "desk",
    "question": "Em cần dữ liệu gì cứ nói. Hay anh xin hết các bảng cho em luôn, cho hoành tráng?",
    "answer": "Anh cho em mã đơn, doanh thu, trạng thái đơn, ngày và kênh bán trước ạ. Những cột này giúp em phân biệt doanh thu giảm vì ít đơn hơn hay vì mỗi đơn có giá trị thấp hơn.",
    "description": "Người phân tích kiểm tra bảng dữ liệu trên máy tính"
  },
  "data-driven-06": {
    "scene": "detective",
    "question": "Tăng giá xong khách mua ít hẳn. Anh đoán do giá. Em xác nhận giúp anh cái?",
    "answer": "Chưa thể kết luận do giá ngay anh ạ. Khách cũng có thể không mua vì hết hàng hoặc lỗi thanh toán. Em sẽ kiểm tra từng khả năng để xem bằng chứng phù hợp với cách giải thích nào.",
    "description": "Người phân tích dùng kính lúp kiểm tra báo cáo"
  },
  "data-driven-07": {
    "scene": "desk",
    "question": "Hai báo cáo AOV ra hai số. Em xem ai tính sai để anh còn chốt họp.",
    "answer": "Có thể hai báo cáo đang dùng cách tính giá trị đơn trung bình khác nhau ạ. Em sẽ xem mỗi bên có loại đơn hủy, trừ giảm giá và hoàn trả giống nhau không, rồi kiểm tra cách đếm đơn.",
    "description": "Người phân tích kiểm tra bảng dữ liệu trên máy tính"
  },
  "data-driven-08": {
    "scene": "present",
    "question": "Anh muốn mua lại từ 20% lên 25%. Có mỗi 5 thôi mà, em nhỉ?",
    "answer": "Từ 20% lên 25% là tăng 5 điểm phần trăm ạ. Với cùng nhóm 200 khách, số người mua lại phải tăng từ 40 lên 50, tức cần thêm 10 người mua lại.",
    "description": "Người phân tích giải thích biểu đồ cho đồng nghiệp"
  },
  "data-driven-09": {
    "scene": "compare",
    "question": "Giao nhanh hơn hẳn một ngày. Em ghi vào báo cáo là cải tiến thành công nhé?",
    "answer": "Giao nhanh hơn là một điểm tốt, nhưng số đơn giao sai lại tăng từ 10 lên 40 trên cùng 1.000 đơn ạ. Mình cần xem lợi ích giao nhanh có bù được chi phí và ảnh hưởng của 30 đơn sai thêm không.",
    "description": "Người phân tích cân nhắc hai bảng kết quả"
  },
  "data-driven-10": {
    "scene": "detective",
    "question": "Bảng có ba dòng mà em báo hai đơn. Một đơn đi đâu rồi, Dừa?",
    "answer": "Không mất đơn nào ạ. O01 mua hai món nên chiếm hai dòng; O02 có một dòng. Bảng có ba dòng sản phẩm nhưng chỉ hai mã đơn khác nhau, nên mình tính hai đơn.",
    "description": "Người phân tích dùng kính lúp kiểm tra báo cáo"
  },
  "data-driven-11": {
    "scene": "present",
    "question": "Cột tháng này thấp thế kia, em chuẩn bị cho anh một lời giải thích thật thuyết phục nhé.",
    "answer": "Doanh thu thực tế giảm 20% ạ. Biểu đồ bắt đầu trục ở 150 triệu nên phần cột nhìn thấy chênh nhau lớn hơn nhiều. Mình cần đọc giá trị gốc, không chỉ nhìn độ cao cột.",
    "description": "Người phân tích giải thích biểu đồ cho đồng nghiệp"
  },
  "data-driven-12": {
    "scene": "detective",
    "question": "Tuần cuối tăng vọt! Anh đưa mức này vào kế hoạch tuần tới luôn nhé?",
    "answer": "Chưa nên lấy cả mức tăng đó làm kế hoạch thường xuyên ạ. Tuần cuối có một đơn sỉ 60 triệu; bỏ riêng đơn này để phân tích thì phần còn lại vẫn quanh 100 triệu. Mình chưa biết đơn sỉ có lặp lại tuần sau không.",
    "description": "Người phân tích dùng kính lúp kiểm tra báo cáo"
  },
  "data-driven-13": {
    "scene": "compare",
    "question": "Tổng giảm mà bình quân ngày tăng? Em giải thích giúp anh, hai số này có đang cãi nhau không?",
    "answer": "Hai kỳ có số ngày hoạt động khác nhau ạ. Kỳ A bán 30 ngày, kỳ B chỉ bán 20 ngày. Vì vậy tổng kỳ B giảm 20%, nhưng tính trên mỗi ngày hoạt động thì lại tăng 20%.",
    "description": "Người phân tích cân nhắc hai bảng kết quả"
  },
  "data-driven-14": {
    "scene": "question",
    "question": "Từ 20% xuống 15%, anh ghi giảm 5% được không? Ngắn gọn cho slide.",
    "answer": "Anh nên ghi giảm 5 điểm phần trăm ạ, vì 20% trừ 15% bằng 5 điểm. Nếu hỏi mức giảm so với tỷ lệ cũ, mình lấy 5 chia 20, ra giảm 25%. Hai cách nói trả lời hai câu hỏi khác nhau.",
    "description": "Hai đồng nghiệp đặt câu hỏi trước một bản báo cáo"
  },
  "data-driven-15": {
    "scene": "present",
    "question": "Đơn giảm 20%, giá trị đơn tăng 10%. Anh nhẩm doanh thu giảm 10%, ổn chứ em?",
    "answer": "Doanh thu giảm 12% ạ. Số đơn còn 80% mức cũ, giá trị mỗi đơn lên 110% mức cũ. Nhân 80% với 110% thì doanh thu còn 88%, nghĩa là giảm 12%, chứ không phải giảm 10%.",
    "description": "Người phân tích giải thích biểu đồ cho đồng nghiệp"
  },
  "data-driven-16": {
    "scene": "team",
    "question": "Báo cáo ghi doanh thu giảm 20%. Anh đọc rồi. Giờ em giúp anh biết phải lo chỗ nào?",
    "answer": "Phần giảm tập trung ở Web ạ: Web giảm 40 triệu, còn App giữ nguyên. Em sẽ ưu tiên kiểm tra Web trước để biết ít người vào mua hơn hay người vào rồi nhưng không hoàn tất mua.",
    "description": "Hai đồng nghiệp trao đổi bằng chứng quanh bàn làm việc"
  },
  "data-driven-17": {
    "scene": "detective",
    "question": "Android giảm mua ngay sau cập nhật. Chắc tìm được thủ phạm rồi, em nhỉ?",
    "answer": "Chưa đủ để kết luận bản cập nhật gây giảm mua ạ. Em cần xem dữ liệu ghi lỗi, thời điểm bắt đầu giảm và nguồn khách đến. Cũng có thể cơ cấu người dùng Android vừa thay đổi cùng lúc.",
    "description": "Người phân tích dùng kính lúp kiểm tra báo cáo"
  },
  "data-driven-18": {
    "scene": "team",
    "question": "Chưa tìm ra hết nguyên nhân thì hôm nay em đề xuất được gì cho anh?",
    "answer": "Em đề xuất kiểm tra dữ liệu lỗi và thử đi hết một giao dịch trước ạ. Mỗi việc cần có người phụ trách và ngày báo kết quả. Mình có thể xác nhận hệ thống hoạt động đúng trong khi tiếp tục tìm nguyên nhân doanh thu giảm.",
    "description": "Hai đồng nghiệp trao đổi bằng chứng quanh bàn làm việc"
  },
  "data-driven-19": {
    "scene": "present",
    "question": "Dừa, cửa hàng hụt 40 triệu. Em chỉ đúng chỗ cho anh, đừng khoanh cả dashboard.",
    "answer": "Web giảm đúng 40 triệu, còn App không đổi ạ. Giá trị trung bình mỗi đơn giữ nguyên nên phần giảm nằm ở số đơn Web. Em sẽ kiểm tra lượng người vào Web và từng bước từ xem hàng đến thanh toán.",
    "description": "Người phân tích giải thích biểu đồ cho đồng nghiệp"
  },
  "data-driven-20": {
    "scene": "cohort",
    "question": "Khách quay lại từ 300 xuống 280. Anh lấy 280 chia 300 ra retention nhé?",
    "answer": "Chưa tính như vậy được anh ạ. 300 khách tháng trước và 280 khách tháng này có thể là những người khác nhau. Muốn tính tỷ lệ mua lại, mình cần chọn một nhóm khách gốc rồi theo dõi bao nhiêu người trong chính nhóm đó quay lại mua.",
    "description": "Người phân tích theo dõi nhóm người dùng qua từng tuần"
  },
  "data-driven-21": {
    "scene": "decision",
    "question": "B nhiều đơn hơn A. Anh nghiêng về B rồi, em có ý kiến gì trước khi anh chốt không?",
    "answer": "Nếu mục tiêu là tiền còn lại trong kỳ, em chọn A ở quy mô hiện tại ạ. Sau khi trừ giá vốn và quảng cáo, A còn 5 triệu, B còn 3 triệu. B nhiều đơn hơn nhưng phần tiền còn lại thấp hơn.",
    "description": "Hai đồng nghiệp thống nhất lựa chọn dựa trên báo cáo"
  },
  "growth-01": {
    "scene": "question",
    "question": "Lượt truy cập tăng thế này, tăng tiền quảng cáo được rồi nhỉ?",
    "answer": "Em thấy người mua đang giảm anh ạ. Để em xem khách đến từ đâu và dừng ở bước nào đã.",
    "description": "Dừa và sếp Dưa trao đổi về Growth Analytics: traffic tăng có phải đang tăng trưởng?"
  },
  "growth-02": {
    "scene": "team",
    "question": "Em với bạn Data Analyst cùng làm, thế ai làm phần nào?",
    "answer": "Bạn ấy đối chiếu số người mua với đơn thanh toán. Em xem khách dừng ở đâu. Nhưng hai đứa phải dùng chung cách đếm, nếu không ghép báo cáo sẽ lệch.",
    "description": "Dừa và sếp Dưa trao đổi về Growth Analyst và Data Analyst: làm gì, bàn giao gì?"
  },
  "growth-03": {
    "scene": "desk",
    "question": "Đăng ký xong thì tính là khách mới được chưa?",
    "answer": "Nếu anh muốn biết có bao nhiêu người mua lần đầu, mình phải đợi tới đơn đã thanh toán. Tạo tài khoản chưa tới bước đó.",
    "description": "Dừa và sếp Dưa trao đổi về Activation: đăng ký rồi đã nhận được giá trị chưa?"
  },
  "growth-04": {
    "scene": "compare",
    "question": "Khách tăng 20% mà doanh thu giảm, có nhầm số không em?",
    "answer": "Chưa chắc nhầm anh ạ. Có thêm khách, nhưng bình quân mỗi người mua ít tiền hơn. Mình nhân hai phần này lại sẽ thấy.",
    "description": "Dừa và sếp Dưa trao đổi về Growth Rate: thêm khách có chắc thêm revenue?"
  },
  "growth-05": {
    "scene": "cohort",
    "question": "File có 100 tài khoản, sao em chỉ lấy 80 để tính?",
    "answer": "Vì mình đã hẹn theo dõi mỗi người đủ 7 ngày. Hai mươi người còn thời gian, em để riêng chứ chưa chốt là họ không mua.",
    "description": "Dừa và sếp Dưa trao đổi về Metric và KPI: chốt cách tính trước khi giao mục tiêu"
  },
  "growth-06": {
    "scene": "desk",
    "question": "Cùng một campaign, sao mỗi người báo một giá?",
    "answer": "Một bên tính tiền quảng cáo cho mỗi order, một bên tính cả nội dung cho mỗi khách mới. Em ghi rõ từng phép chia để mình dùng đúng số.",
    "description": "Dừa và sếp Dưa trao đổi về CAC, cost per order và ROAS: mỗi số trả lời một câu hỏi"
  },
  "growth-07": {
    "scene": "team",
    "question": "Đơn này tính cho email rồi, vậy video có giúp gì đâu?",
    "answer": "Khách biết đến mình qua video trước anh ạ. Email là lần bấm cuối, chứ chưa chắc là lý do duy nhất khiến chị ấy mua.",
    "description": "Dừa và sếp Dưa trao đổi về Customer Journey và Attribution: đừng chỉ nhìn lần click cuối"
  },
  "growth-08": {
    "scene": "funnel",
    "question": "100 người mua thì tỷ lệ là 50% hay 10%?",
    "answer": "Nếu bắt đầu từ người đã thêm giỏ thì là 50%. Nếu hỏi từ tất cả người xem sản phẩm thì là 10%. Mình phải nói rõ đang hỏi từ bước nào.",
    "description": "Dừa và sếp Dưa trao đổi về Funnel: đếm cùng một nhóm qua các bước"
  },
  "growth-09": {
    "scene": "present",
    "question": "Dashboard có người mới và doanh thu rồi, còn thiếu gì nữa?",
    "answer": "Mình chưa biết khách mua lần đầu xong có quay lại không, cũng chưa biết người được giới thiệu có tới mua không. Em muốn theo dõi thêm hai phần đó.",
    "description": "Dừa và sếp Dưa trao đổi về AARRR: nhìn đủ vòng đời thay vì chỉ nhìn acquisition"
  },
  "growth-10": {
    "scene": "compare",
    "question": "A mang khách tới đông hơn ba lần, sao em vẫn chú ý B?",
    "answer": "Vì B có 30 người mua, còn A có 20. Em tính thêm Conversion Rate để so, rồi xin chi phí của từng nguồn.",
    "description": "Dừa và sếp Dưa trao đổi về Acquisition: đông New Users chưa chắc đúng người"
  },
  "growth-11": {
    "scene": "question",
    "question": "450 Page views mà chỉ có 100 Users, những người còn lại đâu?",
    "answer": "Page views đếm lượt xem trang anh ạ. Một người xem nhiều trang vẫn chỉ là một User. Mình không lấy số lượt xem trừ số người được.",
    "description": "Dừa và sếp Dưa trao đổi về Users, Sessions, Page views: đừng ghép nhầm đơn vị"
  },
  "growth-12": {
    "scene": "compare",
    "question": "CAC của B thấp hơn nhiều, chuyển hết sang B nhé?",
    "answer": "Em muốn thử tăng từng đợt nhỏ trước. Nếu chi thêm mà khách không tăng tương ứng thì CAC sẽ khác, mình cần xem phần tiền tăng thêm hoạt động ra sao.",
    "description": "Dừa và sếp Dưa trao đổi về Acquisition efficiency: CAC thấp có scale được không?"
  },
  "growth-13": {
    "scene": "desk",
    "question": "120 orders trên 1.000 Users thì 12% người đã mua chứ?",
    "answer": "Có người mua hơn một đơn anh ạ. File này có 80 người mua, nên Buyer Conversion Rate là 8%. Số orders em báo riêng.",
    "description": "Dừa và sếp Dưa trao đổi về Conversion Rate: đếm người mua hay đếm orders?"
  },
  "growth-14": {
    "scene": "funnel",
    "question": "Có số người mua rồi, cần thêm các bước giữa để làm gì?",
    "answer": "Để biết nên xem chỗ nào trước. Nhưng em vẫn phải thử luồng mua và đối chiếu dữ liệu, không thấy tỷ lệ thấp là kết luận nút đó bị lỗi.",
    "description": "Dừa và sếp Dưa trao đổi về Funnel analysis: khoanh vùng trước khi tìm nguyên nhân"
  },
  "growth-15": {
    "scene": "funnel",
    "question": "Chỗ mất nhiều người nhất thì đáng sửa trước nhất nhỉ?",
    "answer": "Chưa chắc anh ạ. Thêm người vào giỏ vẫn còn vài bước mới tới mua. Em tính thử cả chuỗi rồi so với công sức sửa.",
    "description": "Dừa và sếp Dưa trao đổi về Drop-off và prioritization: sửa chỗ nào trước?"
  },
  "growth-16": {
    "scene": "cohort",
    "question": "Khách mở email thì tính là đã quay lại được không?",
    "answer": "Nếu mình đang muốn biết mua lại thì chưa anh ạ. Em đếm đơn mua tiếp, còn mở email để xem riêng hiệu quả email.",
    "description": "Dừa và sếp Dưa trao đổi về Retention: người đã activation có quay lại mua không?"
  },
  "growth-17": {
    "scene": "cohort",
    "question": "Tổng khách vẫn tăng, mình cần lo Churn nữa không?",
    "answer": "Vẫn cần anh ạ. Năm mươi khách mới làm tổng tăng, nhưng mình vẫn có 20 khách cũ quá 90 ngày chưa mua lại. Em muốn xem riêng nhóm đó.",
    "description": "Dừa và sếp Dưa trao đổi về Churn: khách mới có che mất khách cũ rời đi?"
  },
  "growth-18": {
    "scene": "cohort",
    "question": "Ô Month 2 chưa có số thì điền 0 được không?",
    "answer": "Chưa được anh ạ. Nhóm R2 còn thời gian để mua. Điền 0 sẽ làm người đọc tưởng mình đã theo dõi xong mà không ai quay lại.",
    "description": "Dừa và sếp Dưa trao đổi về Cohort Analysis: so ở cùng tuổi sử dụng"
  },
  "growth-19": {
    "scene": "detective",
    "question": "120 người gặp lỗi, bỏ trường điện thoại luôn nhé?",
    "answer": "Để em thử lỗi trước đã. Nếu chỉ cần ghi rõ cách nhập thì mình chưa phải bỏ thông tin dùng để liên hệ khách.",
    "description": "Dừa và sếp Dưa trao đổi về Hypothesis: từ quan sát đến một thay đổi có thể kiểm chứng"
  },
  "growth-20": {
    "scene": "experiment",
    "question": "B hơn A rồi, mình kết thúc test được chưa?",
    "answer": "B đang cao hơn trong dữ liệu này. Em cần xem Confidence Interval, cách chia nhóm và mốc kết thúc mình đã chốt trước khi chọn anh ạ.",
    "description": "Dừa và sếp Dưa trao đổi về A/B test: số quan sát cao hơn đã đủ chọn winner?"
  },
  "growth-21": {
    "scene": "compare",
    "question": "Thêm người mua rồi, ưu đãi này thành công chứ?",
    "answer": "Em tính ra tiền bình quân trên mỗi người ở B lại thấp hơn. Mình cần xem cả doanh thu, chi phí ưu đãi và mức dao động của kết quả trước khi dùng rộng.",
    "description": "Dừa và sếp Dưa trao đổi về Experiment readout: Conversion Rate tăng mà giá trị giảm"
  },
  "growth-22": {
    "scene": "funnel",
    "question": "Với bảng mới này, em kiểm tra việc gì trước?",
    "answer": "Em đối chiếu cách ghi nhận hai kỳ, rồi xem từng nguồn khách và thiết bị. Bảng tổng cho thấy cả hai bước đều giảm, nhưng chưa chỉ ra lý do.",
    "description": "Dừa và sếp Dưa trao đổi về Case Study: giải thích báo cáo website ở đầu khóa"
  },
  "growth-23": {
    "scene": "cohort",
    "question": "Thêm 500 đăng ký rồi, sao em chưa muốn tăng Acquisition?",
    "answer": "Vì số người mua lần đầu không tăng, còn người mua lại đang giảm. Em muốn biết khách mới tới từ đâu và họ gặp gì khi mua trước đã.",
    "description": "Dừa và sếp Dưa trao đổi về Case Study: sign-ups tăng nhưng repeat buyers giảm"
  },
  "growth-24": {
    "scene": "decision",
    "question": "Doanh thu tăng rồi, lần này tăng ngân sách được chứ?",
    "answer": "Doanh thu tăng 30 triệu, nhưng giá vốn và marketing cộng lại tăng 48 triệu. Em muốn xem khoản chi thêm mang về nhóm khách nào trước khi đề xuất tăng tiếp.",
    "description": "Dừa và sếp Dưa trao đổi về Case Study: Revenue tăng có để lại nhiều giá trị hơn?"
  }
}
