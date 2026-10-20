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
      "title": "Bước 1: kiểm tra hệ thống có ghi đủ thao tác không",
      "text": "Trước khi sửa website, hãy xem nhóm kỹ thuật có vừa cập nhật gì không. Nếu nút thêm giỏ vừa đổi tên sự kiện, tức tên dùng để lưu thao tác vào hệ thống, báo cáo có thể đếm thiếu dù khách vẫn thêm hàng.\n\nHãy thử một lần mua từ đầu đến cuối. Kiểm tra cùng một mã khách có được ghi nhận ở các bước không, rồi đối chiếu mua thành công với đơn hợp lệ trong hệ thống bán hàng.\n\nNếu có nút mua nhanh không qua giỏ, hãy ghi rõ luồng đó. Phễu bắt buộc qua giỏ sẽ không đếm được mọi người mua. Có thể báo riêng các luồng hoặc chọn phễu phù hợp hơn, nhưng cần giữ cùng cách tính khi so hai kỳ."
    },
    {
      "title": "Bước 2: xem tỷ lệ giảm trong nhóm nào",
      "text": "Tách số liệu theo nguồn khách hoặc thiết bị. Với mỗi nhóm, so số người và tỷ lệ ở từng bước giữa hai kỳ.\n\nCó thể tỷ lệ tổng giảm vì một nguồn mới mang nhiều người chỉ muốn tham khảo. Khi nguồn đó chiếm phần lớn hơn, tỷ lệ chung giảm dù tỷ lệ của từng nguồn cũ không đổi. Trường hợp này khác với việc mọi nguồn đều có ít người mua hơn theo tỷ lệ.\n\nNếu cần tìm hiểu thêm, bạn có thể tính thử tỷ lệ chung với tỷ trọng từng nguồn được giữ như kỳ cũ. Cách này gọi là chuẩn hóa: nó trả lời câu hỏi “nếu cơ cấu nguồn không đổi thì sao?”. Kết quả thực tế vẫn phải có trên báo cáo chính; tỷ lệ tính thử không thay thế số đã xảy ra."
    },
    {
      "title": "Bước 3: chọn một thay đổi có lý do rõ ràng",
      "text": "Giả sử kiểm tra thêm cho thấy khách dùng điện thoại gặp lỗi xác nhận thông tin khi thanh toán. Nhóm nên tập trung sửa lỗi đó và kiểm tra lại, thay vì đổi toàn bộ giao diện. Khi đã xác nhận một lỗi làm khách không thể giao dịch, không cần cố giữ lỗi cho một nhóm chỉ để chạy A/B.\n\nVới ý tưởng mới chưa biết có ích không, có thể dùng thử nghiệm chia nhóm ngẫu nhiên. Chọn chỉ số chính từ trước, đồng thời theo dõi doanh thu hoặc tiền còn lại sau chi phí, số lỗi và hoàn trả. Những chỉ số đi kèm giúp biết thay đổi có gây vấn đề ở chỗ khác không.\n\nTrong báo cáo, phân biệt kết quả sửa lỗi đã xác nhận, số liệu theo dõi sau đó và kết quả thử nghiệm. Ba loại thông tin này cho phép kết luận ở những mức khác nhau."
    }
  ],
  "growth-23": [
    {
      "title": "Bước 1: ghi đúng mốc thời gian của từng người",
      "text": "Với mỗi người, cần có mã tài khoản, lúc đăng ký, lúc hoàn tất bài đầu và các lần học sau đó. Mốc kích hoạt là hoàn tất bài đầu trong 7 ngày sau đăng ký. Mốc đo quay lại là tuần tiếp theo tính từ lúc hoàn tất bài đầu.\n\nNgười học xong ngay ngày đăng ký sẽ bắt đầu tuần theo dõi quay lại sớm hơn người học xong vào ngày cuối cùng. Vì vậy, không thể lấy mọi lượt học trong một tuần lịch rồi chia tổng đăng ký.\n\nChỉ so hai nhóm khi đã có đủ thời gian để đo cả kích hoạt lẫn quay lại theo cùng quy tắc. Những người chưa đủ thời gian được báo riêng, không tính như đã bỏ học."
    },
    {
      "title": "Bước 2: tính thử để biết cần tìm hiểu ở đâu",
      "text": "Nếu 1.500 đăng ký của B có tỷ lệ kích hoạt 60% như A, sẽ có 1.500 × 60% = 900 người kích hoạt. Nếu 40% trong đó quay lại, sẽ có 900 × 40% = 360 người quay lại. Thực tế B có 180, thấp hơn kịch bản 180 người. Đây chưa phải số người bị mất do một tính năng; phép tính đang giả sử B có các tỷ lệ giống A.\n\nBạn có thể thay từng tỷ lệ để đọc chậm hơn. Dùng 600 người kích hoạt thực tế của B nhưng giữ tỷ lệ quay lại 40%: kết quả là 240. So với kịch bản 360, có chênh 120 người ở bước thay số kích hoạt. Từ 240 xuống thực tế 180 còn chênh 60 người khi thay tỷ lệ quay lại.\n\nCác phần chênh này phụ thuộc thứ tự tính. Chúng giúp chia câu hỏi cần tìm hiểu, không chứng minh mỗi bước đã gây mất đúng từng ấy người."
    },
    {
      "title": "Bước 3: chọn việc phân tích tiếp và cách cải thiện",
      "text": "Hãy xem riêng từng nguồn người mới, nhóm người dùng và phiên bản ứng dụng. Nếu chỉ một nguồn mới có ít người hoàn tất bài đầu, kiểm tra quảng cáo có hứa điều khác với nội dung học không. Nếu nhiều nguồn cùng giảm sau một lần cập nhật, kiểm tra luồng học và lỗi kỹ thuật.\n\nGiả sử dữ liệu cho thấy người mới thường dừng ở màn hình chọn bài. Nhóm có thể thử gợi ý bài phù hợp hơn. Sau đó đo cả hoàn tất bài đầu và quay lại học trong thời hạn đã chọn, thay vì chỉ đo số lần bấm vào gợi ý.\n\nKhông nên thúc người dùng đánh dấu hoàn thành chỉ để báo cáo đẹp hơn. Mục tiêu là giúp họ học được và tiếp tục học, không chỉ làm tăng số lần bấm."
    }
  ],
  "growth-24": [
    {
      "title": "Bước 1: giải thích tiền thay đổi ở những khoản nào",
      "text": "Bắt đầu từ 80 triệu đồng đóng góp ở kỳ A. Doanh thu tăng thêm 30 triệu: 80 + 30 = 110 triệu. Giá vốn tăng 18 triệu: 110 − 18 = 92 triệu. Marketing tăng 30 triệu: 92 − 30 = 62 triệu. Kết quả khớp với kỳ B.\n\nCách đi từng khoản giúp người đọc thấy vì sao số tiền còn lại giảm dù doanh thu tăng. Đây là cách giải thích thay đổi theo những khoản đang tính, chưa chứng minh việc tăng marketing là sai.\n\nCần xem khoản chi là một lần hay lặp lại, đang phục vụ nhóm khách nào và kết quả của khoản chi xuất hiện ở kỳ nào. Hai kỳ phải ghi nhận theo cùng nguyên tắc thì mới so được."
    },
    {
      "title": "Bước 2: xin thêm dữ liệu về khách mới và khách mua lại",
      "text": "Bảng hiện chỉ có tổng khách mua, chưa biết bao nhiêu người mua lần đầu nên chưa tính được CAC. Cần thêm mã khách, ngày mua đầu, nguồn khách và các khoản chi dùng để thu hút họ.\n\nHãy thống nhất “khách mới” là mới với toàn doanh nghiệp hay chỉ mới với một kênh. Nếu đang tính chi phí có khách mới, cần tách khoản chi nhằm giữ khách cũ theo phạm vi đã chọn.\n\nSau đó, theo dõi từng nhóm khách mới qua cùng số ngày hoặc số tháng để xem mua lại và tổng tiền còn lại sau các chi phí liên quan. Nhóm B còn mới chưa thể được so thẳng với nhóm A đã mua nhiều tháng. Muốn ước tính giá trị cả vòng đời từ dữ liệu ngắn hạn, phải ghi rõ những giả định, không xem đó là tiền đã thu được."
    },
    {
      "title": "Bước 3: đề xuất theo số tiền còn lại sau chi phí",
      "text": "Có thể tóm tắt báo cáo như sau: số khách và số đơn tăng, nhưng giá trị bình quân mỗi đơn giảm. Doanh thu tăng 10%, còn đóng góp sau giá vốn và marketing giảm 22,5%, vì hai khoản chi này tăng nhanh hơn doanh thu. Đóng góp ở đây vẫn chưa phải lợi nhuận ròng.\n\nBước tiếp theo có thể là xem chi phí marketing theo nguồn và nhóm khách mới, kiểm tra ưu đãi có đang kéo giá trị mỗi đơn xuống không, rồi thử điều chỉnh trong phạm vi nhỏ.\n\nChưa nên cắt toàn bộ marketing, vì có thể mất cả nhóm khách tốt. Khi quyết định, cần xem mỗi nhóm khách để lại bao nhiêu tiền sau chi phí, mất bao lâu để thu hồi khoản chi và doanh nghiệp có thể dành bao nhiêu tiền để chờ kết quả."
    }
  ]
}
