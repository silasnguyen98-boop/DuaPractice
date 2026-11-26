export type ThinkingLessonDetail = {
  explanation: { title: string; text: string }
  worked: { title: string; text: string }
  pitfall: string
  table: { columns: string[]; rows: string[][]; caption: string }
  tableGuide?: string
  deepDive?: {title:string;text:string}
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
      "title": "Người ghé đông hơn, cửa hàng đã bán tốt hơn chưa?",
      "text": "Users là số người website nhận diện được trong kỳ; Buyers là những người có ít nhất một đơn đã thanh toán. Còn traffic nói về hoạt động truy cập. Khi sếp nói traffic tăng, Dừa vẫn phải hỏi đang nhìn Users, Sessions hay một số khác.\n\nTrong bảng này, Buyer Conversion Rate = Buyers/Users. Có thể đọc là: cứ 100 người ghé website thì có khoảng bao nhiêu người mua? Tỷ lệ giúp so hai kỳ đông ít khác nhau; số Buyers cho biết thực tế cửa hàng có bao nhiêu người mua."
    },
    "worked": {
      "title": "Đọc lại báo cáo cùng Dừa",
      "text": "Bước 1: Dừa nhìn hai dòng số lượng trước. Users tăng thêm 5.000, nhưng Buyers giảm 50. Nếu chỉ đọc dòng đầu, nhóm sẽ bỏ qua phần đáng lo ở dòng thứ hai.\n\nBước 2: tính tỷ lệ mua của từng kỳ. Kỳ A: 500/10.000 = 5%. Kỳ B: 450/15.000 = 3%. Nghĩa là trước đây khoảng 5 trên 100 người ghé đã mua, kỳ sau chỉ còn 3.\n\nBước 3: tính mức thay đổi để nói cho rõ. Users tăng 5.000/10.000 = 50%; Buyers giảm 50/500 = 10%. Từ 5% xuống 3% là giảm 2 percentage points. Đây khác với phần trăm giảm tương đối, (3% - 5%)/5% = -40%.\n\nBước 4: Dừa ghi ba khả năng cần tìm hiểu: nguồn khách đổi, luồng mua có vấn đề hoặc cách ghi số đã đổi. Để phân biệt, cần bảng Users và Buyers theo nguồn, thiết bị, cùng số người đi qua từng bước mua. Bảng tổng hiện tại chưa trả lời được phần đó."
    },
    "pitfall": "Thêm traffic có thể là tín hiệu tốt, nhưng chưa đủ để quyết định tăng chi. Trong bảng này, người mua đang giảm; cần giải thích được phần đó.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "Kỳ trước",
        "Kỳ sau"
      ],
      "rows": [
        [
          "Users",
          "10000",
          "15000"
        ],
        [
          "Buyers",
          "500",
          "450"
        ],
        [
          "Buyer Conversion Rate",
          "5%",
          "3%"
        ]
      ],
      "caption": "Website kỳ A/B: cùng cách đếm người và thời hạn mua. Dùng lại ở bài 22."
    },
    "conclusion": "“Người ghé tăng 50%, nhưng người mua giảm 10%. Em muốn xem thêm nguồn khách và các bước mua trước khi đề xuất chi thêm.” Báo cáo hiện tại cho Dừa lý do để đặt câu hỏi, chưa cho câu trả lời về nguyên nhân.",
    "tableGuide": "Mỗi cột là một kỳ báo cáo dài bằng nhau. Users là số người website nhận diện được; Buyers là số người có ít nhất một đơn đã thanh toán. Một người mua nhiều đơn vẫn chỉ tính một Buyer. Hãy đọc hai dòng này trước khi nhìn dòng phần trăm."
  },
  "growth-02": {
    "explanation": {
      "title": "Chia việc thế nào để cuối tuần ghép được báo cáo?",
      "text": "“Em phân tích website nhé” chưa đủ để bắt đầu. Dừa cần biết sếp đang muốn quyết định chuyện gì và trước buổi họp phải có những gì. Ở đây là kiểm tra người mua giảm, rồi chọn chỗ đáng xem trước khi tăng ngân sách.\n\nDeliverable là thứ được bàn giao sau công việc. Có thể là bảng đối chiếu Buyers với đơn thanh toán, bảng các bước mua hoặc ghi chú nêu phát hiện và việc cần kiểm tra. Người nhận phải đọc được và dùng tiếp được, không chỉ biết rằng nhóm đã “phân tích xong”."
    },
    "worked": {
      "title": "Từ yêu cầu tới bảng bàn giao",
      "text": "Bước 1: hai người chốt cách đếm. Một khách có ba orders đã thanh toán thì bảng Buyers tính một người, bảng orders tính ba đơn. Nếu không thống nhất từ đây, hai báo cáo có thể đúng riêng mà vẫn không ghép được.\n\nBước 2: đồng nghiệp đối chiếu purchase được website ghi nhận với orders hợp lệ trong cùng kỳ. Nếu lệch, bảng bàn giao ghi số lệch ở đâu và đã kiểm tra đến đâu; Dừa không lấy ngay số đang nghi ngờ để phân tích tiếp.\n\nBước 3: Dừa lập bảng xem sản phẩm → thêm giỏ → mua, rồi chia theo điện thoại và máy tính. Kết quả giúp chọn nơi nên thử lại luồng mua, chưa tự giải thích vì sao khách dừng.\n\nBước 4: nhóm ghi đề xuất dựa trên điều vừa tìm được. Chẳng hạn làm rõ phí giao hàng mới là một ý tưởng, chưa phải nguyên nhân đã được chứng minh. Khi đưa ý tưởng này, Dừa cần nói đang dựa vào quan sát nào và sẽ đánh giá bằng cách nào."
    },
    "pitfall": "Người đề xuất sửa website vẫn phải hiểu cách đếm và những chỗ dữ liệu chưa chắc chắn. Không thể bỏ phần này chỉ vì có đồng nghiệp phụ trách đối chiếu.",
    "table": {
      "columns": [
        "Cần làm gì?",
        "Làm xong cần có gì?"
      ],
      "rows": [
        [
          "Thống nhất cách đếm",
          "Một quy tắc viết rõ: đếm người có order đã thanh toán; mỗi người tính một lần trong kỳ."
        ],
        [
          "Đối chiếu số đã ghi",
          "Bảng so website với orders hợp lệ, cùng người và cùng thời gian; chỉ rõ phần chênh cần giải thích."
        ],
        [
          "Xem khách đi tới đâu",
          "Bảng số người xem sản phẩm, thêm giỏ và mua; chia thêm theo nguồn hoặc thiết bị khi cần."
        ],
        [
          "Đề xuất việc kiểm tra hoặc thay đổi",
          "Một đề xuất gắn với điều đã quan sát, thông tin còn thiếu và cách kiểm tra kết quả sau đó."
        ]
      ],
      "caption": "Công việc và thứ bàn giao cho dự án website ở bài 1."
    },
    "conclusion": "“Cuối tuần anh sẽ có bảng đối chiếu số người mua, bảng các bước mua và đề xuất chỗ cần xem kỹ. Em với bạn cùng chốt cách đếm trước, rồi mới chia việc.”",
    "tableGuide": "Mỗi dòng là một phần việc trong cùng dự án ở bài 1. Cột trái nói người phân tích làm gì; cột phải nêu thứ cụ thể phải bàn giao để người khác dùng tiếp. Đọc một dòng như một lời giao việc, không như bảng phân cấp chức danh."
  },
  "growth-03": {
    "explanation": {
      "title": "Tạo tài khoản và mua lần đầu khác nhau ở đâu?",
      "text": "Mỗi hành động được ghi lại, như bắt đầu checkout hay thanh toán, được gọi là một event. Muốn đếm Activation, nhóm phải nói rõ event nào, thuộc người nào và xảy ra trong bao lâu sau đăng ký.\n\nThanh toán đơn đầu giúp theo dõi người mới đã đi tới lúc mua. Nó chưa cho biết hàng có giao đúng, khách có hài lòng hay không. Dừa còn xem giao hàng, hoàn trả, phản hồi và mua lại để kiểm tra mốc này có hữu ích không."
    },
    "worked": {
      "title": "Đếm từ đăng ký tới đơn đầu",
      "text": "Bước 1: xem nhóm đã bắt đầu checkout: 800/1.000 = 80%. Họ đã tới bước thanh toán, nhưng chưa chắc đã trả tiền.\n\nBước 2: xem nhóm đã đạt mốc Activation: 600/1.000 = 60%. Mẫu số vẫn là 1.000 vì đang hỏi trong tất cả người đăng ký có bao nhiêu người mua lần đầu. 600/800 = 75% trả lời một câu khác: bao nhiêu người đã bắt đầu checkout đi tới thanh toán.\n\nBước 3: chia 400 người chưa Activation thành hai nhóm. Có 200 người chưa từng vào checkout (1.000 − 800): kiểm tra họ đã xem sản phẩm, tìm kiếm hay thêm vào giỏ chưa. Có 200 người đã vào checkout nhưng chưa trả tiền (800 − 600): kiểm tra bước rời đi, thông báo lỗi, phí giao hàng và phương thức thanh toán. Các dấu hiệu này giúp chọn chỗ điều tra, chưa chứng minh nguyên nhân.\n\nBước 4: nhóm ghi lại quy tắc: tài khoản mới, đơn đầu đã thanh toán trong 7 ngày sau đăng ký, loại tài khoản test. Cohort A được giữ theo dõi tiếp ở bài 23, với cùng quy tắc này."
    },
    "pitfall": "Đổi mốc từ thanh toán sang bắt đầu checkout sẽ làm Activation Rate cao hơn ngay trên cùng dữ liệu. Đó là đổi câu hỏi, không phải khách đã mua tốt hơn.",
    "table": {
      "columns": [
        "Hành vi trong 7 ngày",
        "Người duy nhất",
        "Tỷ lệ trên đăng ký"
      ],
      "rows": [
        [
          "Sign-up",
          "1000",
          "100%"
        ],
        [
          "Bắt đầu checkout",
          "800",
          "80%"
        ],
        [
          "Thanh toán đơn đầu tiên / Activation",
          "600",
          "60%"
        ]
      ],
      "caption": "Onboarding cohort A: thanh toán đơn đầu tiên trong 7 ngày. Dùng lại ở bài 23."
    },
    "conclusion": "“Trong 1.000 tài khoản của cohort A, có 600 người thanh toán đơn đầu trong 7 ngày, tức Activation Rate là 60%. Em sẽ kiểm tra hành vi trước checkout của 200 người và bước thanh toán của 200 người còn lại. Với 600 người đã mua, em theo dõi giao hàng, hoàn trả và mua lại.”",
    "tableGuide": "Đây là cùng nhóm 1.000 tài khoản đăng ký trong một đợt, gọi là cohort A. 800 trong số đó bắt đầu checkout; 600 thanh toán đơn đầu tiên trong 7 ngày sau đăng ký. Các dòng sau đều thuộc nhóm 1.000 ban đầu, không phải ba nhóm người độc lập."
  },
  "growth-04": {
    "explanation": {
      "title": "Thêm người mua nhưng tổng tiền vẫn giảm",
      "text": "Revenue Per Buyer là doanh thu bình quân mỗi người mua. Revenue = Buyers × Revenue Per Buyer. Vì vậy, tăng người mua vẫn có thể đi cùng giảm Revenue nếu số tiền bình quân giảm đủ nhiều.\n\nĐó là cách tách tổng tiền để đọc báo cáo, chưa phải lời giải thích về hành vi từng khách. Có thể nhiều khách mới mua món nhỏ kéo bình quân xuống, trong khi khách cũ vẫn chi như trước. Muốn biết, Dừa cần tách các nhóm ra xem."
    },
    "worked": {
      "title": "Tính lại hai kỳ",
      "text": "Bước 1: tính kỳ trước. 1.000 người mua × 100.000 đồng = 100 triệu đồng Revenue.\n\nBước 2: tính kỳ sau. 1.200 × 80.000 = 96 triệu đồng. Có thêm 200 người mua, nhưng tổng tiền thấp hơn 4 triệu.\n\nBước 3: Revenue Growth Rate = (96 - 100)/100 = -4%. Người mua tăng 20%, tiền bình quân giảm 20% không triệt tiêu nhau: 1,2 × 0,8 = 0,96.\n\nBước 4: Dừa xin Buyers và Revenue theo nhóm sản phẩm, khách mới và khách cũ. Nếu chỉ bình quân giảm, chưa nên nói “khách cũ đang chi ít hơn”. Cần nhìn từng nhóm mới phân biệt được đổi loại khách hay đổi mức chi."
    },
    "pitfall": "Bình quân giảm không có nghĩa mọi khách cũ đều mua ít tiền đi. Nhiều khách mới mua đơn nhỏ cũng có thể kéo số bình quân xuống.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "Trước",
        "Sau"
      ],
      "rows": [
        [
          "Buyers",
          "1000",
          "1200"
        ],
        [
          "Revenue Per Buyer (đồng)",
          "100000",
          "80000"
        ],
        [
          "Revenue (triệu)",
          "100",
          "96"
        ],
        [
          "Revenue Growth Rate",
          "Mốc gốc",
          "−4%"
        ]
      ],
      "caption": "Hai kỳ dài bằng nhau, cùng cách ghi nhận Buyers và Revenue."
    },
    "conclusion": "“Người mua tăng 20%, nhưng Revenue giảm từ 100 xuống 96 triệu. Bình quân mỗi người chi ít hơn. Em sẽ xem theo nhóm sản phẩm và khách mới, khách cũ để biết phần giảm nằm ở đâu.”",
    "tableGuide": "Bảng này hỏi về Revenue, không phải số tài khoản của bài 3. Buyers là người tạo doanh thu trong kỳ; Revenue Per Buyer là số tiền bình quân mỗi người đó mang lại. Nhân hai dòng đầu sẽ ra Revenue ở dòng thứ ba."
  },
  "growth-05": {
    "explanation": {
      "title": "Ai đã có đủ 7 ngày để tính KPI?",
      "text": "Observation window là khoảng thời gian dành cho mỗi người thực hiện hành vi. Đã chọn 7 ngày sau đăng ký thì người đăng ký hôm qua vẫn còn hạn, khác với người đã qua đủ 7 ngày.\n\nNumerator là phần đạt điều kiện; denominator là nhóm được dùng để tính tỷ lệ. Ở đây, numerator là người mua lần đầu đúng hạn trong nhóm đã đủ thời gian. Denominator là toàn bộ tài khoản trong chính nhóm đó. Không lấy tử số của nhóm này chia mẫu số của nhóm khác."
    },
    "worked": {
      "title": "Tách nhóm đã đủ thời gian",
      "text": "Bước 1: tách tài khoản theo ngày đăng ký. Trong 100 tài khoản, 80 đã đủ 7 ngày; 20 còn thời gian theo dõi. KPI đã chốt chỉ dùng nhóm 80.\n\nBước 2: trong 80 người đó, 32 đã thanh toán đơn đầu đúng hạn. Activation Rate = 32/80 = 40%.\n\nBước 3: thử phép chia 32/100 = 32%. Cách này đưa 20 người chưa hết hạn vào phần chưa đạt, dù họ vẫn có thể mua đúng hạn sau ngày báo cáo. Nó không phải KPI 7 ngày đã chốt.\n\nBước 4: báo cả hai phần: “40% trên 80 tài khoản đủ thời gian; 20 tài khoản đang chờ”. Nếu cần xem sớm sau 24 giờ, có thể thêm metric riêng với tên rõ ràng, rồi so các đợt bằng cùng cách tính."
    },
    "pitfall": "Nếu đợt trước cho 7 ngày mà đợt sau cho 14 ngày, tỷ lệ có thể tăng chỉ vì khách có thêm thời gian. Không so hai số như cùng một KPI.",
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
          "Activation trong nhóm đủ kỳ",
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
    "conclusion": "“Activation Rate là 40% trên 80 tài khoản đã đủ 7 ngày. Còn 20 tài khoản chưa đủ thời gian, em sẽ cập nhật khi hết hạn theo dõi.”",
    "tableGuide": "80 tài khoản đã có đủ 7 ngày theo dõi, trong đó 32 người mua lần đầu đúng hạn. Còn 20 tài khoản chưa đủ thời gian. Nhóm 32 nằm trong nhóm 80, không cộng thêm vào tổng."
  },
  "growth-06": {
    "explanation": {
      "title": "Chi phí cho một khách hay cho một order?",
      "text": "Một khách có thể đặt nhiều orders. Trong campaign này, 100 khách mới tạo ra 140 orders, nên chia cùng một khoản tiền cho hai số sẽ ra hai kết quả khác nhau.\n\nPhạm vi chi phí cũng cần ghi bên cạnh tên metric. CAC chỉ gồm tiền quảng cáo sẽ khác CAC tính cả làm nội dung. Hai phép tính không nhất thiết có ai sai; vấn đề là người đọc có biết đang dùng cách nào không."
    },
    "worked": {
      "title": "Đặt từng phép chia cạnh câu hỏi",
      "text": "Bước 1: nếu hỏi mỗi order tốn bao nhiêu tiền quảng cáo, cost per order = 20 triệu/140 ≈ 142.857 đồng.\n\nBước 2: nếu hỏi chi phí cho một khách mua lần đầu, CAC theo ad spend = 20 triệu/100 = 200.000 đồng. Tính thêm 5 triệu nội dung thì CAC = 25 triệu/100 = 250.000 đồng.\n\nBước 3: ROAS = 60 triệu/20 triệu = 3. Mỗi đồng quảng cáo được ghi nhận cùng 3 đồng Revenue theo quy tắc của báo cáo. Chưa trừ giá vốn và chi phí khác, nên không đọc là lãi gấp ba.\n\nBước 4: Dừa gửi các con số kèm công thức và khoản chi đã tính. Khi bàn tăng ngân sách, nhóm còn phải xem giá vốn, hoàn trả và khách mua lại; CAC hay ROAS riêng lẻ chưa trả lời hết chuyện lời lỗ."
    },
    "pitfall": "Hệ thống ghi order cho quảng cáo chưa có nghĩa quảng cáo tạo thêm toàn bộ số orders ấy. Một phần khách có thể đã định mua từ trước.",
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
          "Đơn attribution",
          "140"
        ],
        [
          "Doanh thu attribution",
          "60 triệu"
        ]
      ],
      "caption": "Ví dụ tính nhiều chỉ số từ cùng một bảng"
    },
    "conclusion": "“Tính cả nội dung, CAC là 250.000 đồng. Nếu chỉ tính quảng cáo trên số orders, cost per order khoảng 142.857 đồng. ROAS bằng 3, nhưng chưa trừ giá vốn nên chưa nói campaign có lãi.”",
    "tableGuide": "Một campaign có 100 khách lần đầu trả tiền nhưng tạo 140 orders. Ad spend là tiền quảng cáo; nội dung thu hút tốn thêm 5 triệu. Revenue 60 triệu là phần được ghi cho campaign theo quy tắc hiện tại, chưa phải profit."
  },
  "growth-07": {
    "explanation": {
      "title": "Ghi order cho email có nghĩa email tạo ra order không?",
      "text": "Attribution là quy tắc gán kết quả cho nguồn hoặc lần tiếp xúc. Với last-touch attribution, hệ thống ghi order cho touchpoint cuối đủ điều kiện trước lúc mua. Cần xem quy tắc cụ thể của báo cáo vì mỗi hệ thống có thể chọn điều kiện và khoảng thời gian khác nhau.\n\nQuy tắc này giúp cộng báo cáo nhất quán, nhưng chưa đo được tác động riêng của từng lần tiếp xúc. Khách xem video trên điện thoại chưa đăng nhập rồi mua trên laptop cũng có thể không được nối thành cùng một người. Bảng chỉ kể phần hành trình hệ thống thấy được."
    },
    "worked": {
      "title": "Theo lại hành trình của khách",
      "text": "Bước 1: kể lại những gì đã biết về khách này: xem video, đọc review, bấm email rồi mua. Đây là hành trình của một người, chưa đại diện cho tất cả khách.\n\nBước 2: áp dụng last-touch attribution đang dùng. Email là lần tương tác cuối đủ điều kiện nên nhận order trong báo cáo.\n\nBước 3: đặt lại câu hỏi về video. Nếu không thấy video từ trước, khách có mở email không? Bảng này chưa trả lời được, nên Dừa chưa thể nói video không đóng góp.\n\nBước 4: trước khi đề nghị cắt tiền, Dừa kiểm tra quy tắc gán nguồn, cách nối người giữa các lần ghé và phản hồi của người mua. Nếu muốn biết một channel tạo thêm bao nhiêu đơn, cần thiết kế cách đánh giá có đối chứng phù hợp, chứ không chỉ đổi attribution rule."
    },
    "pitfall": "Khách đọc trang sản phẩm có thể đang định mua, so giá hoặc chỉ tham khảo. Event ghi hành động, không ghi chắc điều khách nghĩ.",
    "table": {
      "columns": [
        "Touchpoint",
        "Nhu cầu có thể có",
        "Dữ liệu cần kiểm tra"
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
    "conclusion": "“Theo last-touch attribution, order được ghi cho email. Em chưa đề nghị cắt video từ số này. Mình cần xem thêm khách biết tới cửa hàng bằng cách nào và dữ liệu đang bỏ sót đoạn nào.”",
    "tableGuide": "Mỗi dòng là một touchpoint, tức một lần người dùng tiếp xúc với website bán đồ gia dụng. Cột nhu cầu là điều có thể xảy ra, không phải điều dữ liệu đã chứng minh. Cột cuối chỉ ra thông tin cần xem để kiểm tra cách người đó tương tác."
  },
  "growth-08": {
    "explanation": {
      "title": "Vì sao cùng một bảng lại có tỷ lệ 50% và 10%?",
      "text": "Trong ví dụ, 100 người mua nằm trong nhóm 200 người thêm giỏ; 200 người ấy nằm trong nhóm 1.000 người xem. Các hành động xảy ra đúng thứ tự trong 7 ngày và mỗi người chỉ tính một lần ở mỗi bước.\n\nĐiều kiện này không tự đúng với mọi luồng mua. Nếu có nút mua nhanh bỏ qua giỏ, khách dùng nút đó không thuộc chuỗi bắt buộc đi qua giỏ. Dừa cần theo dõi riêng hoặc định nghĩa lại funnel để không loại mất một luồng mua hợp lệ."
    },
    "worked": {
      "title": "Tính từ từng điểm bắt đầu",
      "text": "Bước 1: từ xem tới thêm giỏ, tính 200/1.000 = 20%. Cứ 100 người xem thì khoảng 20 người thêm giỏ.\n\nBước 2: từ giỏ tới mua, tính 100/200 = 50%. Đây là một nửa người đã thêm giỏ, không phải một nửa tất cả người xem.\n\nBước 3: từ đầu tới cuối, tính 100/1.000 = 10%. Có thể kiểm tra bằng 20% × 50% = 10% vì ba nhóm thuộc đúng chuỗi đang xét.\n\nBước 4: Dừa ghi rõ nhóm bắt đầu, thứ tự event, cách nhận diện người và thời hạn 7 ngày cạnh kết quả. Như vậy người xem sau có thể tính lại, thay vì chỉ thấy một dòng “Conversion Rate: 10%”."
    },
    "pitfall": "Khách dùng nút mua nhanh có thể không qua giỏ. Kiểm tra luồng thực tế và tracking trước khi kết luận dữ liệu sai hoặc bỏ người đó khỏi báo cáo.",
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
          "Add to cart",
          "200",
          "20%"
        ],
        [
          "Purchase",
          "100",
          "50%"
        ]
      ],
      "caption": "Người mua nằm trong nhóm thêm giỏ; người thêm giỏ nằm trong nhóm xem."
    },
    "conclusion": "“Trong nhóm này, 20% người xem thêm giỏ. Một nửa số người thêm giỏ mua hàng. Tính từ đầu tới cuối, Overall Conversion Rate là 10% trong 7 ngày.”",
    "tableGuide": "Bắt đầu từ 1.000 người đã xem sản phẩm. Trong chính nhóm này, 200 người thêm giỏ; trong 200 người đó, 100 người mua. Mỗi người chỉ tính một lần ở mỗi bước, các event diễn ra đúng thứ tự trong 7 ngày."
  },
  "growth-09": {
    "explanation": {
      "title": "Dashboard chưa theo dõi điều gì sau lần mua đầu?",
      "text": "Với cửa hàng này, Activation tạm lấy mốc thanh toán đơn đầu. Retention nhìn đơn mua tiếp. Hai phần có liên quan nhưng cần dữ liệu khác nhau: biết đơn đầu chưa có nghĩa biết khách sẽ quay lại.\n\nAARRR không bắt mọi người phải đi qua năm bước theo một thứ tự. Một khách có thể được bạn giới thiệu trước khi biết website, hoặc mua nhiều lần mà không giới thiệu ai. Các dòng trong bảng là những việc cần đo, không phải một funnel để nhân tất cả tỷ lệ với nhau."
    },
    "worked": {
      "title": "Rà dashboard theo AARRR",
      "text": "Bước 1: gắn từng phần với hành vi có thể ghi nhận. Acquisition: lần đầu tới website. Activation: đơn đầu thanh toán trong 7 ngày. Retention: đơn mua tiếp. Referral: người được mời mua lần đầu. Revenue: doanh thu từ giao dịch hợp lệ.\n\nBước 2: xem Referral kỹ hơn. Một khách bấm chia sẻ năm lần chưa có nghĩa đã mang về năm khách mới. Cần nối lời mời với người nhận và kết quả đang muốn đo.\n\nBước 3: nhìn lại dashboard chỉ có New Users và orders. Nhóm chưa theo được mua lần đầu rồi mua lại ở cùng khách, nên chưa biết phần sau Acquisition đang ra sao.\n\nBước 4: Dừa chọn bổ sung thông tin theo câu hỏi hiện tại. Không cần làm đủ năm báo cáo chỉ để đủ bộ; cần biết báo cáo thêm sẽ giúp quyết định việc gì."
    },
    "pitfall": "Không cần chọn đúng năm KPI chỉ để đủ AARRR. Mỗi metric thêm vào nên giúp trả lời một câu hỏi đang cần quyết định.",
    "table": {
      "columns": [
        "AARRR stage",
        "Event ví dụ",
        "Metric cần đo"
      ],
      "rows": [
        [
          "Acquisition",
          "Lần đầu đến website",
          "New Users theo source"
        ],
        [
          "Activation",
          "Thanh toán đơn đầu tiên",
          "Activation Rate 7 ngày"
        ],
        [
          "Retention",
          "Mua lại trong 30 ngày kế tiếp",
          "Monthly Retention"
        ],
        [
          "Referral",
          "Bạn được mời activation",
          "Activated referred users"
        ],
        [
          "Revenue",
          "Mua sản phẩm",
          "Paying users, net revenue"
        ]
      ],
      "caption": "AARRR của cửa hàng; mỗi metric có nhóm người và cách tính riêng."
    },
    "conclusion": "“Dashboard đang cho biết khách đến và mua bao nhiêu, nhưng chưa cho thấy họ có quay lại. Em sẽ bổ sung theo dõi mua lần đầu, mua lại và khách được giới thiệu, rồi chọn phần cần phân tích theo mục tiêu hiện tại.”",
    "tableGuide": "Mỗi dòng là một nhóm câu hỏi trong AARRR, không phải số người của một funnel. Cột event nêu hành vi cụ thể; cột metric cho biết cần đo gì để theo dõi hành vi đó."
  },
  "growth-10": {
    "explanation": {
      "title": "Ít người tới hơn nhưng nhiều người mua hơn",
      "text": "Buyer Conversion Rate giúp so hai nguồn đông ít khác nhau. Nhưng phải giữ cả số lượng cạnh tỷ lệ: 1 người mua trên 10 người và 100 người mua trên 1.000 người đều là 10%, nhưng kết quả từ nhóm ít người dễ thay đổi hơn khi có thêm vài khách.\n\nTrong bảng A và B, mục tiêu trước mắt là có người mua. Muốn bàn nguồn nào tiết kiệm hoặc có lời, còn phải ghép chi phí, giá trị đơn và mua lại. Tỷ lệ mua cao chưa trả lời được những phần đó."
    },
    "worked": {
      "title": "Đặt hai nguồn cạnh nhau",
      "text": "Bước 1: nếu chỉ nhìn New Users, A đứng trước với 1.000 người so với B là 300. Đây mới là số người đến.\n\nBước 2: tính tỷ lệ đi tới mua. A: 20/1.000 = 2%; B: 30/300 = 10%. B ít người đến hơn nhưng có nhiều người mua hơn, cả về số lượng và tỷ lệ.\n\nBước 3: Dừa ghi đúng điều bảng cho thấy: trong 7 ngày theo dõi, B có nhiều Buyers hơn. Chưa gọi B rẻ hơn hoặc có lời vì chưa có chi phí.\n\nBước 4: xin tiền chi theo từng nguồn, quy tắc gán nguồn và cách xử lý một khách có nhiều lần ghé. Các con số phải ghép đúng cùng nhóm người. Bài 12 sẽ thêm chi phí cho chính A và B này."
    },
    "pitfall": "Buyers của nguồn khách mới phải nằm trong đúng nhóm New Users đã chọn. Không lấy tất cả khách mua ở nguồn ấy làm tử số nếu có cả khách cũ.",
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
      "caption": "Theo dõi mua trong 7 ngày từ lần ghé đầu; chưa có chi phí."
    },
    "conclusion": "“B có 30 Buyers trên 300 New Users, còn A có 20 trên 1.000. B đáng tìm hiểu thêm. Chưa có chi phí nên em chưa đề nghị chuyển hết ngân sách sang B.”",
    "tableGuide": "Mỗi dòng là một source, tức nguồn người dùng tới website. New Users là người mới của source theo quy tắc đang dùng; Buyers là người trong nhóm đó mua trong 7 ngày. Chưa có chi phí ở bảng này."
  },
  "growth-11": {
    "explanation": {
      "title": "Một người có thể tạo bao nhiêu lượt ghé?",
      "text": "Chẳng hạn Dừa vào website buổi sáng và buổi tối, mỗi lần xem ba trang. Nếu hệ thống nhận diện đúng, Dừa có thể được tính là một User, hai Sessions và sáu Page views. Không có ai bị thiếu ở đây.\n\nNew Users là phần người được nhận diện là mới trong tổng Users. Một người dùng nhiều thiết bị có thể bị nhận thành nhiều người nếu chưa nối được danh tính; cùng một người xóa cookie cũng có thể ảnh hưởng cách đếm. Vì vậy, khi so nguồn hoặc so kỳ, cần dùng cùng cách nhận diện."
    },
    "worked": {
      "title": "Đọc từng đơn vị trong báo cáo",
      "text": "Bước 1: đặt tên đơn vị cho từng số: 100 Users, 150 Sessions, 450 Page views. Không cộng ba dòng để tính tổng khách.\n\nBước 2: Sessions/User = 150/100 = 1,5. Bình quân một User có 1,5 phiên; có người chỉ ghé một lần, có người ghé nhiều lần.\n\nBước 3: Page views/Session = 450/150 = 3. Một phiên xem trung bình ba trang, không có nghĩa mỗi người chỉ xem ba trang.\n\nBước 4: kiểm tra 60 New Users đã nằm trong tổng 100 Users. Không lấy 100 + 60. Khi ghép bảng nguồn với bảng chi phí, Dừa giữ đúng đơn vị của câu hỏi muốn trả lời."
    },
    "pitfall": "New Users tăng bất thường có thể do thay đổi cookie hoặc cách nhận diện. Cần kiểm tra việc ghi nhận trước khi coi toàn bộ mức tăng là khách mới thật.",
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
    "conclusion": "“100 Users tạo ra 150 Sessions và 450 Page views. Đây là ba đơn vị khác nhau. Trong 100 Users đã có 60 New Users, nên không cộng thêm 60 vào tổng.”",
    "tableGuide": "Đây là một nhóm hoạt động được nhìn bằng nhiều đơn vị: 100 Users, 150 Sessions và 450 Page views. 60 New Users đã nằm trong 100 Users. Không cộng các dòng để tìm một tổng mới."
  },
  "growth-12": {
    "explanation": {
      "title": "Nếu tăng chi, CAC có giữ nguyên không?",
      "text": "CAC trong bảng là mức bình quân ở quy mô hiện tại. Khi tăng ngân sách, nhóm có thể phải tiếp cận những người khó thuyết phục hơn hoặc gặp giới hạn phục vụ. Vì vậy, CAC của khoản chi tăng thêm có thể cao hơn mức cũ.\n\nDừa cần một lần thử có giới hạn chi, thời điểm xem lại và cách theo dõi khách sau mua. Không có một tỷ lệ tăng ngân sách cố định nào đúng cho mọi nguồn hoặc mọi cửa hàng."
    },
    "worked": {
      "title": "Tính CAC rồi chọn cách thử",
      "text": "Bước 1: tính A. 10 triệu/20 khách mua lần đầu = 500.000 đồng mỗi khách.\n\nBước 2: tính B. 6 triệu/30 = 200.000 đồng. Cùng cách tính, B đang có CAC thấp hơn A trong đợt đã quan sát.\n\nBước 3: trước khi chi thêm, marketing và finance chốt mức tiền tối đa, ngày xem lại và ngưỡng chi phí chấp nhận được. Dừa giữ cách đếm khách mới, đồng thời theo dõi mua lại và hoàn trả.\n\nBước 4: khi xem kết quả, đọc riêng chi phí và khách từ khoản tăng thêm. Nếu tiền tăng nhiều mà khách mới tăng ít, CAC bình quân cũ có thể che phần mới đang đắt lên."
    },
    "pitfall": "CAC thấp ở đợt vừa chạy không phải lời hứa cho đợt tiếp theo. Khi nhóm dễ mua đã được tiếp cận, phần tiền chi thêm có thể mang về ít khách hơn.",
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
      "caption": "CAC chỉ gồm khoản chi theo nguồn đã ghi trong bảng."
    },
    "conclusion": "“CAC hiện tại của B là 200.000 đồng, A là 500.000 đồng. Em đề xuất thử tăng B trong mức chi được duyệt, ghi ngày xem lại và theo dõi cả khách mua lần đầu lẫn mua lại.”",
    "tableGuide": "Hai nguồn A và B ở bài 10 vẫn có 20 và 30 khách mua lần đầu. Bảng chỉ thêm chi phí theo nguồn. CAC dưới đây tính theo khoản chi đó, chưa gồm tất cả chi phí thu hút khách."
  },
  "growth-13": {
    "explanation": {
      "title": "Một người đặt ba đơn thì tính thế nào?",
      "text": "Giả sử một khách đặt ba đơn. Khách ấy đóng góp một Buyer nhưng ba orders. Nếu dùng số orders làm tử số rồi gọi kết quả là phần trăm người mua, Dừa sẽ tính lặp người đó.\n\nKhi đối chiếu, cần ghép mã người với orders và lọc cùng loại giao dịch hợp lệ. Một file có nhiều dòng chi tiết cho một order cũng phải được xử lý trước khi đếm orders."
    },
    "worked": {
      "title": "Tính lại dòng trên dashboard",
      "text": "Bước 1: nhóm theo account_id để đếm người mua duy nhất. Bảng có 80 người mua trong 1.000 Users.\n\nBước 2: Buyer Conversion Rate = 80/1.000 = 8%. Đây là phần người đã mua trong 7 ngày đang xét.\n\nBước 3: Orders/User = 120/1.000 = 0,12. Đơn vị là orders trên mỗi User, không phải 12% người đã mua. Một số người có nhiều orders nên số đơn cao hơn số người mua.\n\nBước 4: Dừa đổi nhãn dashboard cho rõ, rồi kiểm tra mã người, mã order và trạng thái thanh toán. Số 8% chỉ có ý nghĩa khi tử số và mẫu số thuộc đúng cùng nhóm và thời hạn."
    },
    "pitfall": "Buyer Conversion Rate không thể vượt 100%. Nếu thấy vượt, kiểm tra có đang đếm orders hoặc đếm lặp một người ở tử số không.",
    "table": {
      "columns": [
        "Đại lượng trong 7 ngày",
        "Số lượng"
      ],
      "rows": [
        [
          "Viewers",
          "1000"
        ],
        [
          "Users begin checkout",
          "400"
        ],
        [
          "Buyers",
          "80"
        ],
        [
          "Valid Orders",
          "120"
        ]
      ],
      "caption": "Một người có thể có nhiều đơn"
    },
    "conclusion": "“Buyer Conversion Rate là 8%. Còn Orders/User là 0,12, tức bình quân 0,12 order mỗi User. Em sẽ để hai tên riêng trên dashboard để tránh đọc nhầm.”",
    "tableGuide": "Trong 1.000 người xem, 80 người mua tạo 120 orders. Có 400 người bắt đầu checkout, nhưng câu hỏi tỷ lệ người xem đã mua vẫn phải bắt đầu từ 1.000, không phải 400."
  },
  "growth-14": {
    "explanation": {
      "title": "Tìm đoạn khách dừng trước khi đoán lý do",
      "text": "Một người không thêm giỏ có thể chỉ đang tham khảo, thấy hết hàng hoặc gặp nút không hoạt động. Cũng có thể họ đã thêm nhưng tracking không ghi được. Những trường hợp này cho con số giống nhau mà cần cách xử lý khác nhau.\n\nDừa kiểm tra dữ liệu trước rồi mới xem trải nghiệm mua: thử một lượt mua, theo dõi event và đối chiếu purchase với đơn thanh toán. Sau đó chia theo nguồn hoặc thiết bị để biết vấn đề có tập trung ở một nhóm không."
    },
    "worked": {
      "title": "Đọc từng đoạn trong funnel",
      "text": "Bước 1: tính các đoạn đi tiếp: 200/1.000 = 20%, 120/200 = 60%, 90/120 = 75%. Overall Conversion Rate là 90/1.000 = 9%.\n\nBước 2: đếm người không đi tiếp: 800 trước giỏ, 80 trước checkout, 30 trước purchase. Đây là các đoạn dừng của cùng nhóm; không ghép với bảng 80 Buyers ở bài 13.\n\nBước 3: Dừa cùng kỹ sư thử luồng mua và xem từng event có ghi đúng không. Purchase được đối chiếu với orders đã thanh toán; các luồng mua nhanh cũng cần được nhận diện.\n\nBước 4: nếu dữ liệu hợp lý, xem counts và rates theo thiết bị, nguồn khách. Chẳng hạn chỉ điện thoại giảm thì ưu tiên thử trên điện thoại, vẫn cần quan sát cụ thể trước khi kết luận có lỗi."
    },
    "pitfall": "Tỷ lệ đi tiếp thấp có thể liên quan giá, hết hàng, nhu cầu hoặc tracking. Chỉ khi kiểm tra thực tế mới biết có lỗi giao diện cần sửa hay không.",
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
          "Add to cart",
          "200",
          "20%",
          "80"
        ],
        [
          "Begin checkout",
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
      "caption": "Mọi bước dùng cùng cách đếm người và thời hạn 7 ngày."
    },
    "conclusion": "“Trong nhóm này, tỷ lệ đi tiếp lần lượt là 20%, 60% và 75%. Em sẽ đối chiếu purchase với đơn thanh toán, rồi tách theo thiết bị và nguồn khách để chọn nơi cần kiểm tra.”",
    "tableGuide": "Bốn dòng là bốn bước của cùng cohort audit: 1.000 người xem, 200 thêm giỏ, 120 bắt đầu checkout và 90 mua. Các nhóm đi đúng thứ tự, cùng window. Đây không phải bảng 80 Buyers của bài 13."
  },
  "growth-15": {
    "explanation": {
      "title": "So hai việc sửa bằng kết quả có thể mang lại",
      "text": "Expected impact là mức tác động ước tính theo giả định. Khách thêm vào giỏ vẫn còn phải qua checkout và thanh toán, nên không thể coi tất cả số thêm giỏ mới là Buyers mới.\n\nDừa dùng rates hiện tại để tính thử hai phương án. Khi thực hiện, nhóm người đi tiếp và các rates khác có thể thay đổi. Các số dưới đây giúp so cơ hội để thảo luận, chưa phải dự báo chắc chắn."
    },
    "worked": {
      "title": "Tính thử hai phương án",
      "text": "Bước 1: giả sử add-to-cart rate tăng từ 20% lên 21%. Trên 1.000 người xem, sẽ có thêm 10 người vào giỏ.\n\nBước 2: giữ hai rates sau ở 60% và 75%. Số Buyers thêm kỳ vọng = 10 × 60% × 75% = 4,5. Đó là mức bình quân theo giả định, không phải nửa người trong một đơn hàng thật.\n\nBước 3: thử phương án khác: nâng bước cuối từ 75% lên 80% trên 120 người checkout. Số thêm kỳ vọng = 120 × 5% = 6 Buyers.\n\nBước 4: Dừa đem hai số 4,5 và 6 hỏi nhóm kỹ thuật: việc nào mất bao lâu, có rủi ro gì và vì sao tin mức tăng đó đạt được? Chưa đủ thông tin để chọn chỉ vì 6 lớn hơn 4,5."
    },
    "pitfall": "Người dừng lại chưa chắc muốn mua nếu giao diện tốt hơn. Một phần có thể chưa có nhu cầu hoặc món hàng không phù hợp; đừng coi tất cả là Buyers có thể lấy lại.",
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
    "conclusion": "“Theo giả định đang dùng, hai cách có thể thêm bình quân 4,5 và 6 người mua. Em cần nhóm kỹ thuật ước lượng công sức và rủi ro trước khi chọn. Đây là số để so phương án, chưa phải kết quả đã đạt.”",
    "tableGuide": "Đây là hai scenario giả định trên đúng funnel bài 14. Mỗi dòng chỉ đổi một rate và giả sử các rate khác giữ nguyên. Cột kết quả là mức kỳ vọng để so cơ hội, không phải số người đã mua thật."
  },
  "growth-16": {
    "explanation": {
      "title": "Khách có mua lần nữa sau đơn đầu không?",
      "text": "Nhóm gốc R1 gồm 100 người đã mua lần đầu. Month 1 là 30 ngày ngay sau đơn ấy; Month 2 là ngày 31 đến 60, tính riêng theo thời điểm mua của từng người. Mỗi cột đều chia cho 100 người ban đầu.\n\nMột khách có thể không cần mua trong Month 1 rồi mới mua trong Month 2. Vì vậy các cột không phải funnel bắt buộc đi liên tiếp. Cách đếm “quay lại trong từng khoảng” này cũng khác rolling Retention, vốn hỏi có quay lại từ một mốc trở đi hay không."
    },
    "worked": {
      "title": "Theo cùng nhóm 100 khách",
      "text": "Bước 1: trong Month 1, 40 trên 100 khách mua lại ít nhất một lần. Monthly Retention là 40%. Một người mua nhiều lần vẫn chỉ tính một người ở cột này.\n\nBước 2: trong Month 2, 30 trên cùng 100 khách mua lại, nên là 30%. Không lấy 30/40 vì đang hỏi trên nhóm gốc, không phải chỉ hỏi người đã mua ở tháng đầu.\n\nBước 3: để biết khách nào mua đều cả hai tháng, cần danh sách mã người để nối hai cột. Chỉ từ bảng tổng chưa thể nói 30 người Month 2 đều thuộc 40 người Month 1.\n\nBước 4: trước khi chốt một cột, kiểm tra mỗi khách đã đủ thời gian theo dõi. Ai chưa hết khoảng đo thì để riêng ở phần chờ, không ghi như đã không mua lại."
    },
    "pitfall": "Nếu câu hỏi là mua lại, mở email hay mở website chưa thay được đơn mua tiếp. Vẫn có thể theo dõi các hành động đó, nhưng cần đặt tên riêng.",
    "table": {
      "columns": [
        "Cohort",
        "Month 0",
        "Month 1 Retention",
        "Month 2 Retention"
      ],
      "rows": [
        [
          "Retention cohort R1: 100 người đã activation",
          "100%",
          "40 / 100 = 40%",
          "30 / 100 = 30%"
        ]
      ],
      "caption": "Tháng ở đây là khoảng 30 ngày sau activation; ví dụ mọi người đã đủ thời gian"
    },
    "conclusion": "“Trong 100 khách này, 40% mua lại ở Month 1 và 30% ở Month 2. Hai nhóm người có thể khác nhau. Em đang đo Monthly Retention theo mua lại, không theo mở email.”",
    "tableGuide": "Retention cohort R1 có 100 người đã thanh toán đơn đầu tiên. Trong ví dụ, Month 1 là 30 ngày đầu sau mốc đó; Month 2 là ngày 31 đến 60. Tất cả đã có đủ thời gian theo dõi. Mỗi khoảng 30 ngày chỉ hỏi họ có mua lại ít nhất một lần hay không."
  },
  "growth-17": {
    "explanation": {
      "title": "Khách mới có đang che phần khách cũ không mua lại?",
      "text": "Mốc 90 ngày chỉ là quy ước của ví dụ. Cửa hàng cần dựa vào nhịp mua thực tế để chọn mốc phù hợp; không thể dùng cùng một thời hạn cho mọi loại hàng. Khách bị đánh dấu vẫn có thể quay lại về sau.\n\nĐầu kỳ có 200 khách active, nghĩa là có đơn trong 90 ngày gần nhất. Dừa theo riêng nhóm này tới cuối kỳ để biết bao nhiêu người vượt mốc không mua. Khách mới phát sinh trong kỳ không thuộc mẫu số của câu hỏi đó."
    },
    "worked": {
      "title": "Tách khách đầu kỳ khỏi khách mới",
      "text": "Bước 1: trong 200 khách đầu kỳ, 20 người chuyển sang không hoạt động. Customer Churn Rate = 20/200 = 10% theo quy ước 90 ngày.\n\nBước 2: thêm 50 khách mua lần đầu và không có khách cũ quay lại trong kỳ. Active cuối kỳ = 200 - 20 + 50 = 230. Tổng tăng 30 vẫn đi cùng 20 khách cũ ngừng hoạt động.\n\nBước 3: nếu chia 20/230, Dừa đã đưa cả khách mới vào mẫu số. Như vậy báo cáo không còn hỏi giữ được bao nhiêu người trong nhóm đã có từ đầu.\n\nBước 4: xin ngày mua gần nhất, nhóm sản phẩm đã mua và thời điểm vượt mốc của 20 khách. Có thể họ chưa cần mua, có thể trải nghiệm trước không tốt; cần xem phản hồi và lịch sử mua trước khi chọn cách liên hệ lại."
    },
    "pitfall": "Khách quá 90 ngày chưa mua có thể quay lại sau này. Nhãn không hoạt động dùng để theo dõi và chọn việc liên hệ, không phải kết luận mất khách vĩnh viễn.",
    "table": {
      "columns": [
        "Biến động khách",
        "Số lượng"
      ],
      "rows": [
        [
          "Khách active đầu kỳ",
          "200"
        ],
        [
          "Khách đầu kỳ quá 90 ngày không mua",
          "20"
        ],
        [
          "Khách mới còn hoạt động",
          "50"
        ],
        [
          "Khách active cuối kỳ",
          "230"
        ],
        [
          "Churn cohort đầu kỳ",
          "10%"
        ]
      ],
      "caption": "Active: có đơn trong 90 ngày gần nhất. Không có reactivation trong kỳ."
    },
    "conclusion": "“Có 20 trong 200 khách đầu kỳ chuyển sang không hoạt động, tức Customer Churn Rate là 10% theo mốc 90 ngày của cửa hàng. Tổng active tăng lên 230 nhờ khách mới; nhóm cũ vẫn cần được xem riêng.”",
    "tableGuide": "Đầu kỳ có 200 khách active, tức có đơn thanh toán trong 90 ngày gần nhất. Cuối kỳ, 20 người trong nhóm gốc đã quá 90 ngày không mua; có 50 khách mua lần đầu. Không có khách cũ quay lại trong kỳ. Số active cuối kỳ là 200 - 20 + 50 = 230."
  },
  "growth-18": {
    "explanation": {
      "title": "So hai nhóm khi mỗi nhóm đã có cùng thời gian",
      "text": "R1 có thể bắt đầu sớm hơn R2 một tháng. Nếu so tổng mua lại đến hôm nay, R1 đã có nhiều thời gian hơn, nên kết quả không cùng điều kiện. Cần so ở cùng tuổi của mỗi cohort.\n\nPending nghĩa là chưa hết thời gian để đo. Số 0 nghĩa là đã đo đủ nhưng không có ai quay lại. Giữ hai trạng thái này riêng giúp người đọc biết bảng đang thiếu kết quả hay thực sự có kết quả bằng 0."
    },
    "worked": {
      "title": "Đọc bảng R1 và R2",
      "text": "Bước 1: so Month 1. R1 có 40/100 = 40%; R2 có 100/200 = 50%. Chênh lệch là 10 percentage points.\n\nBước 2: nếu muốn nói mức tăng tương đối, tính (50% - 40%)/40% = 25%. Cần nêu rõ đang dùng cách nào, không gọi chung là “tăng 10%”.\n\nBước 3: gộp bằng số người: (40 + 100)/(100 + 200) = 140/300 ≈ 46,67%. Không lấy trung bình (40% + 50%)/2 = 45% vì hai nhóm lớn nhỏ khác nhau.\n\nBước 4: Month 2 của R2 còn pending. R2 có Month 1 cao hơn chưa chứng minh thay đổi onboarding gây ra mức tăng; Dừa còn xem nguồn khách, thời điểm và khác biệt giữa hai đợt."
    },
    "pitfall": "Đừng điền 0 vào cột còn chờ. Khi gộp cohort, cộng số người mua lại rồi chia tổng người của nhóm đủ thời gian, thay vì lấy trung bình các phần trăm.",
    "table": {
      "columns": [
        "Cohort",
        "Eligible Users",
        "Month 1: count / rate",
        "Month 2: count / rate"
      ],
      "rows": [
        [
          "R1",
          "100",
          "40 / 40%",
          "30 / 30%"
        ],
        [
          "R2",
          "200",
          "100 / 50%",
          "Chưa đủ thời gian"
        ]
      ],
      "caption": "So cùng số ngày kể từ đơn đầu, không so theo tháng lịch."
    },
    "conclusion": "“Month 1 của R2 là 50%, cao hơn R1 10 percentage points. Gộp hai nhóm là 46,67%. Month 2 của R2 còn pending; em chưa dùng bảng này để khẳng định thay đổi mới đã cải thiện Retention.”",
    "tableGuide": "R1 và R2 là hai activation cohorts, khác cohort A/B của bài 3 và 23. R1 có 100 người, R2 có 200. Cùng cột Month 1 nghĩa là cùng tuổi sử dụng; R2 chưa đi hết Month 2 nên ô đó chưa có kết quả."
  },
  "growth-19": {
    "explanation": {
      "title": "Từ lỗi điện thoại tới một ý tưởng có thể kiểm tra",
      "text": "Số 120 chỉ cho biết có người đã gặp lỗi. Một số có thể sửa rồi đăng ký thành công, nên chưa thể coi cả 120 là khách bỏ đi vì trường điện thoại. Trước hết phải thử lỗi và xem người dùng xử lý thế nào.\n\nPrimary metric là số chính để đánh giá mục tiêu, ở đây có thể là Sign-up Conversion Rate. Guardrail metrics theo dõi điều không muốn xấu đi, như tài khoản không hợp lệ hoặc đơn đầu giảm. Chỉ thêm đăng ký chưa đủ nếu nhóm đăng ký mới không dùng được."
    },
    "worked": {
      "title": "Kiểm tra lỗi trước khi chọn cách sửa",
      "text": "Bước 1: đọc đúng nhóm gặp lỗi. 120 người từng nhận lỗi không phải một bước bắt buộc nằm giữa bắt đầu nhập và hoàn tất form. Có người trong 120 vẫn nằm trong 300 người hoàn tất.\n\nBước 2: Dừa thử các cách nhập số, xem thông báo lỗi và khả năng sửa. Nếu số hợp lệ bị từ chối, nhóm sửa lỗi đó; không cần giữ lỗi lại cho một nhóm khách chỉ để chạy test.\n\nBước 3: với ý tưởng chưa rõ tác dụng, chẳng hạn thêm ví dụ định dạng, nhóm ghi Hypothesis và lý do. Nếu thông tin điện thoại vẫn cần để liên hệ, chưa nên bỏ trường chỉ để form ngắn hơn.\n\nBước 4: chọn Sign-up Conversion Rate làm kết quả chính, theo dõi thêm tài khoản hợp lệ và mua lần đầu. Ghi cách so và thời hạn trước khi thử để không chỉ chọn metric tăng sau khi có kết quả."
    },
    "pitfall": "“Đổi nút để tăng đăng ký” mới nêu điều muốn đạt. Hypothesis cần nói khách đang vướng gì và vì sao thay đổi có thể giải quyết vướng mắc đó.",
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
    "conclusion": "“Em sẽ kiểm tra các số bị từ chối và thông báo lỗi. Nếu thử cách hướng dẫn mới, nhóm đo cả Sign-up Conversion Rate, tài khoản hợp lệ và mua lần đầu. Tăng đăng ký mà thêm nhiều tài khoản sai thì chưa đạt mục tiêu.”",
    "tableGuide": "1.000 người xem form, 600 bắt đầu nhập và 300 hoàn tất. Có 120 người gặp lỗi điện thoại; một số trong đó có thể sửa rồi vẫn nằm trong nhóm 300 hoàn tất. Vì vậy không xếp cả bốn dòng thành một funnel lồng nhau."
  },
  "growth-20": {
    "explanation": {
      "title": "12% cao hơn 10%, sao vẫn chưa chọn B?",
      "text": "Observed uplift là chênh lệch nhìn thấy trong lần đo. Nếu lấy một nhóm khách khác, kết quả có thể dao động. Confidence Interval thể hiện mức không chắc chắn của ước tính theo phương pháp và giả định đang dùng.\n\nTrong ví dụ này, khoảng của chênh lệch B trừ A đi từ âm tới dương và chứa 0. Dữ liệu chưa đủ để khẳng định B tốt hơn theo cách đánh giá đó. Điều này cũng không chứng minh hai phiên bản giống hệt nhau."
    },
    "worked": {
      "title": "Đọc kết quả Experiment X",
      "text": "Bước 1: tính từ số người được chia nhóm. A: 100/1.000 = 10%; B: 120/1.000 = 12%. Không chỉ giữ người đã bấm hay đã mua để tính lại.\n\nBước 2: observed uplift tuyệt đối = 12% - 10% = 2 percentage points. Uplift tương đối = (12% - 10%)/10% = 20%. Cả hai mô tả cùng chênh lệch nhưng có đơn vị khác nhau.\n\nBước 3: với phép xấp xỉ minh họa, 95% Confidence Interval của chênh lệch khoảng -0,74 đến +4,74 percentage points. Vì còn chứa 0, Dừa chưa chọn B chỉ từ tỷ lệ đang cao hơn. Phần thu gọn bên dưới có cách tính nếu bạn muốn xem kỹ.\n\nBước 4: kiểm tra chia nhóm, tracking và mốc kết thúc đã chốt. Không tự dừng hay kéo dài chỉ để tìm kết quả đẹp. Số 1.000 người mỗi nhóm là dữ liệu của bài, không phải cỡ mẫu chuẩn cho mọi test."
    },
    "pitfall": "Nếu phương pháp đã chốt một lần kết thúc test, không xem mỗi ngày rồi dừng đúng ngày B có vẻ thắng. Muốn xem và dừng nhiều lần cần phương pháp phù hợp với cách làm đó.",
    "table": {
      "columns": [
        "Variant",
        "Assigned Users",
        "Buyers",
        "Conversion Rate"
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
          "+2 percentage points"
        ]
      ],
      "caption": "Ví dụ hai nhóm độc lập; không phải khuyến nghị cỡ mẫu"
    },
    "conclusion": "“B cao hơn 2 percentage points trong dữ liệu quan sát. Nhưng 95% Confidence Interval còn chứa 0, nên chưa đủ cơ sở chọn B theo cách đánh giá này. Em sẽ kiểm tra chất lượng test và đọc kết quả theo kế hoạch đã chốt.”",
    "tableGuide": "A và B là hai phiên bản của Experiment X. Mỗi nhóm có 1.000 người được chia ngẫu nhiên từ đầu; Buyers là người mua trong thời gian theo dõi. Giữ cả người không bấm và không mua trong mẫu số.",
    "deepDive": {
      "title": "Đọc thêm: cách tính Confidence Interval trong ví dụ",
      "text": "Ví dụ dùng normal approximation cho chênh lệch hai tỷ lệ của hai nhóm độc lập. Với pA = 0,10; pB = 0,12; nA = nB = 1.000, standard error = căn(0,10 × 0,90 / 1.000 + 0,12 × 0,88 / 1.000) ≈ 0,01399, tức khoảng 1,40 percentage points.\n\n95% Confidence Interval xấp xỉ = (pB - pA) ± 1,96 × standard error, tương đương 2 ± 1,96 × 1,40 percentage points, ra khoảng -0,74 đến +4,74. Interval chứa 0 nên chưa đủ cơ sở chọn B theo phép đánh giá này.\n\nConfidence Interval không nói rằng có 95% xác suất một effect cố định nằm trong interval đã tính. Cách diễn giải dựa trên tính chất của phương pháp qua nhiều lần lấy mẫu. Khi làm experiment thật, cần chọn phương pháp và stopping rule từ trước, kiểm tra giả định và các vấn đề của test; không chỉ sao chép công thức này."
    }
  },
  "growth-21": {
    "explanation": {
      "title": "Tỷ lệ mua tăng nhưng bình quân thu về ít hơn",
      "text": "Điều kiện một order mỗi Buyer rất quan trọng. Nếu có người mua nhiều đơn, phải tính thêm Orders Per Buyer hoặc lấy tổng Revenue chia trực tiếp số người được phân vào nhóm. Không áp công thức rút gọn cho mọi bảng.\n\nƯu đãi có thể giúp thêm người mua nhưng khiến mỗi đơn nhỏ hơn. Dừa cần nhìn số tiền trên cả nhóm, rồi xem giá vốn, chi phí ưu đãi và hoàn trả. Cũng như tỷ lệ mua, kết quả tiền từ một test còn có độ không chắc chắn cần đánh giá."
    },
    "worked": {
      "title": "Tính số tiền trên cả nhóm",
      "text": "Bước 1: đọc A trên 100 người giả định. Khoảng 10 người mua, mỗi người một order 200.000 đồng. Tiền bình quân trên cả 100 người = 10% × 200.000 = 20.000 đồng.\n\nBước 2: dùng cùng cách tính cho B: 11% × 170.000 = 18.700 đồng mỗi người được phân nhóm. Thêm người mua nhưng tổng tiền chia cho cả nhóm thấp hơn.\n\nBước 3: mức thay đổi Revenue Per User = (18.700 - 20.000)/20.000 = -6,5%. Đây là kết quả quan sát của Experiment Y, không ghép với Experiment X có rates 10% và 12%.\n\nBước 4: Dừa kiểm tra orders, chi phí ưu đãi, hoàn trả và mức dao động của kết quả theo kế hoạch test. Chưa đủ dữ liệu chi phí để nói phần tiền còn lại tăng hay giảm, cũng chưa chọn áp dụng rộng chỉ vì Conversion Rate tăng."
    },
    "pitfall": "Chia test ra thật nhiều nhóm rồi chỉ lấy nhóm có số đẹp dễ chọn trúng dao động tình cờ. Nói rõ phần nào đã định phân tích từ trước, phần nào mới là gợi ý để tìm hiểu tiếp.",
    "table": {
      "columns": [
        "Chỉ số giả lập",
        "A",
        "B"
      ],
      "rows": [
        [
          "Buyer Conversion Rate",
          "10%",
          "11%"
        ],
        [
          "AOV (đồng)",
          "200000",
          "170000"
        ],
        [
          "Revenue Per Assigned User (đồng)",
          "20000",
          "18700"
        ]
      ],
      "caption": "Ví dụ riêng về đánh đổi giữa tỷ lệ mua và giá trị đơn"
    },
    "conclusion": "“B có Conversion Rate cao hơn nhưng Revenue Per User quan sát thấp hơn 6,5%. Em chưa đề nghị áp dụng rộng chỉ từ tỷ lệ mua. Nhóm cần xem chi phí, hoàn trả và độ không chắc chắn của kết quả tiền.”",
    "tableGuide": "Đây là Experiment Y về ưu đãi, không phải Experiment X ở bài 20. Bảng giả sử mỗi Buyer tạo đúng một order trong window, vì vậy mới dùng Conversion Rate × AOV để tính Revenue Per Assigned User."
  },
  "growth-22": {
    "explanation": {
      "title": "Quay lại báo cáo đầu khóa, giờ kiểm tra từ đâu?",
      "text": "Có thêm số người vào giỏ, Dừa tách được hai đoạn: xem → thêm giỏ và giỏ → mua. Nếu cả hai cùng giảm, chưa thể quy toàn bộ cho một nút thanh toán hoặc một quảng cáo. Cần xem nơi nào thay đổi và dữ liệu có được ghi như cũ không.\n\nDùng rate cũ với số người mới tạo ra một scenario để so. Phần chênh giúp đặt câu hỏi “vì sao không đạt mức này?”, không phải số khách đã xác nhận bị mất do một lỗi."
    },
    "worked": {
      "title": "Tách báo cáo thành việc cần kiểm tra",
      "text": "Bước 1: nhắc lại tổng. Kỳ A: 500/10.000 = 5%; kỳ B: 450/15.000 = 3%. Người ghé tăng nhưng tỷ lệ mua giảm.\n\nBước 2: tách đoạn đầu: 2.000/10.000 = 20%, kỳ sau 2.100/15.000 = 14%. Đoạn từ giỏ tới mua cũng giảm: 500/2.000 = 25%, kỳ sau 450/2.100 ≈ 21,43%.\n\nBước 3: tính thử nếu B giữ rate chung 5% của A: 15.000 × 5% = 750 Buyers, cao hơn thực tế 300. Giữ rate vào giỏ mới 14% và rate mua cũ 25% thì được 525. Các phần chênh 225 và 75 phụ thuộc thứ tự thay rate, chưa chỉ ra mỗi bước gây mất bao nhiêu khách.\n\nBước 4: Dừa nhờ kỹ sư đối chiếu event và thử luồng mua, xin marketing bảng Users/Buyers theo nguồn rồi chia thêm theo thiết bị. Tìm nhóm thay đổi rõ nhất sẽ giúp chọn nơi quan sát thực tế, thay vì sửa cả website theo bảng tổng."
    },
    "pitfall": "Tổng traffic tăng không có nghĩa nguồn nào cũng tốt hơn. Một nguồn mới có thể tăng mạnh trong khi nguồn cũ giảm; bảng tổng sẽ che chuyện đó.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "Kỳ 1",
        "Kỳ 2"
      ],
      "rows": [
        [
          "Viewers",
          "10000",
          "15000"
        ],
        [
          "Add to cart",
          "2000",
          "2100"
        ],
        [
          "Buyers",
          "500",
          "450"
        ],
        [
          "View → Add to cart",
          "20%",
          "14%"
        ],
        [
          "Add to cart → Purchase",
          "25%",
          "21,43%"
        ],
        [
          "Overall Conversion Rate",
          "5%",
          "3%"
        ]
      ],
      "caption": "Funnel website theo người, cùng window và thứ tự"
    },
    "conclusion": "“Tỷ lệ từ xem tới thêm giỏ và từ giỏ tới mua đều giảm. Em sẽ xác nhận tracking, tách nguồn khách và thiết bị rồi thử luồng mua ở nhóm có thay đổi lớn. Chưa đủ dữ liệu để kết luận checkout hay quảng cáo gây ra toàn bộ mức giảm.”",
    "tableGuide": "Đây là đúng hai kỳ A/B ở bài 1, nay có thêm số người thêm giỏ. Các dòng counts thuộc cùng website report và cùng window; những dòng phần trăm được tính từ counts, không phải một nguồn dữ liệu khác."
  },
  "growth-23": {
    "explanation": {
      "title": "Đăng ký nhiều hơn, vì sao người mua lại ít đi?",
      "text": "Cohort A và B đều đã đủ thời gian theo dõi. A là nhóm từng dùng ở bài 3. Khi thêm 500 đăng ký mà số người mua lần đầu không tăng, Dừa cần tìm hiểu người mới thêm vào có khác trước không và họ dừng ở đâu.\n\nHai cohort không được chia ngẫu nhiên như A/B test. Nguồn khách, thời điểm và trải nghiệm có thể khác nhau. So bảng giúp tìm câu hỏi cần kiểm tra, chưa chứng minh một thay đổi cụ thể gây ra toàn bộ chênh lệch."
    },
    "worked": {
      "title": "Theo từ đăng ký tới mua lại",
      "text": "Bước 1: tính Activation. A: 600/1.000 = 60%; B: 600/1.500 = 40%. B có thêm 500 đăng ký, nhưng số người mua lần đầu vẫn là 600.\n\nBước 2: tính Retention trong nhóm đã mua lần đầu. A: 240/600 = 40%; B: 180/600 = 30%. Mẫu số lúc này là 600, không phải tổng đăng ký.\n\nBước 3: đọc từ đầu tới cuối. A: 240/1.000 = 24%; B: 180/1.500 = 12%. Repeat buyers giảm từ 240 còn 180, tức giảm 25%, trong khi đăng ký tăng 50%.\n\nBước 4: tách các tỷ lệ trên theo nguồn và thiết bị. Với nơi giảm rõ, xem riêng khách chưa thanh toán đơn đầu và khách đã mua nhưng không quay lại; nối với feedback, lỗi và lịch sử mua để chọn việc cần làm."
    },
    "pitfall": "180/1.500 = 12% là tỷ lệ cả chuỗi trên đăng ký. Retention trong nhóm đã mua lần đầu phải dùng 180/600 = 30%; hai số trả lời hai câu khác nhau.",
    "table": {
      "columns": [
        "Event / metric",
        "Cohort A",
        "Cohort B"
      ],
      "rows": [
        [
          "Sign-ups",
          "1000",
          "1500"
        ],
        [
          "Activated users",
          "600",
          "600"
        ],
        [
          "Repeat buyers",
          "240",
          "180"
        ],
        [
          "Activation Rate",
          "60%",
          "40%"
        ],
        [
          "Retention sau activation",
          "40%",
          "30%"
        ],
        [
          "Returned / Sign-ups",
          "24%",
          "12%"
        ]
      ],
      "caption": "Mọi người đã đủ thời gian theo dõi cả hai window"
    },
    "conclusion": "“B có thêm đăng ký nhưng vẫn chỉ 600 người mua lần đầu, bằng A; người mua lại giảm từ 240 còn 180. Em sẽ tách theo nguồn khách và thiết bị để tìm nơi thay đổi, rồi xem phản hồi và luồng mua ở nhóm đó.”",
    "tableGuide": "A là cohort onboarding từng dùng ở bài 3: 1.000 sign-ups, 600 activated users. B có 1.500 sign-ups và cũng 600 activated users. Hai nhóm đã đủ thời gian cho cả Activation và Retention; repeat buyers chỉ nằm trong nhóm đã Activation. Retention trong bảng là có ít nhất một đơn tiếp theo trong 30 ngày sau đơn đầu, không tính chính đơn đầu."
  },
  "growth-24": {
    "explanation": {
      "title": "Doanh thu tăng, phần tiền còn lại thì sao?",
      "text": "Phạm vi phải rõ ngay từ đầu: số tiền Revenue, giá vốn và marketing cần thuộc cùng kỳ và được ghi nhận nhất quán. Nếu bỏ hoặc thêm một khoản chi giữa hai kỳ, phần chênh không còn so trực tiếp được.\n\nBáo cáo cuối cùng cần giúp sếp quyết định chuyện ngân sách. Dừa nêu điều đã thấy, phần chưa biết và ai sẽ cung cấp dữ liệu gì để xử lý phần đó. Câu “cần thêm dữ liệu” chỉ hữu ích khi người nhận biết phải làm gì tiếp."
    },
    "worked": {
      "title": "Ghép doanh thu với chi phí",
      "text": "Bước 1: kiểm tra Revenue từ orders và AOV. A: 1.200 × 250.000 = 300 triệu. B: 1.500 × 220.000 = 330 triệu, tăng 30 triệu, tương đương 10%.\n\nBước 2: trừ đúng hai khoản chi. A: 300 - 180 - 40 = 80 triệu. B: 330 - 198 - 70 = 62 triệu. Hai khoản chi tăng tổng 48 triệu trong khi Revenue thêm 30 triệu, nên Contribution giảm 18 triệu.\n\nBước 3: Buyers chưa tách khách mua lần đầu. Dừa không lấy marketing chia tổng Buyers rồi gọi là CAC. Phần còn lại cũng chưa gọi là net profit vì còn các chi phí chưa tính.\n\nBước 4: marketing và finance tách chi phí cùng khách mua lần đầu theo nguồn; nhóm sản phẩm theo dõi mua lại và hoàn trả. Dừa ghép kết quả để so khoản tiền bỏ thêm với giá trị khách mang lại, rồi đề xuất mức thử và ngày xem lại ngân sách."
    },
    "pitfall": "Chi marketing tăng chưa đủ chứng minh lãng phí. Khách mới có thể mua lại về sau, nhưng phải theo dõi để kiểm tra; không cộng phần tiền chưa thu vào kết quả hiện tại.",
    "table": {
      "columns": [
        "Chỉ tiêu",
        "A",
        "B"
      ],
      "rows": [
        [
          "Buyers",
          "1000",
          "1200"
        ],
        [
          "Orders",
          "1200",
          "1500"
        ],
        [
          "Orders Per Buyer",
          "1,2",
          "1,25"
        ],
        [
          "AOV (đồng)",
          "250000",
          "220000"
        ],
        [
          "Revenue (triệu)",
          "300",
          "330"
        ],
        [
          "Cost of revenue (triệu)",
          "180",
          "198"
        ],
        [
          "Marketing (triệu)",
          "40",
          "70"
        ],
        [
          "Contribution (triệu)",
          "80",
          "62"
        ]
      ],
      "caption": "Contribution = doanh thu thuần − cost of revenue − marketing trong phạm vi"
    },
    "conclusion": "“Revenue tăng 10%, nhưng Contribution sau giá vốn và marketing giảm từ 80 còn 62 triệu. Em đề nghị tách chi phí và khách mua lần đầu theo nguồn, theo dõi mua lại và hoàn trả, rồi xem một phương án tăng chi có giới hạn. Đây chưa phải net profit vì còn các chi phí khác.”",
    "tableGuide": "Buyers đếm người mua; Orders đếm giao dịch. AOV là tiền bình quân mỗi order, nên Orders × AOV ra Revenue. Hai khoản chi bên dưới là giá vốn và marketing; trừ chúng chưa ra net profit."
  }
}
