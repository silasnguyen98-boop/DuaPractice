const journey = [
  {
    "exercise": "Sếp nói: “Web giảm 40 triệu, vậy cứ tăng quảng cáo là xong.” Từ bảng trong bài, bạn đồng ý được phần nào và chưa đồng ý được phần nào?",
    "answer": "Bảng xác nhận mức giảm nằm ở Web. Nó chưa cho biết vì sao khách mua ít hơn, nên chưa đủ để chọn tăng quảng cáo. Bước tiếp theo là kiểm tra lượt vào, số đơn và tiền mỗi đơn ở Web.",
    "bridge": "Bạn đã thấy phân tích giúp chọn việc tiếp theo. Ở bài 2, hãy xem Dừa làm gì trong một ngày để có được câu trả lời đó."
  },
  {
    "exercise": "Nếu chỉ còn một buổi chiều, Dừa nên hứa bàn giao những gì từ ví dụ trong bài?",
    "answer": "Một bảng đã đối chiếu, nơi doanh thu giảm, điều còn chưa biết và bước kiểm tra có người phụ trách. Không cần hứa tìm ra mọi nguyên nhân hoặc làm một dashboard mới khi chưa đủ thời gian.",
    "bridge": "Một người khó làm hết mọi việc. Bài 3 giúp bạn nhận ra những người Dừa cần phối hợp khi nguồn dữ liệu hoặc quy trình có vấn đề."
  },
  {
    "exercise": "Báo cáo chưa có dữ liệu hôm nay. Có nên yêu cầu Dừa giải thích ngay vì sao hôm nay bán kém?",
    "answer": "Chưa. Cần phối hợp với người phụ trách nguồn để kiểm tra và cập nhật dữ liệu. Dừa xác nhận phạm vi trước khi so sánh; một bảng thiếu ngày chưa cho phép kết luận doanh thu cả ngày giảm.",
    "bridge": "Biết ai làm gì giúp bạn có dữ liệu dùng được. Sang bài 4, ta bắt đầu luyện cách kiểm tra một kết luận có vẻ rất thuyết phục."
  },
  {
    "exercise": "Kỳ trước thu 100 triệu trong 20 ngày; kỳ này thu 120 triệu trong 30 ngày. Viết một câu nêu đủ cả tổng tiền lẫn bình quân ngày.",
    "answer": "Tổng doanh thu tăng 20%, nhưng bình quân ngày giảm từ 5 xuống 4 triệu, tức giảm 20%; hai kỳ có độ dài khác nhau. Cần xem các ngày bán tương đương trước khi đánh giá hiệu quả.",
    "bridge": "Để tránh so nhầm ngay từ đầu, câu hỏi phải đủ rõ. Bài 5 sẽ giúp bạn hỏi thêm đúng chỗ trước khi mở dữ liệu."
  },
  {
    "exercise": "Khách mua lần đầu ngày 30/6. Bạn xem kết quả ngày 2/7 rồi kết luận họ không quay lại trong 30 ngày. Chỗ nào chưa hợp lý?",
    "answer": "Khách mới được theo dõi vài ngày, chưa đủ 30 ngày sau lần mua đầu. Cần chờ đến khi đủ khoảng theo dõi rồi mới đánh giá theo câu hỏi đã chốt.",
    "bridge": "Khi đã biết cần trả lời điều gì, ta phải chọn con số để đo. Bài 6 bắt đầu từ doanh thu, số đơn và tỷ lệ mua."
  },
  {
    "exercise": "Web có 100 đơn, trung bình 200 nghìn mỗi đơn. App có 50 đơn, trung bình 400 nghìn. Doanh thu hai kênh khác nhau không? Có thể chọn kênh quảng cáo chỉ từ kết quả này chưa?",
    "answer": "Cả hai đều thu 20 triệu. Chưa đủ để chọn ngân sách: còn cần xem chi phí, lợi nhuận và nhóm khách. Hai kênh bằng nhau về tổng tiền không có nghĩa cách tạo doanh thu giống nhau.",
    "bridge": "Bạn đã có các mảnh ghép của doanh thu. Bài 7 dùng chúng để tìm phần thay đổi, rồi kiểm tra những nguyên nhân có thể có."
  },
  {
    "exercise": "Web giữ 10.000 lượt truy cập và tiền mỗi đơn 200 nghìn, nhưng số đơn từ 500 còn 300. Điều gì đã thay đổi? Có thể kết luận lỗi thanh toán chưa?",
    "answer": "Tỷ lệ mua giảm từ 5% xuống 3%, tức giảm 2 điểm phần trăm. Chưa thể kết luận lỗi thanh toán; cần kiểm tra thêm việc ghi nhận, nguồn khách, tồn kho và quá trình mua.",
    "bridge": "Muốn kiểm tra các giả thuyết, Dừa phải đọc dữ liệu chi tiết. Bài 8 bắt đầu từ cách hiểu dòng, cột và mã trong một bảng."
  },
  {
    "exercise": "K01 và K02 cùng tên Mai. K01 mua hai đơn 200 và 300 nghìn; K02 mua một đơn 150 nghìn. Nên báo mấy khách và tổng mua của từng người?",
    "answer": "Có hai khách: K01 mua 500 nghìn, K02 mua 150 nghìn. Tên giống nhau không làm hai mã khách thành cùng một người.",
    "bridge": "Mã giúp phân biệt khách, nhưng còn phải biết một dòng đại diện cho gì. Bài 9 sẽ cho thấy vì sao hai dòng có thể chỉ là một đơn."
  },
  {
    "exercise": "Bảng có hai dòng cho đơn O01; mỗi dòng đều ghi tổng đơn 300 nghìn. Cộng cột tổng đơn thành 600 nghìn có đúng không? Bạn sẽ sửa cách tính thế nào?",
    "answer": "Không đúng vì tổng của một đơn đang bị ghi lại trên hai dòng. Có thể cộng tiền từng dòng hàng là 200 + 100 = 300 nghìn, hoặc đưa bảng về một dòng cho O01 rồi lấy tổng đơn 300 nghìn.",
    "bridge": "Đếm đúng cấp độ vẫn chưa đủ nếu nguồn có lỗi. Sang bài 10, ta học cách xử lý dữ liệu thiếu hoặc lặp mà không tự đoán."
  },
  {
    "exercise": "O01 trả 200 nghìn nhưng xuất lặp hai dòng; O02 đã hủy; O03 trị giá 150 nghìn chưa rõ trạng thái. Sau khi nguồn xác nhận O01 chỉ trả một lần, bạn báo gì?",
    "answer": "Phần doanh thu đã xác nhận là 200 nghìn. O02 không thuộc đơn đã thanh toán; O03 cần tra lại. Không cộng O03 vào phần chắc chắn và cũng không coi chưa rõ trạng thái là doanh thu bằng 0.",
    "bridge": "Từ bài 4 đến đây, bạn đã có nhiều thao tác riêng. Bài 11 nối chúng thành một quy trình để biết làm gì trước, làm gì sau."
  },
  {
    "exercise": "Đang phân tích thì phát hiện thiếu dữ liệu ba ngày cuối kỳ. Có nên viết tiếp lý do doanh thu giảm cho kịp báo cáo không?",
    "answer": "Không nên tiếp tục giải thích từ tổng chưa đủ. Cần quay lại kiểm tra nguồn, bổ sung hoặc giới hạn phạm vi, rồi báo rõ phần chưa xác nhận và thời điểm cập nhật.",
    "bridge": "Khi dữ liệu đã dùng được, bước tiếp theo là khám phá. Bài 12 thử một bảng có đơn mua sỉ khiến số trung bình dễ gây hiểu lầm."
  },
  {
    "exercise": "Năm đơn có giá trị 100, 150, 200, 250 và 10.000 nghìn. “Một đơn thường khoảng 2,14 triệu” có mô tả tốt bốn đơn nhỏ không?",
    "answer": "Không tốt. 2,14 triệu là trung bình bị đơn 10 triệu kéo lên; trung vị là 200 nghìn, và bốn trong năm đơn không quá 250 nghìn. Cần kiểm tra đơn lớn và mô tả rõ ảnh hưởng của nó, không tự xóa.",
    "bridge": "Bạn đã đọc được những điều số tổng dễ che. Bài 13 giúp nối một phát hiện với bước hành động cụ thể."
  },
  {
    "exercise": "Sửa câu “doanh thu giảm, cần tối ưu website” thành một đề xuất có thể phân công.",
    "answer": "Ví dụ: “Nhóm website kiểm tra bước thanh toán trong hai ngày; Dừa đối chiếu tỷ lệ mua theo thiết bị và nguồn khách, rồi cùng xem bằng chứng trước khi quyết định thay đổi.” Đây là đề xuất kiểm tra, chưa khẳng định nguyên nhân.",
    "bridge": "Có việc cần làm rồi, làm sao để người khác hiểu nhanh? Bài 14 giúp bạn viết câu mở đầu và chọn cách trình bày phù hợp."
  },
  {
    "exercise": "Từ case Web/App, viết hai câu cho sếp: một câu nêu phát hiện, một câu nêu việc tiếp theo và giới hạn.",
    "answer": "Ví dụ: “Doanh thu hai kỳ 30 ngày giảm 40 triệu, toàn bộ phần giảm ròng nằm ở Web; App không đổi. Đề nghị ưu tiên kiểm tra quá trình mua trước khi tăng quảng cáo; hiện chưa xác nhận nguyên nhân.”",
    "bridge": "Cùng cách làm này, mỗi bộ phận sẽ cần một bộ số khác. Bài 15 mở rộng sang kho, giao hàng và chăm sóc khách."
  },
  {
    "exercise": "Nhóm hỗ trợ đóng yêu cầu nhanh hơn nhưng khách phải liên hệ lại nhiều hơn. Bạn có kết luận dịch vụ đã tốt hơn chỉ từ tốc độ đóng không?",
    "answer": "Chưa. Cần xem tỷ lệ liên hệ lại và tổng thời gian đến khi giải quyết xong. Đóng một yêu cầu nhanh không đồng nghĩa giải quyết vấn đề của khách nhanh.",
    "bridge": "Bạn đã sẵn sàng nối các phần lại. Bài 16 quay về cửa hàng Dưa để bạn tự chuẩn bị một câu trả lời từ đầu đến cuối."
  },
  {
    "exercise": "Viết ba dòng cho sếp: điều dữ liệu đã xác nhận, điều chưa biết và bước nên làm tiếp. Sau đó nêu một điều kiện để kịch bản thêm 40 triệu có thể xảy ra.",
    "answer": "Dữ liệu xác nhận doanh thu 150 xuống 110 triệu và phần giảm nằm ở Web; tỷ lệ mua Web từ 5% còn 3%. Nguyên nhân chưa được xác nhận chỉ từ bảng. Ưu tiên kiểm tra quá trình mua, nguồn khách, tồn kho và dữ liệu ghi nhận; xử lý lỗi khi có bằng chứng. Kịch bản thêm 40 triệu giả định tỷ lệ mua trở về 5%, lượt truy cập và tiền mỗi đơn không đổi; đó không phải cam kết.",
    "bridge": "Bạn đã đi hết DA101. Hãy thử tự giải thích một bảng nhỏ bằng ba câu: cần trả lời gì, bảng cho biết gì và còn phải kiểm tra gì. Sau đó có thể sang lớp SQL cơ bản để học cách lấy đúng dữ liệu từ bảng."
  }
]
export const da101Journey = Object.fromEntries(journey.map((lesson,index)=>[`da101-${String(index+1).padStart(2,'0')}`,lesson]))
