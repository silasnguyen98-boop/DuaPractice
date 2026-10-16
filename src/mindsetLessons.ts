export type MindsetLesson = {
  id: string
  title: string
  category: string
  intro: string
  sections: { title: string; text: string }[]
  flow: { title: string; detail: string }[]
  table?: { caption: string; columns: string[]; rows: string[][] }
  sources: { title: string; url: string }[]
}

export const mindsetLessons: MindsetLesson[] = [
  {
    "id": "mindset-01",
    "title": "Data Mindset là gì? Vì sao biết dùng công cụ chưa đủ để làm Data Analyst?",
    "category": "Tư duy nền tảng của Data Analyst",
    "intro": "Bạn có thể viết đúng SQL và dựng một dashboard đẹp nhưng vẫn đề xuất sai. Khoảng cách nằm ở cách nối dữ liệu với câu hỏi, bằng chứng và quyết định.",
    "sections": [
      {
        "title": "Một dashboard xanh, một kết luận quá sớm",
        "text": "Một cửa hàng chạy giảm giá. Dashboard báo đơn tăng 35%, doanh thu tăng 12%. Người quản lý muốn nhân rộng chiến dịch. Nếu chỉ được hỏi thêm một điều, hãy hỏi mục tiêu ban đầu là tăng doanh thu, lợi nhuận hay giải phóng hàng tồn. Cùng hai con số có thể dẫn tới quyết định khác nhau.\n\nGiả sử lợi nhuận đóng góp sau chi phí chiến dịch giảm 18%. Báo cáo không sai phép tính; kết luận “thành công” mới là điều chưa được chứng minh."
      },
      {
        "title": "Công cụ trả lời phép tính; tư duy chọn phép tính",
        "text": "SQL giúp đếm số đơn Paid. Tư duy dữ liệu xác định có tính đơn hủy không, so hai kỳ nào, một khách mua nhiều lần được tính ra sao, và đơn hàng có phải thước đo phù hợp với mục tiêu không. Sai ở định nghĩa, truy vấn chạy đúng vẫn cho câu trả lời vô ích.\n\nBusiness context gồm mô hình kiếm tiền, chi phí biến đổi, chu kỳ mua và các giới hạn vận hành. Nó quyết định những câu hỏi cần đưa vào phân tích trước khi chọn biểu đồ."
      },
      {
        "title": "Data-driven và data-informed trong một quyết định",
        "text": "Data-driven thường nhấn mạnh quyết định được dẫn dắt bởi số liệu và quy tắc đo lường. Data-informed nhấn mạnh dữ liệu là một đầu vào cùng kiến thức nghiệp vụ, ràng buộc và mức độ bất định. Đây không phải hai nhãn để xếp hạng người làm việc.\n\nNếu khách tăng mua vì ưu đãi nhưng sản phẩm sắp hết hàng, quyết định còn phụ thuộc năng lực cung ứng. Dùng bối cảnh để bổ sung điều dữ liệu chưa phản ánh; không dùng trực giác để bỏ qua bằng chứng bất tiện."
      },
      {
        "title": "Đổi cách phát biểu trước khi đổi dashboard",
        "text": "Thay “đơn tăng nên nhân rộng”, phát biểu: “Chiến dịch đạt mục tiêu số đơn, nhưng lợi nhuận giảm. Cần tách nhóm hàng và chi phí ưu đãi trước khi mở rộng.” Kết luận này nêu rõ quan sát, tiêu chí và phần còn thiếu.\n\nDA chịu trách nhiệm làm rõ điều đã biết và điều chưa biết. Khi đưa đề xuất, chỉ ra hành động nào sẽ đổi nếu giả định quan trọng sai. Đó là cách một báo cáo trở thành công cụ ra quyết định."
      }
    ],
    "flow": [
      {
        "title": "Mục tiêu",
        "detail": "Thành công được đo bằng gì?"
      },
      {
        "title": "Bằng chứng",
        "detail": "Số liệu nào trả lời mục tiêu?"
      },
      {
        "title": "Giới hạn",
        "detail": "Còn giả định nào chưa kiểm chứng?"
      },
      {
        "title": "Quyết định",
        "detail": "Tiếp tục, sửa hay dừng?"
      }
    ],
    "table": {
      "caption": "Một chiến dịch giả lập",
      "columns": [
        "Chỉ số",
        "Thay đổi",
        "Có thể kết luận"
      ],
      "rows": [
        [
          "Đơn Paid",
          "+35%",
          "Số đơn tăng"
        ],
        [
          "Doanh thu",
          "+12%",
          "Doanh thu tăng chậm hơn đơn"
        ],
        [
          "Lợi nhuận đóng góp",
          "−18%",
          "Chưa đạt mục tiêu lợi nhuận"
        ]
      ]
    },
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-02",
    "title": "Đừng bắt đầu với dữ liệu, hãy bắt đầu với câu hỏi",
    "category": "Tư duy nền tảng của Data Analyst",
    "intro": "“Làm cho anh một dashboard doanh thu” là yêu cầu đầu ra. Để phân tích có ích, cần biết người xem sẽ quyết định điều gì sau khi mở dashboard.",
    "sections": [
      {
        "title": "Yêu cầu từ stakeholder chưa phải vấn đề cần giải quyết",
        "text": "Trưởng Marketing yêu cầu báo cáo doanh thu theo 20 chiều. Hỏi thêm, bạn biết họ cần phân bổ ngân sách tuần tới giữa Web và App. Khi đó báo cáo mọi chiều không còn là điểm bắt đầu hợp lý.\n\nHãy xác nhận: ai ra quyết định, lựa chọn đang cân nhắc là gì, hạn chót khi nào, sai quyết định gây mất gì. Một câu hỏi tốt có thể làm giảm đáng kể lượng dữ liệu cần lấy."
      },
      {
        "title": "Viết câu hỏi có đối tượng, thời gian và tiêu chí",
        "text": "“Kênh nào tốt nhất?” quá rộng. “Tuần tới có nên chuyển 20 triệu từ Web sang App để tăng lợi nhuận đóng góp, trong khi số đơn không giảm quá 5%?” nêu rõ lựa chọn và đánh đổi.\n\nCần chốt lợi nhuận được tính sau các khoản nào, chỉ xét khách mới hay cả khách cũ, và thời gian chuyển đổi đủ dài chưa. Các câu hỏi này là một phần của phân tích, không phải thủ tục trước phân tích."
      },
      {
        "title": "Phân biệt mô tả quá khứ với quyết định tương lai",
        "text": "App có ROAS cao hơn không đồng nghĩa thêm tiền vào App sẽ tạo mức sinh lời đó. Khách tự nhiên, cơ chế attribution và hiệu suất giảm khi tăng ngân sách đều có thể làm suy luận sai.\n\nTách câu hỏi “đã xảy ra gì?” khỏi “nếu thay ngân sách thì điều gì xảy ra?”. Câu thứ hai có thể cần thử nghiệm tăng ngân sách nhỏ thay vì chỉ so báo cáo lịch sử."
      },
      {
        "title": "Chốt phạm vi bằng một bản giao việc ngắn",
        "text": "Ghi lại quyết định, metric chính, ràng buộc, cohort, thời gian và dữ liệu cần thiết trong vài dòng. Thỏa thuận điểm dừng: nếu dữ liệu chưa phân biệt được hai phương án, đề xuất bước thu thập hoặc thử nghiệm nào?\n\nĐầu ra tốt có thể chỉ là một bảng so sánh và một pilot, không nhất thiết là dashboard. Người yêu cầu vẫn nhận được thứ họ cần: cơ sở để chọn phương án."
      }
    ],
    "flow": [
      {
        "title": "Yêu cầu",
        "detail": "Làm dashboard"
      },
      {
        "title": "Quyết định",
        "detail": "Chuyển ngân sách hay giữ nguyên?"
      },
      {
        "title": "Tiêu chí",
        "detail": "Lợi nhuận và mức giảm đơn cho phép"
      },
      {
        "title": "Phân tích",
        "detail": "So sánh và thiết kế pilot"
      }
    ],
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-03",
    "title": "First Principles Thinking: Phân tích vấn đề từ những giả định cơ bản nhất",
    "category": "Tư duy nền tảng của Data Analyst",
    "intro": "Khi doanh thu giảm, “tăng quảng cáo” là một phương án, chưa phải câu trả lời. Hãy kiểm tra điều kiện nào thực sự cần để tạo ra doanh thu.",
    "sections": [
      {
        "title": "Lời giải quen thuộc có thể nhắm sai chỗ",
        "text": "Một shop thấy doanh thu giảm và muốn tăng traffic. Nhưng nếu traffic giữ nguyên còn thanh toán lỗi, thêm người truy cập có thể chỉ đưa thêm khách vào một quy trình hỏng.\n\nFirst principles là quay về định nghĩa và quan hệ cơ bản đang chấp nhận được, rồi dựng lại lập luận. Không có nghĩa phủ nhận kinh nghiệm; kinh nghiệm là giả thuyết cần đối chiếu với tình huống hiện tại."
      },
      {
        "title": "Đi từ một đẳng thức kiểm tra được",
        "text": "Trong phạm vi mỗi phiên có tối đa một đơn Paid, doanh thu = số phiên × tỷ lệ phiên có đơn Paid × AOV. Đẳng thức này giúp tách ba hướng: traffic, conversion, giá trị đơn.\n\nNếu một phiên có nhiều đơn, phải đổi định nghĩa: dùng số đơn/phiên hoặc phân rã doanh thu = số đơn × AOV. Một công thức chỉ đúng khi các tử số, mẫu số và phạm vi khớp nhau."
      },
      {
        "title": "Ghi giả định và tìm điều có thể bác bỏ nó",
        "text": "Giả định “traffic thấp làm doanh thu giảm” dự báo số phiên giảm. Nếu log phía server và analytics đều cho số phiên ổn định, giả định này yếu đi. Giả định “thanh toán lỗi” dự báo lỗi tập trung ở bước xác nhận và thời điểm liên quan đến thay đổi hệ thống.\n\nTách dữ kiện, giả định và điều chưa biết. “Có phiên bản mới tuần này” là dữ kiện; “phiên bản mới gây mất đơn” vẫn là giả thuyết."
      },
      {
        "title": "Tái dựng phương án từ nút thắt đã xác định",
        "text": "Với 10.000 phiên, conversion 5% và AOV 200.000đ, doanh thu là 100 triệu. Conversion xuống 4% làm doanh thu còn 80 triệu nếu hai yếu tố khác không đổi. Mua thêm 2.500 phiên ở conversion 4% mới đưa số đơn về 500; chưa tính chi phí traffic.\n\nSửa nút thắt conversion có thể đáng ưu tiên hơn mua thêm traffic. Tuy nhiên muốn gọi lỗi thanh toán là nguyên nhân, vẫn cần đối chiếu log, loại trừ thay đổi cơ cấu khách và kiểm tra sau can thiệp."
      }
    ],
    "flow": [
      {
        "title": "Doanh thu",
        "detail": "Đơn Paid × AOV"
      },
      {
        "title": "Số đơn",
        "detail": "Phiên × đơn/phiên"
      },
      {
        "title": "Giả định",
        "detail": "Yếu tố nào đã đổi?"
      },
      {
        "title": "Kiểm chứng",
        "detail": "Dữ liệu nào có thể bác bỏ?"
      }
    ],
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-04",
    "title": "MECE và Issue Tree: Cách Data Analyst chia nhỏ một bài toán kinh doanh",
    "category": "Đặt câu hỏi và phân rã vấn đề",
    "intro": "Một cây phân tích hữu ích phải cộng lại được và dẫn tới phép kiểm tra cụ thể. Càng nhiều nhánh không có nghĩa càng đầy đủ.",
    "sections": [
      {
        "title": "Vì sao danh sách nguyên nhân dễ đếm trùng?",
        "text": "Danh sách “Web, khách mới, khuyến mại” trộn ba chiều phân loại. Một đơn có thể vừa ở Web, vừa của khách mới, vừa dùng khuyến mại. Cộng ba nhóm để giải thích chênh lệch sẽ đếm cùng đơn nhiều lần.\n\nMECE yêu cầu các nhóm không giao nhau và bao phủ phạm vi đã định. Có thể chia kênh trước rồi chia loại khách trong từng kênh; không cộng ngang các chiều độc lập."
      },
      {
        "title": "Tách cây cộng và cây nhân",
        "text": "Cây cộng: doanh thu tổng = doanh thu Web + App + kênh khác/không xác định. Mỗi đơn được gán đúng một kênh. Cây nhân: doanh thu = số đơn × AOV. Không cộng trực tiếp phần trăm giảm đơn và giảm AOV để ra phần trăm giảm doanh thu.\n\nNếu đơn giảm 10% và AOV giảm 10%, doanh thu nhân 0,9×0,9=0,81, tức giảm 19%. Khi phân bổ chênh lệch tuyệt đối cho các yếu tố, cần chọn quy ước cho phần tương tác."
      },
      {
        "title": "Đối soát cây trước khi giải thích",
        "text": "Kỳ trước: Web 100 triệu, App 100 triệu. Kỳ này: Web 60 triệu, App 100 triệu. Tổng từ 200 xuống 160 triệu; Web đóng góp −40 triệu, App 0. Chênh lệch các nhánh cộng đúng −40 triệu.\n\nNếu tổng nhánh chỉ ra −35 triệu, dừng để kiểm tra kênh thiếu, đơn chuyển trạng thái hoặc cách tính hoàn tiền. Một cây không khớp tổng không phải bằng chứng đủ tốt để phân tích tiếp."
      },
      {
        "title": "Ưu tiên nhánh lớn nhưng chưa gọi đó là nguyên nhân",
        "text": "Web giải thích toàn bộ chênh lệch ròng trong ví dụ. Tiếp tục chia Web theo phiên bản, bước funnel hoặc loại khách để thu hẹp nơi biến động.\n\nĐừng chia vô hạn đến khi gặp nhóm có mức giảm phần trăm lớn. Nhóm từ 2 xuống 1 đơn giảm 50% nhưng tác động nhỏ. Theo dõi cả giá trị tuyệt đối, mẫu số và tính hợp lý nghiệp vụ."
      }
    ],
    "flow": [
      {
        "title": "Tổng −40 triệu",
        "detail": "200 → 160"
      },
      {
        "title": "Web −40 triệu",
        "detail": "100 → 60"
      },
      {
        "title": "App không đổi",
        "detail": "100 → 100"
      },
      {
        "title": "Kiểm tra tiếp",
        "detail": "Phân rã Web theo funnel"
      }
    ],
    "table": {
      "caption": "Đối soát cây doanh thu; triệu đồng",
      "columns": [
        "Kênh",
        "Trước",
        "Sau",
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
      ]
    },
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-05",
    "title": "Hypothesis-driven Analysis: Đừng phân tích mọi thứ khi chưa có giả thuyết",
    "category": "Đặt câu hỏi và phân rã vấn đề",
    "intro": "Giả thuyết không phải kết luận bạn muốn chứng minh. Nó là một cách giải thích đủ cụ thể để biết phải tìm bằng chứng nào và khi nào cần bỏ nó.",
    "sections": [
      {
        "title": "Khám phá mọi chiều có thể tạo câu chuyện ngẫu nhiên",
        "text": "Khi doanh thu Web giảm, lọc hàng chục chiều đến khi thấy một nhóm giảm sâu rất dễ tạo “nguyên nhân” sau khi nhìn dữ liệu. EDA vẫn cần để hiểu phạm vi, nhưng kết quả khám phá phải được đánh dấu là giả thuyết mới.\n\nTách bước tìm khả năng giải thích khỏi bước kiểm chứng. Khi có thể, kiểm chứng bằng kỳ khác, nguồn dữ liệu độc lập hoặc thử nghiệm."
      },
      {
        "title": "Viết giả thuyết kèm dự báo có thể quan sát",
        "text": "“Khách không thích giao diện” khó kiểm chứng. “Bản Web mới làm tăng lỗi xác nhận ở trình duyệt X” dự báo lỗi tăng sau release, tập trung ở X và ở bước xác nhận. Nếu mọi trình duyệt đều giảm từ trước release, giả thuyết yếu đi.\n\nMỗi giả thuyết cần cơ chế hợp lý, dữ liệu cần tìm và bằng chứng phản bác. Tránh dùng một mức giảm bất kỳ làm bằng chứng cho mọi lời giải thích."
      },
      {
        "title": "Xếp thứ tự theo tác động và khả năng phân biệt",
        "text": "Kiểm tra tracking có thể mất 30 phút và loại trừ một sai số đo lớn. Điều tra thay đổi tâm lý khách có thể mất nhiều tuần. Ưu tiên phép kiểm tra rẻ nhưng giúp phân biệt nhiều giả thuyết trước.\n\nKhông xếp ưu tiên chỉ theo mức độ thích một ý tưởng. Ghi rõ giả thuyết nào đang có bằng chứng mạnh hơn và thông tin nào có thể đảo thứ tự."
      },
      {
        "title": "Cập nhật kết luận khi kết quả không khớp",
        "text": "Nếu gateway log không tăng lỗi nhưng tỷ lệ hết hàng tăng, chuyển nguồn lực sang kiểm tra tồn kho. Một giả thuyết bị bác bỏ vẫn tiết kiệm được chi phí sửa sai chỗ.\n\nBáo cáo theo trạng thái: chưa kiểm tra, bằng chứng ủng hộ, bằng chứng phản bác, hoặc chưa phân biệt được. “Không đủ bằng chứng” không có nghĩa giả thuyết chắc chắn sai."
      }
    ],
    "flow": [
      {
        "title": "Giả thuyết",
        "detail": "Lỗi ở bước xác nhận"
      },
      {
        "title": "Dự báo",
        "detail": "Tăng sau release, tập trung ở X"
      },
      {
        "title": "Phép kiểm tra",
        "detail": "Log gateway và nhóm so sánh"
      },
      {
        "title": "Cập nhật",
        "detail": "Giữ, sửa hoặc bỏ giả thuyết"
      }
    ],
    "table": {
      "caption": "Kế hoạch kiểm tra doanh thu Web",
      "columns": [
        "Giả thuyết",
        "Bằng chứng cần tìm",
        "Dấu hiệu phản bác"
      ],
      "rows": [
        [
          "Tracking thiếu",
          "Đơn server ổn, event giảm",
          "Cả server và event cùng giảm"
        ],
        [
          "Lỗi thanh toán",
          "Lỗi tăng ở bước xác nhận",
          "Log không đổi, lỗi xuất hiện trước release"
        ],
        [
          "Hết hàng",
          "SKU mất đơn thiếu tồn kho",
          "Các SKU còn hàng cũng giảm tương tự"
        ]
      ]
    },
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-06",
    "title": "5 Whys và Root Cause Thinking: Đi tìm nguyên nhân thực sự đằng sau dữ liệu",
    "category": "Đặt câu hỏi và phân rã vấn đề",
    "intro": "Hỏi “vì sao” nhiều lần có thể đi sâu hơn triệu chứng, nhưng một chuỗi trả lời hợp lý chưa đủ để chứng minh nguyên nhân.",
    "sections": [
      {
        "title": "Một chuỗi “vì sao” cũng có thể là chuỗi phỏng đoán",
        "text": "“Doanh thu giảm vì ít đơn; ít đơn vì checkout lỗi; lỗi vì release mới; release lỗi vì thiếu test.” Câu đầu là phân rã số học; các câu sau cần bằng chứng riêng. Nếu không có log lỗi, cả chuỗi phía sau chỉ là một câu chuyện.\n\nKhông bắt buộc đúng năm lần hỏi. Dừng khi đã có cơ chế có thể can thiệp và đủ bằng chứng ở mức phù hợp với quyết định."
      },
      {
        "title": "Xây cây nguyên nhân thay vì ép một chuỗi",
        "text": "Ít đơn có thể đồng thời do hết hàng ở nhóm A và lỗi thanh toán ở nhóm B. Một chuỗi duy nhất sẽ bỏ qua nhánh khác. Vẽ các nhánh và ghi trạng thái bằng chứng trên từng quan hệ.\n\nPhân biệt nguyên nhân khởi phát, điều kiện khiến vấn đề lan rộng và lý do không được phát hiện sớm. “Thiếu cảnh báo” có thể kéo dài thiệt hại nhưng không nhất thiết tạo lỗi ban đầu."
      },
      {
        "title": "Kiểm tra thời gian, cơ chế và đối chứng",
        "text": "Một lỗi cần xuất hiện trước hoặc cùng lúc với kết quả để giải thích nó. Đối chiếu release timestamp, log, ticket và số đơn server. So nhóm chịu tác động với nhóm ít chịu tác động nếu có, đồng thời kiểm tra các thay đổi khác.\n\nKhôi phục phiên bản rồi conversion tăng là bằng chứng bổ sung, nhưng mùa vụ hay thay đổi chiến dịch cùng lúc vẫn có thể ảnh hưởng. Sự trùng thời điểm không tự loại trừ các khả năng khác."
      },
      {
        "title": "Đề xuất sửa cơ chế và cách xác nhận đã sửa",
        "text": "Thay “đào tạo kỹ hơn” bằng hành động cụ thể: thêm test cho lỗi tái hiện, kiểm tra trạng thái callback và cảnh báo tỷ lệ lỗi. Mỗi hành động có người phụ trách, hạn xử lý và metric xác nhận.\n\nNếu đơn đã phục hồi nhưng lỗi log còn tăng, cần xem lại giả thuyết hoặc metric. “Root cause” hữu ích khi giúp ngăn tái diễn, không phải khi tìm được một người để quy trách nhiệm."
      }
    ],
    "flow": [
      {
        "title": "Triệu chứng",
        "detail": "Số đơn giảm"
      },
      {
        "title": "Nhánh khả dĩ",
        "detail": "Thanh toán / tồn kho / đo lường"
      },
      {
        "title": "Bằng chứng",
        "detail": "Log, thời gian, nhóm so sánh"
      },
      {
        "title": "Can thiệp",
        "detail": "Sửa và theo dõi cơ chế"
      }
    ],
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-07",
    "title": "Dữ liệu không nói dối, nhưng cách diễn giải có thể sai",
    "category": "Tư duy phản biện với dữ liệu",
    "intro": "Một tỷ lệ có thể được tính hoàn toàn đúng mà vẫn khiến người đọc hiểu sai. Hãy kiểm tra ai được đưa vào mẫu và tỷ trọng các nhóm trước khi so sánh.",
    "sections": [
      {
        "title": "Đúng phép chia chưa chắc đúng phạm vi",
        "text": "Khảo sát mức hài lòng chỉ gửi cho người còn sử dụng sản phẩm sẽ bỏ qua người đã rời đi. Kết quả có thể phản ánh tốt nhóm trả lời, nhưng không đại diện cho toàn bộ khách từng sử dụng.\n\nSelection bias xảy ra khi cách chọn vào dữ liệu làm méo suy luận về đối tượng cần nghiên cứu. Survivorship bias là một trường hợp chú ý riêng những người hoặc sản phẩm còn tồn tại, bỏ qua phần đã biến mất."
      },
      {
        "title": "Simpson: tổng giảm dù từng nhóm tăng",
        "text": "Kỳ trước, khách mới có 10/100 người mua, khách cũ có 80/100. Tổng là 90/200=45%. Kỳ này, khách mới tăng lên 60/500=12%, khách cũ lên 45/50=90%. Từng nhóm đều cải thiện, nhưng tổng chỉ còn 105/550≈19,1%.\n\nLý do số học là tỷ trọng khách mới, nhóm chuyển đổi thấp, tăng mạnh. Tỷ lệ tổng là trung bình có trọng số, không phải trung bình đơn giản hai tỷ lệ. Kết luận “mọi nhóm đều chuyển đổi kém hơn” là sai."
      },
      {
        "title": "Tách thay đổi trong nhóm và thay đổi cơ cấu",
        "text": "Để so theo một cơ cấu cố định 50% mới, 50% cũ như kỳ trước, tỷ lệ kỳ này chuẩn hóa là 0,5×12%+0,5×90%=51%. So với 45%, hiệu suất trong nhóm cải thiện theo trọng số này.\n\nCon số 51% là phép chuẩn hóa, không phải tỷ lệ thực tế của kỳ này. Cả tổng thực tế và tỷ lệ chuẩn hóa đều có ích, nhưng trả lời hai câu hỏi khác nhau. Không tự chọn trọng số để làm đẹp kết quả."
      },
      {
        "title": "Kiểm tra thiếu dữ liệu và mẫu số trước khi kết luận",
        "text": "Báo cáo tỷ lệ thiếu theo thời gian và nhóm, kiểm tra cách xác định khách mới/cũ có đổi không, và đối soát số người đủ điều kiện. Nếu event mua bị mất ở một thiết bị, chia theo nhóm không tự sửa được sai số đo.\n\nTrong báo cáo, luôn đưa số đếm cạnh tỷ lệ. Mẫu số giúp người đọc thấy một mức tăng có thể do cơ cấu hoặc mẫu quá nhỏ, thay vì chỉ nhìn mũi tên xanh đỏ."
      }
    ],
    "flow": [
      {
        "title": "Kỳ trước",
        "detail": "50% mới · 50% cũ"
      },
      {
        "title": "Kỳ này",
        "detail": "90,9% mới · 9,1% cũ"
      },
      {
        "title": "Trong từng nhóm",
        "detail": "10% → 12%; 80% → 90%"
      },
      {
        "title": "Tỷ lệ tổng",
        "detail": "45% → 19,1%"
      }
    ],
    "table": {
      "caption": "Nghịch lý Simpson trên dữ liệu giả lập",
      "columns": [
        "Nhóm",
        "Trước: mua / khách",
        "Sau: mua / khách"
      ],
      "rows": [
        [
          "Khách mới",
          "10 / 100 = 10%",
          "60 / 500 = 12%"
        ],
        [
          "Khách cũ",
          "80 / 100 = 80%",
          "45 / 50 = 90%"
        ],
        [
          "Tổng",
          "90 / 200 = 45%",
          "105 / 550 ≈ 19,1%"
        ]
      ]
    },
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-08",
    "title": "Correlation ≠ Causation: Vì sao hai chỉ số cùng tăng chưa chắc liên quan nhân quả?",
    "category": "Tư duy phản biện với dữ liệu",
    "intro": "Khách mở ứng dụng thường xuyên có tỷ lệ mua cao. Có nên gửi thêm thông báo để tăng số lần mở? Dữ liệu quan sát chưa trả lời được tác động của hành động đó.",
    "sections": [
      {
        "title": "Quan sát khác với can thiệp",
        "text": "Bạn thấy nhóm mở app nhiều mua nhiều hơn. Có thể mở app giúp khám phá sản phẩm; cũng có thể nhu cầu mua sẵn khiến họ vừa mở app nhiều vừa mua nhiều. Còn khả năng việc đặt đơn làm khách mở app để theo dõi giao hàng.\n\nBa câu chuyện có thể cùng tạo một tương quan. Điều cần cho quyết định là: nếu thay đổi số thông báo, kết quả mua sẽ đổi bao nhiêu so với khi không thay đổi?"
      },
      {
        "title": "Vẽ biến gây nhiễu và chiều quan hệ ngược",
        "text": "Biến gây nhiễu có thể là nhu cầu mua: tác động đến cả mở app và đặt hàng. Reverse causality là kết quả hoặc quá trình dẫn đến kết quả ảnh hưởng trở lại biến đang được coi là nguyên nhân, như đặt đơn kéo theo mở app theo dõi.\n\nVẽ mũi tên giúp nêu giả định rõ ràng. Nó không biến giả định thành sự thật. Thêm tất cả biến vào hồi quy cũng không tự bảo đảm suy luận nhân quả đúng; cần biết biến nào có trước hành động và đóng vai trò gì."
      },
      {
        "title": "Thiết kế phép so sánh đúng với quyết định",
        "text": "Có thể chia ngẫu nhiên khách đủ điều kiện thành nhận thêm thông báo và giữ chính sách hiện tại. Đo đơn Paid trên mỗi khách được phân nhóm, cùng tỷ lệ tắt thông báo và khiếu nại.\n\nPhân tích theo nhóm được gán ban đầu tránh chỉ giữ người đã mở thông báo, vì hành vi mở là một kết quả sau can thiệp. Cần thống nhất thời gian đo, cỡ mẫu và kiểm tra cách chia trước khi đọc kết quả."
      },
      {
        "title": "Nếu chưa thử nghiệm được thì nói đúng mức bằng chứng",
        "text": "So theo thời gian hay nhóm tương đồng có thể giúp điều tra, nhưng cần giả định nhận diện riêng và kiểm tra thay đổi đồng thời. Không gọi mọi chênh lệch trước–sau là tác động.\n\nĐề xuất hợp lý lúc này là pilot có giới hạn và guardrail, hoặc thu thập thêm dữ liệu. Trình bày rõ “mối liên hệ quan sát được” thay vì viết “mở app tạo doanh thu”."
      }
    ],
    "flow": [
      {
        "title": "Nhu cầu mua",
        "detail": "Có thể tác động cả hai"
      },
      {
        "title": "Mở app",
        "detail": "Hành vi quan sát"
      },
      {
        "title": "Đặt hàng",
        "detail": "Kết quả quan sát"
      },
      {
        "title": "Thử nghiệm",
        "detail": "Thay chính sách thông báo"
      }
    ],
    "sources": [
      {
        "title": "NIST — Scatter plots và giới hạn suy luận nhân quả",
        "url": "https://www.itl.nist.gov/div898/handbook/eda/section3/scatterp.htm"
      },
      {
        "title": "NIST — Thiết kế thử nghiệm",
        "url": "https://www.itl.nist.gov/div898/handbook/pri/section3/pri3.htm"
      }
    ]
  },
  {
    "id": "mindset-09",
    "title": "Confirmation Bias: Khi Data Analyst chỉ tìm dữ liệu chứng minh mình đúng",
    "category": "Tư duy phản biện với dữ liệu",
    "intro": "Sau khi tin giao diện mới hiệu quả, bạn rất dễ chỉ nhìn nhóm tăng trưởng. Cách phòng tránh cần được đặt vào quy trình trước khi biết kết quả.",
    "sections": [
      {
        "title": "Kết luận có trước, bộ lọc có sau",
        "text": "Một phiên bản chỉ tăng conversion ở khách cũ trên desktop. Nếu người phân tích bỏ mobile và khách mới rồi báo “conversion tăng”, họ đã đổi phạm vi để giữ kết luận mong muốn. Đó là cherry-picking.\n\nAnchoring xuất hiện khi con số hoặc lời giải thích đầu tiên giữ ảnh hưởng quá mạnh. Một lãnh đạo nói “chắc do quảng cáo” có thể khiến cả nhóm chỉ truy vấn dữ liệu Marketing."
      },
      {
        "title": "Viết điều gì sẽ làm mình đổi ý",
        "text": "Trước phân tích, ghi giả thuyết chính, giả thuyết đối lập, metric, cohort và cửa sổ. Với giao diện mới, điều phản bác có thể là conversion tổng không cải thiện hoặc guardrail lỗi thanh toán tăng.\n\nKhông buộc phải giữ một kế hoạch sai khi phát hiện vấn đề dữ liệu. Có thể sửa, nhưng ghi lý do và tách phần xác nhận theo kế hoạch khỏi phần khám phá sau đó."
      },
      {
        "title": "Đọc cả bảng, kể cả những ô không thuận lợi",
        "text": "Báo cáo các nhóm quan trọng đã xác định trước, số quan sát và độ bất định. Kết quả một nhóm có thể gợi ý nghiên cứu tiếp; nó chưa tự chứng minh có thể rollout riêng cho nhóm đó.\n\nNếu thử rất nhiều phân nhóm và chỉ giữ kết quả nổi bật, xác suất bắt gặp nhiễu tăng. Dùng dữ liệu độc lập hoặc thử nghiệm tiếp để kiểm tra phát hiện; tránh xem một p-value nhỏ sau hàng loạt phép thử là kết luận chắc chắn."
      },
      {
        "title": "Tạo một vòng phản biện có dấu vết",
        "text": "Nhờ một người chưa tham gia lập giả thuyết đọc truy vấn, phạm vi và kết luận. Yêu cầu họ đưa ra lời giải thích khác có thể phù hợp với cùng số liệu.\n\nLưu các hướng bị bác bỏ và lý do để không lặp lại tranh luận. Một bản phân tích tốt có thể kết luận phiên bản chưa đủ bằng chứng để mở rộng, dù người phân tích từng rất kỳ vọng nó."
      }
    ],
    "flow": [
      {
        "title": "Trước khi xem",
        "detail": "Chốt metric và phạm vi"
      },
      {
        "title": "Khi phân tích",
        "detail": "Tìm bằng chứng phản bác"
      },
      {
        "title": "Sau phân tích",
        "detail": "Hiện cả kết quả bất lợi"
      },
      {
        "title": "Trước quyết định",
        "detail": "Phản biện độc lập"
      }
    ],
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-10",
    "title": "Metrics Thinking: Đo lường đúng quan trọng hơn đo lường nhiều",
    "category": "Đo lường và ra quyết định",
    "intro": "Một ứng dụng có thể tăng lượt mở bằng thông báo dày đặc trong khi khách ngày càng khó chịu. Metric phải giữ được liên hệ với giá trị thực.",
    "sections": [
      {
        "title": "Chọn giá trị trước khi chọn North Star",
        "text": "Với ứng dụng giao hàng, số lượt mở không trực tiếp nói khách nhận được giá trị gì. Một ứng viên North Star có thể là số đơn giao thành công cho khách quay lại trong tuần, nếu phù hợp mô hình và giai đoạn sản phẩm.\n\nNorth Star là công cụ tập trung, không phải một metric đúng cho mọi doanh nghiệp. Cần chỉ ra giá trị khách nhận được và cách nó kết nối với khả năng kinh doanh bền vững."
      },
      {
        "title": "Metric cần một hợp đồng định nghĩa",
        "text": "Ghi tên, công thức, đơn vị quan sát, cửa sổ, nguồn và điều kiện loại trừ. “Giao thành công” tính theo trạng thái nào, có trừ hoàn sau đó không? Khách quay lại là từng có đơn trước tuần hay có hai đơn trong tuần?\n\nTử số và mẫu số phải cùng phạm vi. Nếu tỷ lệ giao thành công chia đơn tạo tuần này nhưng tử số gồm đơn tạo tuần trước, biến động có thể chỉ do độ trễ."
      },
      {
        "title": "Leading, lagging và guardrail đi cùng nhau",
        "text": "Đơn giao hoàn tất và lợi nhuận là kết quả đến sau. Tỷ lệ có tài xế nhận đơn có thể là chỉ báo sớm, nhưng cần kiểm tra quan hệ thực tế. Khi tối ưu nhận đơn, theo dõi thêm giao trễ, hủy và chi phí trợ giá.\n\nGuardrail là giới hạn giúp tránh cải thiện metric chính bằng cách gây hại ở chỗ khác. Nó cần định nghĩa ngưỡng hoặc cách xử lý, không chỉ có mặt trong dashboard."
      },
      {
        "title": "Goodhart: khi thước đo trở thành mục tiêu",
        "text": "Nếu thưởng theo số ticket đóng, nhân viên có thể đóng sớm rồi khách phải mở lại. Metric tăng nhưng vấn đề khách chưa được giải quyết. Đây là cách tối ưu thước đo làm đứt liên hệ với mục tiêu.\n\nGhép thời gian xử lý với tỷ lệ mở lại, chất lượng và phân phối theo độ khó. Vanity metric không phải lúc nào cũng vô dụng; lượt đăng ký có thể hữu ích ở một câu hỏi khác. Vấn đề là dùng nó để tuyên bố giá trị mà nó không đo."
      }
    ],
    "flow": [
      {
        "title": "Giá trị khách",
        "detail": "Đơn đến đúng và dùng được"
      },
      {
        "title": "Metric chính",
        "detail": "Đơn giao thành công"
      },
      {
        "title": "Chỉ báo sớm",
        "detail": "Tỷ lệ được nhận đơn"
      },
      {
        "title": "Guardrail",
        "detail": "Trễ, hủy, chi phí"
      }
    ],
    "table": {
      "caption": "Thiết kế bộ chỉ số cho hỗ trợ khách hàng",
      "columns": [
        "Vai trò",
        "Ví dụ",
        "Rủi ro nếu nhìn riêng"
      ],
      "rows": [
        [
          "Kết quả",
          "Vấn đề được giải quyết",
          "Phản hồi đến muộn"
        ],
        [
          "Chỉ báo sớm",
          "Thời gian phản hồi đầu",
          "Trả lời nhanh nhưng không xử lý"
        ],
        [
          "Guardrail",
          "Tỷ lệ mở lại trong 7 ngày",
          "Cần chờ đủ cửa sổ"
        ]
      ]
    },
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-11",
    "title": "Trade-off Thinking: Vì sao tối ưu một KPI có thể làm doanh nghiệp tệ hơn?",
    "category": "Đo lường và ra quyết định",
    "intro": "Tăng đơn bằng giảm giá là một đánh đổi. Hãy tính phần lợi nhuận còn lại và các giới hạn vận hành trước khi gọi chiến dịch là thành công.",
    "sections": [
      {
        "title": "Đơn tăng 35%, lợi nhuận giảm 18%",
        "text": "Kỳ trước có 1.000 đơn, doanh thu 200 triệu, lợi nhuận đóng góp 50 triệu. Sau chiến dịch có 1.350 đơn, doanh thu 224 triệu và lợi nhuận đóng góp 41 triệu. Các mức thay đổi là +35%, +12%, −18%.\n\nAOV từ 200.000đ còn khoảng 165.926đ. Lợi nhuận đóng góp mỗi đơn từ 50.000đ còn khoảng 30.370đ. Đơn tăng không bù được mức giảm lợi nhuận trên đơn trong ví dụ này."
      },
      {
        "title": "Xác định mục tiêu và giới hạn trước khi tối ưu",
        "text": "Nếu mục tiêu là tối đa lợi nhuận kỳ này, chiến dịch chưa đạt. Nếu mục tiêu là thanh lý hàng sắp hết hạn, kết luận còn cần so với phương án không giảm giá và chi phí tồn kho.\n\nGhi riêng mục tiêu, ràng buộc bắt buộc và thứ có thể đánh đổi. Ví dụ tăng lợi nhuận nhưng tỷ lệ giao trễ không vượt ngưỡng vận hành đã thống nhất. Tránh đổi mục tiêu sau khi thấy metric chính xấu đi."
      },
      {
        "title": "Tối ưu cục bộ có thể chuyển chi phí sang bộ phận khác",
        "text": "Marketing mua đơn rẻ nhưng vận hành phải tăng ca; hỗ trợ đóng ticket nhanh nhưng khách liên hệ lại; mua hàng gom tồn để được chiết khấu nhưng tăng vốn nằm kho.\n\nSo ở cấp độ toàn hệ thống và cùng thời gian. Lợi ích kỳ này có thể đi kèm hoàn trả kỳ sau. Cần chốt lợi nhuận đóng góp trừ những chi phí nào và theo dõi cohort đến đủ cửa sổ."
      },
      {
        "title": "Chọn phương án nằm trên biên đánh đổi phù hợp",
        "text": "So chiến dịch giảm sâu, giảm có mục tiêu và không giảm, với cùng giả định. Một phương án bị phương án khác vượt ở mọi tiêu chí liên quan có thể loại sớm; các phương án còn lại cần cân nhắc ưu tiên.\n\nTrong tình huống trên, thử giảm có mục tiêu cho nhóm hàng tồn thay vì nhân rộng toàn bộ là một lựa chọn cần kiểm chứng. Đặt giới hạn ngân sách, metric lợi nhuận và thời điểm đánh giá, không chỉ mục tiêu số đơn."
      }
    ],
    "flow": [
      {
        "title": "Đơn +35%",
        "detail": "1.000 → 1.350"
      },
      {
        "title": "Doanh thu +12%",
        "detail": "200 → 224 triệu"
      },
      {
        "title": "Lợi nhuận −18%",
        "detail": "50 → 41 triệu"
      },
      {
        "title": "Quyết định",
        "detail": "Đối chiếu mục tiêu và chi phí"
      }
    ],
    "table": {
      "caption": "Chiến dịch giảm giá giả lập; lợi nhuận đã trừ chi phí biến đổi và chiến dịch",
      "columns": [
        "Chỉ số",
        "Trước",
        "Sau"
      ],
      "rows": [
        [
          "Đơn Paid",
          "1.000",
          "1.350"
        ],
        [
          "Doanh thu",
          "200 triệu",
          "224 triệu"
        ],
        [
          "Lợi nhuận đóng góp",
          "50 triệu",
          "41 triệu"
        ],
        [
          "Lợi nhuận / đơn",
          "50.000đ",
          "≈30.370đ"
        ]
      ]
    },
    "sources": [
      {
        "title": "HM Treasury — Green Book: So sánh chi phí, lợi ích và rủi ro",
        "url": "https://www.gov.uk/government/publications/the-green-book--2"
      },
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-12",
    "title": "Decision-making under Uncertainty: Khi dữ liệu không đủ, DA nên làm gì?",
    "category": "Đo lường và ra quyết định",
    "intro": "Không có đủ dữ liệu không đồng nghĩa phải chờ vô hạn. Hãy xác định phương án, tổn thất có thể chịu và giá trị của việc tìm hiểu thêm.",
    "sections": [
      {
        "title": "Đưa mức không chắc chắn vào phép tính",
        "text": "Một pilot tốn 10 triệu. Nếu thành công, tạo lợi ích 30 triệu trước chi phí pilot; nếu thất bại, lợi ích bằng 0. Với xác suất thành công giả định 0,4, giá trị kỳ vọng ròng là 0,4×30−10=2 triệu.\n\nExpected value là trung bình theo các kịch bản và xác suất đã giả định, không bảo đảm bạn sẽ lãi 2 triệu. Lần thực hiện này có thể lãi 20 triệu hoặc lỗ 10 triệu."
      },
      {
        "title": "Tìm ngưỡng đổi quyết định bằng sensitivity analysis",
        "text": "Trong ví dụ, EV=30p−10; hòa vốn khi p=1/3. Nếu p=0,2 thì EV=−4 triệu; p=0,6 thì EV=8 triệu. Khi ước lượng p còn dao động quanh 1/3, tìm hiểu thêm có thể làm đổi lựa chọn.\n\nKiểm tra cả mức lợi ích và chi phí, không chỉ p. Xác suất do chuyên gia giả định cần ghi rõ nguồn và phạm vi; không trình bày như tần suất đã đo."
      },
      {
        "title": "Giá trị của thông tin là giá trị cải thiện quyết định",
        "text": "Với p=0,4, nếu có thông tin hoàn hảo trước khi chọn, chỉ triển khai ở trạng thái thành công. Giá trị kỳ vọng là 0,4×20=8 triệu, so với lựa chọn triển khai ngay có EV=2 triệu. Giá trị thông tin hoàn hảo là 6 triệu trong mô hình này.\n\nĐây là trần lý thuyết, không phải ngân sách mặc định cho khảo sát. Thông tin thực tế có sai số, đến chậm và có chi phí; giá trị của nó có thể thấp hơn nhiều hoặc không đổi quyết định."
      },
      {
        "title": "Chọn theo rủi ro và khả năng quay lại",
        "text": "Nếu doanh nghiệp không chịu được mất 10 triệu, EV dương chưa đủ để triển khai. Có thể giảm quy mô, đặt stop rule hoặc chọn phương án ít rủi ro. Pilot nhỏ cũng có giới hạn: kết quả có thể không áp dụng khi mở rộng.\n\nNêu lựa chọn hiện tại, giả định quyết định, mức thiệt hại tối đa và tín hiệu sẽ khiến dừng. Một quyết định có điều kiện rõ ràng hữu ích hơn lời khẳng định chắc chắn giả tạo."
      }
    ],
    "flow": [
      {
        "title": "Kịch bản",
        "detail": "Lãi 20 hoặc lỗ 10 triệu"
      },
      {
        "title": "Giả định",
        "detail": "Xác suất thành công p"
      },
      {
        "title": "Ngưỡng",
        "detail": "Hòa vốn khi p = 1/3"
      },
      {
        "title": "Hành động",
        "detail": "Pilot phù hợp mức chịu rủi ro"
      }
    ],
    "table": {
      "caption": "Phân tích độ nhạy; triệu đồng",
      "columns": [
        "p thành công",
        "EV = 30p − 10",
        "So với không làm"
      ],
      "rows": [
        [
          "0,2",
          "−4",
          "Thấp hơn"
        ],
        [
          "1/3",
          "0",
          "Ngang nhau"
        ],
        [
          "0,4",
          "2",
          "Cao hơn theo EV"
        ],
        [
          "0,6",
          "8",
          "Cao hơn theo EV"
        ]
      ]
    },
    "sources": [
      {
        "title": "HM Treasury — Green Book: So sánh chi phí, lợi ích và rủi ro",
        "url": "https://www.gov.uk/government/publications/the-green-book--2"
      },
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-13",
    "title": "Observation, Insight và Recommendation: Đâu mới là giá trị thực sự của Data Analyst?",
    "category": "Tạo giá trị kinh doanh",
    "intro": "“Doanh thu giảm 20%, cần cải thiện conversion” chưa đủ giúp một nhóm hành động. Cần nối quan sát với ý nghĩa, bằng chứng và một lựa chọn cụ thể.",
    "sections": [
      {
        "title": "Một câu đúng nhưng không giúp chọn việc",
        "text": "Observation: doanh thu từ 200 xuống 160 triệu trong hai kỳ cùng độ dài. Đây là mô tả. “Cần tăng doanh thu” lặp lại mục tiêu, chưa phải recommendation. “Khách không thích sản phẩm” lại vượt quá những gì hai con số cho phép.\n\nGiá trị của phân tích nằm ở việc làm giảm sự mơ hồ của quyết định: nên điều tra gì trước, thử phương án nào, và điều gì chưa đủ bằng chứng."
      },
      {
        "title": "Insight cần một so sánh có ý nghĩa và cơ chế hợp lý",
        "text": "Sau phân rã, Web giảm 40 triệu trong khi App không đổi; traffic và AOV Web giữ nguyên. Điều này thu hẹp vấn đề về số đơn trên mỗi phiên Web theo các định nghĩa đã chốt.\n\nNếu log lỗi tăng ở bước xác nhận, có thêm bằng chứng để ưu tiên checkout. Nhưng “Web giải thích chênh lệch” là kết luận số học; “lỗi checkout gây mất đơn” cần kiểm chứng cơ chế. Ghi tách hai mức lập luận này."
      },
      {
        "title": "Recommendation cần hành động, người làm và phép đo",
        "text": "Đề xuất: đội Product và Engineering kiểm tra lỗi xác nhận ở phiên bản Web hiện tại trong ngày; nếu tái hiện được, rollback có kiểm soát và theo dõi tỷ lệ lỗi, đơn Paid cùng guardrail.\n\nNêu vì sao ưu tiên việc này hơn tăng quảng cáo: traffic không giảm, còn dấu hiệu lỗi nằm gần bước tạo đơn. Chỉ ra điều kiện đổi hướng, chẳng hạn log đối soát cho thấy lỗi không tương ứng đơn thất bại."
      },
      {
        "title": "Viết một đoạn để người nhận quyết định được",
        "text": "“Doanh thu giảm 40 triệu, toàn bộ chênh lệch ròng nằm ở Web. Traffic và AOV Web không đổi; đơn/phiên giảm. Ưu tiên kiểm tra checkout trước khi tăng ngân sách, nhưng chưa khẳng định lỗi là nguyên nhân cho đến khi đối soát log. Product phụ trách xác nhận trong ngày.”\n\nĐoạn này có dữ kiện, suy luận, mức chắc chắn và bước tiếp theo. Chất lượng insight không nằm ở việc dùng một từ bất ngờ, mà ở giá trị phân biệt giữa các lựa chọn."
      }
    ],
    "flow": [
      {
        "title": "Quan sát",
        "detail": "Tổng giảm 40 triệu"
      },
      {
        "title": "Diễn giải",
        "detail": "Chênh lệch tập trung ở Web"
      },
      {
        "title": "Giả thuyết",
        "detail": "Có thể nằm ở checkout"
      },
      {
        "title": "Đề xuất",
        "detail": "Kiểm tra log trước khi tăng ads"
      }
    ],
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-14",
    "title": "80/20 Thinking: Làm sao tìm ra 20% vấn đề tạo ra 80% tác động?",
    "category": "Tạo giá trị kinh doanh",
    "intro": "Pareto giúp tập trung nguồn lực, nhưng tỷ lệ 80/20 phải được kiểm tra trên dữ liệu. Đừng ép dữ liệu ra đúng một quy tắc kinh nghiệm.",
    "sections": [
      {
        "title": "Xếp hạng theo tác động tuyệt đối",
        "text": "Năm nhóm lỗi gây mất đơn giả định là 48, 24, 12, 10 và 6 triệu đồng. Hai nhóm đầu chiếm 72% tổng 100 triệu, không phải 80%. Bốn mươi phần trăm nhóm tạo 72% tác động trong ví dụ này.\n\nĐường tích lũy giúp thấy điểm nào nguồn lực có thể tạo thay đổi đáng kể. Cần chỉ rõ “tác động” đang là đơn mất, doanh thu mất ước tính hay chi phí đã phát sinh."
      },
      {
        "title": "Không trộn giảm ròng với tổng thiệt hại",
        "text": "Nếu một nhóm giảm 50 triệu và nhóm khác tăng 20 triệu, tổng ròng giảm 30 triệu. Nói nhóm đầu “chiếm 167% mức giảm ròng” đúng phép chia nhưng dễ gây hiểu sai.\n\nCó thể trình bày riêng tổng giảm, tổng tăng và chênh lệch ròng. Khi xếp Pareto các khoản mất, dùng các thành phần không âm, cùng định nghĩa và không đếm trùng. Việc gán doanh thu mất cho lỗi cũng phải có cơ sở, không tự xem mọi lần lỗi là một đơn chắc chắn bị mất."
      },
      {
        "title": "Impact cao chưa chắc đáng làm trước",
        "text": "Một lỗi có tác động 48 triệu nhưng cần nhiều tuần để sửa; lỗi 24 triệu có thể sửa trong một ngày. Ước tính thêm phần tác động có thể thu hồi, độ tin cậy, công sức và rủi ro của giải pháp.\n\nĐiểm impact/effort là một công cụ so sánh, không phải phép đo khách quan nếu đầu vào chỉ là đánh giá chủ quan. Các việc phụ thuộc nhau hoặc có yêu cầu bắt buộc không nên bị loại chỉ vì điểm thấp."
      },
      {
        "title": "Theo dõi thứ tự ưu tiên sau can thiệp",
        "text": "Khi sửa lỗi lớn, các nhóm còn lại đổi tỷ trọng. Cập nhật Pareto bằng cả giá trị tuyệt đối để tránh nghĩ vấn đề nhỏ đang tăng chỉ vì mẫu số đã giảm.\n\nGiữ một phần thời gian điều tra nhóm nhỏ hoặc rủi ro hiếm có hậu quả nghiêm trọng. Tập trung không có nghĩa bỏ hoàn toàn các phần chưa nằm ở đầu bảng."
      }
    ],
    "flow": [
      {
        "title": "Xếp giảm dần",
        "detail": "48 · 24 · 12 · 10 · 6"
      },
      {
        "title": "Tích lũy",
        "detail": "48% · 72% · 84% · 94% · 100%"
      },
      {
        "title": "Cân nhắc",
        "detail": "Khả năng thu hồi và công sức"
      },
      {
        "title": "Ưu tiên",
        "detail": "Chọn việc rồi đo lại"
      }
    ],
    "table": {
      "caption": "Pareto trên số liệu giả lập; triệu đồng",
      "columns": [
        "Nhóm lỗi",
        "Tác động",
        "Tích lũy"
      ],
      "rows": [
        [
          "A",
          "48",
          "48%"
        ],
        [
          "B",
          "24",
          "72%"
        ],
        [
          "C",
          "12",
          "84%"
        ],
        [
          "D",
          "10",
          "94%"
        ],
        [
          "E",
          "6",
          "100%"
        ]
      ]
    },
    "sources": [
      {
        "title": "HM Treasury — Green Book: So sánh chi phí, lợi ích và rủi ro",
        "url": "https://www.gov.uk/government/publications/the-green-book--2"
      },
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  },
  {
    "id": "mindset-15",
    "title": "Case Study: Một Data Analyst giỏi sẽ tư duy thế nào khi doanh thu giảm 20%?",
    "category": "Tạo giá trị kinh doanh",
    "intro": "Hai kỳ đủ 30 ngày, doanh thu từ 200 xuống 160 triệu. Đi qua từng bước để thấy phần nào là kết quả tính toán, phần nào còn là giả thuyết.",
    "sections": [
      {
        "title": "Chốt quyết định và đối soát mức giảm",
        "text": "Stakeholder muốn biết nên tăng quảng cáo hay xử lý vấn đề trong sản phẩm. Chốt doanh thu là tổng giá trị đơn Paid, cùng quy tắc hoàn/hủy, múi giờ và độ trễ. Đối soát warehouse với hệ thống đơn hàng trước khi giải thích mức giảm.\n\nSo kỳ có độ dài bằng nhau vẫn chưa đủ loại mùa vụ: lịch khuyến mại, ngày trong tuần và tồn kho có thể khác. Ghi nhận các khác biệt đó vào giả thuyết, không tự điều chỉnh số liệu đến khi chúng đẹp hơn."
      },
      {
        "title": "Phân rã và tính đúng phần đóng góp",
        "text": "Web: 10.000 phiên, từ 500 xuống 300 đơn, AOV giữ 200.000đ. App: 20.000 phiên, 500 đơn và AOV 200.000đ ở cả hai kỳ. Web từ 100 xuống 60 triệu; App giữ 100 triệu.\n\nTổng giảm 40 triệu, tương ứng 20%. Conversion Web từ 5% xuống 3%: giảm 2 điểm phần trăm, hay giảm tương đối 40%. Chênh lệch ròng tập trung ở Web; điều này chưa nói nguyên nhân là trải nghiệm Web."
      },
      {
        "title": "Đưa ra giả thuyết cạnh tranh và phép kiểm tra",
        "text": "Ba hướng đầu: event đo lường thiếu; traffic Web đổi cơ cấu; checkout hoặc tồn kho có vấn đề. Kiểm tra số đơn server để phân biệt lỗi tracking; chia khách mới/cũ và nguồn vào để kiểm tra cơ cấu; đối chiếu log thanh toán, release và tồn kho.\n\nNếu chỉ event giảm mà đơn server ổn, sửa đo lường. Nếu cả hai giảm nhưng từng nhóm chuyển đổi ổn, xem thay đổi cơ cấu. Nếu lỗi tập trung ở một bước sau release và có thể tái hiện, ưu tiên sửa cơ chế đó. Đây là các nhánh quyết định, không phải kết quả đã quan sát thêm."
      },
      {
        "title": "Ước lượng cơ hội với điều kiện rõ ràng",
        "text": "Nếu phục hồi được 200 đơn Web ở AOV 200.000đ thì doanh thu có thể tăng lại 40 triệu, giữ các yếu tố khác không đổi. Đây là kịch bản, không phải dự báo chắc chắn. Với lợi nhuận đóng góp giả định 25%, giá trị trước chi phí sửa là 10 triệu.\n\nMua thêm traffic ở conversion hiện tại có chi phí và có thể không sửa nút thắt. So phương án sửa, tăng ads và chờ thêm bằng lợi ích có điều kiện, thời gian, độ tin cậy và rủi ro."
      },
      {
        "title": "Bàn giao một quyết định có thể theo dõi",
        "text": "Đề xuất bước đầu: xác nhận dữ liệu và điều tra Web trước khi tăng ngân sách đại trà. Giao người phụ trách, mốc trả kết quả và điều kiện chuyển nhánh. Khi triển khai sửa, theo dõi lỗi, conversion, đơn server, lợi nhuận và guardrail.\n\nBáo cáo cuối tách rõ: đã biết doanh thu giảm ở đâu; đang kiểm tra vì sao; khuyến nghị làm gì ngay; và khi nào đủ bằng chứng để mở rộng hoặc quay lại. Không cần dựng một câu chuyện nguyên nhân hoàn chỉnh khi dữ liệu chưa cho phép."
      }
    ],
    "flow": [
      {
        "title": "Đối soát",
        "detail": "Giảm thật hay lỗi đo?"
      },
      {
        "title": "Phân rã",
        "detail": "Web −40; App 0 triệu"
      },
      {
        "title": "Kiểm chứng",
        "detail": "Cơ cấu, checkout, tồn kho"
      },
      {
        "title": "Quyết định",
        "detail": "Hành động có điều kiện"
      }
    ],
    "table": {
      "caption": "Case xuyên suốt; mỗi phiên tối đa một đơn Paid, doanh thu chưa trừ chi phí",
      "columns": [
        "Kênh / kỳ",
        "Phiên",
        "Đơn Paid",
        "AOV",
        "Doanh thu"
      ],
      "rows": [
        [
          "Web trước",
          "10.000",
          "500",
          "200.000đ",
          "100 triệu"
        ],
        [
          "Web sau",
          "10.000",
          "300",
          "200.000đ",
          "60 triệu"
        ],
        [
          "App trước",
          "20.000",
          "500",
          "200.000đ",
          "100 triệu"
        ],
        [
          "App sau",
          "20.000",
          "500",
          "200.000đ",
          "100 triệu"
        ]
      ]
    },
    "sources": [
      {
        "title": "AQuA Book — Phạm vi, giả định và chất lượng phân tích",
        "url": "https://www.gov.uk/guidance/the-aqua-book"
      }
    ]
  }
]
