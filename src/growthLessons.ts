import {growthJourney} from './growthJourney'
const growthBaseLessons = [
  {
    "id": "growth-01",
    "title": "Growth Analytics: traffic tăng có phải đang tăng trưởng?",
    "category": "1. Growth Analytics và công việc thực tế",
    "intro": "Trong buổi họp đầu tuần, sếp Dưa nhìn báo cáo rồi nói: “Lượt truy cập tăng 50% đấy. Hay tháng tới mình tăng thêm tiền quảng cáo?” Dừa phụ trách phân tích dữ liệu cho website bán đồ gia dụng của công ty. Nhìn xuống dòng bên dưới, Dừa thấy số người mua lại giảm từ 500 còn 450, dù số người ghé website tăng từ 10.000 lên 15.000. Người ghé đông hơn, nhưng người mua ít đi. Trước khi bàn chuyện chi thêm tiền, Dừa muốn biết chuyện gì đang xảy ra.",
    "sections": [
      {
        "title": "Người ghé đông hơn, cửa hàng đã bán tốt hơn chưa?",
        "text": "Growth Analytics dùng dữ liệu để tìm cách giúp việc kinh doanh tăng trưởng. Với cửa hàng này, câu hỏi trước mắt rất cụ thể: thêm người ghé website có đem lại thêm người mua không?"
      },
      {
        "title": "Bảng đang xem",
        "text": "Bảng dưới so hai kỳ báo cáo website dài bằng nhau, gọi là A và B. Bài 22 sẽ dùng lại đúng hai kỳ này, có thêm số người vào giỏ."
      }
    ],
    "goals": [
      "Nhìn Users và Buyers để nhận ra điều cần kiểm tra.",
      "Phân biệt số người mua với tỷ lệ người mua."
    ]
  },
  {
    "id": "growth-02",
    "title": "Growth Analyst và Data Analyst: làm gì, bàn giao gì?",
    "category": "1. Growth Analytics và công việc thực tế",
    "intro": "Sau buổi họp, Dừa ngồi lại với một đồng nghiệp Data Analyst và nhóm marketing. Mỗi người hiểu yêu cầu “tìm lý do người mua giảm” một kiểu: người định kiểm tra đơn hàng, người muốn xem quảng cáo, người đã nghĩ tới sửa website. Sếp Dưa hỏi: “Vậy cuối tuần anh sẽ nhận được gì?” Câu hỏi khiến cả nhóm phải nói rõ công việc của mình, thay vì chỉ chia theo chức danh.",
    "sections": [
      {
        "title": "Chia việc thế nào để cuối tuần ghép được báo cáo?",
        "text": "Data Analyst và Growth Analyst đều có thể kiểm tra số liệu, tìm chỗ thay đổi và đề xuất việc làm tiếp. Growth Analyst thường tập trung vào bài toán thu hút khách, mua lần đầu, mua lại hoặc doanh thu. Trong dự án này, hai người cần phối hợp chứ không chia cứng theo chức danh."
      },
      {
        "title": "Bảng đang xem",
        "text": "Nhóm cần chia việc để kiểm tra báo cáo website ở bài 1. Bảng dưới ghi công việc và thứ cần bàn giao, không phải mô tả cứng của từng chức danh."
      }
    ],
    "goals": [
      "Nói rõ Data Analyst và Growth Analyst cùng làm gì trong dự án.",
      "Nêu được thứ cần bàn giao sau mỗi phần việc."
    ]
  },
  {
    "id": "growth-03",
    "title": "Activation: đăng ký rồi đã nhận được giá trị chưa?",
    "category": "1. Growth Analytics và công việc thực tế",
    "intro": "“Tuần này có thêm 1.000 tài khoản”, nhóm marketing báo. Sếp Dưa mừng vì nghĩ cửa hàng có thêm 1.000 khách. Dừa mở tiếp dữ liệu: 800 người đã bắt đầu checkout, nhưng chỉ 600 người thanh toán đơn đầu trong vòng 7 ngày sau đăng ký. Dừa gọi nhóm 1.000 tài khoản này là cohort A và giữ lại để theo dõi về sau. Trước mắt, cần phân biệt ai mới tạo tài khoản và ai đã mua lần đầu.",
    "sections": [
      {
        "title": "Tạo tài khoản và mua lần đầu khác nhau ở đâu?",
        "text": "Activation là mốc nhóm chọn để nhận biết người mới đã bắt đầu dùng sản phẩm theo cách có ý nghĩa. Với ví dụ cửa hàng này, mốc đó là thanh toán đơn đầu tiên trong 7 ngày sau đăng ký. Đây là lựa chọn của tình huống, không phải định nghĩa dùng chung cho mọi sản phẩm."
      },
      {
        "title": "Bảng đang xem",
        "text": "Cohort A gồm 1.000 tài khoản đăng ký trong cùng một đợt. Mỗi người được theo dõi 7 ngày sau đăng ký. Nhóm này sẽ xuất hiện lại ở bài 23."
      }
    ],
    "goals": [
      "Phân biệt đăng ký, bắt đầu checkout và Activation.",
      "Tính Activation Rate với nhóm người và thời hạn rõ ràng."
    ]
  },
  {
    "id": "growth-04",
    "title": "Growth Rate: thêm khách có chắc thêm revenue?",
    "category": "2. Metrics và KPI",
    "intro": "“Tháng này có 1.200 người mua, tháng trước chỉ có 1.000. Sao Revenue lại thấp hơn?” Sếp Dưa hỏi khi xem báo cáo bán hàng. Dừa kiểm tra số tiền bình quân mỗi người: từ 100.000 đồng xuống còn 80.000 đồng. Đơn hàng có thể nhỏ hơn, khách mua ít lần hơn hoặc ưu đãi nhiều hơn. Dừa tính lại tổng tiền trước rồi mới tìm lý do.",
    "sections": [
      {
        "title": "Thêm người mua nhưng tổng tiền vẫn giảm",
        "text": "Growth Rate cho biết một con số tăng hoặc giảm bao nhiêu so với kỳ gốc: (giá trị mới - giá trị cũ)/giá trị cũ. Hai kỳ phải dài bằng nhau và dùng cùng cách ghi nhận. Kỳ gốc bằng 0 thì không dùng được phép chia này."
      },
      {
        "title": "Bảng đang xem",
        "text": "Đây là báo cáo bán hàng của hai kỳ dài bằng nhau. Số người mua trong bảng là toàn bộ Buyers của mỗi kỳ, không phải cohort A ở bài 3."
      }
    ],
    "goals": [
      "Tính Growth Rate của hai kỳ so được với nhau.",
      "Giải thích vì sao thêm người mua mà Revenue vẫn giảm."
    ]
  },
  {
    "id": "growth-05",
    "title": "Metric và KPI: chốt cách tính trước khi giao mục tiêu",
    "category": "2. Metrics và KPI",
    "intro": "Nhóm chọn Activation Rate trong 7 ngày làm KPI. Đến ngày báo cáo, file có 100 tài khoản mới và 32 người đã mua lần đầu. Một bạn tính ngay: “32% nhé.” Dừa nhìn cột ngày đăng ký và nhận ra 20 tài khoản mới tạo hôm qua. Họ vẫn còn gần cả tuần để mua. Nếu chốt luôn trên 100 người, nhóm đang tính cả những người chưa hết thời hạn.",
    "sections": [
      {
        "title": "Ai đã có đủ 7 ngày để tính KPI?",
        "text": "Metric là một đại lượng nhóm theo dõi, như số người mua hoặc Activation Rate. Khi chọn một metric để đánh giá mục tiêu và giao mức cần đạt trong một thời hạn, nhóm đang dùng nó làm KPI. Ví dụ: đạt Activation Rate 40% cho đợt đăng ký này."
      },
      {
        "title": "Bảng đang xem",
        "text": "Đợt đăng ký này có 100 tài khoản. Tại ngày làm báo cáo, 80 tài khoản đã có đủ 7 ngày theo dõi; 20 tài khoản vẫn còn thời gian."
      }
    ],
    "goals": [
      "Phân biệt một metric theo dõi với KPI được giao mục tiêu.",
      "Chọn đúng nhóm đủ thời gian khi tính tỷ lệ."
    ]
  },
  {
    "id": "growth-06",
    "title": "CAC, cost per order và ROAS: mỗi số trả lời một câu hỏi",
    "category": "2. Metrics và KPI",
    "intro": "Marketing báo một campaign tốn khoảng 143.000 đồng cho mỗi order. Finance lại đưa con số 250.000 đồng cho mỗi khách mới. Sếp Dưa tưởng hai bên tính sai. Dừa xin bảng gốc: 20 triệu tiền quảng cáo, 5 triệu làm nội dung, 100 khách mua lần đầu và 140 orders. Hai bên đang chia cho hai thứ khác nhau, lại chưa tính cùng các khoản chi.",
    "sections": [
      {
        "title": "Chi phí cho một khách hay cho một order?",
        "text": "CAC là chi phí để có một khách mới mua hàng. Cost per order tính chi phí trên số orders. ROAS lấy Revenue được ghi cho quảng cáo chia ad spend. Trước khi tính, Dừa phải biết từng số đang đếm gì và gồm khoản chi nào."
      },
      {
        "title": "Bảng đang xem",
        "text": "Các khoản chi và giao dịch dưới đây thuộc cùng một campaign. “Khách mới” là người mua lần đầu; một người có thể tạo nhiều orders."
      }
    ],
    "goals": [
      "Tính CAC, cost per order và ROAS từ cùng một bảng.",
      "Ghi rõ khoản chi và số người hoặc orders trong phép tính."
    ]
  },
  {
    "id": "growth-07",
    "title": "Customer Journey và Attribution: đừng chỉ nhìn lần click cuối",
    "category": "3. Customer Journey, Funnel và AARRR",
    "intro": "Một khách kể: chị biết cửa hàng qua video, lên mạng đọc review rồi vài ngày sau mới bấm email để đặt hàng. Trong báo cáo, order ấy được ghi cho email. “Video không ra đơn thì cắt bớt nhé?”, sếp Dưa hỏi. Dừa thấy cần phân biệt cách hệ thống ghi nhận với những gì đã khiến khách quyết định mua.",
    "sections": [
      {
        "title": "Ghi order cho email có nghĩa email tạo ra order không?",
        "text": "Customer Journey mô tả những lần khách tiếp xúc với cửa hàng trước, trong và sau khi mua. Một lần tiếp xúc được gọi là touchpoint, chẳng hạn xem video, đọc review hay bấm email."
      },
      {
        "title": "Bảng đang xem",
        "text": "Bảng kể lại các lần tiếp xúc của một khách trước lúc mua. Các dòng nêu điều muốn tìm hiểu, chưa phải kết luận khách đã nghĩ gì."
      }
    ],
    "goals": [
      "Theo được một Customer Journey có nhiều touchpoints.",
      "Phân biệt attribution với việc chứng minh tác động của một channel."
    ]
  },
  {
    "id": "growth-08",
    "title": "Funnel: đếm cùng một nhóm qua các bước",
    "category": "3. Customer Journey, Funnel và AARRR",
    "intro": "Dừa cùng kỹ sư lấy thử một nhóm 1.000 người đã xem sản phẩm. Trong 7 ngày, 200 người thêm hàng vào giỏ; trong nhóm đó, 100 người mua. Sếp Dưa nhìn bảng và hỏi: “Vậy tỷ lệ mua là 50% hay 10%?” Cả hai số đều tính được, nhưng mỗi số đang bắt đầu từ một nhóm khác nhau.",
    "sections": [
      {
        "title": "Vì sao cùng một bảng lại có tỷ lệ 50% và 10%?",
        "text": "Funnel đếm người đi qua một chuỗi hành động. Step Conversion Rate tính từ một bước sang bước kế tiếp; Overall Conversion Rate tính từ đầu tới cuối. Điều quan trọng là nêu rõ đang bắt đầu từ nhóm nào."
      },
      {
        "title": "Bảng đang xem",
        "text": "Nhóm lấy riêng 1.000 người xem sản phẩm và theo dõi 7 ngày. Đây là ví dụ tập đọc funnel, không phải số toàn website trong báo cáo đầu khóa."
      }
    ],
    "goals": [
      "Tính Step Conversion Rate và Overall Conversion Rate.",
      "Nêu điều kiện để đọc các bước như cùng một funnel."
    ]
  },
  {
    "id": "growth-09",
    "title": "AARRR: nhìn đủ vòng đời thay vì chỉ nhìn acquisition",
    "category": "3. Customer Journey, Funnel và AARRR",
    "intro": "Dừa rà lại dashboard: có tiền quảng cáo, người mới và đơn hàng, nhưng gần như không có gì về khách sau lần mua đầu. Khách hài lòng rồi quay lại, hay mua một lần rồi thôi, cả nhóm chưa trả lời được. Dừa thử xếp các câu hỏi vào AARRR để xem đang thiếu thông tin ở đâu. Không cần thêm thật nhiều chỉ số; cần biết mỗi chỉ số sẽ giúp trả lời câu hỏi nào.",
    "sections": [
      {
        "title": "Dashboard chưa theo dõi điều gì sau lần mua đầu?",
        "text": "AARRR gợi năm nhóm câu hỏi: Acquisition (khách tới từ đâu), Activation (đã bắt đầu dùng có ý nghĩa chưa), Retention (có quay lại không), Referral (có giới thiệu người khác không) và Revenue (tạo ra bao nhiêu doanh thu). Nhóm dùng nó để rà câu hỏi còn bỏ ngỏ."
      },
      {
        "title": "Bảng đang xem",
        "text": "Bảng dưới gắn AARRR với các câu hỏi của cửa hàng. Mỗi dòng là một phần cần theo dõi, không phải một nhóm người để cộng thành tổng."
      }
    ],
    "goals": [
      "Dùng AARRR để tìm câu hỏi còn thiếu trên dashboard.",
      "Gắn mỗi phần với một hành vi có thể theo dõi ở cửa hàng."
    ]
  },
  {
    "id": "growth-10",
    "title": "Acquisition: đông New Users chưa chắc đúng người",
    "category": "4. Acquisition và đơn vị đếm",
    "intro": "“Nguồn A tốt nhất tuần này”, một bạn marketing nói. A mang về 1.000 New Users, còn B chỉ có 300. Dừa nhìn thêm cột người mua: A có 20, B có 30. Nguồn ít người hơn lại có nhiều người mua hơn. Trước khi đánh giá A tốt hơn B, cả nhóm cần đặt hai cột cạnh nhau.",
    "sections": [
      {
        "title": "Ít người tới hơn nhưng nhiều người mua hơn",
        "text": "Acquisition nói về việc thu hút người mới. Source cho biết họ tới từ nguồn nào theo cách ghi nhận của hệ thống. Khi đánh giá một source, Dừa đọc cả số người mới lẫn kết quả họ tạo ra, thay vì chỉ xếp hạng theo traffic."
      },
      {
        "title": "Bảng đang xem",
        "text": "Nguồn A và B cùng đếm New Users và số người mua trong 7 ngày từ lần ghé đầu. Chưa có chi phí; bài 12 sẽ bổ sung cho đúng hai nguồn này."
      }
    ],
    "goals": [
      "So nguồn khách bằng cả số người đến và số người mua.",
      "Nêu thông tin còn thiếu trước khi chọn ngân sách."
    ]
  },
  {
    "id": "growth-11",
    "title": "Users, Sessions, Page views: đừng ghép nhầm đơn vị",
    "category": "4. Acquisition và đơn vị đếm",
    "intro": "Sếp Dưa mở hai file rồi hỏi: “Bên này có 150 lượt ghé, sao bên kia chỉ có 100 người? Mất dữ liệu à?” Dừa nhìn tên cột: một bên là Sessions, một bên là Users. Một người có thể ghé website buổi sáng, quay lại buổi tối và xem nhiều trang mỗi lần. Các số khác nhau chưa có nghĩa là một file bị thiếu.",
    "sections": [
      {
        "title": "Một người có thể tạo bao nhiêu lượt ghé?",
        "text": "Users đếm người theo cách hệ thống nhận diện. Sessions đếm các phiên truy cập. Page views đếm lượt xem trang. Một người có thể tạo nhiều Sessions, và mỗi Session có nhiều Page views."
      },
      {
        "title": "Bảng đang xem",
        "text": "Bảng này nhìn hoạt động truy cập trong cùng một kỳ bằng bốn cách đếm. Chúng mô tả cùng website, nhưng không cộng với nhau để tính số khách."
      }
    ],
    "goals": [
      "Phân biệt Users, Sessions, Page views và New Users.",
      "Tính bình quân mà không cộng lẫn các đơn vị."
    ]
  },
  {
    "id": "growth-12",
    "title": "Acquisition efficiency: CAC thấp có scale được không?",
    "category": "4. Acquisition và đơn vị đếm",
    "intro": "Marketing gửi thêm chi phí cho hai nguồn ở bài 10: A chi 10 triệu để có 20 khách mua lần đầu; B chi 6 triệu để có 30 khách. “Thế chuyển hết sang B đi”, sếp Dưa nói. Dừa đồng ý B đáng thử thêm, nhưng chưa biết khi tăng chi thì còn giữ được mức chi phí hiện tại không.",
    "sections": [
      {
        "title": "Nếu tăng chi, CAC có giữ nguyên không?",
        "text": "CAC = chi phí thu hút khách mới/số khách mua lần đầu trong phạm vi đã chọn. Để so hai nguồn, nhóm cần dùng cùng loại chi phí, cùng định nghĩa khách mới và cách gán nguồn nhất quán."
      },
      {
        "title": "Bảng đang xem",
        "text": "Giữ nguyên hai nguồn ở bài 10: A có 20 khách mua lần đầu, B có 30. Bảng mới thêm chi phí theo nguồn để tính CAC trên cùng nhóm khách."
      }
    ],
    "goals": [
      "Tính CAC của hai nguồn theo cùng phạm vi chi phí.",
      "Đề xuất một cách tăng thử có giới hạn và ngày xem lại."
    ]
  },
  {
    "id": "growth-13",
    "title": "Conversion Rate: đếm người mua hay đếm orders?",
    "category": "5. Conversion và prioritization",
    "intro": "Dashboard ghi Conversion Rate là 12%: có 120 orders từ 1.000 Users. Dừa mở file orders ra đối chiếu thì chỉ thấy 80 mã người mua khác nhau. Một số người đã đặt nhiều đơn. Nếu câu hỏi là “bao nhiêu phần trăm người ghé đã mua”, 120 chưa phải con số để đặt lên tử số.",
    "sections": [
      {
        "title": "Một người đặt ba đơn thì tính thế nào?",
        "text": "Buyer Conversion Rate hỏi có bao nhiêu người đã mua trong nhóm đang xét, nên cần đếm mã người mua duy nhất. Orders/User hỏi bình quân có bao nhiêu orders trên mỗi User. Hai phép chia không thay nhau được."
      },
      {
        "title": "Bảng đang xem",
        "text": "Trong 1.000 New Users được theo dõi 7 ngày, có 80 người mua và 120 orders. Bảng còn ghi số người đã bắt đầu checkout để thấy một bước ở giữa."
      }
    ],
    "goals": [
      "Đếm Buyers riêng với orders để tính đúng Conversion Rate.",
      "Giải thích đơn vị của Orders/User."
    ]
  },
  {
    "id": "growth-14",
    "title": "Funnel analysis: khoanh vùng trước khi tìm nguyên nhân",
    "category": "5. Conversion và prioritization",
    "intro": "“Khách bỏ ở đâu?”, sếp Dưa hỏi. Chỉ có số người xem và người mua thì Dừa chưa trả lời được. Kỹ sư gửi thêm dữ liệu của một nhóm 1.000 người: 200 thêm giỏ, 120 bắt đầu checkout và 90 mua. Giờ Dừa có thể nhìn từng đoạn thay vì coi tất cả người chưa mua là một nhóm giống nhau.",
    "sections": [
      {
        "title": "Tìm đoạn khách dừng trước khi đoán lý do",
        "text": "Funnel chi tiết thêm các bước giữa xem sản phẩm và mua: Add to cart, Begin checkout rồi Purchase. Nó giúp khoanh đoạn cần tìm hiểu, chứ không tự nói được nguyên nhân khách dừng."
      },
      {
        "title": "Bảng đang xem",
        "text": "Đây là nhóm khác với bài 13: 1.000 người xem sản phẩm, 200 thêm giỏ, 120 bắt đầu checkout và 90 mua trong 7 ngày. Bài 15 dùng tiếp nhóm này."
      }
    ],
    "goals": [
      "Đọc nơi khách dừng trong một funnel chi tiết.",
      "Chọn việc kiểm tra dữ liệu và luồng mua trước khi sửa."
    ]
  },
  {
    "id": "growth-15",
    "title": "Drop-off và prioritization: sửa chỗ nào trước?",
    "category": "5. Conversion và prioritization",
    "intro": "Nhóm đang tranh luận nên sửa bước nào. “800 người xem mà không thêm giỏ, sửa chỗ đó trước”, một bạn nói. Kỹ sư lại thấy bước thanh toán cuối có thể cải thiện nhanh hơn. Dừa lấy bảng ở bài 14 ra tính thử. Tăng một bước có thể giúp bao nhiêu người đi tới lúc mua? Và để có mức tăng ấy, nhóm phải bỏ bao nhiêu công?",
    "sections": [
      {
        "title": "So hai việc sửa bằng kết quả có thể mang lại",
        "text": "Drop-off là phần người không đi tiếp giữa hai bước trong funnel. Khi chọn việc cải thiện, nhóm cần cân nhắc số người có thể đi tới mua, công sức, chi phí và rủi ro. Không chỉ chọn theo đoạn mất nhiều người nhất."
      },
      {
        "title": "Bảng đang xem",
        "text": "Hai phương án đều tính từ funnel ở bài 14. Mỗi phương án chỉ đổi một tỷ lệ và tạm giữ các tỷ lệ còn lại như cũ để tính thử."
      }
    ],
    "goals": [
      "Tính thử số người mua thêm theo hai phương án.",
      "So kết quả kỳ vọng với công sức, chi phí và rủi ro."
    ]
  },
  {
    "id": "growth-16",
    "title": "Retention: người đã activation có quay lại mua không?",
    "category": "6. Retention, Churn và Cohort",
    "intro": "Marketing muốn gửi email để kéo khách quay lại. Một bạn đề nghị dùng lượt mở email để đánh giá; sếp Dưa lại muốn biết có thêm người mua lần nữa không. Dừa lấy 100 khách đã thanh toán đơn đầu làm nhóm theo dõi. Trong 30 ngày tiếp theo, 40 người mua lại; từ ngày 31 đến 60, có 30 người mua. Hai con số này gần với điều sếp đang hỏi hơn lượt mở email.",
    "sections": [
      {
        "title": "Khách có mua lần nữa sau đơn đầu không?",
        "text": "Retention theo dõi một nhóm người có quay lại thực hiện hành vi đã chọn hay không. Trong ví dụ này, Monthly Retention đếm mua lại trong từng khoảng 30 ngày sau đơn đầu, không tính chính đơn đầu là lần quay lại."
      },
      {
        "title": "Bảng đang xem",
        "text": "Nhóm R1 có 100 khách đã thanh toán đơn đầu. Tất cả đã được theo dõi đủ 60 ngày sau đơn đó để đọc riêng hai khoảng 30 ngày."
      }
    ],
    "goals": [
      "Viết cách đo Retention bằng nhóm khách, hành vi và thời gian.",
      "Đọc từng khoảng 30 ngày mà không coi chúng là funnel."
    ]
  },
  {
    "id": "growth-17",
    "title": "Churn: khách mới có che mất khách cũ rời đi?",
    "category": "6. Retention, Churn và Cohort",
    "intro": "“Khách active từ 200 lên 230 rồi, chắc giữ khách ổn”, sếp Dưa nhận xét. Dừa tách bảng ra: có 50 khách mua lần đầu, nhưng 20 khách cũ vừa chuyển sang nhóm không hoạt động. Ở cửa hàng này, nhóm tạm gọi khách không hoạt động khi quá 90 ngày chưa mua lại. Đây là quy ước để theo dõi, không phải biết chắc khách sẽ không bao giờ quay lại.",
    "sections": [
      {
        "title": "Khách mới có đang che phần khách cũ không mua lại?",
        "text": "Churn nói về khách rời đi hoặc ngừng hoạt động theo một định nghĩa đã chọn. Cửa hàng không có nút hủy thuê bao, nên trong bài này nhóm dùng inactivity Churn: quá 90 ngày không có đơn thanh toán mới thì chuyển sang không hoạt động."
      },
      {
        "title": "Bảng đang xem",
        "text": "Theo quy ước active của cửa hàng, đầu kỳ có 200 khách. Cuối kỳ, 20 người trong nhóm này quá 90 ngày chưa mua; có 50 khách mua lần đầu và không có khách cũ quay lại."
      }
    ],
    "goals": [
      "Tính Churn trên đúng nhóm khách đầu kỳ.",
      "Giải thích mốc không hoạt động trong ví dụ cửa hàng."
    ]
  },
  {
    "id": "growth-18",
    "title": "Cohort Analysis: so ở cùng tuổi sử dụng",
    "category": "6. Retention, Churn và Cohort",
    "intro": "Bảng Retention mới có một ô trống. Nhóm R2 mua lại nhiều hơn R1 trong Month 1, nhưng chưa đi hết Month 2. “Điền 0 cho biểu đồ đủ cột nhé?”, sếp Dưa hỏi. Dừa giữ ô đó là pending. Chưa chờ hết thời gian và đã chờ hết mà không ai mua là hai chuyện khác nhau.",
    "sections": [
      {
        "title": "So hai nhóm khi mỗi nhóm đã có cùng thời gian",
        "text": "Cohort Analysis gom người theo một mốc chung rồi theo dõi qua thời gian. Ở đây R1 và R2 bắt đầu từ đơn mua đầu. Ta so Month 1 với Month 1, dù hai khoảng đó nằm ở những tháng lịch khác nhau."
      },
      {
        "title": "Bảng đang xem",
        "text": "R1 có 100 khách, R2 có 200 khách. Cả hai đã đủ Month 1, nhưng R2 chưa hết Month 2. R1/R2 khác với cohort A/B của bài 3 và 23."
      }
    ],
    "goals": [
      "So Retention của hai cohort ở cùng tuổi.",
      "Gộp tỷ lệ bằng số người và giữ riêng phần còn pending."
    ]
  },
  {
    "id": "growth-19",
    "title": "Hypothesis: từ quan sát đến một thay đổi có thể kiểm chứng",
    "category": "7. Hypothesis và Experiment",
    "intro": "Trong 1.000 người xem form đăng ký, có 120 người từng nhận lỗi ở trường điện thoại. Một bạn đề nghị bỏ hẳn trường này cho nhanh. Dừa thử nhập vài kiểu số trước. Có thể khách không hiểu định dạng, cũng có thể hệ thống đang từ chối số hợp lệ. Hai trường hợp cần xử lý khác nhau; số 120 chưa nói được nên chọn cách nào.",
    "sections": [
      {
        "title": "Từ lỗi điện thoại tới một ý tưởng có thể kiểm tra",
        "text": "Hypothesis là một lời giải thích hoặc dự đoán nhóm có thể kiểm tra. Ví dụ: khách chưa hiểu định dạng điện thoại, nên hướng dẫn rõ hơn có thể giúp họ nhập đúng và hoàn tất đăng ký. Cần biết vì sao nghĩ vậy và sẽ nhìn kết quả nào để đánh giá."
      },
      {
        "title": "Bảng đang xem",
        "text": "Trong cùng nhóm xem form đăng ký, hệ thống ghi người bắt đầu nhập, người nhận lỗi điện thoại và người hoàn tất. Một người có thể thuộc nhiều dòng."
      }
    ],
    "goals": [
      "Viết Hypothesis từ một vướng mắc có thể kiểm tra.",
      "Chọn primary metric và guardrail metrics cho ý tưởng."
    ]
  },
  {
    "id": "growth-20",
    "title": "A/B test: số quan sát cao hơn đã đủ chọn winner?",
    "category": "7. Hypothesis và Experiment",
    "intro": "“B được 12%, A chỉ 10%. Dùng B luôn nhé?”, sếp Dưa nhắn khi xem Experiment X. Mỗi nhóm có 1.000 người; A có 100 người mua, B có 120. Dừa thấy B cao hơn trong lần đo này. Nhưng nếu chia một nhóm khách khác để thử, khoảng cách có thể thay đổi. Trước khi chọn, cần đọc cả mức chênh và độ không chắc chắn của nó.",
    "sections": [
      {
        "title": "12% cao hơn 10%, sao vẫn chưa chọn B?",
        "text": "A/B test chia ngẫu nhiên người dùng vào các phiên bản để so một thay đổi. A và B được gọi là variants. Ngoài việc đo cùng kết quả, nhóm cần chốt cách phân người, khoảng theo dõi và cách đánh giá trước khi đọc kết quả."
      },
      {
        "title": "Bảng đang xem",
        "text": "Experiment X chia ngẫu nhiên 1.000 người vào A và 1.000 người vào B. Mỗi nhóm được theo dõi mua hàng trong cùng một khoảng thời gian."
      }
    ],
    "goals": [
      "Tính observed uplift tuyệt đối và tương đối.",
      "Đọc Confidence Interval trước khi chọn phiên bản A/B test."
    ]
  },
  {
    "id": "growth-21",
    "title": "Experiment readout: Conversion Rate tăng mà giá trị giảm",
    "category": "7. Hypothesis và Experiment",
    "intro": "Ở một test ưu đãi khác, B có tỷ lệ mua 11%, cao hơn A là 10%. Nhóm định dùng ưu đãi của B cho toàn website. Finance gửi thêm một cột: AOV của B chỉ 170.000 đồng, trong khi A là 200.000 đồng. Dừa tính số tiền bình quân trên tất cả người được chia vào mỗi nhóm, kể cả những người không mua.",
    "sections": [
      {
        "title": "Tỷ lệ mua tăng nhưng bình quân thu về ít hơn",
        "text": "AOV là Revenue bình quân mỗi order. Revenue Per User tính tiền bình quân trên toàn bộ người trong nhóm đang xét, gồm cả người không mua. Trong test này, mỗi Buyer có đúng một order, nên Revenue Per User = Conversion Rate × AOV."
      },
      {
        "title": "Bảng đang xem",
        "text": "Experiment Y thử ưu đãi, khác Experiment X ở bài 20. Ví dụ giả sử mỗi Buyer có đúng một order để tách ảnh hưởng của tỷ lệ mua và AOV."
      }
    ],
    "goals": [
      "Nối Conversion Rate và AOV với Revenue Per User.",
      "Nêu lý do chưa chọn ưu đãi chỉ vì thêm người mua."
    ]
  },
  {
    "id": "growth-22",
    "title": "Case Study: giải thích báo cáo website ở đầu khóa",
    "category": "8. Case Study: viết growth recommendation",
    "intro": "Sếp Dưa mở lại báo cáo đầu khóa: 10.000 lên 15.000 Users, nhưng Buyers từ 500 còn 450. “Giờ em sẽ bắt đầu kiểm tra từ đâu?” Lần này Dừa có thêm số người thêm giỏ của từng kỳ. Thay vì đoán ngay quảng cáo hay checkout có vấn đề, Dừa tách đường đi tới lúc mua để biết cần xin dữ liệu gì tiếp.",
    "sections": [
      {
        "title": "Quay lại báo cáo đầu khóa, giờ kiểm tra từ đâu?",
        "text": "Bài này ghép cách đếm người, đọc funnel và so nhóm để xử lý báo cáo đầu khóa. Câu hỏi vẫn vậy: Users tăng mà Buyers giảm, nhóm cần xem điều gì trước khi quyết định chi thêm?"
      },
      {
        "title": "Bảng đang xem",
        "text": "Đúng hai kỳ A/B ở bài 1, giờ có thêm số người thêm giỏ. Các phần trăm trong bảng đều tính từ số người, dùng cùng cách ghi nhận và thời hạn."
      }
    ],
    "goals": [
      "Tách báo cáo website thành các bước cần tìm hiểu.",
      "Viết đề xuất kiểm tra dựa trên phần dữ liệu đã có."
    ]
  },
  {
    "id": "growth-23",
    "title": "Case Study: sign-ups tăng nhưng repeat buyers giảm",
    "category": "8. Case Study: viết growth recommendation",
    "intro": "“Đợt này thêm được 500 tài khoản”, marketing báo. Sếp Dưa hỏi Dừa có nên đẩy mạnh thu hút khách mới nữa không. Dừa mở cohort A đã lưu ở bài 3: 1.000 đăng ký, 600 người mua lần đầu. Cohort B có 1.500 đăng ký nhưng vẫn chỉ 600 người mua lần đầu. Số người mua lại còn từ 240 xuống 180. Thêm tài khoản chưa mang tới kết quả nhóm mong đợi.",
    "sections": [
      {
        "title": "Đăng ký nhiều hơn, vì sao người mua lại ít đi?",
        "text": "Bài này theo cùng khách từ đăng ký tới mua lần đầu rồi mua lại. Mỗi tỷ lệ có một mẫu số: Activation Rate tính trên đăng ký; Retention sau Activation tính trên người đã mua lần đầu; tỷ lệ cả chuỗi lại tính trên đăng ký."
      },
      {
        "title": "Bảng đang xem",
        "text": "A là cohort 1.000 đăng ký từng theo dõi ở bài 3; B là đợt tiếp theo. Cả hai đã đủ 7 ngày để mua lần đầu và thêm 30 ngày để đo mua lại sau đơn đầu."
      }
    ],
    "goals": [
      "Tính riêng Activation, Retention và tỷ lệ cả chuỗi.",
      "Chọn nhóm khách cần xem kỹ khi đăng ký tăng mà mua lại giảm."
    ]
  },
  {
    "id": "growth-24",
    "title": "Case Study: Revenue tăng có để lại nhiều giá trị hơn?",
    "category": "8. Case Study: viết growth recommendation",
    "intro": "“Lần này doanh thu tăng thật rồi nhé”, sếp Dưa nói. Báo cáo ghi Revenue từ 300 lên 330 triệu đồng. Dừa nhìn xuống hai khoản bên dưới: giá vốn tăng từ 180 lên 198 triệu, marketing từ 40 lên 70 triệu. Thu thêm 30 triệu nhưng chi thêm 48 triệu. Trước khi trả lời có tăng ngân sách hay không, Dừa tính phần còn lại trong đúng các khoản của bảng.",
    "sections": [
      {
        "title": "Doanh thu tăng, phần tiền còn lại thì sao?",
        "text": "Contribution trong bài được tính bằng Revenue sau các điều chỉnh đã thống nhất, trừ cost of revenue và marketing trong bảng. Cost of revenue ở đây là giá vốn hàng đã bán. Chưa trừ vận hành và chi phí khác, nên Contribution chưa phải net profit."
      },
      {
        "title": "Bảng đang xem",
        "text": "Bảng bán hàng của hai kỳ dài bằng nhau, gồm Buyers, Orders, AOV, Revenue, giá vốn và marketing. Ví dụ chỉ trừ hai khoản chi đã ghi, chưa gồm mọi chi phí của công ty."
      }
    ],
    "goals": [
      "Tính Contribution sau đúng các khoản chi trong bảng.",
      "Viết đề xuất ngân sách kèm phần chưa biết và việc làm tiếp."
    ]
  }
]

export const growthLessons = growthBaseLessons.map(lesson=>({...lesson,...growthJourney[lesson.id]}))
