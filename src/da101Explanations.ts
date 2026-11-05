// One focused explanation completes the worked case in each lesson.
const explanations: string[][] = [
  [
    "Bạn có thể kiểm tra bằng một phép trừ: tổng giảm 150 − 110 = 40 triệu; website giảm 100 − 60 = 40 triệu; ứng dụng giảm 50 − 50 = 0. Vì các đơn ở hai kênh không bị tính trùng trong ví dụ, phần giảm theo kênh cộng lại đúng phần giảm chung. Đến đây, câu trả lời vừa đủ là “kiểm tra website trước”, chưa phải “website đã hỏng”."
  ],
  [
    "Hãy nhìn cột cuối của lịch làm việc: mỗi chặng đều tạo ra một thứ dùng cho chặng sau. Đến 16 giờ, Dừa có thể bàn giao nơi doanh thu giảm và câu hỏi cần nhóm website kiểm tra. Nếu chưa có bằng chứng về nguyên nhân, Dừa ghi “chưa xác nhận” và hẹn cập nhật. Đây vẫn là một đầu ra có ích trước hạn."
  ],
  [
    "Nếu kỹ sư xác nhận dữ liệu chỉ cập nhật đến 10 giờ, Dừa ghi rõ báo cáo mới tính đến 10 giờ. Dừa không so nó với cả ngày hôm qua rồi gọi phần thiếu là doanh thu giảm. Điểm cần kiểm tra khi phối hợp là: ai xác nhận nguồn đã đủ và khi nào có thể dùng bảng để so sánh?"
  ],
  [
    "Hãy giữ cả hai phép tính: tổng tăng (120 − 100) ÷ 100 = 20%, nhưng bình quân ngày giảm (4 − 5) ÷ 5 = −20%. Một cách báo cáo rõ là “thu được nhiều tiền hơn vì bán trong nhiều ngày hơn; bình quân mỗi ngày lại thấp hơn”. Ta vẫn cần xem lịch bán trước khi đánh giá chiến dịch."
  ],
  [
    "Giả sử nhóm có 100 khách và 20 người quay lại trong 30 ngày. Tỷ lệ là 20 ÷ 100 = 20%, dù có người mua thêm nhiều lần. Con số này trả lời việc mua lại; nó chưa nói 80 người còn lại không hài lòng. Với một sản phẩm dùng lâu, chưa mua thêm có thể là điều bình thường."
  ],
  [
    "Đối chiếu lại tổng tiền: Web có 100 × 200.000 = 20 triệu; App có 50 × 400.000 = 20 triệu. Hai kênh bằng nhau về doanh thu nhưng khác số đơn, tiền mỗi đơn và tỷ lệ mua. Khi báo một tỷ lệ thay đổi từ 3% lên 5%, hãy nói “tăng 2 điểm phần trăm”; mức tăng tương đối là 2 ÷ 3, xấp xỉ 66,67%."
  ],
  [
    "Về số học, Web trước đây có 10.000 × 5% × 200.000 = 100 triệu; kỳ này là 10.000 × 3% × 200.000 = 60 triệu. Phần giảm nằm ở tỷ lệ mua. Nhưng phép tính không cho biết vì sao khách mua ít hơn. Muốn kiểm tra giả thuyết lỗi thanh toán, Dừa cần nhật ký lỗi và thử lại quá trình mua, thay vì chỉ nhìn thêm một biểu đồ doanh thu."
  ],
  [
    "Đọc theo mã khách, K01 có hai đơn tổng 500.000 đồng; K02 có một đơn 150.000 đồng. Tổng vẫn là 650.000 đồng, nhưng thuộc hai người khác nhau. Nếu gom theo tên Mai, ta sẽ gán toàn bộ lịch sử mua cho một người. Một tổng tiền đúng vẫn có thể đi cùng cách hiểu sai về khách hàng."
  ],
  [
    "Trong bảng này, hai cách tính đúng đều cho 300.000 đồng: cộng tiền của từng dòng hàng, hoặc chỉ lấy một tổng cho mã đơn O01. Không nên sửa bằng cách giữ mỗi số tiền một lần. Nếu một đơn khác cũng trị giá 300.000 đồng, đó vẫn là một giao dịch riêng cần được tính."
  ],
  [
    "Sau khi xác minh O01 chỉ thanh toán một lần, phần chắc chắn là 200.000 đồng. O02 đã hủy nên không được tính; O03 trị giá 150.000 đồng còn chờ xác nhận trạng thái. Báo riêng phần đã biết và phần đang chờ giúp sếp hiểu vì sao tổng có thể được cập nhật sau này."
  ],
  [
    "Bạn có thể thử kiểm tra quy trình bằng một câu: “Đầu ra của bước này được dùng vào đâu?”. Kết quả so hai kỳ giúp chọn nơi điều tra; cuộc trao đổi với kỹ thuật tạo ra việc kiểm tra; số đo sau xử lý giúp xem tình hình có đổi không. Nếu chỉ vẽ xong rồi dừng, vòng làm việc chưa đi đến quyết định."
  ],
  [
    "Đơn O05 là 10.000 nghìn, tức 10 triệu đồng; đừng đọc nhầm thành 10 nghìn. Tổng năm đơn là 10.700 nghìn, trung bình 2.140 nghìn, còn trung vị là 200 nghìn. Cả hai phép tính đều đúng. Khác biệt giữa chúng nhắc Dừa phải giải thích ảnh hưởng của đơn mua sỉ, không dùng trung bình để gọi đó là giá trị “thường gặp”."
  ],
  [
    "Thử so hai lời đề xuất: “cần tối ưu website” và “trong hai ngày tới, nhóm website kiểm tra bước thanh toán; Dừa đối chiếu số đơn theo thiết bị rồi cùng xem lại”. Câu sau giúp phân công được việc và biết lúc nào có thông tin mới. Nó không khẳng định website có lỗi khi điều đó chưa được kiểm tra."
  ],
  [
    "Một bản gửi sếp có thể mở như sau: “Doanh thu hai kỳ 30 ngày giảm từ 150 xuống 110 triệu; toàn bộ phần giảm ròng nằm ở website. Đề nghị ưu tiên kiểm tra quá trình mua trước khi tăng quảng cáo; hiện chưa xác nhận nguyên nhân.” Sau đoạn này, Dừa đặt bảng Web/App và cách tính để người đọc đối chiếu."
  ],
  [
    "Với giao hàng, hãy thử hỏi về những đơn đã quá giờ hẹn nhưng chưa giao xong. Nếu mẫu số chỉ gồm đơn đã giao, những đơn đang trễ có thể không xuất hiện trong tỷ lệ. Chọn mẫu số theo việc cần làm: xử lý đơn đến hạn hay đánh giá những lần giao đã hoàn tất. Hai câu hỏi cần hai cách nhìn khác nhau."
  ],
  [
    "Tách rõ phần kết luận và phần giả định. Bảng cho thấy Web giảm 200 đơn, tương ứng 40 triệu. Lỗi xác nhận đơn chỉ được biết khi có thêm kiểm tra của kỹ thuật. Nếu tỷ lệ mua trở lại 5% trong khi lượt vào và tiền mỗi đơn không đổi, doanh thu tính theo kịch bản sẽ thêm 40 triệu. Đó là một phép tính có điều kiện, không phải lời hứa về kết quả sau sửa lỗi."
  ]
]
export const da101Explanations:Record<string,string[]> = Object.fromEntries(explanations.map((paragraphs,i)=>[`da101-${String(i+1).padStart(2,'0')}`,paragraphs]))
