export const thinkingCaseWorkshops: Record<string, {title:string;text:string}[]> = {
  "data-driven-19": [
    {
      "title": "Bước 1: yêu cầu dữ liệu có thể phân biệt các giả thuyết",
      "text": "Sau khi xác định Web là nơi tập trung biến động, hãy yêu cầu số người xem sản phẩm, người bắt đầu thanh toán và người mua của Web theo tuần. Dùng cùng mã người và cửa sổ chuyển đổi để các bước nối được với nhau. Xin thêm trạng thái tồn kho của nhóm bán chạy và lịch thay đổi website. Mỗi phần dữ liệu phải trả lời một cách giải thích đang cạnh tranh.\n\nNếu người xem giảm trong khi tỷ lệ mua giữ nguyên, ưu tiên điều tra nguồn truy cập. Nếu người xem giữ nguyên nhưng tỷ lệ mua giảm, xem bước nào rơi nhiều hơn và kiểm tra tracking. Nếu cùng lúc một sản phẩm bán chạy hết hàng, tách nhóm còn hàng để xem hiện tượng có còn xuất hiện. Không gọi một bước phễu thấp là “nguyên nhân” khi mới chỉ định vị được nơi rơi."
    },
    {
      "title": "Bước 2: viết đề xuất trong điều kiện chưa biết hết",
      "text": "Quản lý vẫn cần việc làm ngay trong tuần. Có thể đề xuất kiểm tra luồng Web từ chọn hàng đến thanh toán bằng một đơn thử, rà tồn kho nhóm chủ lực và đối soát đơn trên hệ thống thanh toán. Đây là các việc xác nhận chất lượng vận hành, chưa đòi hỏi kết luận toàn bộ doanh thu mất vì lý do gì.\n\nChưa nên giảm giá đại trà hoặc cắt quảng cáo App chỉ từ bảng tổng. Hai việc này có chi phí và không nhắm đúng phạm vi đã tìm thấy. Nếu muốn thử một can thiệp, nêu người phụ trách, nhóm áp dụng, thời gian đánh giá và chỉ số bảo vệ như lỗi, hoàn trả hoặc đóng góp. Ngưỡng cụ thể cần được thống nhất theo mức rủi ro chấp nhận của cửa hàng."
    },
    {
      "title": "Bước 3: trình bày như một bản ghi nhớ cho quản lý",
      "text": "Một bản ghi nhớ có thể mở đầu: “Tháng 6 doanh thu thuần giảm 40 triệu, tương đương 20%. Toàn bộ phần giảm nằm ở Web; App giữ nguyên. Giá trị đơn không đổi nên biến động số học gắn với số đơn Web giảm từ 500 xuống 300.” Đây là phần bằng chứng đã kiểm tra được.\n\nĐoạn tiếp theo ghi phần chưa biết: chưa tách được thiếu traffic, lỗi chuyển đổi hay tồn kho. Kết bằng ba việc ưu tiên cùng thời hạn bàn giao dữ liệu, thay vì một danh sách giải pháp không có chủ sở hữu. Người đọc cần thấy mỗi đề xuất xuất phát từ phát hiện nào và điều gì có thể khiến nhóm đổi hướng."
    }
  ],
  "data-driven-20": [
    {
      "title": "Bước 1: kiểm tra danh tính khách trước khi đếm",
      "text": "Yêu cầu một bảng gồm mã khách ổn định, mã đơn, ngày mua và trạng thái hợp lệ. Làm rõ “mới” là mới đối với toàn bộ doanh nghiệp hay mới trên một kênh. Một người mua ở cửa hàng năm trước rồi mua Web tháng này có thể là mới với Web nhưng không mới với doanh nghiệp.\n\nKiểm tra cách gộp tài khoản khi đổi số điện thoại hoặc email, đồng thời loại tài khoản thử và giao dịch không hợp lệ theo quy ước. Nếu chưa gộp được nhiều danh tính, ghi giới hạn này vào báo cáo. Đừng sửa định nghĩa âm thầm giữa hai tháng vì sự thay đổi cách nhận diện có thể tạo ra biến động khách mới giả."
    },
    {
      "title": "Bước 2: mở hai hướng điều tra riêng",
      "text": "Với phần giảm 80 khách mới, xin số người mới đến, nguồn truy cập và tỷ lệ mua đầu tiên. Nhóm ít người đến hơn cần cách xử lý khác với nhóm đến đủ nhưng không mua. Xem cả ngân sách và lịch chương trình thu hút để tránh gán biến động mùa vụ cho chất lượng marketing.\n\nVới phần giảm 20 khách quay lại, chưa vội kết luận retention giảm. Dựng cohort khách mua lần đầu và theo dõi mua tiếp trong 30 ngày, chỉ so những cohort đã đủ thời gian. Nếu số khách mới từ các tháng trước ít hơn, tháng này có ít người quay lại hơn dù tỷ lệ mua lại của từng cohort không giảm."
    },
    {
      "title": "Bước 3: chọn thông điệp và dữ liệu tiếp theo",
      "text": "Kết luận mô tả: tổng khách trong tháng giảm 100, trong đó khách mới đóng góp 80% phần giảm. Việc ưu tiên là phân tích nguồn thu hút và chuyển đổi mua đầu tiên. Nêu riêng rằng bảng tổng chưa đánh giá được tỷ lệ giữ chân, thay vì dùng 280/300 cho một con số tưởng như có vẻ hợp lý.\n\nBáo cáo tiếp theo nên có hai trang hoặc hai bảng: một cho phễu khách mới, một cho cohort mua lại. Không gộp hai nhóm vào một tỷ lệ chung rồi giao cùng một mục tiêu cho hai đội. Mỗi đội cần biết phần hành vi nào họ có thể cải thiện và cách đo tương ứng."
    }
  ],
  "data-driven-21": [
    {
      "title": "Bước 1: đối soát trước khi so hiệu quả",
      "text": "Xác nhận A và B có cùng thời lượng và cách gán đơn. Đơn hủy đã loại chưa, doanh thu đã trừ hoàn trả chưa, giá vốn ghi theo đơn hay theo sản phẩm? Nếu quảng cáo ghi doanh thu gộp còn bảng bán hàng ghi thuần, ROAS giữa hai nguồn sẽ lệch dù phép chia đúng.\n\nKiểm tra khách có thể được cả hai kênh ghi công hay không. Nếu có, không cộng đơn gán nguồn để coi là tổng đơn doanh nghiệp. Giữ một quy tắc quy nguồn dùng chung để so theo mô tả, rồi ghi riêng rằng quy tắc đó không ước lượng được đơn tăng thêm do quảng cáo."
    },
    {
      "title": "Bước 2: đặt kết quả ngắn hạn cạnh giá trị sau mua",
      "text": "A còn 5 triệu đóng góp và B còn 3 triệu trong phạm vi đã chọn. Nếu mục tiêu là đóng góp kỳ hiện tại, đây là lý do ưu tiên A ở quy mô hiện tại. Nhưng cần tách khách mới và xem mua lại, vì B có thể đang đưa đến nhiều khách mới hơn hoặc nhóm giá trị dài hạn khác.\n\nĐể đánh giá mua lại, so cohort khách mới của A và B ở cùng tuổi sử dụng, cùng thời gian quan sát. Trừ thêm chi phí ưu đãi và phục vụ liên quan nếu muốn đánh giá đóng góp sau mua. Không cộng một ước lượng doanh thu tương lai chưa đối soát vào tiền đã thực thu rồi gọi là lợi nhuận."
    },
    {
      "title": "Bước 3: đề xuất tăng ngân sách có thể kiểm tra",
      "text": "Thay vì chuyển toàn bộ tiền sang A, có thể đề xuất một bước tăng giới hạn với tổng mức chi được duyệt trước. Theo dõi CAC nếu đã có khách mới, chi phí mỗi đơn, đóng góp và hoàn trả; ghi ngày xem lại. Quy mô tăng bao nhiêu phải theo năng lực phục vụ và mức tổn thất nhóm chấp nhận được, không sao chép một tỷ lệ từ bài học.\n\nNếu câu hỏi là quảng cáo thực sự tạo thêm bao nhiêu đơn, cần thiết kế đối chứng phù hợp như nhóm không nhận can thiệp khi có thể phân bổ hợp lệ. Nếu chỉ theo dõi trước-sau, hãy gọi đúng là theo dõi vận hành và ghi các thay đổi giá, mùa vụ hoặc nguồn khác cùng thời điểm."
    }
  ],
  "growth-22": [
    {
      "title": "Nếu tracking vừa đổi thì sao?",
      "text": "Dừa hỏi kỹ sư có cập nhật gì giữa hai kỳ không. Giả sử nút thêm giỏ vừa đổi event name mà báo cáo chưa cập nhật: số người thêm giỏ sẽ giảm trên bảng dù khách vẫn làm như cũ.\n\nHai người thử một lượt mua, xem cùng mã khách có xuất hiện ở từng bước không, rồi đối chiếu purchase với đơn hợp lệ trong hệ thống bán hàng. Với nút mua nhanh, cần xem riêng luồng không qua giỏ.\n\nNếu cách đếm giữa hai kỳ đã khác, nhóm sửa báo cáo và tính lại phần so sánh trước. Khi đó mới biết còn bao nhiêu thay đổi cần giải thích bằng hành vi khách."
    },
    {
      "title": "Nếu nguồn khách mới làm tỷ lệ chung giảm?",
      "text": "Marketing có thể vừa mở một nguồn mang tới nhiều người chỉ tham khảo. Khi nguồn ấy chiếm tỷ trọng lớn hơn, Conversion Rate chung giảm dù các nguồn cũ vẫn mua như trước.\n\nĐể kiểm tra, Dừa lập bảng Users, Buyers và tỷ lệ mua của từng nguồn ở cả hai kỳ. Nếu rates của nguồn cũ ổn mà tỷ trọng đổi mạnh, nhóm cần bàn cách thu hút khách; nếu một nguồn cũ cũng giảm, còn phải tìm chuyện gì xảy ra trong nguồn đó.\n\nCó thể tính thử tỷ lệ chung với cơ cấu nguồn giữ như kỳ cũ. Cách này gọi là standardization. Nó giúp tách câu hỏi về cơ cấu, nhưng không thay số thực tế trên báo cáo và cũng chưa chứng minh tác động của từng nguồn."
    },
    {
      "title": "Từ chỗ nghi ngờ tới việc cụ thể",
      "text": "Giả sử thử luồng mua xác nhận khách trên điện thoại không bấm được nút thanh toán. Kỹ sư sửa lỗi rồi nhóm kiểm tra lại. Không cần để lỗi lại cho một nhóm chỉ để làm A/B test.\n\nNếu nút vẫn hoạt động nhưng nhóm nghĩ hiển thị phí giao hàng sớm hơn sẽ giúp khách quyết định, đó là ý tưởng chưa biết hiệu quả. Nhóm có thể thử A/B, chốt metric chính và theo dõi thêm doanh thu, lỗi, hoàn trả.\n\nKhi báo lại, Dừa nói rõ phần nào là lỗi đã thấy, phần nào là thay đổi sau sửa và phần nào là kết quả test. Như vậy sếp biết mình đã chắc đến đâu, thay vì nhận một kết luận chung “website đã tốt hơn”."
    }
  ],
  "growth-23": [
    {
      "title": "Đặt đúng mốc cho từng khách",
      "text": "Dừa cần mã khách, ngày đăng ký, lúc thanh toán đơn đầu và các đơn sau đó. Mỗi người có 7 ngày từ đăng ký để đạt Activation. Với người đã đạt, nhóm theo tiếp 30 ngày sau đơn đầu để đếm mua lại.\n\nMột khách mua ngay ngày đăng ký sẽ hết thời hạn theo dõi sớm hơn khách mua ở ngày thứ bảy. Không thể lấy mọi đơn trong một tháng lịch rồi chia tổng đăng ký, vì các khách chưa có cùng thời gian.\n\nChỉ chốt cohort khi đã đủ cả hai khoảng đo. Khách còn hạn được báo riêng, không tính như đã không mua hoặc không quay lại."
    },
    {
      "title": "Thử giữ tỷ lệ cũ để đặt câu hỏi",
      "text": "Nếu 1.500 đăng ký của B đạt Activation Rate 60% như A, sẽ có 900 người mua lần đầu. Nếu 40% trong đó mua lại, sẽ có 360 người, trong khi thực tế B có 180. Khoảng cách này đáng tìm hiểu, nhưng chưa phải số khách mất do một tính năng.\n\nDừa thay từng tỷ lệ để đọc kỹ hơn. Giữ 600 người Activation thực tế của B, dùng Retention 40% của A thì được 240 người mua lại. Từ kịch bản 360 xuống 240 chênh 120; từ 240 xuống thực tế 180 chênh thêm 60.\n\nCách tách phụ thuộc thứ tự thay tỷ lệ. Nó giúp nhóm chia việc tìm hiểu phần mua lần đầu và phần mua lại, không phân xử mỗi phần đã “gây mất” đúng từng ấy người."
    },
    {
      "title": "Chọn nơi quan sát thêm thay vì sửa cả luồng",
      "text": "Dừa tách theo nguồn khách, nhóm sản phẩm và thiết bị. Nếu chỉ một nguồn mới ít người mua lần đầu, marketing xem lời hứa trên quảng cáo có khớp giá và sản phẩm không. Nếu nhiều nguồn cùng giảm sau cập nhật, nhóm kỹ thuật kiểm tra checkout.\n\nGiả sử phản hồi cho thấy khách bất ngờ vì phí giao hàng ở bước cuối. Nhóm có thể thử hiển thị phí sớm hơn, rồi đo đơn đầu, mua lại trong 30 ngày và hoàn trả. Chỉ thêm lượt bấm đặt hàng chưa cho biết khách có mua được món phù hợp không.\n\nSau thay đổi, vẫn theo cùng cohort và cùng thời hạn. Nếu đổi cách tính giữa chừng, nhóm phải ghi rõ và tính lại trước khi so."
    }
  ],
  "growth-24": [
    {
      "title": "Đi từ 80 triệu xuống 62 triệu",
      "text": "Dừa bắt đầu bằng Contribution kỳ A là 80 triệu. Revenue tăng 30 triệu, tạm thành 110 triệu. Giá vốn tăng 18 triệu, còn 92 triệu. Marketing tăng 30 triệu nữa, còn 62 triệu, khớp kỳ B.\n\nĐi từng khoản giúp giải thích phần chênh. Nó chưa nói chi thêm marketing là sai: có thể khoản chi nhắm tới khách sẽ mua ở kỳ sau, cũng có thể chưa mang lại kết quả tốt.\n\nFinance cần kiểm tra các khoản ghi cùng nguyên tắc ở hai kỳ, khoản nào một lần, khoản nào lặp lại. Nếu cách ghi thay đổi, Dừa phải xử lý phần đó trước khi so hiệu quả."
    },
    {
      "title": "Những dữ liệu còn thiếu để bàn ngân sách",
      "text": "Bảng hiện có tổng Buyers, chưa tách khách mua lần đầu. Để tính CAC, Dừa xin ngày mua đầu, nguồn khách và khoản chi thu hút tương ứng. Nhóm cũng cần thống nhất khách mới với toàn công ty hay chỉ mới với một channel.\n\nSau đó theo từng nhóm khách qua cùng thời gian để xem mua lại, hoàn trả và tiền còn lại sau các khoản chi liên quan. Không đặt khách B mới mua một tháng cạnh khách A đã mua nhiều tháng rồi coi chênh lệch là chất lượng nguồn.\n\nNếu phải ước tính giá trị về sau, ghi rõ giả định về mua lại và chi phí. Đó là ước tính để cân nhắc, chưa phải tiền cửa hàng đã thu."
    },
    {
      "title": "Đề xuất thử gì, xem lại khi nào?",
      "text": "Dừa có thể báo ngắn gọn: số khách và số orders tăng, AOV giảm; Revenue thêm 10%, nhưng Contribution sau giá vốn và marketing giảm 22,5%. Vì chưa trừ các chi phí khác, phần còn lại chưa phải net profit.\n\nMarketing và finance tách khoản chi theo nguồn và khách mới. Nhóm sản phẩm kiểm tra ưu đãi, mua lại và hoàn trả. Từ đó, Dừa chọn cùng nhóm một phương án thử trong mức chi được duyệt, có ngày xem lại và điều kiện dừng.\n\nChưa nên tăng toàn bộ hoặc cắt toàn bộ chỉ từ bảng tổng. Cần biết phần tiền chi thêm đang mang về khách nào, khách tạo ra bao nhiêu giá trị và cửa hàng có thể chờ bao lâu để xem kết quả."
    }
  ]
}
