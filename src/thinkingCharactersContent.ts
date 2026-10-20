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
    "question": "Người truy cập tăng 50% mà người mua đứng yên. Dừa, người mới vào đang ngắm cảnh hết à?",
    "answer": "Lượng người vào tăng chưa có nghĩa số người muốn mua cũng tăng ạ. Em sẽ tách theo nguồn khách đến và xem họ dừng ở bước nào trước khi mua. Nhờ vậy mình biết vấn đề nằm ở cách thu hút khách hay quá trình mua hàng.",
    "description": "Hai đồng nghiệp đặt câu hỏi trước một bản báo cáo"
  },
  "growth-02": {
    "scene": "team",
    "question": "Bài toán này giao Data Analyst hay Growth Analyst, em? Anh sắp họp để phân công một cuộc họp khác.",
    "answer": "Anh cần xác định rõ câu hỏi và kết quả cần nhận trước ạ. Ví dụ tìm bước khiến người mới bỏ đăng ký thì cần người kiểm tra dữ liệu hành vi, tìm chỗ nhiều người dừng lại và đề xuất cách xử lý. Tên vị trí có thể khác nhau giữa các công ty.",
    "description": "Hai đồng nghiệp trao đổi bằng chứng quanh bàn làm việc"
  },
  "growth-03": {
    "scene": "desk",
    "question": "Đăng ký xong là kích hoạt rồi chứ? Anh thấy số này lên đẹp lắm.",
    "answer": "Đăng ký chỉ cho biết họ đã tạo tài khoản ạ. Với ứng dụng học tập, mình chọn hoàn tất bài đầu làm dấu hiệu họ đã bắt đầu nhận được giá trị. Vì vậy số đăng ký tăng chưa đủ để nói người dùng đã sử dụng hiệu quả.",
    "description": "Người phân tích kiểm tra bảng dữ liệu trên máy tính"
  },
  "growth-04": {
    "scene": "compare",
    "question": "Khách tăng 20% mà doanh thu giảm? Dừa, em kiểm tra lại xem bảng có giận anh không.",
    "answer": "Doanh thu giảm 4% ạ. Số khách tăng 20% nhưng doanh thu bình quân mỗi khách giảm 20%. Ví dụ 1.000 khách mua bình quân 100.000 đồng tạo 100 triệu; 1.200 khách mua bình quân 80.000 đồng chỉ tạo 96 triệu.",
    "description": "Người phân tích cân nhắc hai bảng kết quả"
  },
  "growth-05": {
    "scene": "cohort",
    "question": "Có 100 đăng ký mà em chỉ chia cho 80. Hai mươi người còn lại bị em giấu KPI à?",
    "answer": "20 người còn lại chưa đủ 7 ngày kể từ lúc đăng ký ạ. Mình chưa biết họ có hoàn tất trong hạn không, nên báo riêng. Chỉ 80 người đã đủ thời gian mới được dùng để tính tỷ lệ hoàn tất trong 7 ngày.",
    "description": "Người phân tích theo dõi nhóm người dùng qua từng tuần"
  },
  "growth-06": {
    "scene": "desk",
    "question": "Chi phí mỗi đơn với CAC, anh dùng chung một ô cho gọn được không?",
    "answer": "Hai chỉ số cần hai ô riêng ạ. Chi phí mỗi đơn dùng số đơn làm mẫu số; CAC là chi phí thu hút bình quân một khách mới. Một khách có thể đặt nhiều đơn, nên hai phép chia không giống nhau.",
    "description": "Người phân tích kiểm tra bảng dữ liệu trên máy tính"
  },
  "growth-07": {
    "scene": "team",
    "question": "Khách chốt từ email. Anh chuyển công lao hết cho email nhé?",
    "answer": "Email là nơi khách bấm vào trước khi mua, nhưng trước đó họ còn xem video và đọc đánh giá ạ. Quy tắc báo cáo có thể ghi nhận đơn cho email; điều đó chưa chứng minh chỉ email tạo ra đơn hoặc các kênh khác không có tác dụng.",
    "description": "Hai đồng nghiệp trao đổi bằng chứng quanh bàn làm việc"
  },
  "growth-08": {
    "scene": "funnel",
    "question": "Một khách bấm thêm giỏ năm lần. Anh tính năm để đội sản phẩm vui nhé?",
    "answer": "Nếu đo số người thêm giỏ thì chỉ tính một người ạ. Khách bấm năm lần vẫn là cùng một khách. Số lần bấm có thể được theo dõi riêng, nhưng không dùng nó thay cho số người trong phễu.",
    "description": "Người phân tích theo dõi các bước trong hành trình người dùng"
  },
  "growth-09": {
    "scene": "present",
    "question": "Lượt đến tăng rồi. Em còn hỏi chuyện quay lại làm gì, cho anh vui trọn cuộc họp được không?",
    "answer": "Lượt đến tăng chỉ cho biết có nhiều người vào hơn ạ. Mình cần xem họ có quay lại sử dụng sản phẩm không. Nếu nhiều người chỉ đến một lần rồi bỏ, tăng lượt đến chưa đủ để duy trì tăng trưởng.",
    "description": "Người phân tích giải thích biểu đồ cho đồng nghiệp"
  },
  "growth-10": {
    "scene": "compare",
    "question": "A kéo về nhiều người hơn. Anh ưu tiên A nhé, nhìn đông đúc cũng yên tâm.",
    "answer": "Em chưa chọn kênh chỉ theo số người đến ạ. A có 1.000 người mới nhưng chỉ 20 người mua; B có 300 người mới mà 30 người mua. Mình cần xem thêm chi phí và phần tiền còn lại từ mỗi kênh để chọn ngân sách.",
    "description": "Người phân tích cân nhắc hai bảng kết quả"
  },
  "growth-11": {
    "scene": "question",
    "question": "100 users, 150 sessions, 450 page views. Anh cộng lại báo quy mô cho khí thế nhé?",
    "answer": "Không cộng ba số này để ra số người được ạ. 100 là số người dùng, 150 là số phiên truy cập, 450 là số lượt xem trang. Một người có thể tạo nhiều phiên, và mỗi phiên có thể xem nhiều trang.",
    "description": "Hai đồng nghiệp đặt câu hỏi trước một bản báo cáo"
  },
  "growth-12": {
    "scene": "compare",
    "question": "CAC của B thấp hơn hẳn. Em chuyển hết ngân sách sang B cho anh nhé?",
    "answer": "Em đề xuất tăng ngân sách từng bước ạ. Chi phí thu hút một khách mới của B đang thấp hơn, nhưng có thể tăng khi mình chi nhiều hơn. Mình còn cần xem khách từ B có mua lại và tạo đủ giá trị sau chi phí không.",
    "description": "Người phân tích cân nhắc hai bảng kết quả"
  },
  "growth-13": {
    "scene": "desk",
    "question": "120 đơn từ 1.000 người xem. Anh ghi tỷ lệ người mua 12%, đẹp nhỉ?",
    "answer": "Nếu đo tỷ lệ người mua thì kết quả là 8% ạ: có 80 người mua khác nhau trên 1.000 người xem. Họ tạo tổng cộng 120 đơn vì có người mua nhiều lần. Mình dùng 80 người, không dùng 120 đơn để tính tỷ lệ này.",
    "description": "Người phân tích kiểm tra bảng dữ liệu trên máy tính"
  },
  "growth-14": {
    "scene": "funnel",
    "question": "Toàn phễu có 9%. Em chỉ anh bước nào cần gọi đội vào xử lý trước.",
    "answer": "Em sẽ xem bao nhiêu người dừng ở bước xem hàng, thêm giỏ và thanh toán ạ. Đồng thời phải kiểm tra hệ thống có ghi đủ các hành vi đó không. Nếu dữ liệu bị thiếu, biểu đồ có thể cho thấy khách rời đi dù họ vẫn tiếp tục mua.",
    "description": "Người phân tích theo dõi các bước trong hành trình người dùng"
  },
  "growth-15": {
    "scene": "funnel",
    "question": "Bước đầu mất 800 người. Em ưu tiên sửa ngay chỗ đấy cho anh.",
    "answer": "Em sẽ so thêm khả năng cải thiện và số người mua có thể tăng ở từng bước ạ. Người thêm vào bước đầu vẫn phải qua các bước sau mới mua. Vì vậy chỗ mất nhiều người nhất chưa chắc là chỗ sửa dễ nhất hoặc tạo nhiều đơn thêm nhất.",
    "description": "Người phân tích theo dõi các bước trong hành trình người dùng"
  },
  "growth-16": {
    "scene": "cohort",
    "question": "Khách nghỉ học tuần 1 rồi học lại tuần 2. Em còn tính giữ chân à?",
    "answer": "Có ạ, nếu mình đang tính người quay lại trong tuần 2. Người đó không được tính ở tuần 1 nhưng được tính ở tuần 2 vì có học trong tuần ấy. Mình phải ghi rõ đang đo quay lại ở tuần nào.",
    "description": "Người phân tích theo dõi nhóm người dùng qua từng tuần"
  },
  "growth-17": {
    "scene": "cohort",
    "question": "Cuối kỳ tổng khách vẫn tăng. Em đừng dọa anh bằng churn nữa được không?",
    "answer": "Tổng khách tăng vẫn có thể đi cùng việc mất khách cũ ạ. Ví dụ đầu kỳ có 200 khách, mất 20 rồi thêm 50 khách mới thì cuối kỳ có 230. Tổng tăng, nhưng nhóm khách đầu kỳ vẫn mất 10%.",
    "description": "Người phân tích theo dõi nhóm người dùng qua từng tuần"
  },
  "growth-18": {
    "scene": "cohort",
    "question": "Ô tuần 2 của B trống thế kia. Em điền 0% cho bảng đỡ dang dở nhé?",
    "answer": "Chưa nên điền 0% ạ. Nhóm B chưa được theo dõi đủ thời gian đến hết tuần 2, nên mình chưa biết kết quả. Ghi 0% sẽ khiến người đọc hiểu rằng đã đo xong và không ai quay lại.",
    "description": "Người phân tích theo dõi nhóm người dùng qua từng tuần"
  },
  "growth-19": {
    "scene": "detective",
    "question": "Khách lỗi số điện thoại nhiều quá. Em bỏ luôn trường đó cho anh, nhanh gọn.",
    "answer": "Em sẽ kiểm tra vì sao khách gặp lỗi trước ạ. Có thể họ nhập số đúng nhưng hệ thống chỉ chấp nhận một kiểu định dạng hoặc hướng dẫn chưa rõ. Khi đó sửa cách kiểm tra và thông báo lỗi có thể phù hợp hơn việc bỏ hẳn trường điện thoại.",
    "description": "Người phân tích dùng kính lúp kiểm tra báo cáo"
  },
  "growth-20": {
    "scene": "experiment",
    "question": "B 12%, A 10%. Anh chuẩn bị mail thông báo B thắng, em xem giúp tiêu đề nhé?",
    "answer": "Chỉ nhìn 12% và 10% thì chưa đủ kết luận B tốt hơn ạ. Chênh lệch này vẫn có thể xuất hiện do biến động ngẫu nhiên giữa hai nhóm. Em cần kiểm tra cách chia nhóm và đánh giá mức độ chắc chắn của kết quả trước khi báo B thắng.",
    "description": "Hai nhóm người dùng đi vào hai phiên bản A và B"
  },
  "growth-21": {
    "scene": "compare",
    "question": "Tỷ lệ mua tăng rồi. Em xác nhận thành công để anh báo đội nhé?",
    "answer": "Chưa thể xác nhận chỉ bằng tỷ lệ mua tăng ạ. Giá trị trung bình mỗi đơn giảm, nên doanh thu bình quân trên mỗi người được phân nhóm giảm từ 20.000 xuống 18.700 đồng. Mình cần đánh giá theo mục tiêu doanh thu hoặc phần tiền còn lại sau chi phí.",
    "description": "Người phân tích cân nhắc hai bảng kết quả"
  },
  "growth-22": {
    "scene": "funnel",
    "question": "Website đông hơn mà đơn ít hơn. Dừa, em tìm giúp anh đoạn nào đang làm khách đổi ý.",
    "answer": "Cả tỷ lệ thêm giỏ sau khi xem hàng và tỷ lệ mua sau khi thêm giỏ đều giảm ạ. Em sẽ tách theo nguồn khách đến và loại thiết bị, rồi kiểm tra việc ghi nhận hành vi. Như vậy mới biết nhóm nào và bước nào cần điều tra tiếp.",
    "description": "Người phân tích theo dõi các bước trong hành trình người dùng"
  },
  "growth-23": {
    "scene": "cohort",
    "question": "B đăng ký đông hơn A. Anh ghi chiến dịch mang về người dùng tốt hơn nhé?",
    "answer": "Chưa đủ để gọi người dùng B có chất lượng tốt hơn ạ. B có nhiều đăng ký hơn nhưng số người hoàn tất bài đầu không tăng, còn số người quay lại học giảm. Mình cần xem cả việc bắt đầu sử dụng và tiếp tục sử dụng, không chỉ số tài khoản mới.",
    "description": "Người phân tích theo dõi nhóm người dùng qua từng tuần"
  },
  "growth-24": {
    "scene": "decision",
    "question": "Doanh thu thêm 30 triệu mà đóng góp hụt 18 triệu. Dừa, tiền đang đi du lịch đâu vậy?",
    "answer": "Giá vốn tăng 18 triệu và marketing tăng 30 triệu, tổng cộng thêm 48 triệu chi phí ạ. Doanh thu chỉ tăng 30 triệu nên phần tiền còn lại sau hai khoản này giảm 18 triệu. Em sẽ xem từng nguồn khách để biết khoản chi nào đang hiệu quả.",
    "description": "Hai đồng nghiệp thống nhất lựa chọn dựa trên báo cáo"
  }
}
