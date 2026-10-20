export type ThinkingLessonDetail = {
  explanation: { title: string; text: string }
  worked: { title: string; text: string }
  pitfall: string
  table: { columns: string[]; rows: string[][]; caption: string }
  conclusion: string
}

export const thinkingLessonDetails: Record<string, ThinkingLessonDetail> = {
  "data-driven-01": {
    "explanation": {
      "title": "Nhà tuyển dụng cần nhìn thấy cách bạn ra quyết định",
      "text": "Giả sử bạn ứng tuyển vị trí vận hành bán hàng. JD ghi “có khả năng phân tích số liệu và đề xuất cải tiến”. Khi phỏng vấn, kể tên Excel hay Power BI mới chỉ cho thấy bạn biết công cụ. Điều người phỏng vấn còn muốn biết là khi nhận một vấn đề chưa rõ, bạn sẽ hỏi gì, dùng dữ liệu nào và giải thích lựa chọn ra sao.\n\nBắt đầu bằng quyết định cần đưa ra. Nếu quản lý hỏi có nên tăng ngân sách, cần làm rõ tăng để đạt mục tiêu số khách mới, doanh thu hay lợi nhuận. Cùng một bộ dữ liệu có thể dẫn đến lựa chọn khác nhau khi mục tiêu khác nhau. Sau đó mới chọn chỉ số và cách kiểm tra. Đó là lý do kỹ năng này hữu ích cả với người không làm nghề phân tích."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Cửa hàng đang cân nhắc hai chiến dịch trong bảng dưới. B mang lại nhiều đơn hơn, nhưng phần tiền còn lại sau giá vốn và quảng cáo thấp hơn. Nếu mục tiêu là lợi nhuận đóng góp trong kỳ, A phù hợp hơn với số liệu đang có. Nếu mục tiêu là tìm khách mới, bảng chưa trả lời được vì chưa phân biệt khách mới với khách cũ.\n\nMột câu trả lời có cơ sở sẽ nêu cả điều đã biết lẫn dữ liệu cần xin thêm: “B có nhiều đơn, nhưng đóng góp thấp hơn 2 triệu. Trước khi tăng tiền, tôi muốn tách khách mới và xem tỷ lệ mua lại của họ.” Người nghe có thể kiểm tra từng phần trong phát biểu này."
    },
    "pitfall": "Đừng thêm một con số vào ý kiến đã chọn sẵn rồi gọi đó là data-driven. Hãy ghi trước điều kiện khiến bạn đổi quyết định; nếu không có dữ liệu nào làm bạn đổi ý, quá trình phân tích đang thiếu khả năng tự kiểm tra.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "A",
        "B"
      ],
      "rows": [
        [
          "Số đơn",
          "100",
          "150"
        ],
        [
          "Doanh thu thuần (triệu)",
          "30",
          "42"
        ],
        [
          "Giá vốn (triệu)",
          "15",
          "21"
        ],
        [
          "Quảng cáo (triệu)",
          "10",
          "18"
        ],
        [
          "Đóng góp (triệu)",
          "5",
          "3"
        ]
      ],
      "caption": "So hai chiến dịch cùng thời lượng; đóng góp chưa trừ chi phí vận hành"
    },
    "conclusion": "Trong tình huống hai chiến dịch, người phân tích chưa tăng ngân sách chỉ vì B có nhiều đơn. A đang tạo đóng góp cao hơn 2 triệu; nếu mục tiêu đổi sang tìm khách mới, cần bổ sung số khách mới trước khi chọn. Ví dụ cho thấy năng lực dữ liệu nằm ở việc nối mục tiêu với bằng chứng, không nằm ở tên công cụ."
  },
  "data-driven-02": {
    "explanation": {
      "title": "Dữ liệu làm giảm bất đồng bằng cách nào?",
      "text": "Một cuộc họp dễ bế tắc khi mỗi người dùng một tiêu chuẩn: marketing nhìn doanh thu, vận hành nhìn số đơn, tài chính nhìn phần tiền còn lại. Dữ liệu chỉ giúp được khi nhóm thống nhất tiêu chí quyết định trước. Viết rõ phương án, kết quả muốn đạt, chi phí có thể chấp nhận và ngày đánh giá lại.\n\nKhông cần đợi đủ mọi dữ liệu mới hành động. Cần phân biệt phần thông tin có thể làm thay đổi lựa chọn với phần chỉ khiến báo cáo dài hơn. Nếu hai phương án chênh nhau rất ít nhưng chi phí triển khai khác xa, chi phí có thể đáng kiểm tra trước một biểu đồ phân khúc mới."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Bảng dưới mô tả một ưu đãi giả lập. Số đơn tăng 20%, doanh thu tăng 8%, nhưng đóng góp giảm từ 30 xuống 18 triệu. Trong kỳ này, mỗi đơn mang về bình quân 100.000 đồng đóng góp trước ưu đãi và 50.000 đồng sau ưu đãi.\n\nNếu mục tiêu là đóng góp ngắn hạn, chưa có cơ sở nhân rộng. Nếu nhóm kỳ vọng khách mới sẽ quay lại, cần theo dõi khách mới đủ lâu và tính thêm chi phí phục vụ. Đừng dùng kỳ vọng mua lại để bù vào kết quả hiện tại khi chưa đo được phần đó."
    },
    "pitfall": "Số liệu quá khứ mô tả điều đã xảy ra, không bảo đảm một phương án sẽ tạo đúng kết quả cũ trong điều kiện mới. Ghi riêng giả định về giá, nhu cầu và năng lực phục vụ.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "Trước ưu đãi",
        "Có ưu đãi"
      ],
      "rows": [
        [
          "Số đơn",
          "300",
          "360"
        ],
        [
          "Doanh thu (triệu)",
          "90",
          "97,2"
        ],
        [
          "Giá vốn và chi phí trong phạm vi (triệu)",
          "60",
          "79,2"
        ],
        [
          "Đóng góp (triệu)",
          "30",
          "18"
        ]
      ],
      "caption": "Ví dụ mở rộng: đánh giá ưu đãi theo cùng phạm vi chi phí"
    },
    "conclusion": "Với ưu đãi này, số đơn tăng nhưng đóng góp giảm từ 30 xuống 18 triệu. Nếu mục tiêu là phần tiền còn lại trong kỳ, cửa hàng chưa nên nhân rộng. Kỳ vọng khách sẽ quay lại là một giả thuyết để theo dõi theo cohort, chưa phải lợi ích đã thu được để bù vào phần giảm hiện tại."
  },
  "data-driven-03": {
    "explanation": {
      "title": "Tổ chức một lần thử nhỏ trong cuộc sống",
      "text": "Chọn giờ đi làm là một tình huống dễ quan sát vì thời gian di chuyển có thể được ghi lại hằng ngày. Trước khi ghi, xác định “nhanh hơn” là thời gian từ lúc ra khỏi nhà đến văn phòng hay chỉ thời gian di chuyển trên xe. Nếu mỗi ngày đo khác nhau, các giá trị không còn so được.\n\nDùng một bảng đơn giản gồm ngày, giờ xuất phát, tuyến, số phút và ghi chú mưa hoặc sự cố. Chọn trước khoảng thời gian quan sát và thử giữ những điều còn lại tương đối ổn định. Đây là cách rèn thói quen đo và học từ kết quả, không phải một thí nghiệm đủ để kết luận cho mọi mùa trong năm."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trong bảng, giờ 7:00 có trung vị 35 phút; giờ 7:20 có trung vị 42 phút. Trung vị là giá trị ở giữa sau khi xếp thứ tự. Nhóm 7:00 có một ngày mưa mất 65 phút, khiến trung bình tăng lên 42 phút, gần bằng nhóm 7:20 khoảng 42,3 phút.\n\nNếu ưu tiên chuyến đi điển hình, trung vị gợi ý đi sớm. Nếu ưu tiên rủi ro trễ, phải xem cả ngày lâu nhất và ghi chú. Ba ngày mỗi nhóm còn quá ít; có thể tiếp tục ghi thêm, luân phiên theo thứ trong tuần để giảm việc nhầm tác động giờ xuất phát với tác động của ngày."
    },
    "pitfall": "Chỉ giữ những ngày thuận lợi sẽ làm nhật ký đẹp hơn nhưng khiến quyết định kém hơn. Giữ lại sự cố và ghi chú lý do, rồi trình bày cả kết quả có và không có sự cố.",
    "table": {
      "columns": [
        "Giờ xuất phát",
        "Lần 1",
        "Lần 2",
        "Lần 3"
      ],
      "rows": [
        [
          "7:00",
          "26 phút",
          "35 phút",
          "65 phút (mưa)"
        ],
        [
          "7:20",
          "42 phút",
          "41 phút",
          "44 phút"
        ]
      ],
      "caption": "Nhật ký rút gọn; chưa đại diện cho toàn bộ tuyến đường"
    },
    "conclusion": "Người đi làm có thể tạm chọn giờ 7:00 vì chuyến đi điển hình ngắn hơn, nhưng vẫn cần dự phòng cho ngày mưa và tiếp tục ghi nhận. Cùng một nhật ký cho hai góc nhìn: trung vị mô tả chuyến đi thường gặp, còn những ngày lâu nhất phản ánh rủi ro trễ. Quyết định phụ thuộc điều người đó ưu tiên."
  },
  "data-driven-04": {
    "explanation": {
      "title": "Viết vấn đề sao cho người khác kiểm tra được",
      "text": "Câu “doanh thu giảm” thiếu cả mốc so sánh lẫn phạm vi. Hỏi tiếp: doanh thu gộp hay thuần, toàn công ty hay một cửa hàng, kỳ đã kết thúc chưa? Sau đó xác định chênh lệch so kỳ trước, so kế hoạch hay so cùng kỳ. Ba cách so này trả lời ba câu hỏi khác nhau.\n\nMột phát biểu dùng được gồm: chỉ số nào, ở đâu, kỳ nào, so với đâu và cần quyết định gì. Chưa đưa nguyên nhân vào câu đầu. “Doanh thu giảm vì nhân viên bán kém” vô tình thu hẹp điều tra trước khi có dữ liệu về tồn kho, lượng khách hoặc thay đổi giá."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Tháng 6 cửa hàng A đạt 160 triệu, thấp hơn tháng 5 là 40 triệu, tức giảm 20%. So mục tiêu 210 triệu, khoảng thiếu là 50 triệu và mức hoàn thành là 160/210, khoảng 76,2%. Cả hai đều đúng nhưng không thể thay thế cho nhau.\n\nNếu buổi họp nhằm điều chỉnh tuần tới, cần tìm phần biến động có thể tác động trong ngắn hạn. Nếu nhằm đánh giá kế hoạch quý, cần kiểm tra cả giả định đặt mục tiêu. Cùng một bảng có thể mở ra hai hướng làm việc tùy câu hỏi của người ra quyết định."
    },
    "pitfall": "Không dùng “giảm 50 triệu” mà không nêu so với đâu. Người đọc có thể nhầm thiếu kế hoạch với giảm so tháng trước.",
    "table": {
      "columns": [
        "Mốc",
        "Doanh thu (triệu)",
        "Ý nghĩa"
      ],
      "rows": [
        [
          "Tháng 5",
          "200",
          "Kết quả kỳ trước"
        ],
        [
          "Tháng 6",
          "160",
          "Kết quả kỳ đang đánh giá"
        ],
        [
          "Mục tiêu tháng 6",
          "210",
          "Kế hoạch, không phải kết quả thực tế"
        ]
      ],
      "caption": "Ba mốc có vai trò khác nhau"
    },
    "conclusion": "Quản lý nhận được hai thông tin riêng: doanh thu tháng 6 giảm 20% so tháng 5 và mới hoàn thành khoảng 76,2% kế hoạch. Muốn chọn việc cần làm tuần tới, nhóm phân tích sẽ tìm kênh hoặc nhóm hàng đóng góp phần giảm. Cách phát biểu rõ vấn đề giúp cả nhóm điều tra cùng một phạm vi."
  },
  "data-driven-05": {
    "explanation": {
      "title": "Từ câu hỏi kinh doanh đến yêu cầu dữ liệu",
      "text": "Đừng bắt đầu bằng “cho tôi toàn bộ dữ liệu”. Viết câu hỏi rồi liệt kê trường tối thiểu cần có. Muốn biết doanh thu giảm do số đơn hay giá trị đơn, cần mã đơn, ngày, trạng thái và doanh thu thuần. Muốn biết tập trung ở kênh nào, bổ sung kênh bán.\n\nVới mỗi câu hỏi, ghi luôn đơn vị đếm và cách tổng hợp. “Khách có mua ít hơn không?” có thể nói về số khách mua, số đơn mỗi khách hoặc số sản phẩm mỗi đơn. Nếu không tách nghĩa, hai người có thể làm ra hai báo cáo đúng phép tính nhưng trả lời hai vấn đề khác nhau."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Dùng bảng yêu cầu bên dưới để trao đổi với người giữ dữ liệu. Mỗi hàng có một kết quả dự kiến, nên có thể kiểm tra xem bảng được bàn giao đã đủ hay chưa. Bắt đầu từ tổng số, sau đó mới tách nhóm có đóng góp lớn.\n\nGiả sử số đơn giảm nhưng giá trị đơn giữ nguyên: câu hỏi kế tiếp là đơn giảm ở kênh nào, không phải ngay lập tức xin thêm mọi thuộc tính khách. Cách làm theo từng vòng giúp hạn chế tải dữ liệu không cần thiết và giảm thời gian kiểm tra."
    },
    "pitfall": "Câu hỏi “vì sao?” thường cần nhiều nguồn. Bảng đơn hàng có thể chỉ ra vị trí biến động nhưng khó tự giải thích lỗi thanh toán, hết hàng hoặc động cơ của khách.",
    "table": {
      "columns": [
        "Câu hỏi",
        "Trường cần",
        "Kết quả muốn có"
      ],
      "rows": [
        [
          "Số đơn hay giá trị đơn giảm?",
          "Mã đơn, doanh thu, trạng thái",
          "Số đơn hợp lệ và AOV"
        ],
        [
          "Kênh nào đóng góp phần giảm?",
          "Kênh bán, ngày",
          "Chênh lệch doanh thu theo kênh"
        ],
        [
          "Có thay đổi cách ghi nhận?",
          "Ngày cập nhật, quy tắc trạng thái",
          "Mốc thay đổi định nghĩa"
        ]
      ],
      "caption": "Mẫu yêu cầu dữ liệu cho tình huống cửa hàng"
    },
    "conclusion": "Nhóm bắt đầu với mã đơn, doanh thu thuần, trạng thái, ngày và kênh bán. Nếu số đơn giảm còn AOV giữ nguyên, vòng phân tích tiếp theo tập trung vào nơi số đơn giảm. Mỗi lần xin thêm dữ liệu đều nhằm phân biệt một cách giải thích, thay vì gom tất cả bảng rồi tìm một câu chuyện bất kỳ."
  },
  "data-driven-06": {
    "explanation": {
      "title": "Phân biệt bằng chứng mô tả và bằng chứng về cơ chế",
      "text": "Quan sát có thể kiểm tra ngay trong dữ liệu: tỷ lệ mua giảm, đơn hủy tăng, doanh thu giảm. Nguyên nhân mô tả quá trình dẫn tới các quan sát ấy. Muốn nói lỗi thanh toán gây giảm mua, cần xem lỗi xuất hiện trước hay sau, nhóm nào chịu ảnh hưởng và có cách giải thích khác không.\n\nLập nhiều giả thuyết thay vì chỉ một. Với mỗi giả thuyết, ghi dấu hiệu dự kiến và phép kiểm tra có thể khiến nó yếu đi. Giả thuyết “khách không thích” quá rộng; “tỷ lệ mua của sản phẩm vừa tăng giá giảm trong nhóm khách cũ” cụ thể hơn và cho biết cần tách nhóm nào."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Nếu log cho thấy lỗi tăng sau bản cập nhật nhưng chỉ trên Android, trong khi iOS ổn định, giả thuyết lỗi kỹ thuật đáng ưu tiên hơn. Dù vậy, hai nhóm có thể khác về nguồn truy cập và loại khách. Cần kiểm tra các khác biệt lớn trước khi dùng nhóm này làm mốc so cho nhóm kia.\n\nCó thể sửa một lỗi đã được xác nhận ngay cả khi chưa lượng hóa toàn bộ doanh thu mất đi. Phân biệt hai câu: “lỗi tồn tại và cần sửa” với “toàn bộ 40 triệu giảm là do lỗi”. Câu sau đòi hỏi bằng chứng mạnh hơn."
    },
    "pitfall": "Đừng chọn giả thuyết vì nó hợp với câu chuyện quen thuộc của nhóm. Chọn thứ tự kiểm tra theo bằng chứng hiện có, mức ảnh hưởng và công sức kiểm tra.",
    "table": {
      "columns": [
        "Giả thuyết",
        "Dấu hiệu dự kiến",
        "Kiểm tra phản bác"
      ],
      "rows": [
        [
          "Lỗi thanh toán",
          "Lỗi tăng sau cập nhật",
          "Không thấy lỗi ở nhóm giảm mua"
        ],
        [
          "Hết hàng",
          "Thiếu hàng ở sản phẩm bán tốt",
          "Tồn kho vẫn đủ và giao bình thường"
        ],
        [
          "Nguồn truy cập kém",
          "Giảm tỷ lệ mua ở kênh mới",
          "Các kênh cũ cũng giảm tương tự"
        ]
      ],
      "caption": "Ba cách giải thích cho cùng hiện tượng doanh thu giảm"
    },
    "conclusion": "Ba giả thuyết lỗi thanh toán, hết hàng và thay đổi nguồn đều có thể phù hợp với doanh thu giảm. Nhóm chưa chọn một nguyên nhân chỉ vì nó nghe quen. Log lỗi, tồn kho và chất lượng nguồn giúp thu hẹp lời giải thích; một lỗi được xác nhận có thể cần sửa ngay, nhưng chưa chắc giải thích toàn bộ doanh thu giảm."
  },
  "data-driven-07": {
    "explanation": {
      "title": "Xây một định nghĩa chỉ số dùng chung",
      "text": "Một metric phải có đủ quy tắc để người khác tính lại ra cùng số. Ngoài công thức, hãy xác định bảng nguồn, cấp độ mỗi dòng, mốc thời gian và cách xử lý đơn hủy, hoàn trả, trùng lặp. Lưu định nghĩa ở nơi người dùng báo cáo tìm được.\n\nVí dụ “doanh thu tháng” có thể tính theo ngày đặt đơn, ngày giao thành công hoặc ngày kế toán ghi nhận. Không có lựa chọn đúng cho mọi mục đích. Với vận hành, ngày giao có thể phù hợp; với báo cáo tài chính, cần theo quy tắc ghi nhận được bộ phận kế toán xác nhận."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trong ví dụ, chỉ O01 và O03 là đơn hợp lệ. Doanh thu thuần là 200.000 + 300.000 = 500.000 đồng, số đơn là 2 và AOV là 250.000 đồng. Đơn O02 bị hủy phải được loại theo quy ước đã chọn.\n\nNếu O01 xuất hiện hai dòng do có hai sản phẩm, đếm số dòng thay vì mã đơn duy nhất sẽ cho mẫu số sai. Trước khi tính chỉ số, thử một vài mã đơn bằng tay để xác nhận cấu trúc bảng. Đây là kiểm tra nhỏ nhưng thường phát hiện lỗi sớm hơn việc nhìn dashboard."
    },
    "pitfall": "Tên cột “revenue” chưa phải định nghĩa doanh thu. Cần hỏi tiền đã bao gồm thuế, phí vận chuyển, giảm giá và hoàn trả hay chưa.",
    "table": {
      "columns": [
        "Mã đơn",
        "Trạng thái",
        "Doanh thu thuần (đồng)"
      ],
      "rows": [
        [
          "O01",
          "Hoàn tất",
          "200000"
        ],
        [
          "O02",
          "Hủy",
          "150000"
        ],
        [
          "O03",
          "Hoàn tất",
          "300000"
        ]
      ],
      "caption": "Bảng một dòng trên một đơn; chỉ tính đơn hoàn tất"
    },
    "conclusion": "O01 và O03 tạo hai đơn hợp lệ với 500.000 đồng doanh thu thuần, nên AOV là 250.000 đồng. O02 bị hủy không tham gia phép tính theo quy ước của ví dụ. Chỉ cần đổi cách xử lý đơn hủy hoặc đếm dòng sản phẩm thay mã đơn, cùng một bảng đã cho chỉ số khác."
  },
  "data-driven-08": {
    "explanation": {
      "title": "Chọn KPI từ việc cần thay đổi",
      "text": "Nếu mục tiêu là tăng khách quay lại, số lượt xem trang không đủ đại diện cho kết quả. Một KPI cần phản ánh trực tiếp mục tiêu và có mức đích gắn với thời hạn. Cần biết mức hiện tại trước khi đặt đích, nếu không rất khó phân biệt mục tiêu thách thức với con số tùy ý.\n\nMột nhóm có thể theo dõi nhiều metric nhưng nên biết metric nào quyết định việc ưu tiên. Gắn KPI với một chủ sở hữu có quyền phối hợp thay đổi, đồng thời ghi các chỉ số bảo vệ để tránh đạt mục tiêu bằng cách làm tổn hại chất lượng."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Giả sử cohort 200 khách mua lần đầu đã đủ 30 ngày quan sát, trong đó 40 khách có đơn thứ hai. Tỷ lệ mua lại 30 ngày là 20%. Mục tiêu giả định 25% tương đương 50 người trên cùng quy mô 200, tức thêm 10 người, không phải thêm 5 người.\n\nNếu khách mua ngày cuối tháng chưa có đủ 30 ngày, chưa đưa họ vào mẫu đánh giá hoàn chỉnh. Có thể báo cáo số đang chờ đủ kỳ riêng. Cách trình bày này làm chậm kết luận một chút nhưng tránh việc nhóm khách mới luôn có vẻ giữ chân kém hơn."
    },
    "pitfall": "Gắn thưởng chỉ với một KPI có thể tạo hành vi lách mục tiêu. Ví dụ tăng số cuộc gọi bằng cách gọi rất ngắn; vì vậy cần đo thêm kết quả và chất lượng.",
    "table": {
      "columns": [
        "Thành phần KPI",
        "Định nghĩa mẫu"
      ],
      "rows": [
        [
          "Mục tiêu",
          "Tăng mua lại của khách mới"
        ],
        [
          "Chỉ số",
          "Khách mua lại trong 30 ngày / cohort đủ 30 ngày"
        ],
        [
          "Hiện tại và đích giả định",
          "20% → 25%"
        ],
        [
          "Người theo dõi",
          "Nhóm chăm sóc khách hàng"
        ],
        [
          "Chỉ số bảo vệ",
          "Lợi nhuận sau ưu đãi, phản hồi tiêu cực"
        ]
      ],
      "caption": "Một bản định nghĩa KPI thay vì một ô số đơn lẻ"
    },
    "conclusion": "Cohort có 200 khách đủ 30 ngày, trong đó 40 người mua lại: mức hiện tại là 20%. Đích giả định 25% tương đương 50 người, tức thêm 10 người mua lại trên cùng quy mô. Con số này làm mục tiêu cụ thể hơn; nó chưa cho biết biện pháp nào sẽ tạo ra 10 người đó."
  },
  "data-driven-09": {
    "explanation": {
      "title": "Một chỉ số chính cần được đặt cạnh điều gì?",
      "text": "Chọn chỉ số kết quả theo mục tiêu rồi tìm các thành phần có thể giải thích nó. Với lợi nhuận đóng góp, có thể xem doanh thu, giá vốn và chi phí trong phạm vi. Với tốc độ giao hàng, xem thời gian xử lý kho và thời gian vận chuyển thay vì chỉ nhìn tổng.\n\nThêm chỉ số bảo vệ cho tác dụng phụ có thể xảy ra. Nếu rút ngắn thời gian bằng cách bỏ kiểm tra hàng, số đơn giao sai có thể tăng. Chỉ số bảo vệ không nhất thiết có cùng đơn vị với chỉ số chính; nó giới hạn những cách cải thiện không chấp nhận được."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Phương án B trong bảng nhanh hơn một ngày nhưng tỷ lệ giao sai tăng từ 1% lên 4%. Với 1.000 đơn, số giao sai tăng từ 10 lên 40. Như vậy tốc độ tốt hơn đi kèm 30 trường hợp sai thêm.\n\nĐể quyết định, cần biết mức sai tối đa chấp nhận được, chi phí khắc phục và ảnh hưởng tới khách. Chưa thể gọi B là tối ưu chỉ vì thời gian trung bình giảm. Cũng nên xem phân vị cao hoặc đơn trễ lâu nhất vì trung bình có thể che nhóm khách bị ảnh hưởng nặng."
    },
    "pitfall": "Không thêm hàng chục KPI chỉ để “đủ góc nhìn”. Mỗi chỉ số nên có vai trò rõ: đánh giá kết quả, giải thích biến động hoặc phát hiện tác dụng phụ.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "A",
        "B"
      ],
      "rows": [
        [
          "Thời gian giao bình quân",
          "3 ngày",
          "2 ngày"
        ],
        [
          "Đơn được giao",
          "1000",
          "1000"
        ],
        [
          "Tỷ lệ giao sai",
          "1%",
          "4%"
        ],
        [
          "Số đơn giao sai",
          "10",
          "40"
        ]
      ],
      "caption": "Ví dụ cân bằng tốc độ và chất lượng giao hàng"
    },
    "conclusion": "Phương án giao nhanh hơn một ngày đi kèm 30 đơn giao sai thêm trên 1.000 đơn. Quản lý cần đặt lợi ích tốc độ cạnh chi phí khắc phục và mức sai có thể chấp nhận. Nhờ chỉ số bảo vệ, nhóm nhìn thấy tác dụng phụ mà một KPI thời gian đơn lẻ sẽ bỏ qua."
  },
  "data-driven-10": {
    "explanation": {
      "title": "Xác định cấp độ dữ liệu trước khi tổng hợp",
      "text": "Cấp độ dữ liệu cho biết một dòng đại diện cho điều gì. Bảng khách thường một dòng mỗi khách; bảng đơn một dòng mỗi đơn; bảng chi tiết đơn một dòng mỗi sản phẩm trong đơn. Khi nối bảng, số dòng có thể tăng mà số đơn thực tế không đổi.\n\nKiểu dữ liệu quyết định phép tính có nghĩa. Mã đơn là nhãn nhận diện dù chứa toàn chữ số. Mức hài lòng từ 1 đến 5 là thang có thứ tự; chênh lệch giữa các mức cần được diễn giải thận trọng. Ngày tháng nên được chuẩn hóa múi giờ và định dạng trước khi gom kỳ."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "O01 có hai dòng sản phẩm, O02 có một dòng. Tổng số dòng là 3 nhưng số đơn duy nhất chỉ là 2. Doanh thu từng dòng đã là thành tiền, nên cộng 100.000 + 200.000 + 150.000 ra 450.000 đồng.\n\nNếu bảng chi tiết còn có một cột “tổng tiền đơn” lặp lại ở cả hai dòng O01, không được cộng cột đó như doanh thu dòng. Hãy kiểm tra các cột nào thuộc cấp đơn và cột nào thuộc cấp sản phẩm; khi cần, tổng hợp bảng chi tiết về cấp đơn trước khi nối."
    },
    "pitfall": "Định dạng một mã khách thành số có thể làm mất số 0 đầu. Giữ mã dưới dạng văn bản nếu không dùng cho phép tính.",
    "table": {
      "columns": [
        "Mã đơn",
        "Sản phẩm",
        "Thành tiền dòng (đồng)"
      ],
      "rows": [
        [
          "O01",
          "Áo",
          "100000"
        ],
        [
          "O01",
          "Quần",
          "200000"
        ],
        [
          "O02",
          "Mũ",
          "150000"
        ]
      ],
      "caption": "Ba dòng chi tiết, hai đơn hàng"
    },
    "conclusion": "Bảng chi tiết có ba dòng nhưng chỉ hai mã đơn. Doanh thu 450.000 đồng được tính bằng thành tiền từng dòng, còn số đơn được đếm theo mã duy nhất. Hai phép tính dùng hai cấp độ khác nhau; xác định cấp độ trước giúp tránh lỗi khi nối bảng và tổng hợp."
  },
  "data-driven-11": {
    "explanation": {
      "title": "Một biểu đồ có thể đúng số nhưng gây hiểu sai",
      "text": "Đọc biểu đồ theo thứ tự: đang đo gì, đơn vị nào, kỳ nào, trục bắt đầu ở đâu và dữ liệu được lọc thế nào. Với biểu đồ cột, chiều dài cột biểu đạt độ lớn nên thường cần mốc 0. Trục bị cắt có thể làm một chênh lệch nhỏ trông thành thay đổi rất lớn.\n\nBiểu đồ đường phù hợp khi thứ tự thời gian có ý nghĩa, nhưng cần giữ khoảng cách thời gian hợp lý. Tháng bị thiếu dữ liệu nên được đánh dấu thiếu, không tự điền bằng 0. Một đường nối qua tháng thiếu có thể tạo ấn tượng dữ liệu liên tục trong khi thực tế chưa quan sát được."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Hai mốc 200 và 160 triệu giảm 40 triệu, tức 20%. Khi dùng trục bắt đầu ở 150, phần cột nhìn thấy chỉ còn 50 và 10; người đọc có thể cảm giác cột sau nhỏ hơn 80%. Đó là thay đổi của phần hình bị cắt, không phải thay đổi doanh thu.\n\nKhi viết nhận xét, nêu cả lượng tuyệt đối và tỷ lệ: “Tháng 6 giảm 40 triệu, tương đương 20% so tháng 5.” Thêm nguồn và định nghĩa doanh thu để người khác có thể truy lại. Không dùng hiệu ứng 3D vì nó khiến so chiều dài khó hơn."
    },
    "pitfall": "Không suy ra xu hướng dài hạn từ đúng hai điểm. Hai điểm chỉ cho biết chênh lệch giữa hai thời điểm đã chọn.",
    "table": {
      "columns": [
        "Kỳ",
        "Doanh thu (triệu)",
        "So kỳ trước"
      ],
      "rows": [
        [
          "Tháng 5",
          "200",
          "Mốc gốc"
        ],
        [
          "Tháng 6",
          "160",
          "−40 triệu; −20%"
        ]
      ],
      "caption": "Dữ liệu gốc để đối chiếu với biểu đồ cột"
    },
    "conclusion": "Doanh thu thực giảm 40 triệu, tương đương 20%, dù trục biểu đồ bắt đầu ở đâu. Khi cắt trục tại 150, phần hình nhìn thấy giảm 80% và tạo cảm giác mạnh hơn thực tế. Nhận xét tốt dựa vào số gốc, đơn vị và mốc so sánh, không dựa riêng vào độ cao cột."
  },
  "data-driven-12": {
    "explanation": {
      "title": "Tách biến động nền khỏi một sự kiện riêng lẻ",
      "text": "Xu hướng là hướng biến động xuất hiện qua nhiều kỳ, còn điểm bất thường là quan sát khác đáng kể với bối cảnh thường gặp. Không có một ngưỡng phần trăm dùng được cho mọi chỉ số. Cần xem độ dao động nền, số quan sát và sự kiện nghiệp vụ.\n\nKhi thấy một điểm tăng mạnh, kiểm tra xem dữ liệu có bị nạp hai lần, đổi đơn vị hay ghi dồn cuối kỳ không. Sau đó xem chương trình bán hàng, ngày nghỉ và đơn hàng lớn. Giữ cả giá trị gốc và bản phân tích đã tách sự kiện để người đọc biết bạn đã xử lý gì."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Tuần 4 đạt 160 triệu, cao hơn tuần 3 khoảng 58,4%. Nhưng có đơn sỉ 60 triệu; khi tách đơn này, doanh thu còn 100 triệu. Nền bốn tuần là 100, 102, 101, 100, không cho thấy mức tăng mạnh tương ứng.\n\nKhông xóa đơn sỉ khỏi báo cáo tài chính: nó là giao dịch thật. Chỉ tách nó trong phân tích khả năng lặp lại của doanh thu. Một kết luận phù hợp là tổng tăng do một đơn lớn, trong khi chưa thấy tăng trưởng rõ ở phần bán hàng thường xuyên."
    },
    "pitfall": "Tự động coi mọi điểm lớn là “lỗi” có thể làm mất sự kiện kinh doanh quan trọng. Chỉ điều chỉnh dữ liệu khi có bằng chứng, và lưu lại quy tắc.",
    "table": {
      "columns": [
        "Tuần",
        "Tổng (triệu)",
        "Đơn sỉ (triệu)",
        "Phần còn lại (triệu)"
      ],
      "rows": [
        [
          "1",
          "100",
          "0",
          "100"
        ],
        [
          "2",
          "102",
          "0",
          "102"
        ],
        [
          "3",
          "101",
          "0",
          "101"
        ],
        [
          "4",
          "160",
          "60",
          "100"
        ]
      ],
      "caption": "Tách đơn sỉ để xem khả năng lặp lại của mức tăng"
    },
    "conclusion": "Cửa hàng có doanh thu tuần 4 cao nhờ đơn sỉ 60 triệu. Phần bán hàng còn lại vẫn quanh 100 triệu, nên chưa có bằng chứng về tăng trưởng nền tương ứng. Đơn sỉ vẫn là doanh thu thật; tách nó chỉ giúp đánh giá mức tăng có thể lặp lại hay không."
  },
  "data-driven-13": {
    "explanation": {
      "title": "Chọn một mốc so sánh công bằng",
      "text": "Tổng doanh thu chịu ảnh hưởng của số ngày hoạt động. So hai kỳ có độ dài khác nhau cần trình bày thêm bình quân mỗi ngày, nhưng bình quân cũng có giới hạn: ngày cuối tuần và ngày thường có thể khác nhau. Với bán lẻ, cơ cấu ngày trong tuần thường đáng kiểm tra.\n\nSo cùng kỳ năm trước giúp giảm một phần mùa vụ, nhưng còn khác ngày lễ, lịch âm, số cửa hàng và giá bán. Trước khi diễn giải, ghi những thay đổi lớn giữa hai kỳ. Một tỷ lệ tăng trưởng chính xác về số học vẫn có thể không phản ánh năng lực bán hàng tăng lên."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "A có 300 triệu trong 30 ngày, bình quân 10 triệu/ngày. B có 240 triệu trong 20 ngày, bình quân 12 triệu/ngày. Tổng giảm 20%, bình quân ngày tăng 20%. Hai nhận xét cùng đúng vì đo hai điều khác nhau.\n\nNếu muốn dự báo tháng B đủ 30 ngày, nhân 12 × 30 cho 360 triệu chỉ là một kịch bản giữ nguyên mức bình quân. Không gọi đó là kết quả đã đạt. Cần ghi giả định các ngày còn lại tương tự những ngày đã quan sát và xem lịch bán hàng có hỗ trợ giả định này không."
    },
    "pitfall": "Không so kết quả lũy kế 10 ngày đầu tháng với toàn bộ tháng trước rồi báo “giảm”. Hãy so cùng độ dài hoặc nêu rõ phần kỳ chưa hoàn tất.",
    "table": {
      "columns": [
        "Kỳ",
        "Ngày hoạt động",
        "Tổng (triệu)",
        "Bình quân/ngày (triệu)"
      ],
      "rows": [
        [
          "A",
          "30",
          "300",
          "10"
        ],
        [
          "B",
          "20",
          "240",
          "12"
        ]
      ],
      "caption": "Tổng và bình quân ngày trả lời hai câu hỏi khác nhau"
    },
    "conclusion": "Kỳ B có tổng doanh thu thấp hơn nhưng bình quân ngày cao hơn. Nếu quản lý hỏi kết quả cả kỳ, câu trả lời là giảm 20%; nếu hỏi hiệu suất một ngày hoạt động, câu trả lời là tăng 20%. Hai câu không mâu thuẫn, vì mẫu số và mục đích so sánh khác nhau."
  },
  "data-driven-14": {
    "explanation": {
      "title": "Chọn mẫu số trước khi bấm máy tính",
      "text": "Tỷ lệ và tỷ trọng đều có dạng phần chia tổng nhưng “tổng” có ý nghĩa khác nhau. Tỷ lệ mua dùng người đủ điều kiện mua làm mẫu số; tỷ trọng doanh thu kênh dùng doanh thu toàn bộ các kênh trong phạm vi. Mẫu số phải cùng kỳ và cùng định nghĩa với tử số.\n\nĐiểm phần trăm dùng để so hai tỷ lệ: 20% xuống 15% là giảm 5 điểm phần trăm. Thay đổi tương đối lấy chênh lệch chia mức cũ: (15% − 20%)/20% = −25%. Không chọn cách diễn đạt nào có vẻ ấn tượng hơn; chọn cách trả lời đúng câu hỏi và có thể trình bày cả hai."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Kênh Web có 60 trong tổng 160 triệu nên tỷ trọng là 37,5%. Nếu kỳ trước Web đạt 100 triệu, doanh thu Web giảm 40%. Hai tỷ lệ 37,5% và −40% không thể so trực tiếp vì mẫu số lần lượt là tổng kỳ hiện tại và doanh thu Web kỳ trước.\n\nTrong bảng tỷ lệ mua, số người xem tăng nhưng người mua giảm: cần đọc cả tử và mẫu. Một tỷ lệ đứng yên cũng có thể che việc quy mô tăng hoặc giảm lớn. Nếu mẫu số bằng 0, báo “không xác định” và số tuyệt đối thay vì điền 0% cho tiện."
    },
    "pitfall": "Khi cơ sở so sánh quá nhỏ, tăng trưởng phần trăm có thể rất lớn nhưng đóng góp tuyệt đối nhỏ. Từ 1 lên 3 khách là +200% nhưng chỉ thêm 2 khách.",
    "table": {
      "columns": [
        "Kỳ",
        "Người đủ điều kiện",
        "Người mua",
        "Tỷ lệ mua"
      ],
      "rows": [
        [
          "Trước",
          "1000",
          "200",
          "20%"
        ],
        [
          "Sau",
          "1200",
          "180",
          "15%"
        ]
      ],
      "caption": "Giảm 5 điểm phần trăm; giảm 25% tương đối"
    },
    "conclusion": "Tỷ lệ mua từ 20% xuống 15% giảm 5 điểm phần trăm và giảm 25% tương đối. Tỷ trọng Web 37,5% lại trả lời một câu hỏi khác: Web chiếm bao nhiêu trong tổng doanh thu hiện tại. Việc ghi mẫu số bên cạnh từng tỷ lệ giúp tránh so các con số không cùng ý nghĩa."
  },
  "data-driven-15": {
    "explanation": {
      "title": "Phân rã doanh thu mà không cộng trùng tác động",
      "text": "Doanh thu có thể viết bằng số đơn nhân giá trị đơn trung bình. Khi chỉ một thành phần đổi, cách phân rã rất đơn giản. Nếu cả hai cùng đổi, phải chọn một quy ước để phân bổ phần tương tác; không cộng hai tỷ lệ thay đổi rồi xem đó là tăng trưởng doanh thu.\n\nCó thể thay từng thành phần theo thứ tự. Giữ giá trị đơn cũ để tính tác động số đơn, rồi dùng số đơn mới để tính tác động giá trị đơn. Đảo thứ tự sẽ đổi phần đóng góp gán cho từng yếu tố, nhưng tổng chênh lệch phải giữ nguyên. Nêu thứ tự để người đọc hiểu phép tính."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Ví dụ mở rộng: từ 1.000 đơn × 200.000 đồng = 200 triệu, sang 800 đơn × 220.000 đồng = 176 triệu. Tác động số đơn theo giá cũ: (800 − 1.000) × 200.000 = −40 triệu. Tác động giá trị đơn theo số đơn mới: 800 × (220.000 − 200.000) = +16 triệu. Tổng −24 triệu, tức −12%.\n\nSố đơn giảm 20% và giá trị đơn tăng 10% không cho tổng −10%; phép nhân là 0,8 × 1,1 = 0,88. Phân rã này xác định yếu tố số học, chưa giải thích vì sao đơn giảm hoặc AOV tăng."
    },
    "pitfall": "AOV tăng có thể do khách ít mua hàng giá thấp, không nhất thiết do từng khách chi nhiều hơn. Cần tách cơ cấu sản phẩm và nhóm khách trước khi diễn giải hành vi.",
    "table": {
      "columns": [
        "Bước tính",
        "Doanh thu (triệu)",
        "Chênh lệch"
      ],
      "rows": [
        [
          "Mốc cũ: 1000 × 200000",
          "200",
          "Mốc gốc"
        ],
        [
          "Đổi số đơn: 800 × 200000",
          "160",
          "−40"
        ],
        [
          "Đổi AOV: 800 × 220000",
          "176",
          "+16"
        ]
      ],
      "caption": "Ví dụ mở rộng khi cả số đơn và giá trị đơn cùng thay đổi"
    },
    "conclusion": "Trong ví dụ cả số đơn và AOV cùng đổi, số đơn kéo doanh thu giảm 40 triệu, AOV bù lại 16 triệu theo thứ tự phân rã đã chọn. Tổng còn giảm 24 triệu, tức 12%. Đây là lời giải số học cho biến động; nguyên nhân khiến số đơn giảm vẫn cần được điều tra riêng."
  },
  "data-driven-16": {
    "explanation": {
      "title": "Một insight cần giúp thay đổi việc ưu tiên",
      "text": "Observation là điều có thể chỉ ngay trên bảng: doanh thu Web giảm, App không đổi. Insight kết nối phát hiện đó với câu hỏi cần giải quyết: ưu tiên kiểm tra Web thay vì cắt toàn bộ kênh. Nó hữu ích vì thu hẹp phạm vi hành động, không phải vì dùng từ ngữ mạnh hơn.\n\nMột insight tốt có ba phần: bằng chứng đủ cụ thể, ý nghĩa đối với mục tiêu và giới hạn. Nếu thiếu bằng chứng, nó là ý kiến; nếu thiếu ý nghĩa, nó vẫn chỉ là thống kê; nếu bỏ giới hạn, nó dễ bị hiểu thành kết luận chắc chắn về nguyên nhân."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Từ bảng dưới, có thể xác nhận tổng giảm 40 triệu và Web giảm đúng 40 triệu. Vì App không giảm, việc dừng quảng cáo trên cả hai nền tảng chưa được dữ liệu này hỗ trợ. Cần xin thêm phễu Web để phân biệt thiếu truy cập với lỗi chuyển đổi.\n\nPhát biểu nên dừng ở mức: “Biến động tập trung ở Web; ưu tiên điều tra phễu Web trước khi đổi ngân sách chung.” Chưa nên viết “khách bỏ Web vì trải nghiệm tệ” vì bảng không có dữ liệu trải nghiệm hoặc lý do rời đi."
    },
    "pitfall": "Không biến “tập trung ở đâu” thành “vì sao”. Một phát hiện có ích vẫn có thể chỉ ra bước điều tra tiếp theo mà chưa đưa ra nguyên nhân cuối cùng.",
    "table": {
      "columns": [
        "Kênh",
        "Trước (triệu)",
        "Sau (triệu)",
        "Chênh lệch"
      ],
      "rows": [
        [
          "Web",
          "100",
          "60",
          "−40"
        ],
        [
          "App",
          "100",
          "100",
          "0"
        ],
        [
          "Tổng",
          "200",
          "160",
          "−40"
        ]
      ],
      "caption": "Bằng chứng đủ để chọn phạm vi điều tra, chưa đủ để gán nguyên nhân"
    },
    "conclusion": "Từ bảng Web và App, nhóm biết nên ưu tiên điều tra Web vì toàn bộ phần giảm 40 triệu nằm tại đó. Nhóm chưa biết khách bỏ mua vì thiếu hàng, lỗi hay nguồn truy cập. Một insight có ích có thể xác định đúng việc cần kiểm tra tiếp theo mà chưa đưa ra nguyên nhân cuối cùng."
  },
  "data-driven-17": {
    "explanation": {
      "title": "Thiết kế phép kiểm tra trước khi xem kết quả",
      "text": "Giả thuyết cần chỉ ra cơ chế có thể tạo dấu vết trong dữ liệu. Nếu lỗi thanh toán là nguyên nhân, ta kỳ vọng lỗi xuất hiện cùng hoặc trước thời điểm tỷ lệ mua giảm, tập trung ở phiên bản bị ảnh hưởng. Cần xác định chính xác ngày phát hành và thời điểm ghi log.\n\nViết điều kiện phản bác giúp tránh việc đổi câu chuyện sau mỗi kết quả. Nếu tỷ lệ mua giảm từ trước bản cập nhật hoặc giảm cả ở nhóm không dùng thanh toán đó, giả thuyết phải được xem lại. Không phải mọi kết quả trái kỳ vọng đều do “dữ liệu chưa đủ tốt”."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Bảng là một dấu hiệu phù hợp với giả thuyết: Android giảm 5% xuống 3%, iOS giữ 5%. Nhưng Android và iOS không được phân bổ ngẫu nhiên. Có thể Android vừa nhận thêm traffic giá rẻ hoặc thay đổi cơ cấu khách.\n\nKiểm tra thêm tỷ lệ lỗi, nguồn truy cập và tồn kho. Nếu đã xác nhận một lỗi tái hiện được, sửa lỗi rồi đo lại là việc hợp lý. Mức phục hồi sau sửa vẫn cần đọc cùng các thay đổi khác, không mặc định toàn bộ phục hồi là tác động của bản sửa."
    },
    "pitfall": "Không chọn thời điểm bắt đầu hoặc phân khúc sau khi thấy nhóm nào có kết quả đúng ý, rồi trình bày như đó là giả thuyết ban đầu.",
    "table": {
      "columns": [
        "Nhóm",
        "Trước cập nhật",
        "Sau cập nhật"
      ],
      "rows": [
        [
          "Android: tỷ lệ mua",
          "5%",
          "3%"
        ],
        [
          "iOS: tỷ lệ mua",
          "5%",
          "5%"
        ]
      ],
      "caption": "Ví dụ điều tra; chưa phải thử nghiệm ngẫu nhiên"
    },
    "conclusion": "Android giảm tỷ lệ mua sau cập nhật trong khi iOS giữ nguyên là dấu hiệu phù hợp với giả thuyết lỗi, nhưng chưa đủ kết luận nhân quả. Nhóm kiểm tra thêm log và cơ cấu nguồn. Nếu dữ liệu cho thấy tỷ lệ mua đã giảm trước cập nhật, lời giải thích bằng bản cập nhật phải được xem lại."
  },
  "data-driven-18": {
    "explanation": {
      "title": "So phương án theo chi phí và khả năng học thêm",
      "text": "Khi bằng chứng chưa đủ, không phải chỉ có hai lựa chọn “làm ngay toàn bộ” hoặc “chờ”. Có thể sửa lỗi đã xác nhận, thử ở một nhóm nhỏ, bổ sung đo lường hoặc phỏng vấn khách. Mỗi phương án có chi phí và loại thông tin mang lại khác nhau.\n\nMột đề xuất nên cho biết ai làm, phạm vi, ngày bắt đầu, khi nào đánh giá và điều kiện dừng. Chỉ số chính cần gắn với mục tiêu; chỉ số bảo vệ theo dõi rủi ro. Đặt ngưỡng dừng dựa trên mức tổn hại chấp nhận được và chất lượng dữ liệu, không chọn sau khi thấy kết quả."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trong bảng, kiểm tra log rẻ hơn sửa toàn bộ quy trình nhưng không tự giải quyết lỗi. Thử ở phạm vi nhỏ giúp đo tính khả thi, nhưng kết quả từ nhóm nhỏ chưa chắc áp dụng được cho mọi khách. Cần chọn việc phù hợp với câu hỏi còn chưa biết.\n\nMột đề xuất cụ thể: nhóm kỹ thuật kiểm tra log trong hai ngày; nếu tái hiện lỗi, sửa và xác minh giao dịch; sau triển khai theo dõi tỷ lệ thành công cùng lỗi phát sinh. Viết rõ đây là theo dõi trước-sau, chưa phải ước lượng nhân quả bằng đối chứng ngẫu nhiên."
    },
    "pitfall": "Không nêu “cải thiện trải nghiệm” như một hành động hoàn chỉnh. Người nhận phải biết bước nào thay đổi, ai phụ trách và kết quả nào sẽ được xem lại.",
    "table": {
      "columns": [
        "Phương án",
        "Điều học được",
        "Giới hạn"
      ],
      "rows": [
        [
          "Kiểm tra log",
          "Có lỗi kỹ thuật hay không",
          "Chưa đo toàn bộ ảnh hưởng"
        ],
        [
          "Thử trên một nhóm nhỏ",
          "Khả thi và rủi ro ban đầu",
          "Chưa đại diện toàn bộ"
        ],
        [
          "Phỏng vấn khách rời đi",
          "Lý do và ngôn ngữ khách dùng",
          "Không đo tỷ lệ phổ biến"
        ]
      ],
      "caption": "Chọn phương án theo phần thông tin còn thiếu"
    },
    "conclusion": "Quản lý chọn việc làm theo phần thông tin còn thiếu: kiểm tra log để xác nhận lỗi, thử nhỏ để xem rủi ro hoặc phỏng vấn để hiểu trở ngại. Một đề xuất có giá trị khi nêu rõ ai làm gì và lúc nào đánh giá lại. Chưa cần biết hết mọi nguyên nhân mới có thể chọn một bước kiểm tra hợp lý."
  },
  "data-driven-19": {
    "explanation": {
      "title": "Đi hết một ca phân tích doanh thu",
      "text": "Đầu tiên xác nhận hai tháng cùng định nghĩa doanh thu thuần và đơn hợp lệ. Sau đó đối soát tổng theo kênh với tổng cửa hàng. Nếu tổng kênh không khớp tổng chung, chưa tiếp tục diễn giải: có thể thiếu kênh hoặc một đơn đang được gán nhiều lần.\n\nTính chênh lệch tuyệt đối theo từng kênh trước khi nhìn phần trăm. Một kênh nhỏ giảm 80% có thể đóng góp ít hơn một kênh lớn giảm 10%. Ở đây Web giảm 40 triệu và App bằng 0, cộng lại khớp phần giảm toàn cửa hàng."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Web có 500 xuống 300 đơn, giảm 40%. Giá trị đơn vẫn 200.000 đồng nên toàn bộ phần giảm doanh thu Web về số học nằm ở số đơn. App giữ 500 đơn và cùng AOV. Tổng số đơn 1.000 xuống 800, tổng doanh thu giảm 20%.\n\nBáo cáo cho quản lý nên ưu tiên dữ liệu phân biệt hai hướng: traffic Web giảm hay khả năng chuyển đổi giảm. Xin người xem sản phẩm, số bắt đầu thanh toán và số mua theo cùng cửa sổ; thêm lịch hết hàng và log lỗi. Chưa có bằng chứng để kết luận quảng cáo gây giảm hoặc nên giảm giá."
    },
    "pitfall": "Đừng dùng tỷ lệ giảm của Web (40%) làm tỷ lệ giảm toàn cửa hàng (20%). Hai phạm vi có mẫu số khác nhau.",
    "table": {
      "columns": [
        "Kênh và kỳ",
        "Số đơn",
        "AOV (đồng)",
        "Doanh thu (triệu)"
      ],
      "rows": [
        [
          "Web tháng 5",
          "500",
          "200000",
          "100"
        ],
        [
          "Web tháng 6",
          "300",
          "200000",
          "60"
        ],
        [
          "App tháng 5",
          "500",
          "200000",
          "100"
        ],
        [
          "App tháng 6",
          "500",
          "200000",
          "100"
        ]
      ],
      "caption": "Dữ liệu gốc cho case doanh thu; một đơn được gán một kênh"
    },
    "conclusion": "Cửa hàng giảm 40 triệu, tương đương 20%; Web giảm 40%, App không đổi và AOV giữ nguyên. Kết luận đã có là phần giảm nằm ở số đơn Web. Nhóm ưu tiên kiểm tra traffic, các bước mua và tồn kho Web trước khi quyết định ưu đãi hay ngân sách; bảng này chưa đủ để gán lỗi cho quảng cáo."
  },
  "data-driven-20": {
    "explanation": {
      "title": "Phân biệt số khách quay lại với tỷ lệ giữ chân",
      "text": "Khách mới và khách quay lại trong một tháng là hai nhóm mô tả giao dịch tháng đó. Để tính giữ chân, cần theo dõi cùng một nhóm gốc qua thời gian. 300 khách quay lại tháng 5 và 280 khách quay lại tháng 6 có thể gồm nhiều người khác nhau.\n\nBắt đầu bằng mã khách ổn định, định nghĩa mua lần đầu và ngày giao dịch. Nếu một người dùng hai số điện thoại hoặc có đơn chưa đồng bộ, số khách mới có thể bị thổi lên. Trước khi đưa ra chiến lược giữ chân, kiểm tra khả năng nhận diện khách giữa các kỳ."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Tổng giảm 100 khách. Khách mới giảm 80, chiếm 80% phần giảm; khách quay lại giảm 20, chiếm 20%. Phần đóng góp này cho thấy nên ưu tiên điều tra thu hút, nhưng không chứng minh nhóm chăm sóc khách hàng làm tốt hay kém.\n\nĐể tính mua lại, chọn cohort khách mua lần đầu tháng 5, chờ đủ 30 ngày rồi đếm bao nhiêu người có lần mua tiếp theo. Khi ấy mẫu số là cohort gốc và tử số là những người thuộc đúng cohort đó. 280/300 không thực hiện phép đối chiếu này nên không phải tỷ lệ giữ chân."
    },
    "pitfall": "Không cộng tổng khách duy nhất của nhiều tháng để có khách duy nhất cả quý. Một người mua ở nhiều tháng sẽ bị đếm lặp.",
    "table": {
      "columns": [
        "Nhóm",
        "Tháng 5",
        "Tháng 6",
        "Chênh lệch"
      ],
      "rows": [
        [
          "Khách mới",
          "200",
          "120",
          "−80"
        ],
        [
          "Khách quay lại",
          "300",
          "280",
          "−20"
        ],
        [
          "Tổng trong tháng",
          "500",
          "400",
          "−100"
        ]
      ],
      "caption": "Hai nhóm không trùng nhau trong từng tháng, nhưng có thể trùng giữa các tháng"
    },
    "conclusion": "Tổng khách giảm 100, trong đó khách mới giảm 80 nên đóng góp 80% phần giảm. Nhóm ưu tiên tìm hiểu thu hút và mua đầu tiên, đồng thời dựng cohort riêng để đánh giá mua lại. Không lấy 280 chia 300 làm retention vì hai số tổng không theo dõi cùng một nhóm khách gốc."
  },
  "data-driven-21": {
    "explanation": {
      "title": "Chọn chiến dịch theo mục tiêu, không theo một tỷ lệ",
      "text": "Tính từng chỉ số bằng cách ghi công thức ra cạnh bảng. Chi phí mỗi đơn dùng chi quảng cáo chia số đơn; CAC cần số khách mới trong phạm vi chi phí đã định. Một khách có thể đặt nhiều đơn, vì vậy hai chỉ số này không đồng nghĩa.\n\nROAS chỉ so doanh thu được quy cho quảng cáo với chi quảng cáo. Nó chưa trừ giá vốn và không cho biết bao nhiêu đơn thực sự tăng thêm nhờ chiến dịch. Quy tắc gán nguồn có thể ghi nhận cả khách vốn đã định mua. Vì vậy dùng ROAS để so hiệu suất theo quy ước, không tự coi là bằng chứng nhân quả."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "A: 10 triệu/100 đơn = 100.000 đồng mỗi đơn; B: 18 triệu/150 = 120.000 đồng. ROAS tương ứng 3 và khoảng 2,33. Sau giá vốn và quảng cáo, A còn 5 triệu, B còn 3 triệu. A có kết quả đóng góp tốt hơn trong phạm vi này dù B có nhiều đơn hơn.\n\nĐề xuất chưa nên là chuyển toàn bộ ngân sách sang A: A có thể không giữ hiệu suất khi tăng quy mô, và hai nhóm khách có thể khác giá trị mua lại. Có thể tăng ngân sách từng bước, theo dõi đóng góp và thiết kế kiểm tra tác động tăng thêm nếu nguồn lực cho phép."
    },
    "pitfall": "Đừng gọi 5 triệu hoặc 3 triệu là lợi nhuận ròng. Bảng chưa có chi phí vận hành, vận chuyển, hoàn trả và các khoản khác ngoài phạm vi đã nêu.",
    "table": {
      "columns": [
        "Chỉ số",
        "A",
        "B"
      ],
      "rows": [
        [
          "Chi quảng cáo (triệu)",
          "10",
          "18"
        ],
        [
          "Số đơn",
          "100",
          "150"
        ],
        [
          "Doanh thu thuần (triệu)",
          "30",
          "42"
        ],
        [
          "Giá vốn (triệu)",
          "15",
          "21"
        ],
        [
          "Chi phí/đơn (đồng)",
          "100000",
          "120000"
        ],
        [
          "ROAS",
          "3",
          "2,33"
        ],
        [
          "Đóng góp (triệu)",
          "5",
          "3"
        ]
      ],
      "caption": "Bảng tính đầy đủ cho hai chiến dịch"
    },
    "conclusion": "A có đóng góp 5 triệu còn B có 3 triệu sau giá vốn và quảng cáo. Nếu mục tiêu là đóng góp kỳ hiện tại, A đang phù hợp hơn ở quy mô quan sát. Điều đó chưa bảo đảm A tiếp tục tốt hơn khi mở rộng hoặc tạo nhiều khách mới hơn; cần xem khả năng mở rộng và chất lượng khách sau mua."
  },
  "growth-01": {
    "explanation": {
      "title": "Nhiều người đến hơn, nhưng họ có sử dụng sản phẩm không?",
      "text": "Hãy hình dung nhóm marketing báo rằng có nhiều người vào website hơn. Cùng lúc đó, nhóm bán hàng lại thấy số người mua không tăng. Cả hai báo cáo đều có thể đúng: có thêm người đến chưa chắc đã có thêm người muốn mua. Growth Analytics giúp bạn nối các bước này lại. Người dùng biết đến sản phẩm từ đâu? Họ có làm điều mà sản phẩm hướng tới không? Họ có quay lại và trả tiền không? Mỗi câu hỏi cần một con số phù hợp để trả lời.\n\nVới website bán hàng, bạn có thể theo dõi mua hàng và mua lại. Với ứng dụng học tập, bạn có thể theo dõi việc hoàn thành bài học. Hệ thống có thể dễ ghi nhận một lần mở ứng dụng, nhưng riêng thao tác đó chưa cho biết người dùng đã học được gì."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trước hết, tính tỷ lệ người mua ở từng kỳ. Kỳ trước: 200 / 10.000 × 100% = 2%. Kỳ sau: 200 / 15.000 × 100% ≈ 1,33%. Số người dùng tăng 50%, nhưng tỷ lệ mua giảm khoảng 0,67 điểm phần trăm.\n\nKết quả này chưa cho biết website bị lỗi. Có thể nhóm người đến thêm chỉ muốn đọc thông tin hoặc chưa có nhu cầu mua. Bạn cần xem riêng từng nguồn truy cập và từng loại thiết bị, rồi kiểm tra khách dừng ở bước nào trong quá trình mua.\n\nNếu người đến thêm không phù hợp với sản phẩm, chỉ sửa trang thanh toán có thể chưa giúp có thêm khách mua."
    },
    "pitfall": "Một con số tăng chưa đủ để gọi là tăng trưởng tốt. Hãy xem người dùng có làm điều mang lại ích lợi cho họ và doanh nghiệp không, rồi xem cần bao nhiêu chi phí để có kết quả đó.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "Kỳ trước",
        "Kỳ sau"
      ],
      "rows": [
        [
          "Người dùng duy nhất",
          "10000",
          "15000"
        ],
        [
          "Người mua",
          "200",
          "200"
        ],
        [
          "Tỷ lệ mua",
          "2%",
          "1,33%"
        ]
      ],
      "caption": "Cùng cửa sổ chuyển đổi và cùng định nghĩa người dùng"
    },
    "conclusion": "Website có thêm 5.000 người dùng nhưng không có thêm người mua. Bước tiếp theo là tìm hiểu người đến thêm từ đâu và họ làm gì trên website. Nhờ vậy, nhóm có cơ sở chọn giữa cải thiện cách thu hút khách và cải thiện quá trình mua hàng."
  },
  "growth-02": {
    "explanation": {
      "title": "Bắt đầu từ việc cần giải quyết, rồi mới phân công",
      "text": "Tên vị trí không giống nhau ở mọi doanh nghiệp. Có nơi Data Analyst làm cả phân tích tăng trưởng. Có nơi Growth Analyst cũng phải làm sạch dữ liệu và xây báo cáo. Vì vậy, hãy đọc công việc cụ thể thay vì chỉ nhìn tên chức danh. Người phân tích thường cần hỏi nhiều bộ phận. Nhóm sản phẩm giải thích cách người dùng sử dụng ứng dụng. Nhóm kỹ thuật kiểm tra hệ thống có ghi đủ thao tác không. Marketing giải thích người dùng đến từ đâu, còn tài chính giúp xác nhận chi phí.\n\nChẳng hạn, nếu marketing gọi người mới truy cập là “khách mới”, còn bán hàng chỉ gọi người mua lần đầu là “khách mới”, hai bên cần thống nhất cách gọi trước khi so báo cáo."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Giả sử ít người mới hoàn thành bài đầu. Bảng minh họa chia công việc thành bốn phần: thống nhất cách tính hoàn thành bài, kiểm tra dữ liệu, tìm bước nhiều người dừng lại và đề xuất thay đổi.\n\nMột người có thể làm nhiều phần. Tuy vậy, mỗi phần vẫn cần có kết quả rõ ràng để kiểm tra. Biểu đồ đẹp không giúp ích nhiều nếu nhóm chưa thống nhất thế nào là hoàn thành bài.\n\nKhi đọc bản mô tả công việc, thường viết tắt là JD, hãy xem công ty cần người làm báo cáo, tìm cơ hội cải thiện sản phẩm hay tổ chức thử nghiệm. Những ví dụ trong bài giúp bạn hiểu phạm vi công việc; chúng không phải quy định chung về tuyển dụng."
    },
    "pitfall": "Phân tích tăng trưởng không chỉ là phân tích quảng cáo. Lý do người dùng chưa mua hoặc không quay lại cũng có thể nằm trong sản phẩm và dịch vụ sau mua.",
    "table": {
      "columns": [
        "Công việc",
        "Đầu ra cần kiểm tra"
      ],
      "rows": [
        [
          "Thống nhất sự kiện",
          "Bản định nghĩa kích hoạt"
        ],
        [
          "Đối soát dữ liệu",
          "Số đăng ký và kích hoạt khớp nguồn"
        ],
        [
          "Tìm điểm nghẽn",
          "Phễu tách nhóm có bằng chứng"
        ],
        [
          "Đề xuất thay đổi",
          "Giả thuyết và kế hoạch đo"
        ]
      ],
      "caption": "Một dự án cải thiện kích hoạt với nhiều phần việc liên quan"
    },
    "conclusion": "Trong cùng một dự án, kiểm tra dữ liệu và tìm cách tăng trưởng luôn cần phối hợp với nhau. Dù chức danh là gì, người phụ trách cũng cần làm rõ câu hỏi, kiểm tra dữ liệu và giải thích được đề xuất của mình."
  },
  "growth-03": {
    "explanation": {
      "title": "Chọn một hành vi cho thấy người dùng đã bắt đầu nhận được lợi ích",
      "text": "Kích hoạt, hay activation, là mốc cho thấy người dùng bắt đầu nhận được ích lợi từ sản phẩm. Với ứng dụng học tập, mốc này có thể là học xong bài đầu. Với công cụ làm việc nhóm, chỉ tạo tài khoản có thể chưa đủ; người dùng còn cần mời đồng nghiệp để cùng sử dụng. Sau khi chọn mốc, hãy nói rõ cách ghi nhận. “Học xong bài” nghĩa là xem hết video, làm xong bài kiểm tra hay chỉ bấm nút hoàn thành? Các cách đo này có thể cho ra tỷ lệ khác nhau.\n\nNếu cần đổi cách đo, hãy lưu lại ngày thay đổi và lý do. Nếu không, bạn có thể nhầm rằng trải nghiệm tốt hơn, trong khi thực ra nhóm chỉ đổi điều kiện đếm."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trong bảng có 1.000 người đăng ký. Trong số đó, 800 người mở bài và 400 người hoàn tất bài đầu. Nếu lấy mở bài làm mốc kích hoạt, tỷ lệ là 800 / 1.000 = 80%. Nếu lấy hoàn tất bài, tỷ lệ là 400 / 1.000 = 40%.\n\nCả hai phép tính đều đúng, nhưng chúng nói về hai mức tham gia khác nhau. Mở bài cho biết người dùng đã bắt đầu xem; hoàn tất bài cho biết họ đã đi xa hơn.\n\nBạn có thể kiểm tra người học xong bài đầu có thường quay lại hơn không, rồi kết hợp với phản hồi của họ. Tuy nhiên, việc hai hành vi đi cùng nhau chưa chứng minh rằng ép người dùng bấm hoàn thành sẽ khiến họ quay lại."
    },
    "pitfall": "Đừng đổi cách tính kích hoạt chỉ để dễ đạt mục tiêu. Khi thay đổi vì nhu cầu thực tế, cần ghi chú rõ và tính lại số liệu cũ nếu có thể.",
    "table": {
      "columns": [
        "Hành vi trong 7 ngày",
        "Người duy nhất",
        "Tỷ lệ trên đăng ký"
      ],
      "rows": [
        [
          "Đăng ký",
          "1000",
          "100%"
        ],
        [
          "Mở bài đầu",
          "800",
          "80%"
        ],
        [
          "Hoàn tất bài đầu",
          "400",
          "40%"
        ]
      ],
      "caption": "Ví dụ lựa chọn hành vi kích hoạt cho sản phẩm học tập"
    },
    "conclusion": "Có 80% người mới mở bài nhưng chỉ 40% hoàn tất bài đầu. Nếu mục tiêu là giúp người dùng thực sự học được một bài, nhóm cần theo dõi việc hoàn tất và quay lại học, thay vì chỉ xem số tài khoản hoặc lượt mở bài."
  },
  "growth-04": {
    "explanation": {
      "title": "Đọc số khách cùng với doanh thu bình quân mỗi khách",
      "text": "Trong cùng một kỳ, bạn có thể tính tổng doanh thu bằng số khách mua nhân với doanh thu bình quân của nhóm khách đó. Nếu bạn chia doanh thu cho tất cả người hoạt động, kể cả người không mua, hãy gọi rõ là doanh thu bình quân trên người hoạt động. Hai cách tính không thể dùng thay nhau khi so sánh. Khi cả số khách và doanh thu mỗi khách đều thay đổi, hãy nhân các mức thay đổi với nhau. Số khách tăng 20% nghĩa là bằng 1,2 lần trước. Doanh thu mỗi khách giảm 20% nghĩa là còn 0,8 lần. Tổng doanh thu mới bằng 1,2 × 0,8 = 0,96 lần trước, tức giảm 4%.\n\nKhông thể cộng +20% với −20% rồi kết luận doanh thu giữ nguyên."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Kỳ trước: 1.000 × 100.000 = 100 triệu đồng. Kỳ sau: 1.200 × 80.000 = 96 triệu đồng. Tuy có thêm khách, doanh nghiệp vẫn thu ít hơn 4 triệu đồng.\n\nBước tiếp theo là xem khách mới và khách cũ mua khác nhau thế nào, mỗi người mua bao nhiêu lần và họ chọn loại sản phẩm nào. Có thể khách mới chỉ mua thử một đơn nhỏ.\n\nNếu kỳ vọng họ sẽ mua lại, hãy theo dõi riêng nhóm khách mới qua thời gian. Không cộng khoản doanh thu chưa xảy ra đó vào kết quả hiện tại."
    },
    "pitfall": "Doanh thu bình quân giảm chưa chắc có nghĩa từng khách cũ đều chi ít hơn. Có thêm nhiều khách mới mua đơn nhỏ cũng có thể kéo mức bình quân xuống.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "Trước",
        "Sau"
      ],
      "rows": [
        [
          "Khách tạo doanh thu",
          "1000",
          "1200"
        ],
        [
          "Doanh thu/khách (đồng)",
          "100000",
          "80000"
        ],
        [
          "Doanh thu (triệu)",
          "100",
          "96"
        ],
        [
          "Tăng trưởng tổng",
          "Mốc gốc",
          "−4%"
        ]
      ],
      "caption": "Cùng tập định nghĩa khách và cùng độ dài kỳ"
    },
    "conclusion": "Thêm 20% khách chưa bù được việc doanh thu mỗi khách giảm 20%, nên tổng doanh thu giảm 4%. Bạn cần xem cách mua của từng nhóm khách trước khi đánh giá tăng trưởng có tốt không."
  },
  "growth-05": {
    "explanation": {
      "title": "Viết rõ cách tính để người khác có thể làm lại",
      "text": "Giả sử KPI là “tỷ lệ người mới hoàn tất bài đầu trong 7 ngày”. Bạn cần trả lời: người mới được xác định thế nào, khi nào bắt đầu đếm thời gian và thế nào là hoàn tất bài? Khoảng thời gian được theo dõi còn được gọi là cửa sổ đo. Nếu chọn đúng 7 × 24 giờ, người đăng ký tối thứ hai sẽ có thời hạn đến tối thứ hai tuần sau. Cách này khác với việc gộp mọi người đăng ký trong một tuần lịch. Nhóm cũng cần dùng chung một múi giờ.\n\nHãy ghi cách loại tài khoản nhân viên, tài khoản tự động hoặc tài khoản trùng. Nếu chỉ nhận diện được tài khoản mà chưa xác định được một người dùng nhiều tài khoản, hãy nói rõ giới hạn đó trong báo cáo."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Có 100 tài khoản đăng ký, nhưng mới có 80 tài khoản đăng ký đủ 7 ngày. Trong nhóm 80 tài khoản này, 32 tài khoản đã hoàn tất bài đầu đúng hạn. Tỷ lệ cần báo là 32 / 80 = 40%.\n\n20 tài khoản còn lại vẫn đang trong thời gian chờ. Lấy 32 / 100 = 32% sẽ vô tình coi họ là những người không hoàn thành, dù hạn 7 ngày chưa kết thúc. Hãy báo riêng số tài khoản đang chờ.\n\nNếu cần xem kết quả sớm hơn, bạn có thể dùng thêm “tỷ lệ hoàn tất trong 24 giờ”. Cần đặt tên riêng, vì đó không phải KPI 7 ngày."
    },
    "pitfall": "Không đổi từ thời hạn 7 ngày sang 14 ngày rồi so hai kết quả như cùng một chỉ số. Có thêm thời gian hoàn thành có thể làm tỷ lệ tăng dù sản phẩm không thay đổi.",
    "table": {
      "columns": [
        "Nhóm",
        "Số người",
        "Cách xử lý"
      ],
      "rows": [
        [
          "Đã đủ 7 ngày",
          "80",
          "Mẫu số KPI hoàn chỉnh"
        ],
        [
          "Kích hoạt trong nhóm đủ kỳ",
          "32",
          "Tử số"
        ],
        [
          "Chưa đủ 7 ngày",
          "20",
          "Báo riêng, chưa kết luận"
        ],
        [
          "KPI 7 ngày",
          "40%",
          "32 / 80"
        ]
      ],
      "caption": "Tách cohort đã đủ thời gian và người còn đang chờ"
    },
    "conclusion": "Kết quả là 40% trên 80 tài khoản đã có đủ 7 ngày theo dõi. 20 tài khoản chưa đủ thời gian được báo riêng. Ghi rõ cách tính giúp người đọc hiểu tỷ lệ thấp do trải nghiệm chưa tốt hay do chưa chờ đủ lâu."
  },
  "growth-06": {
    "explanation": {
      "title": "Cùng một chiến dịch, vì sao có nhiều kết quả về chi phí?",
      "text": "Chi phí mỗi đơn cho biết bình quân đã chi bao nhiêu để có một đơn hàng được ghi nhận cho chiến dịch. CAC cho biết bình quân đã chi bao nhiêu để có một khách mới. Một khách có thể đặt nhiều đơn, nên số đơn và số khách mới là hai mẫu số khác nhau. Khi tính CAC, cần nói rõ đã gồm những khoản chi nào. Dùng tổng người mua, trong đó có cả khách cũ, để chia sẽ không còn là chi phí thu hút khách mới.\n\nROAS so doanh thu được ghi nhận cho quảng cáo với tiền quảng cáo. Chỉ số này chưa trừ giá vốn và các chi phí khác. Nếu muốn ước tính giá trị mà một khách mang lại trong cả thời gian sử dụng, bạn còn cần theo dõi họ lâu hơn và ghi rõ những giả định về tương lai."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Chiến dịch chi 20 triệu đồng quảng cáo, mang lại 100 khách mới và được ghi nhận 140 đơn. Chi phí mỗi đơn là 20 triệu / 140 ≈ 142.857 đồng. CAC theo tiền quảng cáo là 20 triệu / 100 = 200.000 đồng.\n\nNếu còn 5 triệu đồng làm nội dung để thu hút khách trong chiến dịch, tổng chi phí đang xét là 25 triệu. Khi đó CAC là 25 triệu / 100 = 250.000 đồng.\n\nGiả sử doanh thu được ghi nhận cho quảng cáo là 60 triệu, ROAS = 60 / 20 = 3. Có thể hiểu là mỗi đồng quảng cáo đi cùng 3 đồng doanh thu theo cách ghi nhận đang dùng. Chưa thể nói doanh nghiệp lãi gấp ba, vì chưa trừ các khoản chi còn lại."
    },
    "pitfall": "Một người thấy quảng cáo có thể đã định mua từ trước. Việc hệ thống ghi đơn hàng cho quảng cáo chưa chứng minh quảng cáo tạo thêm toàn bộ những đơn đó.",
    "table": {
      "columns": [
        "Đại lượng",
        "Giá trị"
      ],
      "rows": [
        [
          "Chi quảng cáo",
          "20 triệu"
        ],
        [
          "Chi nội dung thu hút",
          "5 triệu"
        ],
        [
          "Khách mới",
          "100"
        ],
        [
          "Đơn gán nguồn",
          "140"
        ],
        [
          "Doanh thu gán nguồn",
          "60 triệu"
        ]
      ],
      "caption": "Ví dụ tính nhiều chỉ số từ cùng một bảng"
    },
    "conclusion": "Chi phí mỗi đơn khoảng 142.857 đồng, CAC theo quảng cáo là 200.000 đồng, còn CAC tính thêm nội dung là 250.000 đồng. Các kết quả khác nhau vì số dùng để chia hoặc khoản chi được tính khác nhau. ROAS bằng 3 vẫn chưa cho biết doanh nghiệp lãi bao nhiêu."
  },
  "growth-07": {
    "explanation": {
      "title": "Xem khách đã làm gì, rồi tìm hiểu vì sao họ làm vậy",
      "text": "Khi vẽ hành trình khách hàng, hãy ghi ở mỗi bước: khách muốn làm gì, họ gặp trở ngại nào và mình có dữ liệu gì để kiểm tra. Chẳng hạn, hệ thống biết khách đã mở trang giá, nhưng chưa biết họ dừng lại vì giá cao hay vì chỉ đang tìm thông tin. Phản hồi và phỏng vấn có thể giúp làm rõ. Một khách có thể xem sản phẩm trên điện thoại, hỏi bạn bè rồi mua bằng máy tính. Có những bước doanh nghiệp không ghi nhận được. Vì vậy, hành trình thực tế thường phức tạp hơn một sơ đồ các bước liên tiếp.\n\nPhễu, hay funnel, là cách chọn một đoạn của hành trình để đo xem bao nhiêu người đi tiếp. Nó hữu ích cho việc đếm, nhưng không thay thế toàn bộ câu chuyện của khách."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trong ví dụ, khách xem video trên điện thoại, đọc đánh giá bằng laptop rồi mua sau khi bấm vào email. Nếu báo cáo ghi đơn cho nơi khách bấm cuối cùng trước khi mua, doanh thu sẽ được tính cho email. Cách ghi nhận này gọi là gán nguồn theo điểm chạm cuối.\n\nĐiều đó chưa chứng minh chỉ email khiến khách mua. Video hoặc đánh giá trước đó có thể đã giúp họ cân nhắc. Trước khi cắt ngân sách video, nhóm cần tìm hiểu kênh này có giúp khách biết đến và quan tâm sản phẩm không.\n\nNếu chưa nối được dữ liệu giữa các thiết bị, hãy ghi rõ phần hành trình còn thiếu. Thiếu dữ liệu không có nghĩa là những bước đó không xảy ra."
    },
    "pitfall": "Một lần bấm chưa đủ cho biết khách đang nghĩ gì. Người đọc trang giá có thể muốn mua, so sánh cho đồng nghiệp hoặc chỉ tham khảo.",
    "table": {
      "columns": [
        "Điểm chạm",
        "Nhu cầu có thể có",
        "Bằng chứng"
      ],
      "rows": [
        [
          "Video",
          "Khám phá giải pháp",
          "Lượt xem, phản hồi"
        ],
        [
          "Trang đánh giá",
          "Giảm lo ngại",
          "Lượt đọc, câu hỏi hỗ trợ"
        ],
        [
          "Email",
          "Quay lại cân nhắc",
          "Nhấp, phiên quay lại"
        ],
        [
          "Trang mua",
          "Hoàn tất giao dịch",
          "Sự kiện và đơn hợp lệ"
        ]
      ],
      "caption": "Một hành trình có thể đi qua nhiều thiết bị"
    },
    "conclusion": "Email được ghi nhận đơn hàng theo quy tắc điểm chạm cuối. Tuy nhiên, khách đã xem video và đánh giá từ trước. Hãy hiểu cả hành trình và những phần chưa đo được trước khi kết luận một kênh không có ích."
  },
  "growth-08": {
    "explanation": {
      "title": "Nói rõ ai được tính ở từng bước của phễu",
      "text": "Trước khi lập phễu, hãy ghi rõ bạn đang đếm người hay phiên truy cập. Tiếp theo là thứ tự các bước và thời hạn hoàn thành. Ví dụ, khách xem sản phẩm hôm thứ hai rồi thêm giỏ hôm thứ ba có được tính không? Nếu họ xem sản phẩm A nhưng thêm sản phẩm B, bạn muốn tính theo người hay bắt buộc cùng một sản phẩm? Với phễu theo người trong 7 ngày, hãy lấy một nhóm đã xem sản phẩm làm điểm bắt đầu. Chỉ tính bước sau nếu cùng người đó thực hiện sau bước trước và trong thời hạn đã chọn.\n\nKhông lấy tổng lượt xem ở một báo cáo, tổng lần thêm giỏ ở báo cáo khác rồi ghép lại. Những con số ấy có thể không thuộc cùng nhóm người."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Bắt đầu với 1.000 người xem. Có 200 người trong nhóm này thêm giỏ: 200 / 1.000 = 20%. Trong 200 người thêm giỏ, có 100 người mua: 100 / 200 = 50%. Từ đầu đến cuối, tỷ lệ mua là 100 / 1.000 = 10%.\n\nBạn có thể kiểm tra lại bằng 20% × 50% = 10%. Phép nhân khớp vì nhóm mua nằm trong nhóm thêm giỏ, và nhóm thêm giỏ nằm trong nhóm đã xem.\n\nNếu một người thêm giỏ năm lần, vẫn chỉ đếm họ một lần. Số lần thêm giỏ có thể được theo dõi riêng. Đồng thời, nhớ ghi phễu này đo trong 7 ngày để không so nhầm với phễu 30 ngày."
    },
    "pitfall": "Khách mua mà không có bước thêm giỏ chưa chắc là dữ liệu sai. Họ có thể dùng nút mua nhanh, hoặc hệ thống đã bỏ sót thao tác thêm giỏ. Cần kiểm tra trước khi loại khách đó khỏi dữ liệu.",
    "table": {
      "columns": [
        "Bước trong 7 ngày",
        "Người duy nhất",
        "Tỷ lệ từ bước trước"
      ],
      "rows": [
        [
          "Xem sản phẩm",
          "1000",
          "Mốc bắt đầu"
        ],
        [
          "Thêm giỏ",
          "200",
          "20%"
        ],
        [
          "Mua thành công",
          "100",
          "50%"
        ]
      ],
      "caption": "Phễu có thứ tự, các bước sau thuộc tập bước trước"
    },
    "conclusion": "Trong 1.000 người xem, 200 người thêm giỏ và 100 người mua. Tỷ lệ toàn phễu là 10%. Kết quả chỉ đọc đúng khi các bước thuộc cùng nhóm người, theo đúng thứ tự và cùng thời hạn."
  },
  "growth-09": {
    "explanation": {
      "title": "Dùng năm câu hỏi để nhìn đủ các phần của tăng trưởng",
      "text": "AARRR giúp nhóm kiểm tra mình đã quan tâm đến điều gì và còn bỏ sót điều gì. Có thể bạn đang chi nhiều để có người mới, nhưng chưa biết họ có học được bài đầu hoặc quay lại tuần sau không. Không phải sản phẩm nào cũng đi đúng thứ tự năm chữ này. Với dịch vụ cần trả tiền trước, khách có thể tạo doanh thu rồi mới trải nghiệm. Hãy dùng khung để đặt câu hỏi, đừng ép hành vi thực tế vào một thứ tự cố định.\n\nMỗi phần cần một hành vi cụ thể. Thay vì chỉ đếm số lời mời đã gửi, bạn có thể xem bao nhiêu người được mời đã học xong bài đầu. Cách này giúp phân biệt việc gửi thật nhiều lời mời với việc mang lại người dùng phù hợp."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Bảng đưa ra một chỉ số cho mỗi phần của AARRR trong ứng dụng học tập. Chú ý nhóm dùng để chia ở từng chỉ số có thể khác nhau. Vì vậy, không nhân tất cả tỷ lệ để ra kết quả cuối nếu chúng không phải các bước liên tiếp của cùng một nhóm người.\n\nNếu có nhiều người mới nhưng ít người quay lại, nhóm có thể ưu tiên tìm hiểu trải nghiệm học trước khi tăng chi quảng cáo. Trước đó, cần kiểm tra đã theo dõi đủ lâu chưa và “quay lại” có nghĩa là học bài hay chỉ mở ứng dụng.\n\nAARRR giúp bạn thấy câu hỏi còn thiếu. Muốn chọn việc ưu tiên, vẫn cần nhìn vào mục tiêu và dữ liệu của sản phẩm."
    },
    "pitfall": "AARRR không có nghĩa mỗi doanh nghiệp bắt buộc phải dùng đúng năm KPI giống nhau. Hãy chọn hành vi và cách tính phù hợp với sản phẩm của mình.",
    "table": {
      "columns": [
        "Phần",
        "Hành vi",
        "Một cách đo"
      ],
      "rows": [
        [
          "Acquisition",
          "Đăng ký lần đầu",
          "Số đăng ký mới"
        ],
        [
          "Activation",
          "Hoàn tất bài đầu",
          "Tỷ lệ trong 7 ngày"
        ],
        [
          "Retention",
          "Học tuần kế tiếp",
          "Tỷ lệ cohort quay lại"
        ],
        [
          "Referral",
          "Bạn được mời kích hoạt",
          "Số người được mời kích hoạt"
        ],
        [
          "Revenue",
          "Mua gói học",
          "Khách trả tiền, doanh thu thuần"
        ]
      ],
      "caption": "Ứng dụng AARRR cho sản phẩm học tập, không phải chuẩn chung"
    },
    "conclusion": "Với ứng dụng học, hãy nhìn cả việc đến, học bài đầu, học tiếp, giới thiệu và trả tiền. Mỗi phần trả lời một câu hỏi khác nhau. Biết phần nào chưa được đo sẽ giúp nhóm chọn việc cần tìm hiểu tiếp."
  },
  "growth-10": {
    "explanation": {
      "title": "Nhìn cả số người đến và việc họ làm sau đó",
      "text": "Người đến từ tìm kiếm, quảng cáo hoặc lời giới thiệu có thể có nhu cầu khác nhau. Hãy theo dõi trong cùng một khoảng thời gian để xem họ có sử dụng sản phẩm hoặc mua hàng không. Với nhóm rất nhỏ, tỷ lệ có thể thay đổi mạnh chỉ vì thêm hoặc bớt một vài người. Trước khi so chi phí với kết quả, cần biết báo cáo đang ghi khách cho kênh nào. Có nơi ghi cho kênh khách tiếp xúc đầu tiên; có nơi ghi cho kênh cuối cùng trước lúc mua. Nhóm cũng cần thống nhất cách xử lý lượt truy cập trực tiếp và lượt chưa xác định được nguồn.\n\nMột khách có thể đi qua nhiều kênh. Nếu kênh nào cũng nhận trọn một khách về mình, tổng khách của các kênh sẽ lớn hơn số khách thực tế."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Kênh A có tỷ lệ mua 20 / 1.000 = 2%. Kênh B có tỷ lệ mua 30 / 300 = 10%. Dù ít người đến hơn, B vẫn có nhiều người mua hơn trong ví dụ.\n\nTuy nhiên, chưa thể quyết định chuyển toàn bộ ngân sách sang B. Có thể B tốn nhiều tiền hơn hoặc chỉ tiếp cận được một nhóm khách nhỏ. Hãy xem thêm chi phí và khả năng tìm thêm khách.\n\nBạn cũng có thể theo dõi riêng người mới từ từng nguồn sau 7 ngày, 30 ngày. Cần chờ đủ thời gian và giữ cùng cách tính. Khi báo cáo, luôn đặt số người cạnh tỷ lệ: 1 người mua trên 10 người không ổn định như một tỷ lệ tương tự từ nhóm lớn."
    },
    "pitfall": "Tổng người dùng có cả người cũ quay lại. Không thể dùng tổng đó thay cho số người mới khi đánh giá kênh thu hút khách mới.",
    "table": {
      "columns": [
        "Nguồn",
        "Người mới",
        "Người mua trong 7 ngày",
        "Tỷ lệ"
      ],
      "rows": [
        [
          "A",
          "1000",
          "20",
          "2%"
        ],
        [
          "B",
          "300",
          "30",
          "10%"
        ]
      ],
      "caption": "Cùng cửa sổ 7 ngày sau lần đầu, chưa có dữ liệu chi phí"
    },
    "conclusion": "B có 30 người mua từ 300 người mới, còn A có 20 người mua từ 1.000 người mới. B đang tốt hơn về tỷ lệ mua. Để phân bổ ngân sách, nhóm còn phải xem chi phí, tiền còn lại sau chi phí và khả năng mở rộng của từng kênh."
  },
  "growth-11": {
    "explanation": {
      "title": "Hiểu hệ thống đang đếm người, phiên hay lượt xem",
      "text": "Users thường được hiểu là số người dùng, nhưng công cụ chỉ đếm được các danh tính mà nó nhận diện. Khi chưa đăng nhập, công cụ có thể dựa vào thiết bị hoặc cookie, tức thông tin được lưu trên trình duyệt. Khi đăng nhập, hệ thống có thể dùng tài khoản để nối các lượt truy cập lại. Nếu chưa nối được dữ liệu, một người dùng hai thiết bị có thể bị đếm thành hai. Ngược lại, nhiều người dùng chung máy cũng có thể bị gộp thành một. Vì vậy, số Users chưa chắc bằng chính xác số người thật.\n\nSession là một phiên, tức nhóm hoạt động liên tiếp trong một khoảng thời gian theo quy tắc của công cụ. Page view là một lượt xem trang. Một người có thể tạo nhiều phiên, mỗi phiên lại có nhiều lượt xem."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Bảng có 100 Users, 150 Sessions và 450 Page views. Bình quân mỗi người tạo 150 / 100 = 1,5 phiên. Mỗi phiên có 450 / 150 = 3 lượt xem.\n\n60 New Users đã nằm trong tổng 100 Users. Không cộng thêm 60 vào tổng.\n\nCũng không nên tự cho rằng số người quay lại luôn bằng tổng người trừ người mới. Tùy cách báo cáo, một người ghé lần đầu vào đầu kỳ rồi quay lại cuối kỳ có thể xuất hiện trong cả nhóm mới lẫn nhóm quay lại. Hãy đọc định nghĩa của công cụ trước khi cộng hoặc trừ các nhóm."
    },
    "pitfall": "Nếu số người mới tăng đột ngột, hãy kiểm tra cách ghi nhận dữ liệu có thay đổi không. Xóa cookie hoặc đổi thiết bị có thể khiến người cũ được ghi nhận như người mới.",
    "table": {
      "columns": [
        "Đại lượng",
        "Giá trị",
        "Cách đọc"
      ],
      "rows": [
        [
          "Users",
          "100",
          "Danh tính duy nhất theo quy tắc hệ thống"
        ],
        [
          "Sessions",
          "150",
          "Một user có nhiều phiên"
        ],
        [
          "Page views",
          "450",
          "Một phiên có nhiều lượt xem"
        ],
        [
          "New Users",
          "60",
          "Nhóm đã nằm trong Users"
        ]
      ],
      "caption": "Các đơn vị đếm không thể cộng với nhau"
    },
    "conclusion": "100 người dùng, 150 phiên và 450 lượt xem là ba cách mô tả hoạt động khác nhau. Trong tổng 100 người đã có 60 người mới. Khi đọc báo cáo, luôn kiểm tra công cụ đang nhận diện người dùng như thế nào."
  },
  "growth-12": {
    "explanation": {
      "title": "So hai kênh bằng cùng một cách tính",
      "text": "Nếu kênh A chỉ đếm khách mua lần đầu, kênh B cũng phải đếm khách mua lần đầu. Dùng tổng khách mua, gồm cả khách cũ, cho B sẽ khiến việc so sánh không còn công bằng. Cũng cần nối chi phí với đúng nhóm khách. Một người thấy quảng cáo tháng này có thể đến tháng sau mới mua. Chỉ lấy chi phí tháng này chia cho mọi khách mua trong tháng có thể không phản ánh đúng chiến dịch. Hãy chọn khoảng thời gian theo dõi đủ cho khách đi đến bước mua.\n\nSau CAC, bạn còn cần xem khách có trả hàng, mua lại và để lại bao nhiêu tiền sau chi phí. Kênh rẻ lúc đầu chưa chắc tốt hơn nếu khách thường hoàn trả. Kênh đắt hơn vẫn có thể phù hợp nếu khách mang lại giá trị lớn hơn về sau."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "CAC theo chi phí kênh của A là 10 triệu / 20 = 500.000 đồng. Với B, kết quả là 6 triệu / 30 = 200.000 đồng. Theo phạm vi này, B đang có chi phí thấp hơn. Tỷ lệ mua của B là 10%, gấp 5 lần mức 2% của A.\n\nNhưng kết quả đó chưa có nghĩa chuyển cùng một người từ A sang B sẽ khiến họ dễ mua hơn gấp 5 lần. Hai kênh có thể đang thu hút hai nhóm người khác nhau.\n\nTrước khi tăng chi cho B, hãy kiểm tra có còn tìm được nhiều khách phù hợp không, khách có bị tính trùng giữa các kênh không và đơn hàng được ghi cho nguồn theo quy tắc nào. Nên tăng ngân sách từng bước, rồi đo chi phí để có thêm khách ở phần ngân sách tăng thêm."
    },
    "pitfall": "Chi phí bình quân hiện tại không phải mức giá được bảo đảm cho khách tiếp theo. Khi đã tiếp cận hết nhóm dễ mua, việc tìm thêm khách có thể tốn hơn.",
    "table": {
      "columns": [
        "Nguồn",
        "Chi kênh (triệu)",
        "Người mới",
        "Khách mới trả tiền",
        "CAC (đồng)"
      ],
      "rows": [
        [
          "A",
          "10",
          "1000",
          "20",
          "500000"
        ],
        [
          "B",
          "6",
          "300",
          "30",
          "200000"
        ]
      ],
      "caption": "CAC theo chi kênh, chưa bao gồm mọi chi phí thu hút"
    },
    "conclusion": "B đang có CAC theo chi phí kênh là 200.000 đồng, thấp hơn A là 500.000 đồng. Đây là lý do để tìm hiểu và thử tăng ngân sách B từng bước, chưa phải lý do chuyển toàn bộ ngân sách. Cần theo dõi cả mua lại và giá trị sau chi phí."
  },
  "growth-13": {
    "explanation": {
      "title": "Trước khi tính tỷ lệ, xác định bạn đang đếm gì",
      "text": "Giả sử một người vào website ba lần và chỉ mua ở lần cuối. Nếu đếm theo người, bạn có một người mua. Nếu đếm theo phiên truy cập, chỉ một trong ba phiên có mua hàng. Hai tỷ lệ trả lời hai câu hỏi khác nhau nên không thể so như cùng một chỉ số. Nhóm đem chia cũng cần rõ ràng. Trong cùng dữ liệu, 80 người mua trên 1.000 người xem là 8%. Nếu xét từ bước bắt đầu thanh toán, 80 người mua trên 400 người bắt đầu thanh toán là 20%.\n\nHai kết quả không mâu thuẫn. Một tỷ lệ nói về toàn bộ người xem; tỷ lệ còn lại chỉ nói về nhóm đã đi đến bước thanh toán."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trong bảng, 80 người mua tạo ra 120 đơn. Tỷ lệ người mua là 80 / 1.000 × 100% = 8%. Còn 120 / 1.000 = 0,12 đơn mỗi người xem. Đây là số đơn bình quân, không phải tỷ lệ người mua 12%.\n\nĐể tính đúng, cần có mã người dùng hoặc mã khách để nhận ra nhiều đơn của cùng một người. Trong bảng tính, bạn có thể ghi mỗi người đã mua hay chưa rồi đếm số người khác nhau.\n\nNếu dữ liệu chỉ có tổng số đơn, chưa có mã khách, hãy nói rõ chưa tính được tỷ lệ người mua. Đừng lấy số đơn thay vào chỉ vì đó là con số đang có sẵn."
    },
    "pitfall": "Tỷ lệ người hoàn thành một hành động không thể vượt 100%. Nếu phép tính vượt mức này, hãy kiểm tra xem bạn có đang đếm nhiều lần hành động của cùng một người không.",
    "table": {
      "columns": [
        "Đại lượng trong 7 ngày",
        "Số lượng"
      ],
      "rows": [
        [
          "Người xem duy nhất",
          "1000"
        ],
        [
          "Người bắt đầu thanh toán",
          "400"
        ],
        [
          "Người mua duy nhất",
          "80"
        ],
        [
          "Số đơn hợp lệ",
          "120"
        ]
      ],
      "caption": "Một người có thể có nhiều đơn"
    },
    "conclusion": "Kết quả là 8% người xem đã mua. Con số 0,12 đơn trên mỗi người cho biết một điều khác. Ghi rõ đang đếm người, phiên hay đơn hàng giúp bạn chọn đúng phép tính và giải thích đúng kết quả."
  },
  "growth-14": {
    "explanation": {
      "title": "Đọc từng bước để chọn nơi cần kiểm tra",
      "text": "Tỷ lệ giữa hai bước giúp bạn biết người dùng thường dừng ở đâu. Tỷ lệ toàn phễu cho biết kết quả của cả quá trình. Để đọc được như vậy, những người ở bước sau phải thuộc nhóm đã đi qua bước trước. Ví dụ, không thể dùng người xem từ một kênh nhưng lại lấy người mua từ tất cả các kênh để dựng cùng một phễu. Khi đó các số không còn mô tả cùng một quá trình.\n\nSau khi nhìn tổng, hãy thử tách theo một đặc điểm dễ kiểm tra, chẳng hạn thiết bị. So nhóm dùng điện thoại với chính nhóm đó ở kỳ trước. Đừng chia ngay thành quá nhiều nhóm nhỏ: vài người mua thêm hoặc bớt cũng có thể khiến tỷ lệ dao động mạnh."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Từ 1.000 người xem, 200 người thêm giỏ nên tỷ lệ bước đầu là 20%. Từ 200 người thêm giỏ, 120 người bắt đầu thanh toán nên tỷ lệ là 60%. Cuối cùng, 90 / 120 = 75% hoàn tất mua. Toàn phễu là 90 / 1.000 = 9%, cũng bằng 0,2 × 0,6 × 0,75.\n\nSố người không đi tiếp lần lượt là 800, 80 và 30. Những số này cho biết nơi cần tìm hiểu, chưa cho biết nguyên nhân.\n\nỞ bước xem → thêm giỏ, hãy kiểm tra sản phẩm còn hàng không, nút có hoạt động không và người truy cập có nhu cầu mua không. Nếu kỹ thuật vừa đổi cách ghi thao tác thêm giỏ, biểu đồ có thể giảm do thiếu dữ liệu. Nên thử một hành trình mua và đối chiếu với đơn thực tế."
    },
    "pitfall": "Tỷ lệ thấp không tự chứng minh giao diện có lỗi. Giá, tình trạng còn hàng, nhu cầu của khách hoặc cách ghi nhận dữ liệu đều có thể ảnh hưởng.",
    "table": {
      "columns": [
        "Bước",
        "Số người",
        "Chuyển từ trước",
        "Rời trước bước sau"
      ],
      "rows": [
        [
          "Xem sản phẩm",
          "1000",
          "Mốc gốc",
          "800"
        ],
        [
          "Thêm giỏ",
          "200",
          "20%",
          "80"
        ],
        [
          "Bắt đầu thanh toán",
          "120",
          "60%",
          "30"
        ],
        [
          "Mua",
          "90",
          "75%",
          "Không áp dụng"
        ]
      ],
      "caption": "Cửa sổ và đơn vị đếm giống nhau cho mọi bước"
    },
    "conclusion": "Phễu có tỷ lệ đi tiếp 20%, 60%, 75% và tỷ lệ mua từ đầu đến cuối là 9%. Dùng các con số để khoanh vùng, sau đó kiểm tra dữ liệu và tình huống thực tế trước khi quyết định sửa gì."
  },
  "growth-15": {
    "explanation": {
      "title": "Ước tính số người mua có thể tăng ở mỗi bước",
      "text": "Sửa một bước ở đầu phễu chưa chắc tạo thêm nhiều người mua nhất. Người được đưa thêm vào bước đầu còn phải đi qua các bước phía sau. Sửa bước cuối thì tác động gần với việc hoàn tất mua hơn. Bạn có thể thử một phép tính để so hai cơ hội. Tạm giả sử tỷ lệ ở các bước còn lại không thay đổi và những người được thêm vào có hành vi giống nhóm hiện tại.\n\nĐây chỉ là kịch bản để cân nhắc, không phải lời hứa về kết quả. Nếu người được thu hút thêm ít có nhu cầu mua hơn, số người mua thực tế có thể thấp hơn phép tính."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Giả sử nâng tỷ lệ xem → thêm giỏ từ 20% lên 21%. Trong 1.000 người xem, số người thêm giỏ tăng từ 200 lên 210, tức thêm 10 người. Nếu 60% đi tiếp và 75% trong số đó mua, số người mua tăng ước tính là 10 × 0,6 × 0,75 = 4,5.\n\nCon số 4,5 là mức bình quân theo kịch bản, không phải có “nửa người” trong thực tế. Có thể hiểu là khoảng 4 đến 5 người mua thêm theo những giả định này.\n\nNếu cải thiện bước cuối từ 75% lên 80%, trên 120 người bắt đầu thanh toán, số người mua tăng 120 × (80% − 75%) = 6. Trước khi chọn, hãy so công sức, chi phí và rủi ro của hai cách."
    },
    "pitfall": "Không phải mọi người dừng lại đều có thể được thuyết phục mua. Một phần đơn giản là chưa có nhu cầu hoặc sản phẩm không phù hợp với họ.",
    "table": {
      "columns": [
        "Kịch bản giả định",
        "Phép tính thêm người mua",
        "Kết quả kỳ vọng"
      ],
      "rows": [
        [
          "Giỏ 20% → 21%",
          "1000 × 1% × 60% × 75%",
          "4,5"
        ],
        [
          "Mua 75% → 80%",
          "120 × 5%",
          "6"
        ]
      ],
      "caption": "Các tỷ lệ khác giữ nguyên; không phải cam kết tăng trưởng"
    },
    "conclusion": "Theo kịch bản, cải thiện bước đầu cho thêm khoảng 4,5 người mua, còn cải thiện bước cuối cho thêm 6 người. Chỗ mất nhiều người nhất chưa chắc là việc nên làm trước. Nhóm cần xem cả mức có thể cải thiện và chi phí để làm được."
  },
  "growth-16": {
    "explanation": {
      "title": "Nói rõ thế nào là quay lại và quay lại vào lúc nào",
      "text": "Trước khi tính giữ chân, chọn mốc bắt đầu và hành vi quay lại. Với ứng dụng học, bạn có thể bắt đầu từ lúc hoàn tất bài đầu, rồi xem người dùng có học trong tuần tiếp theo không. Với ứng dụng đặt xe, nhịp sử dụng có thể khác. Không có một mốc ngày hay tuần phù hợp cho mọi sản phẩm. Cũng cần phân biệt hai cách hỏi: “có học trong tuần 1 không?” và “có học từ tuần 1 trở đi không?”. Người nghỉ tuần 1 nhưng học ở tuần 2 sẽ được tính ở cách thứ hai, nhưng không được tính vào tuần 1 của cách thứ nhất.\n\nHãy ghi rõ quy tắc để tránh hai báo cáo cùng gọi là retention mà thực ra đo khác nhau."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Trong nhóm 100 người, có 40 người học ở tuần 1 và 30 người học ở tuần 2. Tỷ lệ tương ứng là 40 / 100 = 40% và 30 / 100 = 30%.\n\nKhông nhất thiết cả 30 người ở tuần 2 đều thuộc 40 người ở tuần 1. Một người có thể nghỉ một tuần rồi quay lại. Vì vậy, đừng đọc bảng như một phễu bắt buộc chỉ giảm dần.\n\nVí dụ đang giả sử cả 100 người đều đã được theo dõi đủ hai tuần. Nếu chỉ 70 người đã tới mốc đó, chưa nên lấy toàn bộ 100 làm nhóm để chốt kết quả tuần 2. Hãy đánh dấu nhóm chưa đủ thời gian hoặc dùng nhóm đủ thời gian theo một quy tắc nhất quán."
    },
    "pitfall": "Nếu muốn biết người dùng có tiếp tục học, chỉ đếm lần mở ứng dụng có thể chưa đủ. Hãy chọn hành vi liên quan trực tiếp đến việc học.",
    "table": {
      "columns": [
        "Nhóm bắt đầu",
        "Tuần 0",
        "Học tuần 1",
        "Học tuần 2"
      ],
      "rows": [
        [
          "100 người kích hoạt",
          "100%",
          "40 / 100 = 40%",
          "30 / 100 = 30%"
        ]
      ],
      "caption": "Tuần là cửa sổ sau kích hoạt; ví dụ mọi người đã đủ thời gian"
    },
    "conclusion": "Tỷ lệ giữ chân của nhóm 100 người là 40% ở tuần 1 và 30% ở tuần 2. Hai tuần có thể gồm những người quay lại khác nhau. Kết quả chỉ rõ nghĩa khi bạn nói rõ hành vi, mốc bắt đầu và khoảng thời gian theo dõi."
  },
  "growth-17": {
    "explanation": {
      "title": "Tách số khách mất đi khỏi số doanh thu mất đi",
      "text": "Khi tính khách rời bỏ, trước hết cố định nhóm khách đang có ở đầu kỳ. Chỉ đếm những người thuộc nhóm đó đã rời trong kỳ. Khách vừa đăng ký rồi hủy ngay trong cùng kỳ cần được theo dõi theo quy tắc riêng, không cộng vào số khách cũ rời đi. Cần nói rõ thời điểm nào được coi là rời bỏ: lúc gửi yêu cầu hủy hay lúc thuê bao thực sự hết hiệu lực. Với tài khoản tạm dừng hoặc quay lại, nhóm cũng phải thống nhất cách tính.\n\nNgoài số khách, bạn có thể theo dõi phần doanh thu mất đi. Mất một khách chi nhiều tiền có thể làm doanh thu giảm mạnh dù số khách mất ít. Hãy tách tiền mất do hủy, tiền giảm do hạ gói và tiền tăng do nâng gói, thay vì gộp chúng vào một tỷ lệ không rõ tên."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Tỷ lệ khách rời bỏ trong bảng là 20 / 200 = 10%. Số khách cuối kỳ là 200 − 20 + 50 = 230. Không dùng 230 để chia, vì đó là tổng đã có thêm khách mới. Nếu dùng tổng cuối kỳ, việc thu hút thêm khách sẽ làm tỷ lệ mất khách cũ trông thấp hơn.\n\nChỉ có thể dùng “1 − tỷ lệ giữ chân” thay cho tỷ lệ rời bỏ khi cả hai xét đúng cùng nhóm, cùng thời gian và mỗi khách hoặc ở lại hoặc rời đi, không có trạng thái khác.\n\nVí dụ, không học trong tuần này chưa có nghĩa khách đã hủy thuê bao. Họ có thể vẫn trả phí và quay lại học tuần sau. Vì vậy, giữ chân theo hành vi học và rời bỏ thuê bao không phải hai cách tính thay nhau được."
    },
    "pitfall": "Tổng khách tăng vẫn có thể đi cùng việc mất nhiều khách cũ. Chỉ nhìn tổng cuối tháng sẽ dễ bỏ qua vấn đề này.",
    "table": {
      "columns": [
        "Biến động khách",
        "Số lượng"
      ],
      "rows": [
        [
          "Khách đầu kỳ",
          "200"
        ],
        [
          "Khách đầu kỳ rời",
          "20"
        ],
        [
          "Khách mới còn hoạt động",
          "50"
        ],
        [
          "Khách cuối kỳ",
          "230"
        ],
        [
          "Churn cohort đầu kỳ",
          "10%"
        ]
      ],
      "caption": "Không có tái kích hoạt hoặc biến động khác ngoài bảng"
    },
    "conclusion": "Nhóm mất 20 trong 200 khách đầu kỳ, nên tỷ lệ rời bỏ là 10%. Thêm 50 khách mới giúp tổng tăng lên 230, nhưng không làm thay đổi mức mất khách của nhóm đầu kỳ."
  },
  "growth-18": {
    "explanation": {
      "title": "So các nhóm sau cùng một khoảng thời gian sử dụng",
      "text": "Bạn cần mã người dùng, ngày bắt đầu và ngày họ quay lại thực hiện hành vi. Sau đó, xếp mỗi người vào nhóm theo cùng một quy tắc, ví dụ tuần hoàn tất bài đầu. Với mỗi lần quay lại, tính đã qua bao nhiêu tuần từ mốc bắt đầu của chính người đó. Đây là điều bài gọi là “tuổi sử dụng”. Đừng đang đếm tuần kể từ kích hoạt lại chuyển sang tuần lịch giữa chừng.\n\nTrong mỗi ô, đếm số người khác nhau đã quay lại rồi chia cho số người ban đầu của nhóm. Một người học nhiều lần trong cùng tuần vẫn chỉ được tính một. Luôn ghi cả quy mô nhóm: tỷ lệ 50% từ 2 người sẽ dễ dao động hơn tỷ lệ 50% từ 200 người."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "A có 40 / 100 = 40% quay lại trong tuần 1. B có 100 / 200 = 50%. B cao hơn A 10 điểm phần trăm. Nếu tính mức tăng tương đối so với A, kết quả là 50 / 40 − 1 = 25%, không phải 10%.\n\nB chưa được theo dõi hết tuần 2 nên chưa có kết quả cho cột đó. Nếu gộp tuần 1 của cả hai nhóm, có 40 + 100 = 140 người quay lại trong tổng 100 + 200 = 300 người. Tỷ lệ chung là 140 / 300 ≈ 46,67%, không phải lấy trung bình 40% và 50% thành 45%.\n\nB tốt hơn ở tuần 1 chưa chứng minh sản phẩm đã tốt hơn. B có thể đến từ nguồn khác hoặc đăng ký đúng mùa có nhu cầu cao hơn. Hãy kiểm tra nguồn khách và những thay đổi sản phẩm trước khi kết luận nguyên nhân."
    },
    "pitfall": "Ô chưa đủ thời gian không được điền 0%. Khi gộp nhiều nhóm, cộng số người quay lại rồi chia tổng số người đủ thời gian; đừng lấy trung bình các tỷ lệ khi nhóm lớn nhỏ khác nhau.",
    "table": {
      "columns": [
        "Cohort",
        "Quy mô",
        "Tuần 1: số / tỷ lệ",
        "Tuần 2: số / tỷ lệ"
      ],
      "rows": [
        [
          "A",
          "100",
          "40 / 40%",
          "30 / 30%"
        ],
        [
          "B",
          "200",
          "100 / 50%",
          "Chưa đủ thời gian"
        ]
      ],
      "caption": "So cohort theo cùng tuổi sử dụng; không dùng tuần lịch"
    },
    "conclusion": "Tuần 1 của B là 50%, cao hơn A 10 điểm phần trăm. Tuần 2 của B còn phải chờ. So đúng cùng thời gian sử dụng và tính đúng tỷ lệ gộp sẽ giúp bạn tránh kết luận sai về nhóm nào đang quay lại tốt hơn."
  },
  "growth-19": {
    "explanation": {
      "title": "Tách điều bạn nghi ngờ khỏi cách bạn muốn thử",
      "text": "“Người dùng bỏ đăng ký vì có quá nhiều ô phải nhập” là giả thuyết về vấn đề. “Bỏ ô công ty sẽ giúp nhiều người đăng ký xong hơn” là giả thuyết về giải pháp. Hai điều này liên quan nhưng không phải một. Có thể khó khăn là thật nhưng cách sửa chưa phù hợp. Cũng có thể thay đổi mang lại kết quả tốt hơn, trong khi bạn vẫn chưa hiểu đầy đủ vì sao.\n\nTrước khi đề xuất, hãy xem người dùng dừng ở ô nào, gặp thông báo lỗi gì và có phản hồi về thông tin nhạy cảm không. Sau đó chọn một thay đổi rõ ràng để thử. Nếu sửa nhiều thứ cùng lúc, bạn sẽ khó biết thay đổi nào giúp ích."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Bảng cho thấy 1.000 người xem biểu mẫu, 600 người bắt đầu nhập và 300 người hoàn tất. Có 120 người gặp lỗi ở ô điện thoại. Nhóm gặp lỗi có thể vẫn sửa lại và đăng ký thành công, nên đây không phải bốn bước nối tiếp nhau của một phễu.\n\nCon số 120 gợi ý cần kiểm tra cách nhập điện thoại. Nó chưa chứng minh tất cả người dùng đều muốn bỏ ô này. Có thể hướng dẫn định dạng chưa rõ hoặc hệ thống từ chối một kiểu số hợp lệ.\n\nNhóm có thể thử sửa hướng dẫn và thông báo lỗi. Sau đó theo dõi cả tỷ lệ hoàn tất, tài khoản hợp lệ và việc bắt đầu sử dụng. Nếu đăng ký tăng nhưng nhiều tài khoản rác, giải pháp có thể chưa đạt mục tiêu."
    },
    "pitfall": "“Đổi nút để tăng chuyển đổi” mới là mong muốn. Một giả thuyết cần nói rõ người dùng đang vướng ở đâu và vì sao thay đổi đó có thể giúp họ.",
    "table": {
      "columns": [
        "Quan sát trong cohort",
        "Số người"
      ],
      "rows": [
        [
          "Xem form",
          "1000"
        ],
        [
          "Bắt đầu nhập",
          "600"
        ],
        [
          "Nhận lỗi trường điện thoại",
          "120"
        ],
        [
          "Hoàn tất",
          "300"
        ]
      ],
      "caption": "Các nhóm không phải bốn bước lồng nhau; nhóm lỗi có thể vẫn hoàn tất"
    },
    "conclusion": "120 người gặp lỗi điện thoại là dấu hiệu để tìm hiểu thêm. Một thay đổi nhỏ về hướng dẫn có thể phù hợp hơn việc bỏ ngay thông tin cần cho nghiệp vụ. Hãy đo cả số người đăng ký xong và chất lượng tài khoản sau đó."
  },
  "growth-20": {
    "explanation": {
      "title": "Thống nhất cách thử và cách kết luận trước khi bắt đầu",
      "text": "Chia ngẫu nhiên giúp hai nhóm có cơ hội nhận những người dùng tương tự nhau. Hãy chọn đơn vị chia phù hợp, thường là người hoặc tài khoản. Một người cần ở cùng một nhóm: nếu lần vào trước thấy A, lần sau thấy B, bạn sẽ khó biết kết quả thuộc phiên bản nào. Với sản phẩm có người dùng tương tác với nhau, cũng cần xem hành vi của nhóm này có ảnh hưởng nhóm kia không. Trước khi thử, thống nhất sẽ đo điều gì, mức thay đổi nào đáng quan tâm, cần bao nhiêu người và chạy bao lâu. Số người cần thiết phụ thuộc tỷ lệ hiện tại, mức cải thiện muốn phát hiện và cách phân tích. Không mặc định 1.000 người là đủ chỉ vì ví dụ dùng con số đó.\n\nTrong khi chạy, kiểm tra số người vào mỗi nhóm có đúng kế hoạch không. Hai nhóm cũng cần được ghi nhận hành vi theo cùng một cách."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "A đạt 100 / 1.000 = 10%, B đạt 120 / 1.000 = 12%. Chênh lệch là 12% − 10% = 2 điểm phần trăm. So với mức 10% của A, mức tăng tương đối là 2 / 10 = 20%.\n\nĐể hiểu mức chênh lệch có thể dao động đến đâu, ví dụ dùng một cách tính thống kê đơn giản. Giả sử hai nhóm độc lập và có thể dùng xấp xỉ chuẩn. Sai số chuẩn, tức mức dao động ước tính của chênh lệch, bằng căn(0,1 × 0,9 / 1.000 + 0,12 × 0,88 / 1.000) ≈ 1,40 điểm phần trăm.\n\nTừ đó, khoảng tin cậy xấp xỉ 95% được tính bằng 2 ± 1,96 × 1,40, ra khoảng −0,74 đến +4,74 điểm phần trăm. Khoảng này vẫn chứa 0, tức kết quả còn phù hợp với trường hợp không có chênh lệch giữa hai phiên bản. Vì vậy chưa đủ cơ sở để chốt B tốt hơn theo cách đánh giá này.\n\nNếu bạn mới học, điều cần nắm trước là: số quan sát tốt hơn chưa chắc chứng minh phiên bản tốt hơn. Phép tính trên minh họa việc xem mức độ chưa chắc chắn; khi thử nghiệm thật, cần dùng cách phân tích đã chọn từ đầu."
    },
    "pitfall": "Đừng xem số mỗi ngày rồi dừng ngay ngày B có vẻ thắng. Với cách kiểm định đã định trước một thời điểm kết thúc, hành động đó có thể làm kết luận kém đáng tin. Hãy dùng quy tắc kết thúc đã thống nhất, hoặc một phương pháp được thiết kế riêng cho việc xem và dừng nhiều lần.",
    "table": {
      "columns": [
        "Nhóm",
        "Người được phân bổ",
        "Người mua",
        "Tỷ lệ"
      ],
      "rows": [
        [
          "A",
          "1000",
          "100",
          "10%"
        ],
        [
          "B",
          "1000",
          "120",
          "12%"
        ],
        [
          "B trừ A",
          "Không áp dụng",
          "Không áp dụng",
          "+2 điểm phần trăm"
        ]
      ],
      "caption": "Ví dụ hai nhóm độc lập; không phải khuyến nghị cỡ mẫu"
    },
    "conclusion": "B có tỷ lệ quan sát cao hơn A, nhưng khoảng ước tính của chênh lệch vẫn đi từ âm đến dương. Nhóm chưa nên tuyên bố B tốt hơn. Cần đọc kết quả theo kế hoạch thử nghiệm và quy tắc kết thúc đã chọn."
  },
  "growth-21": {
    "explanation": {
      "title": "Từ kết quả thử nghiệm đến quyết định có triển khai hay không",
      "text": "Có hai câu hỏi cần tách riêng: dữ liệu đã đủ rõ để tin có thay đổi chưa, và thay đổi đó có đáng làm không? Một mức tăng rất nhỏ có thể không bù chi phí duy trì. Ngược lại, kết quả chưa rõ đôi khi đáng thử tiếp nếu lợi ích có thể lớn và rủi ro nhỏ. Khi phân tích A/B, giữ nhóm theo cách đã chia ngẫu nhiên ban đầu. Nếu chỉ chọn những người đã bấm tính năng mới trong B rồi so với toàn bộ A, bạn đang chọn một nhóm vốn có hành vi khác; phép so không còn công bằng như lúc chia nhóm.\n\nBạn có thể xem thêm theo thiết bị hoặc nguồn khách để tìm ý tưởng. Nhưng nếu chỉ sau khi xem nhiều cách chia mới thấy một nhóm “thắng”, cần kiểm tra lại ở lần thử sau. Sau triển khai, cũng nên theo dõi lâu hơn để xem kết quả có duy trì không."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Bảng cho biết A có tỷ lệ mua 10%, giá trị đơn bình quân 200.000 đồng. B có tỷ lệ mua 11%, giá trị đơn bình quân 170.000 đồng. Giá trị đơn bình quân còn gọi là AOV. Phép tính minh họa giả sử mỗi người mua có một đơn; nếu có nhiều đơn, cần tính thêm số đơn bình quân mỗi người mua. Khi đó, doanh thu bình quân mỗi người được chia vào A là 10% × 200.000 = 20.000 đồng; ở B là 11% × 170.000 = 18.700 đồng.\n\nNhư vậy, dù tỷ lệ mua cao hơn, B lại có doanh thu bình quân mỗi người thấp hơn 6,5%. Nếu chỉ nhìn tỷ lệ mua, nhóm sẽ bỏ qua điều này.\n\nTrước khi quyết định, còn cần giá vốn, chi phí ưu đãi và mức độ chưa chắc chắn của kết quả doanh thu hoặc tiền còn lại sau chi phí. Nếu mục tiêu là số tiền còn lại, không dùng riêng doanh thu để tuyên bố thành công. Nhóm có thể chọn chưa mở rộng, kiểm tra đơn hàng và xác nhận lại kết quả."
    },
    "pitfall": "Chia dữ liệu thành rất nhiều nhóm rồi chỉ chọn nhóm đẹp nhất dễ dẫn đến kết luận do tình cờ. Hãy nói rõ phân tích nào đã lên kế hoạch và phân tích nào mới là gợi ý để tìm hiểu tiếp.",
    "table": {
      "columns": [
        "Chỉ số giả lập",
        "A",
        "B"
      ],
      "rows": [
        [
          "Tỷ lệ mua",
          "10%",
          "11%"
        ],
        [
          "AOV (đồng)",
          "200000",
          "170000"
        ],
        [
          "Doanh thu/người phân bổ (đồng)",
          "20000",
          "18700"
        ]
      ],
      "caption": "Ví dụ riêng về đánh đổi giữa tỷ lệ mua và giá trị đơn"
    },
    "conclusion": "B có nhiều người mua hơn theo tỷ lệ, nhưng doanh thu bình quân mỗi người giảm từ 20.000 xuống 18.700 đồng. Nhóm cần đánh giá đúng mục tiêu, tính đủ chi phí và xem kết quả rõ đến đâu trước khi triển khai rộng."
  },
  "growth-22": {
    "explanation": {
      "title": "Kiểm tra dữ liệu, đọc thay đổi rồi mới tìm nguyên nhân",
      "text": "Có thể chia báo cáo thành ba phần dễ theo dõi. Trước tiên, kiểm tra hai kỳ có cùng số ngày và cách đếm không, hệ thống ghi hành vi có thay đổi không. Tiếp theo, mô tả số người và tỷ lệ ở từng bước. Sau đó mới tìm cách giải thích bằng nguồn khách, thiết bị, tình trạng hàng hoặc lỗi thanh toán. Trong bảng, người xem tăng 50%, người thêm giỏ tăng 5%, còn người mua giảm 10%. Tuy số người thêm giỏ vẫn tăng, tỷ lệ thêm giỏ lại giảm từ 20% xuống 14%, vì tổng người xem tăng nhanh hơn.\n\nTỷ lệ thêm giỏ → mua cũng giảm từ 25% xuống khoảng 21,43%. Vì thế tỷ lệ mua toàn phễu từ 5% còn 3%: giảm 2 điểm phần trăm, tương đương giảm 40% so với tỷ lệ cũ."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Thử giữ tỷ lệ mua cũ 5% trên 15.000 người xem của kỳ mới: 15.000 × 5% = 750 người mua. Thực tế có 450, thấp hơn kịch bản 300 người. Đây là phép so giả định, không có nghĩa một lỗi đã làm mất đúng 300 khách. Người mới có thể có nhu cầu khác trước.\n\nCó thể đi từng bước để hiểu phép tính. Giữ tỷ lệ thêm giỏ mới 14% nhưng dùng tỷ lệ giỏ → mua cũ 25%: 15.000 × 14% × 25% = 525 người mua. Từ mốc 750 xuống 525 là chênh 225 người. Khi dùng thêm tỷ lệ giỏ → mua mới, kết quả còn 450, chênh tiếp 75 người.\n\nCác phần 225 và 75 phụ thuộc thứ tự thay tỷ lệ trong phép tính. Chúng giúp đặt câu hỏi cần kiểm tra, không chứng minh từng bước đã gây mất đúng từng ấy khách."
    },
    "pitfall": "Tổng người xem tăng không có nghĩa mọi nguồn đều tăng hoặc tốt hơn. Có thể một nguồn mới tăng mạnh trong khi những nguồn cũ đang giảm.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "Kỳ 1",
        "Kỳ 2"
      ],
      "rows": [
        [
          "Người xem",
          "10000",
          "15000"
        ],
        [
          "Thêm giỏ",
          "2000",
          "2100"
        ],
        [
          "Người mua",
          "500",
          "450"
        ],
        [
          "Xem → giỏ",
          "20%",
          "14%"
        ],
        [
          "Giỏ → mua",
          "25%",
          "21,43%"
        ],
        [
          "Toàn phễu",
          "5%",
          "3%"
        ]
      ],
      "caption": "Phễu website theo người, cùng cửa sổ và thứ tự"
    },
    "conclusion": "Người xem tăng nhưng cả hai tỷ lệ đi tiếp đều giảm, khiến người mua ít hơn. Nhóm nên kiểm tra việc ghi dữ liệu, rồi tách theo nguồn và thiết bị. Phép so với tỷ lệ cũ giúp thấy khoảng chênh cần tìm hiểu, chưa cho biết chắc nguyên nhân."
  },
  "growth-23": {
    "explanation": {
      "title": "Theo dõi người mới từ đăng ký đến học tiếp",
      "text": "Ở đây, “kích hoạt” nghĩa là hoàn tất bài đầu trong 7 ngày kể từ đăng ký. Sau đó, nhóm đo việc quay lại trong tuần tiếp theo tính từ lúc kích hoạt. Hai bước có hai mốc bắt đầu khác nhau. Một người hoàn tất bài đầu muộn cũng có thời hạn quay lại muộn hơn. Vì vậy, phải chờ đủ thời gian cho cả hai bước mới so kết quả giữa A và B. Nếu chưa đủ thời gian, hãy báo riêng, đừng coi họ là người không quay lại.\n\nSau khi tính tổng, có thể xem riêng từng nguồn khách và phiên bản ứng dụng. Điều này giúp tìm hiểu người mới có nhu cầu khác trước hay họ đang gặp khó khăn khi học bài đầu."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Tỷ lệ kích hoạt ở A là 600 / 1.000 = 60%; ở B là 600 / 1.500 = 40%. B có thêm 50% đăng ký nhưng vẫn chỉ có 600 người kích hoạt.\n\nĐể đo giữ chân sau kích hoạt, dùng 600 làm số đem chia ở cả hai nhóm. A có 240 / 600 = 40% quay lại; B có 180 / 600 = 30%. Số người quay lại của B giảm (180 − 240) / 240 = −25% so với A.\n\nNếu hỏi bao nhiêu người đi hết chuỗi trên tổng đăng ký, A là 240 / 1.000 = 24%, B là 180 / 1.500 = 12%. Cách tính này khác với giữ chân sau kích hoạt, nên cần đặt tên riêng.\n\nNhư vậy, B có hai điểm cần tìm hiểu: ít người hoàn tất hơn theo tỷ lệ, và trong nhóm hoàn tất cũng có ít người quay lại hơn theo tỷ lệ. Bảng tổng chưa cho biết nguyên nhân."
    },
    "pitfall": "180 / 1.500 = 12% không phải tỷ lệ giữ chân của nhóm đã kích hoạt. Muốn biết trong nhóm đã kích hoạt có bao nhiêu người quay lại, phải tính 180 / 600 = 30%.",
    "table": {
      "columns": [
        "Bước",
        "Cohort A",
        "Cohort B"
      ],
      "rows": [
        [
          "Đăng ký",
          "1000",
          "1500"
        ],
        [
          "Kích hoạt",
          "600",
          "600"
        ],
        [
          "Quay lại sau kích hoạt",
          "240",
          "180"
        ],
        [
          "Tỷ lệ kích hoạt",
          "60%",
          "40%"
        ],
        [
          "Retention trên kích hoạt",
          "40%",
          "30%"
        ],
        [
          "Đi hết chuỗi / đăng ký",
          "24%",
          "12%"
        ]
      ],
      "caption": "Mọi người đã đủ thời gian theo dõi cả hai cửa sổ"
    },
    "conclusion": "B có nhiều đăng ký hơn nhưng không có thêm người kích hoạt, còn số người quay lại giảm. Trước khi tăng quảng cáo, nhóm cần tìm hiểu cả nguồn người mới và trải nghiệm học. Mỗi câu hỏi phải dùng đúng nhóm người để tính tỷ lệ."
  },
  "growth-24": {
    "explanation": {
      "title": "Tách doanh thu thành những phần dễ hiểu",
      "text": "Bạn có thể viết doanh thu = số khách mua × số đơn bình quân mỗi khách × giá trị thuần bình quân mỗi đơn. Cách tách này giúp xem doanh thu tăng do có thêm khách, khách mua nhiều lần hơn hay mỗi đơn có giá trị cao hơn. Chỉ dùng khách thực sự mua để tính số đơn mỗi khách. Kỳ A có 1.200 / 1.000 = 1,2 đơn mỗi khách. Kỳ B có 1.500 / 1.200 = 1,25 đơn mỗi khách. Số khách tăng 20%, số đơn mỗi khách tăng khoảng 4,17%, nhưng giá trị mỗi đơn, còn gọi là AOV, giảm 12%.\n\nMuốn nối ba thay đổi này với doanh thu, hãy nhân: 1,2 × (1,25 / 1,2) × 0,88 = 1,1. Nghĩa là doanh thu bằng 1,1 lần trước, tức tăng 10%. Cộng ba tỷ lệ phần trăm sẽ không ra đúng kết quả."
    },
    "worked": {
      "title": "Phân tích ví dụ",
      "text": "Tính doanh thu từ số đơn: A có 1.200 × 250.000 = 300 triệu đồng. B có 1.500 × 220.000 = 330 triệu đồng.\n\nTrừ giá vốn, A còn 300 − 180 = 120 triệu; B còn 330 − 198 = 132 triệu. Trừ tiếp marketing, A còn 120 − 40 = 80 triệu; B còn 132 − 70 = 62 triệu.\n\nBài gọi phần tiền còn lại sau đúng hai khoản này là đóng góp. Doanh thu tăng 30 triệu nhưng giá vốn tăng 18 triệu và marketing tăng 30 triệu, tổng chi phí tăng 48 triệu. Vì vậy, đóng góp giảm 18 triệu. Chưa trừ vận hành và các chi phí khác nên đây chưa phải lợi nhuận ròng.\n\nMuốn đánh giá tiền marketing có đang giúp tìm khách mua lại tốt không, cần thêm dữ liệu khách mới, nguồn khách, ưu đãi và hoàn trả. Bảng chỉ có tổng khách mua, chưa tách khách mới nên chưa đủ để tính CAC."
    },
    "pitfall": "Chưa thể nói marketing lãng phí chỉ từ tổng của hai kỳ. Khoản chi có thể mang về khách mua lại về sau, nhưng cần theo dõi nhóm khách đó để kiểm tra, không mặc định lợi ích tương lai sẽ có.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "A",
        "B"
      ],
      "rows": [
        [
          "Khách mua",
          "1000",
          "1200"
        ],
        [
          "Số đơn",
          "1200",
          "1500"
        ],
        [
          "Đơn/khách",
          "1,2",
          "1,25"
        ],
        [
          "AOV (đồng)",
          "250000",
          "220000"
        ],
        [
          "Doanh thu (triệu)",
          "300",
          "330"
        ],
        [
          "Giá vốn (triệu)",
          "180",
          "198"
        ],
        [
          "Marketing (triệu)",
          "40",
          "70"
        ],
        [
          "Đóng góp (triệu)",
          "80",
          "62"
        ]
      ],
      "caption": "Đóng góp = doanh thu thuần − giá vốn − marketing trong phạm vi"
    },
    "conclusion": "Thêm 30 triệu doanh thu chưa bù được 48 triệu chi phí tăng thêm, nên đóng góp giảm 18 triệu. Nhóm cần xem khách và chi phí theo từng nguồn, rồi theo dõi mua lại trước khi chọn tăng hay giảm ngân sách."
  }
}
