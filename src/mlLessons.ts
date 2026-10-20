export type MlLesson = {
  id: string
  title: string
  category: string
  intro: string
  goals: string[]
  sections: {
    title: string
    text: string
    formula?: { math: string; reading: string }
    table?: { caption: string; columns: string[]; rows: string[][] }
    code?: string
  }[]
  worked: { title: string; steps: string[]; conclusion: string }
  exercise: string
  answer: string
  takeaway: string
  sources: { title: string; url: string }[]
}

export const mlLessons: MlLesson[] = [
  {
    "id": "ml-01",
    "category": "Nền tảng Machine Learning",
    "title": "Machine Learning là gì? Data Analyst có thực sự cần học?",
    "intro": "Một cửa hàng muốn biết khách nào có thể không quay lại mua hàng. Thay vì chỉ dựa vào phán đoán, họ có thể dùng lịch sử mua sắm để tìm ra những dấu hiệu chung. Qua ví dụ này, bạn sẽ hiểu Machine Learning học từ dữ liệu như thế nào và làm sao biết dự đoán của mô hình có đáng tin hay không.",
    "goals": [
      "Hiểu mô hình dùng lịch sử mua hàng để dự đoán khách có quay lại hay không.",
      "Biết vì sao cần kiểm tra mô hình trên dữ liệu chưa dùng để huấn luyện."
    ],
    "sections": [
      {
        "title": "Từ một khách hàng đến một mẫu học",
        "text": "Cửa hàng muốn biết khách nào sẽ không mua trong 30 ngày tới. Tại ngày chốt, ghi số ngày từ lần mua cuối (recency), số đơn 90 ngày (frequency) và chi tiêu 90 ngày (monetary). Ba số này tạo thành đầu vào X; kết quả có mua tiếp hay không tạo thành nhãn y.\n\nMột mẫu học là cặp (X, y) của một khách tại một mốc chốt. Khi huấn luyện, nhãn đã được quan sát; khi sử dụng, mô hình chỉ nhận X và phải dự đoán phần y chưa biết.",
        "table": {
          "caption": "Sáu khách giả định, nhãn đã đủ 30 ngày quan sát",
          "columns": [
            "Khách",
            "Recency (ngày)",
            "Frequency (đơn)",
            "Monetary (triệu)",
            "Churn y"
          ],
          "rows": [
            [
              "A",
              "5",
              "8",
              "4",
              "0"
            ],
            [
              "B",
              "12",
              "5",
              "2,5",
              "0"
            ],
            [
              "C",
              "40",
              "2",
              "0,8",
              "1"
            ],
            [
              "D",
              "55",
              "1",
              "0,3",
              "1"
            ],
            [
              "E",
              "70",
              "1",
              "0,4",
              "1"
            ],
            [
              "F",
              "20",
              "3",
              "1,2",
              "0"
            ]
          ]
        }
      },
      {
        "title": "Mô hình là một hàm có tham số",
        "text": "Bắt đầu bằng quy tắc: nếu recency lớn hơn t thì dự đoán churn. Cấu trúc “so với một ngưỡng” là dạng mô hình; t là tham số có thể chọn. Với t = 60, chỉ E được cảnh báo; với t = 30, C, D, E được cảnh báo.\n\nML mở rộng ý tưởng này: thay vì tự ấn định mọi tham số, dùng dữ liệu để chọn chúng. Một mô hình phức tạp có thể kết hợp nhiều feature và nhiều tham số, nhưng vẫn là một ánh xạ từ đầu vào sang dự đoán.",
        "formula": {
          "math": "\\hat y=f_\\theta(X)",
          "reading": "X: feature đã biết; θ: tham số được học; ŷ: đầu ra dự đoán."
        }
      },
      {
        "title": "“Học” nghĩa là giảm một hàm mất mát",
        "text": "Cần một con số đo mô hình sai bao nhiêu. Với bài toán phân loại đơn giản ở đây, thử đếm tỷ lệ nhãn dự đoán sai. Ngưỡng 60 sai ở C và D: 2/6. Ngưỡng 30 đúng cả 6 dòng: 0/6. Việc thử các tham số và chọn loss nhỏ hơn là một dạng học.\n\nCác thuật toán sau dùng loss phù hợp hơn: hồi quy dùng sai số bình phương, logistic dùng log loss. Cùng một mô hình có thể được học theo những tiêu chí khác nhau; tiêu chí đó ảnh hưởng điều mô hình ưu tiên.",
        "formula": {
          "math": "L(\\theta)=\\frac{1}{n}\\sum_{i=1}^{n}\\ell(y_i,f_\\theta(X_i))",
          "reading": "ℓ là loss của một dòng; L là loss trung bình trên n dòng."
        }
      },
      {
        "title": "Vì sao khớp sáu khách chưa đủ?",
        "text": "Ngưỡng 30 được chọn từ chính sáu dòng trên. Kết quả 0 lỗi chỉ chứng minh nó khớp bảng đã xem; một khách mới recency 35 vẫn có thể quay lại. Khả năng tổng quát hóa là làm tốt trên dữ liệu chưa tham gia việc chọn mô hình.\n\nCần so quy tắc hiện tại, mô hình mới và cách luôn dự đoán lớp phổ biến trên cùng dữ liệu đánh giá. Trong bảng cân bằng này, luôn đoán ở lại sai 3/6. Baseline đó giúp hiểu mức cải thiện, nhưng không thay thế test ở kỳ sau."
      },
      {
        "title": "Vai trò của ML trong phân tích dữ liệu",
        "text": "SQL có thể trả lời “bao nhiêu khách đã lâu chưa mua”; mô hình trả lời “với thông tin hiện có, ai có nguy cơ không mua tiếp”. Cả hai dùng chung dữ liệu nhưng có đầu ra và cách kiểm chứng khác nhau.\n\nDùng ML khi dự đoán phục vụ một quyết định lặp lại và có thể đo chất lượng trên các trường hợp mới. Nếu bài toán chỉ là tổng hợp doanh thu đã xảy ra, không cần thêm bước học tham số. AI là phạm vi rộng hơn; không phải mọi hệ thống AI hoặc mọi báo cáo phân tích đều dùng mô hình học từ bảng khách này."
      }
    ],
    "worked": {
      "title": "So hai ngưỡng trên bảng sáu khách",
      "steps": [
        "Với t = 60, dự đoán chỉ E churn. C và D bị bỏ sót → 2 lỗi.",
        "Với t = 30, dự đoán C, D, E churn → 0 lỗi trên dữ liệu đã dùng chọn ngưỡng.",
        "Baseline luôn đoán ở lại có 3 lỗi trên 6 khách.",
        "Chốt quy tắc rồi kiểm tra trên một kỳ mới; không gọi 0 lỗi trên train là độ chính xác thực tế."
      ],
      "conclusion": ""
    },
    "exercise": "Một báo cáo chỉ cần tổng doanh thu Paid theo tháng. Có cần ML không?",
    "answer": "Chưa cần. Truy vấn tổng hợp và biểu đồ đã trả lời câu hỏi. Chỉ thêm ML khi có mục tiêu dự đoán hoặc tìm cấu trúc rõ ràng.",
    "takeaway": "Bắt đầu từ quyết định và baseline, không bắt đầu từ tên thuật toán.",
    "sources": [
      {
        "title": "scikit-learn · Bắt đầu với ML",
        "url": "https://scikit-learn.org/stable/getting_started.html"
      }
    ]
  },
  {
    "id": "ml-02",
    "category": "Nền tảng Machine Learning",
    "title": "Supervised, Unsupervised và Reinforcement Learning khác nhau thế nào?",
    "intro": "Ba cách học khác nhau ở dữ liệu phản hồi và mục tiêu tối ưu. Từ cùng bảng khách hàng, hãy xác định đầu ra trước khi chọn thuật toán.",
    "goals": [
      "Chuyển câu hỏi kinh doanh thành classification, regression hoặc clustering.",
      "Phân biệt học từ nhãn với học từ phần thưởng."
    ],
    "sections": [
      {
        "title": "Supervised: có đầu vào và đáp án để đối chiếu",
        "text": "Supervised Learning dùng các cặp (X, y). Thuật toán tạo ŷ từ X, so với y rồi điều chỉnh tham số để giảm loss. Khi dự đoán khách mới, y không được đưa vào đầu vào.\n\nNhãn không nhất thiết do con người gõ tay: churn có thể được tính từ giao dịch sau ngày chốt. Điều quan trọng là định nghĩa nhãn nhất quán và đã đủ thời gian quan sát."
      },
      {
        "title": "Classification và regression khác nhau ở đầu ra",
        "text": "Nếu y là lớp rời rạc như churn/ở lại, đó là classification. Mô hình có thể tạo xác suất trước, rồi quy đổi sang nhãn bằng threshold. Nếu y là một đại lượng số như chi tiêu tháng tới, đó là regression.\n\nMã khách là số không làm bài toán thành regression. Ngược lại, dự đoán số đơn vẫn có thể là regression dù số đơn là số nguyên. Chọn theo ý nghĩa của y, không theo cách lưu cột.",
        "table": {
          "caption": "Ba câu hỏi từ cùng nguồn giao dịch",
          "columns": [
            "Câu hỏi",
            "Đầu ra",
            "Cách học"
          ],
          "rows": [
            [
              "Khách có churn không?",
              "0 hoặc 1",
              "Classification"
            ],
            [
              "Khách chi bao nhiêu tháng tới?",
              "Giá trị tiền",
              "Regression"
            ],
            [
              "Có những nhóm hành vi nào?",
              "ID cụm chưa có sẵn",
              "Clustering"
            ]
          ]
        }
      },
      {
        "title": "Unsupervised: tối ưu cấu trúc, không so với nhãn thật",
        "text": "K-means nhận X nhưng không nhận đáp án nhóm. Nó tìm các tâm để tổng bình phương khoảng cách từ điểm đến tâm gần nhất nhỏ. Vì mục tiêu là khoảng cách, cách scale và chọn feature quyết định ý nghĩa “giống nhau”.\n\nVí dụ nhóm dựa trên RFM có thể khác nhóm dựa trên danh mục sản phẩm. Cluster 0 chỉ là một mã; muốn gọi “mua đều” phải kiểm tra hành vi thực trong cụm. Điểm silhouette đo độ tách cụm chứ không chứng minh chiến dịch marketing hiệu quả."
      },
      {
        "title": "Reinforcement: học một chính sách qua tương tác",
        "text": "Một tác nhân ở trạng thái s chọn hành động a, nhận phần thưởng r và chuyển sang trạng thái mới. Mục tiêu là phần thưởng tích lũy, có thể gồm cả tác động về sau. Chính sách π quyết định hành động từ trạng thái.\n\nVí dụ chọn mức ưu đãi qua nhiều lần tương tác: ưu đãi hôm nay có thể ảnh hưởng thói quen mua ngày mai. Hệ thống phải cân bằng khai thác lựa chọn đã tốt với thử lựa chọn chưa biết. Một bảng ghi ai được ưu đãi không tự đủ để đánh giá mọi chính sách khác; đây không phải bước bắt buộc của khóa DA nhập môn.",
        "formula": {
          "math": "G_t=\\sum_{k=0}^{\\infty}\\gamma^k r_{t+k+1}",
          "reading": "Gₜ là tổng phần thưởng có chiết khấu; γ từ 0 đến dưới 1 trong biểu thức vô hạn này làm phần thưởng xa được cân nhẹ hơn."
        }
      },
      {
        "title": "Cách chọn nhóm bài toán trong thực tế",
        "text": "Viết đầu ra cần dùng trước: một nhãn, một con số, các nhóm tương tự hay một chuỗi hành động. Sau đó kiểm tra phản hồi sẵn có: nhãn quan sát được, dữ liệu không nhãn hay phần thưởng từ môi trường.\n\nMột dự án có thể kết hợp nhiều cách học. Phân cụm để mô tả nhóm khách không thay cho mô hình dự đoán churn; muốn dự đoán churn vẫn cần nhãn churn và đánh giá classification."
      }
    ],
    "worked": {
      "title": "Chọn đúng kiểu bài toán",
      "steps": [
        "Dự đoán số tiền khách chi tháng tới → regression, vì đáp án là một giá trị số.",
        "Dự đoán khách có ngừng mua không → classification, vì đáp án là nhãn.",
        "Chia khách thành nhóm hành vi khi chưa có nhãn → clustering.",
        "Học chuỗi hành động qua phần thưởng → reinforcement learning, cần môi trường tương tác phù hợp."
      ],
      "conclusion": "Tên thuật toán chỉ có ý nghĩa sau khi đã xác định đầu ra và cách đánh giá."
    },
    "exercise": "Dự đoán doanh thu là classification vì có cột đáp án, đúng không?",
    "answer": "Không. Có đáp án nghĩa là supervised. Nếu đáp án là doanh thu dạng số thì đây là regression.",
    "takeaway": "Có nhãn hay không là một câu hỏi; nhãn là loại hay số là câu hỏi tiếp theo.",
    "sources": [
      {
        "title": "scikit-learn · Bắt đầu với ML",
        "url": "https://scikit-learn.org/stable/getting_started.html"
      },
      {
        "title": "Sutton & Barto · Reinforcement Learning: An Introduction",
        "url": "https://mitpress.mit.edu/9780262039246/reinforcement-learning/"
      }
    ]
  },
  {
    "id": "ml-03",
    "category": "Nền tảng Machine Learning",
    "title": "Một dự án Machine Learning thực tế diễn ra như thế nào?",
    "intro": "Một dự án ML là chuỗi tạo dữ liệu, học mô hình, kiểm tra rồi dùng dự đoán. Bài này theo một sản phẩm cụ thể: danh sách khách có nguy cơ churn xuất mỗi tuần.",
    "goals": [
      "Biết đầu vào, đầu ra và tiêu chí kiểm tra ở từng bước.",
      "Phân biệt tham số học từ train với lựa chọn thiết kế trên validation."
    ],
    "sections": [
      {
        "title": "Định nghĩa sản phẩm trước khi tạo mô hình",
        "text": "Sản phẩm cần bàn giao là một bảng khách theo thứ tự ưu tiên vào thứ Hai. Mỗi dòng có customer_id, ngày chốt, score và phiên bản mô hình. Đội chăm sóc có 100 lượt liên hệ, nên metric danh sách phải xét đúng giới hạn đó.\n\nChurn trong bài được định nghĩa là không có đơn Paid trong 30 ngày sau chốt. Nhóm đủ điều kiện là người đã từng mua và được phép liên hệ. Đây là một hợp đồng dữ liệu: đổi cửa sổ churn hoặc nhóm khách là đổi bài toán."
      },
      {
        "title": "Tạo snapshot và kiểm tra EDA",
        "text": "Với mỗi ngày chốt, tổng hợp recency, số đơn và chi tiêu từ lịch sử trước chốt. Nối thêm nhãn từ cửa sổ tương lai đã kết thúc. Lưu cả ngày sự kiện lẫn thời điểm dữ liệu có mặt trong hệ thống nếu có độ trễ.\n\nEDA ở đây phải trả lời các câu hỏi cụ thể: có bao nhiêu khách mỗi kỳ, tỷ lệ churn bao nhiêu, feature nào thiếu, khách mới có bị loại và cùng ID có nhiều dòng hợp lệ không? Kết quả là bảng đặc trưng cùng báo cáo kiểm tra, không chỉ các biểu đồ đẹp."
      },
      {
        "title": "Tách train, validation, test và dựng baseline",
        "text": "Train dùng học các tham số như mean để scale và hệ số mô hình. Validation dùng chọn loại mô hình, độ sâu cây, mức regularization và threshold. Test giữ để đo sau khi các lựa chọn đã chốt.\n\nBaseline cho sản phẩm này là xếp khách theo recency. Đánh giá baseline và mô hình bằng precision@100 trên cùng kỳ đủ nhãn. Như vậy phép so trả lời trực tiếp: với cùng 100 lượt, danh sách nào tìm được nhiều khách churn hơn?",
        "table": {
          "caption": "Đầu ra kiểm chứng của mỗi bước",
          "columns": [
            "Bước",
            "Sản phẩm",
            "Kiểm tra chính"
          ],
          "rows": [
            [
              "Dữ liệu",
              "Snapshot khách theo kỳ",
              "Khóa, mốc thời gian, nhãn đủ hạn"
            ],
            [
              "Training",
              "Pipeline đã fit",
              "Chỉ học tham số từ train"
            ],
            [
              "Validation",
              "Cấu hình và chính sách chọn",
              "Cùng metric, cùng giới hạn 100"
            ],
            [
              "Test",
              "Bảng lỗi và metric cuối",
              "Không sửa lựa chọn theo test"
            ],
            [
              "Vận hành",
              "Danh sách score có phiên bản",
              "Đủ dòng, đúng schema, đúng lịch"
            ]
          ]
        }
      },
      {
        "title": "Fit khác predict như thế nào?",
        "text": "Fit tìm tham số từ dữ liệu train. Predict hoặc predict_proba dùng các tham số đã lưu để tạo đầu ra; không học lại mean, danh mục hay hệ số từ file đầu vào mới.\n\nMột pipeline gom các phép biến đổi và mô hình thành một đối tượng. Lúc fit, các bước học thống kê từ train; lúc predict, cùng các bước đó áp dụng nhất quán. Giữ phiên bản dữ liệu, cấu hình và seed để truy lại một lần chạy."
      },
      {
        "title": "Đưa vào sử dụng và đóng vòng phản hồi",
        "text": "Trong ví dụ, chạy theo batch mỗi tuần là đủ: lấy snapshot, kiểm tra nguồn, tạo score, áp dụng điều kiện hợp lệ rồi xuất top 100. Nếu dữ liệu nguồn thiếu, cần dừng hoặc quay về quy tắc dự phòng thay vì xuất danh sách có vẻ đầy đủ.\n\nSau 30 ngày mới có nhãn để đo chất lượng churn. Trước đó có thể theo dõi lỗi pipeline và phân bố score, nhưng chưa gọi đó là accuracy. Muốn biết chăm sóc giữ thêm được bao nhiêu khách, thiết kế pilot có đối chứng; metric dự đoán không thay thế metric tác động."
      }
    ],
    "worked": {
      "title": "Một bản bàn giao tối thiểu cho churn",
      "steps": [
        "Brief: mỗi thứ Hai chọn 100 khách đủ điều kiện để đội chăm sóc xem xét.",
        "Tài liệu dữ liệu: mốc chốt, cửa sổ lịch sử, định nghĩa churn và cách loại trùng.",
        "Kết quả đánh giá: baseline, metric trên kỳ test sau, ngưỡng được chọn từ validation.",
        "Vận hành: file điểm theo phiên bản, cảnh báo thiếu nguồn và lịch đối soát nhãn sau 30 ngày."
      ],
      "conclusion": "Một mô hình dùng được cần cả dữ liệu, quy trình và người chịu trách nhiệm."
    },
    "exercise": "Mô hình đã deploy có nghĩa dự án kết thúc chưa?",
    "answer": "Chưa. Nguồn dữ liệu, hành vi khách và hiệu quả chăm sóc có thể đổi. Cần theo dõi, đối soát và cập nhật có kế hoạch.",
    "takeaway": "Training là một bước trong vòng lặp, không phải toàn bộ dự án.",
    "sources": [
      {
        "title": "scikit-learn · Bắt đầu với ML",
        "url": "https://scikit-learn.org/stable/getting_started.html"
      },
      {
        "title": "scikit-learn · Data leakage",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html"
      }
    ]
  },
  {
    "id": "ml-04",
    "category": "Chuẩn bị dữ liệu cho ML",
    "title": "Feature và Target: Chuyển bài toán kinh doanh thành bài toán ML",
    "intro": "Một bảng ML đúng phải mô tả rõ mỗi dòng, thông tin có trước thời điểm dự đoán và kết quả tương lai cần học. Bài này xây trực tiếp bảng churn ở cấp khách-ngày chốt.",
    "goals": [
      "Viết feature, target và cửa sổ thời gian thành quy tắc cụ thể.",
      "Phân biệt thời điểm sự kiện với thời điểm thông tin sẵn có."
    ],
    "sections": [
      {
        "title": "Đơn vị dự đoán: khách tại một ngày chốt",
        "text": "Khóa của bảng là (customer_id, snapshot_date), không chỉ customer_id. Một khách có snapshot tháng 3 và tháng 4 là hai lần dự đoán khác nhau. Tất cả feature trong một dòng phải mô tả cùng mốc chốt.\n\nMỗi đơn có thể có nhiều sản phẩm, nên trước khi tổng hợp cần xác định số đơn duy nhất và doanh thu ở đúng cấp độ. Nếu nối bảng khách với dòng sản phẩm rồi đếm dòng, frequency bị thổi phồng."
      },
      {
        "title": "Xây các feature có ý nghĩa nghiệp vụ",
        "text": "Recency = số ngày từ lần mua Paid cuối đến ngày chốt. Frequency = số order_id Paid duy nhất trong 90 ngày trước chốt. Monetary = tổng giá trị Paid trong cùng cửa sổ, theo quy tắc hoàn tiền đã chốt.\n\nCó thể thêm tenure, tỷ lệ đơn hủy hoặc thay đổi frequency giữa hai cửa sổ. Đừng đưa ID thành số liên tục để mô hình “đo khoảng cách khách”. Feature phải giữ cùng định nghĩa giữa train và lúc sử dụng.",
        "table": {
          "caption": "Một snapshot giả định tại đầu ngày 01/04",
          "columns": [
            "Thông tin",
            "Giá trị",
            "Vai trò"
          ],
          "rows": [
            [
              "Lần mua cuối",
              "12/03",
              "Tính recency = 20 ngày"
            ],
            [
              "Đơn Paid trong 90 ngày trước chốt",
              "3",
              "Feature frequency"
            ],
            [
              "Chi tiêu 90 ngày trước chốt",
              "1,2 triệu",
              "Feature monetary"
            ],
            [
              "Đơn Paid từ 01/04 đến trước 01/05",
              "0",
              "Tạo target churn = 1"
            ],
            [
              "customer_id",
              "G",
              "Khóa nối, không là đại lượng số"
            ]
          ]
        }
      },
      {
        "title": "Target là một phép đo trong tương lai",
        "text": "Với định nghĩa học tập, y = 1 nếu khách không có đơn Paid trong [t, t+30 ngày); y = 0 nếu có. Dùng khoảng nửa kín giúp một giao dịch ở đúng biên không được tính hai lần.\n\nChỉ gán nhãn sau khi đã đủ cả cửa sổ và dữ liệu hoàn tất cập nhật. Nếu hôm nay mới t+10, nhãn chưa biết. Coi “chưa thấy mua” là “churn” lúc này tạo sai nhãn có hệ thống.",
        "formula": {
          "math": "y_t=\\mathbf{1}\\!\\left(N_{\\mathrm{Paid}}[t,t+30)=0\\right)",
          "reading": "Hàm chỉ báo bằng 1 khi số đơn Paid trong 30 ngày tương lai bằng 0."
        }
      },
      {
        "title": "Feature leakage: một cột đúng nhưng không được biết",
        "text": "Số đơn trong tháng sau, ngày đóng tài khoản và kết quả gọi chăm sóc sau chốt đều có thể giúp dự đoán rất tốt vì chúng chứa thông tin về kết quả. Nhưng chúng chưa tồn tại tại t, nên không phải feature hợp lệ.\n\nCũng kiểm tra độ trễ: giao dịch xảy ra tối hôm trước nhưng đồng bộ vào trưa nay có thể chưa có khi mô hình chạy sáng nay. Backtest cần mô phỏng thông tin đã sẵn có, không chỉ lọc event_date < t."
      },
      {
        "title": "Feature engineering khác feature selection",
        "text": "Engineering tạo cách biểu diễn mới: từ lịch sử giao dịch thành frequency, recency hoặc xu hướng mua. Selection quyết định giữ những feature nào trong mô hình.\n\nNếu chọn feature vì nó tương quan mạnh với nhãn trên toàn bộ bảng rồi mới chia test, việc lựa chọn đã nhìn đáp án test. Các bước lựa chọn dựa vào dữ liệu cần nằm trong thiết kế train/validation phù hợp; định nghĩa nghiệp vụ và quy tắc thời gian được chốt trước."
      }
    ],
    "worked": {
      "title": "Chụp dữ liệu tại ngày 01/04",
      "steps": [
        "Đơn vị: một khách đủ điều kiện tại đầu ngày 01/04.",
        "Feature: số đơn và chi tiêu trong 90 ngày trước 01/04, theo dữ liệu đã cập nhật lúc chốt.",
        "Target churn = 1 nếu không có đơn Paid từ 01/04 đến trước 01/05; ngược lại bằng 0.",
        "Chỉ dùng dòng làm nhãn 30 ngày sau khi cửa sổ đó đã kết thúc."
      ],
      "conclusion": "Tách rõ lịch sử được biết và tương lai cần dự đoán."
    },
    "exercise": "Có thể dùng tổng chi tiêu tháng 4 để dự đoán churn tại 01/04 không?",
    "answer": "Không. Chi tiêu tháng 4 chưa có vào 01/04. Đưa vào sẽ làm mô hình nhìn trước một phần đáp án.",
    "takeaway": "Đánh giá từng feature bằng câu hỏi: “Lúc dự đoán đã biết điều này chưa?”",
    "sources": [
      {
        "title": "scikit-learn · Data leakage",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html"
      }
    ]
  },
  {
    "id": "ml-05",
    "category": "Chuẩn bị dữ liệu cho ML",
    "title": "Data Preprocessing: Vì sao dữ liệu quyết định chất lượng mô hình?",
    "intro": "Preprocessing biến bảng lẫn số, danh mục và giá trị thiếu thành đầu vào nhất quán cho mô hình. Bài này thực hiện từng phép biến đổi và chỉ rõ tham số nào phải học từ train.",
    "goals": [
      "Tính được imputation, one-hot encoding và standard scaling trên ví dụ nhỏ.",
      "Hiểu pipeline bảo vệ ranh giới train/test như thế nào."
    ],
    "sections": [
      {
        "title": "Giá trị thiếu: điền gì và học từ đâu?",
        "text": "Train có chi tiêu [100, 200, 300, thiếu]. Chọn median imputation thì median học từ ba số hợp lệ là 200; ô thiếu được thay bằng 200. Một dòng test thiếu cũng dùng lại 200, không tính median mới.\n\nĐiền thiếu làm mô hình chạy được nhưng giả định giá trị thay thế có thể đại diện cho dữ liệu thiếu. Nếu việc thiếu mang thông tin, thêm cột is_missing. Không tự điền khóa định danh, nhãn chưa biết hay coi giá thiếu là giá 0.",
        "table": {
          "caption": "Hai cột sau xử lý missing",
          "columns": [
            "Dòng",
            "Chi tiêu gốc",
            "Chi tiêu đã điền",
            "is_missing"
          ],
          "rows": [
            [
              "1",
              "100",
              "100",
              "0"
            ],
            [
              "2",
              "200",
              "200",
              "0"
            ],
            [
              "3",
              "300",
              "300",
              "0"
            ],
            [
              "4",
              "Trống",
              "200",
              "1"
            ]
          ]
        }
      },
      {
        "title": "One-hot encoding không tạo thứ tự giả",
        "text": "Với channel gồm Web và App, tạo hai cột channel_Web, channel_App. Web thành [1,0], App thành [0,1]. Cách này không giả định App “lớn gấp đôi” Web như mã hóa 1 và 2.\n\nNếu dùng mô hình tuyến tính có intercept, các cột one-hot đầy đủ tạo phụ thuộc tuyến tính; có thể bỏ một nhóm tham chiếu hoặc dùng regularization. Danh mục mới khi predict cần quy tắc rõ; handle_unknown=\"ignore\" tạo các cột của feature đó bằng 0, không có nghĩa mô hình đã học nhóm mới."
      },
      {
        "title": "Standard scaling: cùng thang đo, không phải cùng phân phối",
        "text": "StandardScaler tính z = (x−μ_train)/σ_train. Với train [100,200,300], mean = 200, độ lệch chuẩn theo mẫu số n khoảng 81,65. Giá trị 300 biến thành khoảng 1,225.\n\nĐổi đơn vị không tự biến dữ liệu lệch thành Normal. Một ngoại lệ lớn vẫn có thể ảnh hưởng mean và scale; RobustScaler dùng median/IQR là một lựa chọn khác. K-means nhạy với scale vì dùng khoảng cách; cây chia theo ngưỡng thường không cần standard scaling.",
        "formula": {
          "math": "z=\\frac{x-\\mu_{\\mathrm{train}}}{\\sigma_{\\mathrm{train}}}",
          "reading": "Tính μ và σ trên train; lưu lại để transform validation, test và dữ liệu mới."
        }
      },
      {
        "title": "Tại sao cần tách nhánh số và danh mục?",
        "text": "Cột số có thể cần median imputation rồi scaling; cột danh mục cần điền một nhãn thiếu và one-hot. ColumnTransformer cho phép hai nhánh xử lý khác nhau rồi ghép thành ma trận X.\n\nDữ liệu trùng và lỗi kiểu cần được xử lý theo khóa và ý nghĩa trước. Không tự loại mọi bản ghi giống nhau về feature: hai khách khác nhau có cùng RFM vẫn là hai quan sát hợp lệ."
      },
      {
        "title": "Pipeline: giữ đúng trình tự fit và transform",
        "text": "Đặt ColumnTransformer và mô hình trong cùng Pipeline. Gọi fit trên X_train; khi predict, pipeline tự transform bằng các tham số đã học rồi gọi mô hình. Trong cross-validation, mỗi fold phải fit một pipeline mới trên phần train của fold.\n\nĐoạn dưới minh họa cấu trúc xử lý trên bảng X_train đã chia đúng mốc; nó không tạo dữ liệu và không được chạy tự động trong bài.",
        "code": "from sklearn.compose import ColumnTransformer\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.linear_model import LogisticRegression\n\nnumeric = Pipeline([(\"fill\", SimpleImputer(strategy=\"median\")),\n                    (\"scale\", StandardScaler())])\nprep = ColumnTransformer([\n    (\"num\", numeric, [\"recency\", \"frequency\", \"monetary\"]),\n    (\"cat\", OneHotEncoder(handle_unknown=\"ignore\"), [\"channel\"]),\n])\nmodel = Pipeline([(\"prep\", prep),\n                  (\"clf\", LogisticRegression(max_iter=1000))])\nmodel.fit(X_train, y_train)\np_valid = model.predict_proba(X_valid)[:, 1]"
      }
    ],
    "worked": {
      "title": "Điền thiếu mà không nhìn test",
      "steps": [
        "Train có chi tiêu [100, 200, 300], median = 200.",
        "Một dòng test có chi tiêu trống: điền 200, không lấy median của train + test.",
        "Dùng encoding đã học cho kênh mua; có quy tắc rõ khi xuất hiện kênh mới.",
        "Lưu cả preprocessing và mô hình trong cùng quy trình dự đoán."
      ],
      "conclusion": "Chất lượng dữ liệu và tính nhất quán quan trọng hơn một phép biến đổi phức tạp."
    },
    "exercise": "Fit StandardScaler trên toàn bộ bảng rồi chia train/test có ổn không?",
    "answer": "Không. Mean và độ lệch chuẩn đã nhìn thấy test. Chia tập trước và fit scaler trong pipeline trên train.",
    "takeaway": "Fit trên train; transform validation, test và dữ liệu mới theo cùng tham số.",
    "sources": [
      {
        "title": "scikit-learn · Preprocessing",
        "url": "https://scikit-learn.org/stable/modules/preprocessing.html"
      },
      {
        "title": "scikit-learn · Data leakage",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html"
      }
    ]
  },
  {
    "id": "ml-06",
    "category": "Chuẩn bị dữ liệu cho ML",
    "title": "Train, Validation, Test và Data Leakage: Mô hình tốt giả tạo",
    "intro": "Một score chỉ đáng tin khi dữ liệu đánh giá chưa ảnh hưởng đến việc học hoặc chọn mô hình. Bài này xây cách chia tập theo thời gian và giải thích cross-validation bằng các lượt cụ thể.",
    "goals": [
      "Phân biệt tham số, hyperparameter và threshold.",
      "Thiết kế chia tập phù hợp với quan sát độc lập, nhóm khách và thời gian."
    ],
    "sections": [
      {
        "title": "Train, validation, test khác nhau ở quyền sử dụng",
        "text": "Train học hệ số, tâm cụm hoặc thống kê preprocessing. Validation chọn hyperparameter như max_depth, mức regularization và threshold. Test trả lời chất lượng cuối trên dữ liệu chưa tham gia các quyết định đó.\n\nMột hyperparameter được chọn bằng validation vẫn là thông tin học từ dữ liệu. Nếu xem test rồi chọn max_depth đẹp nhất, test không còn giữ vai trò kiểm tra độc lập. Không có tỷ lệ 80/20 đúng cho mọi bài toán; số mẫu, tỷ lệ nhãn và cấu trúc thời gian quyết định cách chia."
      },
      {
        "title": "Overfitting là học cả nhiễu của train",
        "text": "Một cây sâu có thể chia đến mỗi lá chứa một dòng và đạt train accuracy 100%. Điều đó không có nghĩa mọi dòng mới rơi vào lá sẽ cùng nhãn. Noise, mẫu nhỏ và mô hình quá linh hoạt tạo chênh lệch train-validation.\n\nUnderfitting thường biểu hiện cả train lẫn validation kém do cấu trúc quá đơn giản hoặc feature chưa đủ. Learning curve so score khi tăng số mẫu train giúp phân biệt thiếu dữ liệu với mô hình còn thiên lệch mạnh. Một lần chia không đủ để kết luận nguyên nhân."
      },
      {
        "title": "K-fold cross-validation luân phiên như thế nào?",
        "text": "Với 5 fold, lượt 1 giữ fold 1 làm validation, fit trên 2-5; lượt 2 giữ fold 2, fit trên 1,3,4,5; tiếp tục đủ 5 lượt. Lấy trung bình và độ biến động các score để so cấu hình.\n\nToàn bộ preprocessing phải được fit lại trong từng lượt. StratifiedKFold giữ tỷ lệ lớp gần tương tự giữa fold cho classification, nhưng không xử lý phụ thuộc thời gian hoặc cùng khách ở nhiều dòng. Nếu dùng CV để tuning, test cuối vẫn phải được giữ riêng.",
        "table": {
          "caption": "Ví dụ 3 fold cho quan sát độc lập",
          "columns": [
            "Lượt",
            "Train",
            "Validation"
          ],
          "rows": [
            [
              "1",
              "Fold B + C",
              "Fold A"
            ],
            [
              "2",
              "Fold A + C",
              "Fold B"
            ],
            [
              "3",
              "Fold A + B",
              "Fold C"
            ]
          ]
        }
      },
      {
        "title": "Chia theo thời gian phải xét cả cửa sổ nhãn",
        "text": "Nếu tại ngày t sẽ học từ lịch sử và dự đoán tương lai, backtest phải làm tương tự. Một snapshot 25/03 có nhãn đến 24/04; tại 01/04 chưa được dùng nhãn đó để train.\n\nCó thể tạo khoảng cách giữa train và validation/test để nhãn train hoàn tất. Với cửa sổ 30 ngày, kiểm tra ngày kết thúc nhãn từng dòng thay vì chỉ nhìn snapshot_date. Các giao dịch hoặc khách lặp lại có thể tạo phụ thuộc ngay cả khi tháng khác nhau."
      },
      {
        "title": "Chia theo nhóm và ba đường rò rỉ thường gặp",
        "text": "Nếu mục tiêu là khách mới hoàn toàn, dùng cách chia theo customer_id để một khách không xuất hiện ở cả hai phía. Nếu mục tiêu là dự đoán kỳ sau cho khách hiện hữu, chia thời gian có thể phù hợp hơn; hai thiết kế trả lời hai câu hỏi khác nhau.\n\nBa leakage dễ gặp: tính scale trên cả bảng; chọn feature theo nhãn toàn bộ dữ liệu; đưa đơn tháng sau vào feature. Pipeline xử lý loại thứ nhất và hỗ trợ loại thứ hai khi thiết kế đúng; nó không tự sửa một feature tương lai viết sai."
      }
    ],
    "worked": {
      "title": "Một thiết kế kiểm tra theo thời gian",
      "steps": [
        "Các snapshot train nằm ở tháng 1-3; nhãn 30 ngày của chúng đã hoàn tất trước khi dùng.",
        "Snapshot validation ở tháng 5; dùng để so mô hình và chọn ngưỡng.",
        "Chốt quy trình rồi đánh giá snapshot test tháng 7 sau khi đã đủ nhãn.",
        "Không dùng kết quả test để chỉnh pipeline; các khoảng tháng trống giúp tách cửa sổ trong ví dụ này."
      ],
      "conclusion": "Tập test phải mô phỏng cách dữ liệu sẽ xuất hiện khi sử dụng thực tế."
    },
    "exercise": "Train accuracy 99%, validation 68%. Điều đầu tiên cần kiểm tra là gì?",
    "answer": "Kiểm tra overfitting, leakage và khác biệt phân phối giữa các tập. Không vội kết luận mô hình tốt vì train cao.",
    "takeaway": "Chia dữ liệu theo cách bạn sẽ dự đoán, không chỉ theo một tỷ lệ quen thuộc.",
    "sources": [
      {
        "title": "scikit-learn · Cross-validation",
        "url": "https://scikit-learn.org/stable/modules/cross_validation.html"
      },
      {
        "title": "scikit-learn · Data leakage",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html"
      }
    ]
  },
  {
    "id": "ml-07",
    "category": "Thuật toán cơ bản",
    "title": "Linear Regression: Dự đoán giá trị liên tục",
    "intro": "Linear Regression chọn hệ số để tổng sai số bình phương nhỏ nhất. Bài này tính đường hồi quy từ ba điểm, rồi giải thích gradient descent, residual và regularization.",
    "goals": [
      "Tự tính slope, intercept và một bước cập nhật gradient.",
      "Đọc hệ số theo đơn vị và phân biệt fit tốt với dự đoán tốt."
    ],
    "sections": [
      {
        "title": "Đầu ra là tổng có trọng số của feature",
        "text": "Với một feature x, dự đoán ŷ = b₀ + b₁x. Intercept b₀ là dự đoán tại x=0; slope b₁ cho biết ŷ thay đổi bao nhiêu khi x tăng một đơn vị. Với nhiều feature, cộng thêm bⱼxⱼ cho từng cột.\n\nTừ “tuyến tính” nói về hệ số: y có thể được biểu diễn bằng b₀+b₁x+b₂x² mà vẫn tuyến tính theo các b. Cần tạo cột x² trước. Hệ số quảng cáo dương chỉ là quan hệ dự đoán trong mô hình, chưa là tác động nhân quả.",
        "formula": {
          "math": "\\hat y_i=b_0+\\sum_{j=1}^{p}b_jx_{ij}",
          "reading": "i là dòng dữ liệu; j là feature; bⱼ là hệ số cần học."
        }
      },
      {
        "title": "Loss: vì sao bình phương residual?",
        "text": "Residual eᵢ = yᵢ−ŷᵢ có thể dương hoặc âm; cộng trực tiếp có thể triệt tiêu lỗi. Bình phương khiến mọi lỗi không âm và lỗi lớn có trọng số mạnh hơn. MSE là trung bình các bình phương đó.\n\nVới y=[2,3,5], đường ŷ=x dự đoán [1,2,3], MSE=(1+1+4)/3=2. Đường ŷ=1+x dự đoán [2,3,4], MSE=1/3. Đường thứ hai khớp train hơn, nhưng chưa chắc là đường tối ưu.",
        "formula": {
          "math": "L(b_0,b_1)=\\frac{1}{n}\\sum_i\\left(y_i-b_0-b_1x_i\\right)^2",
          "reading": "OLS tối thiểu tổng hoặc trung bình bình phương; hai cách này cho cùng nghiệm khi n cố định."
        },
        "table": {
          "caption": "Dữ liệu hồi quy giả định, x và y đều tính bằng triệu đồng",
          "columns": [
            "x",
            "y thật",
            "ŷ = x",
            "ŷ = 1+x"
          ],
          "rows": [
            [
              "1",
              "2",
              "1",
              "2"
            ],
            [
              "2",
              "3",
              "2",
              "3"
            ],
            [
              "3",
              "5",
              "3",
              "4"
            ]
          ]
        }
      },
      {
        "title": "Tính nghiệm OLS bằng tay",
        "text": "Với x=[1,2,3], y=[2,3,5], mean x=2 và mean y=10/3. Tổng tích độ lệch là 3; tổng bình phương độ lệch x là 2. Do đó slope=1,5; intercept=10/3−1,5×2=1/3.\n\nĐường học được là ŷ=1/3+1,5x, có dự đoán xấp xỉ [1,833;3,333;4,833]. Residual là [1/6;−1/3;1/6]; MSE=1/18≈0,0556. Nghiệm này cần x có biến động; với nhiều feature, dùng các phương pháp đại số số ổn định thay vì tự nghịch đảo ma trận.",
        "formula": {
          "math": "b_1=\\frac{\\sum_i(x_i-\\bar x)(y_i-\\bar y)}{\\sum_i(x_i-\\bar x)^2},\\qquad b_0=\\bar y-b_1\\bar x",
          "reading": "Slope đo sự thay đổi đồng thời của x,y so với độ biến động của x."
        }
      },
      {
        "title": "Gradient descent học cùng mục tiêu bằng các bước nhỏ",
        "text": "Thay vì giải nghiệm trực tiếp, có thể bắt đầu b₀=b₁=0, tính đạo hàm loss rồi đi ngược hướng gradient. Với MSE, gradient b₀ là (2/n)Σ(ŷ−y), gradient b₁ là (2/n)Σ(ŷ−y)x.\n\nỞ dữ liệu trên, hai gradient đầu là −20/3 và −46/3. Learning rate η=0,05 cập nhật b₀≈0,3333, b₁≈0,7667. Tiếp tục tính lại gradient sau mỗi bước. η quá lớn có thể làm loss tăng hoặc dao động; feature scale rất khác nhau có thể làm quá trình học khó hơn. Đây là cách hiểu tối ưu, không phải tuyên bố mọi thư viện OLS đều dùng gradient descent.",
        "formula": {
          "math": "b_j^{\\mathrm{new}}=b_j^{\\mathrm{old}}-\\eta\\frac{\\partial L}{\\partial b_j}",
          "reading": "η là bước học; tất cả gradient của một lần cập nhật được tính tại cùng bộ hệ số cũ."
        }
      },
      {
        "title": "Ridge, residual và khả năng tổng quát hóa",
        "text": "Ridge thêm λΣbⱼ² vào loss để hạn chế hệ số quá lớn; thường không phạt intercept. λ là lựa chọn thiết kế được chọn trên validation. Khi các feature mang thông tin gần trùng nhau, regularization có thể giúp hệ số ổn định hơn.\n\nSau fit, vẽ residual theo dự đoán và thời gian. Dạng cong gợi ý mô hình bỏ sót cấu trúc; độ phân tán tăng dần gợi ý phương sai không đều. Normality không bắt buộc để tính đường OLS, nhưng suy luận thống kê cổ điển cần các giả định bổ sung. Cuối cùng so MAE/RMSE với baseline trên tập mới."
      }
    ],
    "worked": {
      "title": "Từ hệ số học được đến một dự đoán",
      "steps": [
        "Dữ liệu x=[1,2,3], y=[2,3,5] cho b₁=1,5 và b₀=1/3.",
        "Với x mới bằng 4, ŷ=1/3+1,5×4≈6,333 triệu.",
        "Đây là ngoại suy vượt x lớn nhất 3 trong train; độ tin cậy cần được kiểm tra trên dữ liệu tương tự.",
        "Chưa có y thật của điểm mới thì chưa thể tính residual hoặc kết luận dự đoán đúng."
      ],
      "conclusion": ""
    },
    "exercise": "Slope dương có chứng minh tăng chi quảng cáo gây tăng doanh thu không?",
    "answer": "Không. Đó là mối liên hệ trong mô hình, có thể chịu ảnh hưởng của mùa vụ và các biến khác.",
    "takeaway": "Đọc đường dự đoán cùng residual, đơn vị và phạm vi dữ liệu.",
    "sources": [
      {
        "title": "scikit-learn · Linear models",
        "url": "https://scikit-learn.org/stable/modules/linear_model.html"
      },
      {
        "title": "scikit-learn · MAE",
        "url": "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html"
      }
    ]
  },
  {
    "id": "ml-08",
    "category": "Thuật toán cơ bản",
    "title": "Logistic Regression: Dự đoán khả năng khách hàng rời bỏ",
    "intro": "Logistic Regression học một hàm xác suất cho nhãn nhị phân. Bài này nối từng bước: tổng có trọng số → sigmoid → log loss → gradient → threshold.",
    "goals": [
      "Tính được xác suất và loss của một dự đoán.",
      "Hiểu hệ số log-odds và vì sao chọn ngưỡng là bước riêng."
    ],
    "sections": [
      {
        "title": "Từ feature đến z rồi đến p",
        "text": "Đặt y=1 là churn. Đầu tiên tính z=b₀+b₁x₁+…; sau đó p=1/(1+e⁻ᶻ). z có thể là mọi số thực nhưng p luôn giữa 0 và 1. z=0 cho p=0,5; z≈2,197 cho p≈0,9.\n\nVới một feature x=recency/30 và hệ số minh họa b₀=−2, b₁=1: khách recency 60 có x=2, z=0, p=0,5; recency 90 có z=1, p≈0,731. Đây là hệ số tự chọn để hiểu phép tính, chưa phải mô hình đã fit.",
        "formula": {
          "math": "z=b_0+\\boldsymbol b^\\top\\boldsymbol x,\\qquad p=\\sigma(z)=\\frac{1}{1+e^{-z}}",
          "reading": "p là điểm xác suất cho nhãn churn=1, có điều kiện trên các feature."
        }
      },
      {
        "title": "Log loss phạt tự tin sai mạnh hơn",
        "text": "Với y=1, loss=−ln(p); với y=0, loss=−ln(1−p). Nếu khách thật churn, dự đoán p=0,9 có loss≈0,105; p=0,1 có loss≈2,303. Tự tin vào đáp án sai bị phạt lớn.\n\nAccuracy chỉ biết nhãn sau threshold: p=0,51 và p=0,99 đều là nhãn 1 tại ngưỡng 0,5. Log loss vẫn phân biệt hai mức xác suất, nên phù hợp làm mục tiêu học xác suất hơn việc đếm đúng/sai đơn thuần.",
        "formula": {
          "math": "\\ell(y,p)=-\\left[y\\ln p+(1-y)\\ln(1-p)\\right]",
          "reading": "Loss càng nhỏ càng tốt; công thức dùng log tự nhiên."
        },
        "table": {
          "caption": "Cùng một khách có nhãn thật y=1",
          "columns": [
            "p dự đoán",
            "Nhãn tại 0,5",
            "Log loss"
          ],
          "rows": [
            [
              "0,9",
              "1",
              "0,105"
            ],
            [
              "0,6",
              "1",
              "0,511"
            ],
            [
              "0,1",
              "0",
              "2,303"
            ]
          ]
        }
      },
      {
        "title": "Một bước học tham số cụ thể",
        "text": "Đạo hàm log loss của một dòng theo bⱼ là (p−y)xⱼ, theo intercept là p−y. Giả sử một dòng x=2, y=1, b₀=b₁=0: p=0,5. Gradient b₁=−1, gradient b₀=−0,5.\n\nVới η=0,1, cập nhật đồng thời b₁=0,1 và b₀=0,05. z mới=0,25, p mới≈0,562; loss giảm từ 0,693 xuống khoảng 0,576. Trên nhiều dòng, lấy gradient trung bình; regularization thêm phần phạt hệ số.",
        "formula": {
          "math": "\\frac{\\partial L}{\\partial b_j}=\\frac{1}{n}\\sum_i(p_i-y_i)x_{ij}",
          "reading": "Gradient được tính trước cập nhật; với intercept, coi xᵢ₀=1."
        }
      },
      {
        "title": "Hệ số thay đổi odds, không cộng thẳng phần trăm",
        "text": "Odds=p/(1−p). Logistic Regression biểu diễn log-odds bằng z. Tăng xⱼ một đơn vị, giữ feature khác cố định, làm odds nhân eᵇʲ. Nếu bⱼ=ln2, odds nhân đôi.\n\nTại p=0,2, odds=0,25; nhân đôi thành 0,5 tương ứng p=1/3, không phải 0,4. Khi feature được scale, “một đơn vị” là đơn vị đã scale. Hệ số phụ thuộc các feature có trong mô hình và không tự là tác động nhân quả.",
        "formula": {
          "math": "\\log\\frac{p}{1-p}=z,\\qquad \\mathrm{OR}_j=e^{b_j}",
          "reading": "OR là odds ratio ứng với tăng một đơn vị feature trong điều kiện các feature khác giữ nguyên."
        }
      },
      {
        "title": "Chọn threshold sau khi đã có điểm",
        "text": "Nhãn cảnh báo thường lấy 1 khi p≥t. Giảm t không đổi xác suất; nó chỉ đưa thêm khách vào danh sách. Threshold được chọn theo validation, chi phí FN/FP và năng lực chăm sóc.\n\nĐiểm p chỉ đáng đọc như xác suất thực tế khi calibration phù hợp: trong nhóm điểm gần 0,8, tỷ lệ churn quan sát có gần 80% không? Class weighting, resampling và thay đổi tỷ lệ churn có thể ảnh hưởng calibration. Việc tìm đúng khách nguy cơ không đo được tác động của cuộc gọi."
      }
    ],
    "worked": {
      "title": "Kiểm tra một bước gradient",
      "steps": [
        "Khởi tạo b₀=b₁=0 trên dòng x=2, y=1 → p=0,5.",
        "Gradient intercept=−0,5; gradient slope=−1.",
        "Với η=0,1: b₀ mới=0,05, b₁ mới=0,1 → z=0,25.",
        "Sigmoid(0,25)≈0,562; log loss≈0,576, nhỏ hơn log loss ban đầu≈0,693."
      ],
      "conclusion": ""
    },
    "exercise": "Đổi threshold từ 0,5 xuống 0,3 có phải huấn luyện lại mô hình không?",
    "answer": "Không nhất thiết. Có thể giữ nguyên điểm và thay quy tắc ra quyết định; ngưỡng mới vẫn cần được chọn, kiểm tra đúng quy trình.",
    "takeaway": "Điểm nguy cơ, nhãn cảnh báo và quyết định chăm sóc là ba lớp khác nhau.",
    "sources": [
      {
        "title": "scikit-learn · Linear models",
        "url": "https://scikit-learn.org/stable/modules/linear_model.html"
      },
      {
        "title": "scikit-learn · Chọn ngưỡng phân loại",
        "url": "https://scikit-learn.org/stable/modules/classification_threshold.html"
      }
    ]
  },
  {
    "id": "ml-09",
    "category": "Thuật toán cơ bản",
    "title": "Decision Tree và Random Forest học cách ra quyết định thế nào?",
    "intro": "Cây quyết định thử các cách chia để mỗi nhánh thuần hơn về nhãn. Random Forest tổng hợp nhiều cây có khác biệt để giảm sự dao động của một cây đơn lẻ.",
    "goals": [
      "Tự tính Gini và lợi ích của một cách chia.",
      "Hiểu cách lá tạo xác suất và forest tổng hợp dự đoán."
    ],
    "sections": [
      {
        "title": "Một node chứa những dòng nào?",
        "text": "Gốc cây chứa toàn bộ train. Tại một node, thuật toán thử các feature và ngưỡng, ví dụ recency>45, chia các dòng thành hai tập con. Mỗi tập lại có thể được chia tiếp.\n\nỞ lá, classification dùng tỷ lệ nhãn để tạo xác suất theo các trọng số huấn luyện. Nếu lá có 3 churn và 1 ở lại, điểm churn đơn giản là 3/4=0,75. Một lá rất ít dòng có thể cho xác suất cực đoan nhưng kém ổn định."
      },
      {
        "title": "Gini đo độ lẫn nhãn trong node",
        "text": "Gini bằng 1−Σpₖ², với pₖ là tỷ lệ lớp k trong node. Node nhị phân có 50% churn, 50% ở lại thì Gini=0,5. Node chỉ có một lớp thì Gini=0.\n\nHãy hiểu Gini như mức lẫn nhãn mà cây cố giảm, không phải metric kinh doanh. Cây chọn split dựa trên loss của train; precision/recall của sản phẩm vẫn cần tính riêng.",
        "formula": {
          "math": "G(D)=1-\\sum_{k=1}^{K}p_k^2",
          "reading": "D là tập dòng trong node; K là số lớp. Với hai lớp, Gini lớn nhất là 0,5."
        }
      },
      {
        "title": "Tính Gini sau chia có trọng số",
        "text": "Giả sử gốc có 8 khách, 4 churn và 4 ở lại. Một split tạo nhánh trái 4 khách (1 churn,3 ở lại) và nhánh phải 4 khách (3 churn,1 ở lại). Mỗi nhánh có Gini=1−(1/4)²−(3/4)²=0,375.\n\nGini sau chia=(4/8)×0,375+(4/8)×0,375=0,375; giảm được 0,125. Nếu split khác tạo hai nhánh thuần, Gini sau chia bằng 0 và giảm 0,5, nên được ưu tiên nếu các ràng buộc đều cho phép.",
        "formula": {
          "math": "\\Delta G=G(D)-\\frac{n_L}{n}G(D_L)-\\frac{n_R}{n}G(D_R)",
          "reading": "Cách chia tốt làm độ lẫn nhãn giảm nhiều; nhánh lớn được cân nặng hơn."
        },
        "table": {
          "caption": "Split chưa hoàn hảo của 8 khách giả định",
          "columns": [
            "Node",
            "Churn",
            "Ở lại",
            "Gini"
          ],
          "rows": [
            [
              "Gốc",
              "4",
              "4",
              "0,5"
            ],
            [
              "Trái",
              "1",
              "3",
              "0,375"
            ],
            [
              "Phải",
              "3",
              "1",
              "0,375"
            ]
          ]
        }
      },
      {
        "title": "Dừng chia và tránh lá quá nhỏ",
        "text": "max_depth giới hạn số tầng; min_samples_leaf yêu cầu đủ dòng trong mỗi lá. Cây sâu hơn có thể giảm lỗi train nhưng học cả các chi tiết ngẫu nhiên. Chọn các mức giới hạn trên validation hoặc CV, không bằng test.\n\nCây tạo ranh giới dạng bậc thang theo các feature. Nó bắt được tương tác như “lâu chưa mua VÀ ít đơn” mà không cần tạo cột nhân thủ công. Đổi một vài dòng train có thể làm split đầu đổi, kéo theo cả cây khác."
      },
      {
        "title": "Random Forest làm các cây khác nhau bằng cách nào?",
        "text": "Mỗi cây thường học trên một mẫu bootstrap: lấy ngẫu nhiên có hoàn lại n dòng từ train. Tại mỗi node, chỉ xét một tập feature ngẫu nhiên. Hai nguồn ngẫu nhiên này làm các cây bớt giống nhau.\n\nVới classification trong scikit-learn, forest lấy trung bình xác suất lớp của các cây rồi chọn lớp từ xác suất tổng hợp. Nếu ba cây cho p=[0,9;0,4;0,6], trung bình≈0,633. Thêm cây giảm nhiễu do ngẫu nhiên của ensemble nhưng không sửa leakage, bias chung hoặc nhãn sai. OOB tận dụng dòng không được lấy vào từng bootstrap để đánh giá nội bộ, không tự thay thế test theo thời gian."
      }
    ],
    "worked": {
      "title": "Tính xác suất của một forest nhỏ",
      "steps": [
        "Cây 1 cho khách A điểm churn 0,9; cây 2 là 0,4; cây 3 là 0,6.",
        "Trung bình các xác suất: (0,9+0,4+0,6)/3≈0,633.",
        "Threshold 0,5 tạo cảnh báo; threshold 0,7 không cảnh báo.",
        "Đây là ví dụ tổng hợp xác suất, không phải kết quả chạy forest trên dữ liệu khách thật."
      ],
      "conclusion": ""
    },
    "exercise": "Random Forest có nhiều cây thì không thể overfit, đúng không?",
    "answer": "Không. Ensemble có thể giảm variance nhưng vẫn có thể tổng quát kém hoặc học thông tin bị rò rỉ. Cần kiểm tra trên dữ liệu chưa thấy.",
    "takeaway": "Độ sâu, chất lượng dữ liệu và đánh giá ngoài train vẫn quan trọng.",
    "sources": [
      {
        "title": "scikit-learn · Decision Trees",
        "url": "https://scikit-learn.org/stable/modules/tree.html"
      },
      {
        "title": "scikit-learn · Random Forest",
        "url": "https://scikit-learn.org/stable/modules/ensemble.html#forest"
      }
    ]
  },
  {
    "id": "ml-10",
    "category": "Thuật toán cơ bản",
    "title": "K-means Clustering: Phân khúc khách hàng bằng ML",
    "intro": "K-means lặp hai phép tính: gán điểm vào tâm gần nhất, rồi lấy trung bình điểm để cập nhật tâm. Bài này tính trọn một vòng và giải thích cách chọn K.",
    "goals": [
      "Tính được khoảng cách, tâm cụm và inertia trên dữ liệu nhỏ.",
      "Hiểu elbow, silhouette và ảnh hưởng của scaling."
    ],
    "sections": [
      {
        "title": "K-means đang tối thiểu đại lượng nào?",
        "text": "Cho K tâm μ₁,…,μₖ. Mỗi điểm xᵢ được gán vào cụm cᵢ có tâm gần nhất theo khoảng cách Euclidean. Mục tiêu là tổng bình phương khoảng cách đến tâm — thường gọi là inertia.\n\nKhông có nhãn nhóm để so đúng/sai. K-means chỉ biết tọa độ và khoảng cách. Cụm có thể mang ý nghĩa kinh doanh nếu các tọa độ được chọn có ý nghĩa.",
        "formula": {
          "math": "J=\\sum_i\\left\\|x_i-\\mu_{c_i}\\right\\|_2^2",
          "reading": "cᵢ là ID cụm của điểm i; μ là vector tâm trong cùng không gian feature."
        }
      },
      {
        "title": "Tính một vòng gán và cập nhật",
        "text": "Bốn điểm một chiều [1,2,8,9], tâm ban đầu [1,8]. Điểm 2 cách tâm 1 là 1 và cách tâm 8 là 6, nên về cụm đầu. Tương tự, hai cụm là [1,2] và [8,9].\n\nCập nhật tâm bằng mean: 1,5 và 8,5. Inertia từ 0²+1²+0²+1²=2 giảm còn 4×0,5²=1. Gán lại vẫn giữ hai nhóm; tâm không đổi nên thuật toán đã ổn định trên ví dụ.",
        "table": {
          "caption": "Sau lần cập nhật tâm đầu tiên",
          "columns": [
            "Điểm",
            "Tâm gần nhất",
            "Khoảng cách²"
          ],
          "rows": [
            [
              "1",
              "1,5",
              "0,25"
            ],
            [
              "2",
              "1,5",
              "0,25"
            ],
            [
              "8",
              "8,5",
              "0,25"
            ],
            [
              "9",
              "8,5",
              "0,25"
            ]
          ]
        }
      },
      {
        "title": "Khởi tạo và scaling ảnh hưởng nghiệm",
        "text": "K-means thường dừng ở nghiệm cục bộ; khởi tạo khác có thể ra kết quả khác. K-means++ chọn tâm đầu cách nhau hợp lý hơn, và nhiều lần khởi tạo giúp tìm nghiệm có inertia thấp hơn. Seed phục vụ tái lập, không làm nghiệm đó chắc chắn tốt nhất.\n\nNếu Monetary tính bằng đồng còn Frequency tính bằng số đơn, phần tiền có thể áp đảo khoảng cách. Scale theo thiết kế trước phân cụm; cân nhắc log1p cho dữ liệu lệch mạnh. Thay feature hoặc trọng số tức là thay định nghĩa “khách giống nhau”."
      },
      {
        "title": "Elbow giảm inertia, silhouette đánh giá độ tách",
        "text": "K tăng thì inertia tốt nhất không tăng, vì có thêm tâm để fit train. Elbow tìm nơi thêm một cụm chỉ còn giảm inertia ít, nhưng không phải dữ liệu nào cũng có khuỷu rõ.\n\nSilhouette của một điểm dùng a là khoảng cách trung bình đến các điểm khác cùng cụm; b là khoảng cách trung bình nhỏ nhất đến một cụm khác. Nếu a=1,b=4 thì s=0,75. Gần 1: tách tốt; gần 0: ở biên; âm: có thể gần cụm khác hơn. Cụm đơn điểm cần quy ước xử lý; scikit-learn gán silhouette của điểm đó bằng 0.",
        "formula": {
          "math": "s=\\frac{b-a}{\\max(a,b)}",
          "reading": "Score toàn bộ thường lấy trung bình silhouette các điểm; cần ít nhất 2 cụm và ít hơn số điểm."
        }
      },
      {
        "title": "K-means phù hợp và không phù hợp với cấu trúc nào?",
        "text": "Khoảng cách Euclidean và tâm mean thuận hơn khi cụm gọn, kích thước/độ phân tán không quá chênh. Cụm hình vành khăn, ngoại lệ lớn hoặc biến danh mục chưa được biểu diễn hợp lý có thể bị chia kém.\n\nVới RFM, sau chọn K hãy quay về đơn vị gốc để xem median, phân vị và số khách trong từng cụm. Chọn thêm theo độ ổn định qua kỳ và khả năng vận hành, không chỉ một score cao. Gán một khách mới bằng tâm đã lưu, không tự fit lại mỗi lần có một khách."
      }
    ],
    "worked": {
      "title": "Một vòng cập nhật tâm bằng tay",
      "steps": [
        "Bốn điểm một chiều: [1, 2, 8, 9], chọn K = 2, tâm đầu [1, 8].",
        "Gán: [1, 2] về tâm 1; [8, 9] về tâm 8.",
        "Cập nhật tâm: (1+2)/2 = 1,5; (8+9)/2 = 8,5.",
        "Tổng bình phương khoảng cách mới = 0,25 × 4 = 1."
      ],
      "conclusion": "Thuật toán tối ưu khoảng cách; ý nghĩa kinh doanh cần người phân tích bổ sung."
    },
    "exercise": "K tăng luôn làm nhóm khách có ý nghĩa hơn không?",
    "answer": "Không. Khoảng cách trong train thường giảm khi tăng K nhưng có thể tạo các nhóm quá nhỏ hoặc khó hành động.",
    "takeaway": "Kiểm tra thang đo, độ ổn định và khả năng hành động của từng cụm.",
    "sources": [
      {
        "title": "scikit-learn · Clustering",
        "url": "https://scikit-learn.org/stable/modules/clustering.html#k-means"
      }
    ]
  },
  {
    "id": "ml-11",
    "category": "Đánh giá và diễn giải mô hình",
    "title": "Accuracy, Precision, Recall, F1: Đánh giá Classification đúng cách",
    "intro": "Một mô hình có thể đúng 95% chỉ bằng cách luôn đoán lớp phổ biến. Hãy đếm từng loại sai lầm trước, rồi chọn chỉ số theo việc doanh nghiệp sẽ làm với dự đoán.",
    "goals": [
      "Tự tính precision, recall, F1 và chi phí từ confusion matrix.",
      "Phân biệt chất lượng xếp hạng với chất lượng xác suất."
    ],
    "sections": [
      {
        "title": "Bắt đầu bằng bốn ô, không bắt đầu bằng accuracy",
        "text": "Quy ước churn là lớp dương. TP: cảnh báo đúng khách rời bỏ; FP: cảnh báo khách không rời bỏ; FN: bỏ sót khách rời bỏ; TN: không cảnh báo đúng. Cần giữ quy ước này khi đổi bài toán.\n\nTrong 100 khách, có 20 người churn. Mô hình cảnh báo 15 người: đúng 10, sai 5. Còn 10 người churn bị bỏ sót và 75 khách ở lại được phân loại đúng.",
        "table": {
          "caption": "Confusion matrix của 100 khách",
          "columns": [
            "Thực tế",
            "Cảnh báo",
            "Không cảnh báo"
          ],
          "rows": [
            [
              "Churn",
              "TP = 10",
              "FN = 10"
            ],
            [
              "Ở lại",
              "FP = 5",
              "TN = 75"
            ]
          ]
        }
      },
      {
        "title": "Precision và recall trả lời hai câu hỏi khác nhau",
        "text": "Precision=10/15≈66,7%: trong danh sách gọi, bao nhiêu người thực sự churn? Recall=10/20=50%: tìm được bao nhiêu người trong tất cả khách churn? Accuracy=(10+75)/100=85%. Luôn đoán ở lại cũng đạt 80%, nhưng recall bằng 0.\n\nF1≈57,1% là trung bình điều hòa của precision và recall, không sử dụng TN. F1 không thể thay thế mọi hàm chi phí. Nếu không có dự đoán dương, precision không xác định; cần nêu quy ước thay vì xem là một tỷ lệ đo được.",
        "formula": {
          "math": "P=\\frac{TP}{TP+FP},\\quad R=\\frac{TP}{TP+FN},\\quad F_1=\\frac{2TP}{2TP+FP+FN}",
          "reading": "Các mẫu số khác nhau vì precision xét danh sách cảnh báo, recall xét toàn bộ khách churn."
        }
      },
      {
        "title": "Chọn threshold bằng chi phí và năng lực xử lý",
        "text": "Giả sử bỏ sót một khách churn gây tổn thất 500.000đ, một cảnh báo sai tốn 20.000đ. Với ma trận trên, chi phí quy ước là 10×500.000+5×20.000=5.100.000đ.\n\nMột threshold thấp hơn tạo TP=16, FP=14, FN=4, TN=66: chi phí còn 2.280.000đ nhưng cần xử lý 30 khách thay vì 15. Nếu đội chỉ gọi được 15 người, hãy đánh giá precision@15 và hiệu quả hành động. Chi phí sai phân loại này là giả định, không tự chứng minh gọi điện sẽ giữ được khách.",
        "formula": {
          "math": "C=C_{FN}\\,FN+C_{FP}\\,FP",
          "reading": "Chọn threshold trên validation; sau khi chốt mới báo cáo trên test."
        }
      },
      {
        "title": "ROC-AUC đo xếp hạng, không đo một danh sách gọi",
        "text": "ROC vẽ TPR=recall theo FPR=FP/(FP+TN) khi quét threshold. AUC có thể hiểu là xác suất một điểm dương được xếp cao hơn một điểm âm, với cặp hòa được tính nửa điểm.\n\nVí dụ hai khách churn có score 0,9 và 0,7; hai khách không churn có score 0,8 và 0,4. Trong 4 cặp dương-âm, có 3 cặp được xếp đúng: AUC=0,75. AUC không cho biết precision ở ngưỡng vận hành. Khi lớp dương hiếm, hãy xem thêm đường precision-recall và tỷ lệ lớp dương; average precision và diện tích PR bằng nội suy hình thang không phải luôn cùng một số."
      },
      {
        "title": "Xếp hạng tốt chưa có nghĩa xác suất đúng",
        "text": "Nếu 100 khách nhận score gần 0,8 nhưng chỉ 40 người churn, score đang quá tự tin. Calibration kiểm tra tỷ lệ thực tế trong các nhóm xác suất, cần đủ mẫu và đánh giá trên dữ liệu giữ riêng.\n\nCó thể giữ nguyên thứ tự xếp hạng nhưng đổi toàn bộ score, nên AUC giữ nguyên trong khi log loss và calibration thay đổi. Nếu dùng xác suất để tính giá trị kỳ vọng, cần kiểm tra phần này thay vì chỉ báo AUC."
      }
    ],
    "worked": {
      "title": "Đếm 100 khách bằng tay",
      "steps": [
        "Trong 100 khách có 20 churn. Mô hình cảnh báo 15 người, trong đó 10 churn thật.",
        "TP = 10, FP = 5, FN = 10, TN = 75.",
        "Accuracy = 85%; precision = 10/15 ≈ 66,7%; recall = 10/20 = 50%.",
        "F1 = 2×10/(2×10+5+10) ≈ 57,1%."
      ],
      "conclusion": "Accuracy 85% vẫn đi cùng việc bỏ sót một nửa khách churn trong ví dụ."
    },
    "exercise": "Nếu gọi nhầm một khách rất rẻ nhưng bỏ sót churn rất tốn kém, nên quan tâm metric nào?",
    "answer": "Quan tâm recall và chi phí FN, đồng thời theo dõi precision và giới hạn số cuộc gọi. Ngưỡng cụ thể phải chọn trên validation.",
    "takeaway": "Một metric tốt là metric giúp đánh giá quyết định bạn thực sự cần ra.",
    "sources": [
      {
        "title": "scikit-learn · Đánh giá mô hình",
        "url": "https://scikit-learn.org/stable/modules/model_evaluation.html"
      },
      {
        "title": "scikit-learn · Chọn ngưỡng phân loại",
        "url": "https://scikit-learn.org/stable/modules/classification_threshold.html"
      }
    ]
  },
  {
    "id": "ml-12",
    "category": "Đánh giá và diễn giải mô hình",
    "title": "MAE, RMSE và R²: Đánh giá mô hình dự đoán giá trị",
    "intro": "Sai số 10 đơn hàng và sai số 10 triệu đồng có ý nghĩa khác nhau. Bài này tính các metric trên cùng ba dự đoán, rồi so với baseline và chi phí thực tế.",
    "goals": [
      "Tính MAE, RMSE và R² bằng tay.",
      "Hiểu vì sao mean, median và baseline dẫn đến lựa chọn khác nhau."
    ],
    "sections": [
      {
        "title": "Tính sai số trên cùng một tập dự đoán",
        "text": "Giá trị thật y=[10,20,30], dự đoán ŷ=[12,18,34]. Quy ước residual=y−ŷ nên residual=[−2,2,−4]. Đổi dấu residual không đổi MAE hay RMSE nhưng sẽ đổi cách diễn giải dự đoán cao/thấp.",
        "table": {
          "caption": "Cùng đơn vị với biến mục tiêu",
          "columns": [
            "y",
            "ŷ",
            "y − ŷ",
            "Sai số tuyệt đối",
            "Sai số bình phương"
          ],
          "rows": [
            [
              "10",
              "12",
              "−2",
              "2",
              "4"
            ],
            [
              "20",
              "18",
              "2",
              "2",
              "4"
            ],
            [
              "30",
              "34",
              "−4",
              "4",
              "16"
            ]
          ]
        }
      },
      {
        "title": "MAE và RMSE phạt sai số lớn khác nhau",
        "text": "MAE=(2+2+4)/3≈2,67. RMSE=√((4+4+16)/3)≈2,83. Cả hai trở về đơn vị của y. RMSE nhạy hơn với vài lỗi lớn vì bình phương trước khi lấy trung bình.\n\nMột lỗi 10 có đóng góp bình phương 100, bằng 25 lỗi có độ lớn 2. Chọn RMSE khi lỗi lớn thực sự gây hại nhiều hơn, không chỉ vì số này phổ biến.",
        "formula": {
          "math": "\\mathrm{MAE}=\\frac1n\\sum_i|y_i-\\hat y_i|,\\quad\\mathrm{RMSE}=\\sqrt{\\frac1n\\sum_i(y_i-\\hat y_i)^2}",
          "reading": "So sánh trên cùng tập dữ liệu, cùng đơn vị và cùng cách tổng hợp."
        }
      },
      {
        "title": "Vì sao bình phương hướng đến mean, tuyệt đối hướng đến median?",
        "text": "Nếu chỉ được dự đoán một hằng số cho [10,20,100], giá trị tối thiểu tổng bình phương là mean≈43,33. Giá trị tối thiểu tổng độ lệch tuyệt đối là median=20.\n\nDự đoán 20 có MAE=(10+0+80)/3=30. Dự đoán 43,33 có MAE≈37,78 nhưng MSE thấp hơn. Vì vậy thay loss lúc training có thể thay chính điều mô hình cố học; không chỉ thay cách trình bày báo cáo."
      },
      {
        "title": "R² so với một mốc tham chiếu cụ thể",
        "text": "Với y=[10,20,30], mean của tập đánh giá là 20. Tổng bình phương lệch khỏi mean bằng 200; SSE của mô hình bằng 24. R²=1−24/200=0,88. Đây không phải “đúng 88%”.\n\nR² có thể âm khi SSE lớn hơn mốc tham chiếu. Khi y không biến thiên, công thức có mẫu số 0 và cần quy ước xử lý. Mean của tập đánh giá dùng trong định nghĩa R² không phải baseline được phép lấy từ tương lai để triển khai.",
        "formula": {
          "math": "R^2=1-\\frac{\\sum_i(y_i-\\hat y_i)^2}{\\sum_i(y_i-\\bar y)^2}",
          "reading": "Baseline vận hành phải học từ train, ví dụ mean train hoặc doanh thu cùng kỳ đã biết."
        }
      },
      {
        "title": "Đọc sai số theo nhóm và so với baseline",
        "text": "Nếu mean train là 18, baseline dự đoán [18,18,18] trên ví dụ có MAE=22/3≈7,33 và RMSE=√(212/3)≈8,41. Mô hình cải thiện cả hai metric trên ba điểm minh họa; cần tập test đủ lớn để kết luận thực tế.\n\nBáo cáo thêm sai số theo chi nhánh, mức doanh thu và thời gian. MAPE chia cho y nên không xác định tại y=0 và có thể rất lớn gần 0. Một MAE tổng nhỏ có thể che lỗi nghiêm trọng ở nhóm doanh thu cao hoặc nhóm ít dữ liệu."
      }
    ],
    "worked": {
      "title": "Ba điểm dự đoán và một baseline",
      "steps": [
        "Thật y = [10, 20, 30]; dự đoán = [12, 18, 34], cùng đơn vị triệu.",
        "Sai số tuyệt đối [2, 2, 4] → MAE = 8/3 ≈ 2,67.",
        "SSE = 4+4+16 = 24 → RMSE = √8 ≈ 2,83; SST = 200 → R² = 0,88.",
        "Giả sử mean train = 18: baseline dự đoán [18,18,18], MAE = 22/3 ≈ 7,33; RMSE ≈ 8,41."
      ],
      "conclusion": "Mô hình tốt hơn baseline ở ba điểm minh họa, chưa đủ để đánh giá độ tin cậy cho cả doanh nghiệp."
    },
    "exercise": "R² = 0,88 có nghĩa 88% dự đoán chính xác hoàn toàn không?",
    "answer": "Không. Đây là chỉ số về sai số bình phương so với biến thiên của target, không phải tỷ lệ dự đoán khớp đúng.",
    "takeaway": "Đọc MAE/RMSE cùng baseline, phân nhóm lỗi và đơn vị target.",
    "sources": [
      {
        "title": "scikit-learn · MAE",
        "url": "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html"
      },
      {
        "title": "scikit-learn · RMSE",
        "url": "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_error.html"
      },
      {
        "title": "scikit-learn · R²",
        "url": "https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html"
      }
    ]
  },
  {
    "id": "ml-13",
    "category": "Đánh giá và diễn giải mô hình",
    "title": "Feature Importance và Explainable AI: Vì sao mô hình dự đoán như vậy?",
    "intro": "Một feature có thể quan trọng cho cả mô hình nhưng không phải lý do chính của một dự đoán cụ thể. Bài này tách hai câu hỏi đó và tính một ví dụ SHAP nhỏ.",
    "goals": [
      "Phân biệt importance toàn cục với giải thích một khách hàng.",
      "Hiểu phép tính đóng góp và giới hạn suy luận nhân quả."
    ],
    "sections": [
      {
        "title": "Importance toàn cục khác với giải thích từng dòng",
        "text": "Câu hỏi toàn cục: mô hình dựa nhiều vào recency hay frequency trên tập khách hàng? Câu hỏi cục bộ: vì sao khách A có score cao hơn mức nền? Một feature ít quan trọng trung bình vẫn có thể đóng góp lớn cho một khách đặc biệt.\n\nHệ số logistic phụ thuộc đơn vị feature và mô hình tuyến tính trên log odds. Importance dựa trên giảm impurity của cây có thể thiên về feature nhiều giá trị hoặc nhiều cơ hội chia. Không nên xếp chung các con số này như cùng một thước đo."
      },
      {
        "title": "Permutation importance đo mức mất chất lượng khi xáo một cột",
        "text": "Giữ nguyên mô hình và tập đánh giá. Tính score gốc, xáo thứ tự một cột giữa các dòng, dự đoán lại rồi đo score. Nếu AUC gốc=0,82, sau xáo recency còn 0,70 thì mức giảm là 0,12. Lặp xáo nhiều lần để thấy biến động.\n\nĐây là mức mô hình phụ thuộc vào cột trên dữ liệu đang đo. Nó không có nghĩa bỏ cột và train lại sẽ giảm đúng 0,12. Nếu metric là loss, cần đổi chiều so sánh vì loss thấp hơn tốt hơn."
      },
      {
        "title": "Hai feature tương quan có thể che importance của nhau",
        "text": "Recency và số ngày không mở ứng dụng có thể chứa thông tin gần trùng nhau. Xáo một cột vẫn còn cột kia nên mức giảm nhỏ, dù cả nhóm thông tin có ích. Xáo riêng còn tạo tổ hợp hiếm hoặc không thực tế.\n\nCó thể thử permutation theo nhóm và so với mô hình được train lại khi bỏ nhóm. Cần mô tả cách làm và dữ liệu đánh giá; không suy diễn importance nhỏ thành “feature không liên quan đến hành vi”."
      },
      {
        "title": "SHAP chia đóng góp qua các thứ tự đưa feature vào",
        "text": "Xét hai feature A và B. Quy định một hàm giá trị minh họa: v(∅)=0,2; v(A)=0,5; v(B)=0,3; v(A,B)=0,8. Các giá trị là dự đoán trung bình khi biết tập feature tương ứng, theo một cách xử lý feature chưa biết đã chọn.\n\nA đóng góp 0,3 nếu vào trước B, hoặc 0,5 nếu vào sau B; trung bình là 0,4. B đóng góp 0,1 hoặc 0,3; trung bình là 0,2. Mức nền 0,2+0,4+0,2=0,8. Đây là ví dụ toán hai feature, không phải kết quả chạy SHAP trên mô hình khách hàng.",
        "formula": {
          "math": "\\phi_A=\\tfrac12\\big[(v(A)-v(\\varnothing))+(v(A,B)-v(B))\\big]",
          "reading": "Trong ví dụ xác suất này, đóng góp 0,4 tương ứng 40 điểm phần trăm; không phải tăng tương đối 40%."
        }
      },
      {
        "title": "Kiểm tra đơn vị giải thích và giới hạn nhân quả",
        "text": "Một công cụ có thể xuất SHAP trên raw score hoặc log odds thay vì xác suất. Khi đó cộng đóng góp ra raw score rồi mới biến đổi; không cộng trực tiếp chúng như điểm phần trăm. Cách lấy dữ liệu nền và xử lý feature phụ thuộc cũng ảnh hưởng giải thích.\n\n“Recency làm tăng score” mô tả phép tính của mô hình. Nó không chứng minh ép recency giảm sẽ giữ được khách. Muốn kết luận hành động tạo tác động, cần thiết kế thử nghiệm hoặc phương pháp nhân quả phù hợp."
      }
    ],
    "worked": {
      "title": "Đọc giảm score sau khi xáo feature",
      "steps": [
        "Accuracy gốc trên tập đánh giá là 0,80.",
        "Xáo recency: score trung bình 0,68 → giảm 0,12.",
        "Xáo frequency: score 0,76 → giảm 0,04.",
        "Đây là các số minh họa; cần nhiều lần xáo, độ biến động và kiểm tra feature tương quan."
      ],
      "conclusion": "Importance nói về sự phụ thuộc của mô hình trong một thiết kế đánh giá, không phải mức tác động nhân quả."
    },
    "exercise": "Recency đứng đầu importance có nghĩa làm recency giảm sẽ chắc chắn giữ khách không?",
    "answer": "Không. Đây là thông tin dự đoán. Một chương trình tác động vào hành vi cần được đánh giá riêng về hiệu quả.",
    "takeaway": "Giải thích dự đoán giúp kiểm tra mô hình; chứng minh nguyên nhân cần bằng chứng khác.",
    "sources": [
      {
        "title": "scikit-learn · Permutation importance",
        "url": "https://scikit-learn.org/stable/modules/permutation_importance.html"
      },
      {
        "title": "SHAP · Tài liệu chính thức",
        "url": "https://shap.readthedocs.io/en/latest/"
      }
    ]
  },
  {
    "id": "ml-14",
    "category": "Ứng dụng trong Data Analytics",
    "title": "Customer Segmentation: Dùng ML để hiểu khách hàng",
    "intro": "Phân khúc có ích khi khác biệt giữa các nhóm dẫn đến hành động khác nhau. Hãy đi từ định nghĩa RFM đến kiểm tra cụm và thiết kế một thử nghiệm Marketing.",
    "goals": [
      "Thiết kế RFM đúng cửa sổ và đọc profile ở đơn vị gốc.",
      "Biến cụm thành giả thuyết kinh doanh có thể kiểm chứng."
    ],
    "sections": [
      {
        "title": "Chốt cửa sổ và tập khách trước khi tính RFM",
        "text": "Chọn ngày chốt t, ví dụ 01/04. Recency là số ngày từ lần mua cuối đến t; Frequency là số đơn hợp lệ trong 90 ngày trước t; Monetary là tổng giá trị đơn sau quy tắc hoàn/hủy đã thống nhất.\n\nMột dòng tương ứng một khách. Nếu chỉ lấy khách có đơn trong 90 ngày, khách lâu không mua sẽ bị loại; cần xác định đó có đúng đối tượng chiến dịch hay không. Cửa sổ khác nhau có thể tạo nhóm khác nhau dù tên feature giống nhau."
      },
      {
        "title": "Biến đổi dữ liệu quyết định ý nghĩa khoảng cách",
        "text": "Xem histogram và phân vị của R, F, M trước. Nếu một khách chi 1 tỷ đồng còn phần lớn chi dưới 2 triệu, khoảng cách có thể gần như chỉ đo mức tiền. Cân nhắc log1p cho F và M rồi scale, lưu cả phép biến đổi và tâm.\n\nKhông tự loại mọi khách chi lớn: có thể đó là khách doanh nghiệp cần phân khúc riêng. So sánh vài thiết kế feature bằng độ tách, độ ổn định và khả năng giải thích, không chỉ inertia."
      },
      {
        "title": "Đọc profile bằng median và quy mô, không chỉ màu trên scatter",
        "text": "Giả sử một nghiệm phân cụm minh họa tạo ba nhóm từ sáu khách ở bài mở đầu. Bảng dưới mô tả nhóm, không khẳng định đây là kết quả chạy K-means. Với nhóm chỉ hai người, median là trung bình hai giá trị giữa; dữ liệu thật cần đủ mẫu và phân vị.",
        "table": {
          "caption": "Profile trên đơn vị gốc; M tính bằng triệu đồng",
          "columns": [
            "Nhóm",
            "Khách",
            "Median R",
            "Median F",
            "Median M"
          ],
          "rows": [
            [
              "1",
              "A, B",
              "8,5 ngày",
              "6,5 đơn",
              "3,25"
            ],
            [
              "2",
              "C, F",
              "30 ngày",
              "2,5 đơn",
              "1,00"
            ],
            [
              "3",
              "D, E",
              "62,5 ngày",
              "1 đơn",
              "0,35"
            ]
          ]
        }
      },
      {
        "title": "Đặt tên sau khi hiểu nhóm, kiểm tra độ ổn định",
        "text": "Nhóm 1 có thể gọi “mua gần đây, nhiều đơn”; nhóm 3 là “lâu chưa quay lại, ít đơn”. Tên này mô tả dữ liệu. Tên “trung thành” hoặc “chắc chắn rời bỏ” cần bằng chứng bổ sung.\n\nLặp phân cụm với seed khác, mẫu bootstrap và kỳ chốt khác. ID cụm có thể hoán đổi, nên không so trực tiếp “cụm 0” giữa hai lần chạy; cần ghép nhóm theo tâm/profile hoặc dùng metric bất biến với tên nhãn."
      },
      {
        "title": "Đo hiệu quả chiến dịch thay vì chỉ đo độ đẹp của cụm",
        "text": "Đề xuất riêng một hành động cho một nhóm: chẳng hạn nhắc mua lại ở nhóm lâu chưa quay lại. Chia ngẫu nhiên nhóm đó thành nhận chiến dịch và đối chứng, thống nhất thời gian đo và lợi nhuận sau chi phí.\n\nSo tỷ lệ mua lại giữa hai nhóm thử nghiệm cùng phân khúc. Không so thẳng khách nhóm 1 với nhóm 3 để quy hiệu quả cho chiến dịch vì bản thân họ đã khác nhau. Lưu phiên bản segment và ngày gán để đánh giá lại."
      }
    ],
    "worked": {
      "title": "Đọc ba nhóm giả định",
      "steps": [
        "Nhóm A: median 7 ngày chưa mua, 8 đơn, 4 triệu chi tiêu → mua đều gần đây.",
        "Nhóm B: 20 ngày, 2 đơn, 6 triệu → ít lần mua nhưng giá trị cao.",
        "Nhóm C: 80 ngày, 1 đơn, 0,5 triệu → lâu chưa quay lại trong cửa sổ.",
        "Viết một giả thuyết chăm sóc cho mỗi nhóm, cùng cách đo và điều kiện loại trừ."
      ],
      "conclusion": "Nhóm hành vi không phải bản chất cố định của khách; cần theo dõi chuyển nhóm theo thời gian."
    },
    "exercise": "Cluster 2 có Monetary cao nhất thì gọi “lợi nhuận cao nhất” được không?",
    "answer": "Chưa. Monetary là chi tiêu/doanh thu theo định nghĩa; cần giá vốn, hoàn tiền và chi phí phục vụ để nói về lợi nhuận.",
    "takeaway": "Đặt tên cụm bằng đặc trưng quan sát, đánh giá chiến lược bằng kết quả thực tế.",
    "sources": [
      {
        "title": "scikit-learn · Clustering",
        "url": "https://scikit-learn.org/stable/modules/clustering.html#k-means"
      }
    ]
  },
  {
    "id": "ml-15",
    "category": "Ứng dụng trong Data Analytics",
    "title": "Churn Prediction: Dự đoán khách hàng có nguy cơ rời bỏ",
    "intro": "Xây dựng danh sách chăm sóc khách hàng cần nhiều hơn một classifier. Bài này nối định nghĩa churn, dữ liệu theo thời gian và quyết định chọn bao nhiêu khách.",
    "goals": [
      "Tạo nhãn có cửa sổ rõ ràng và đánh giá danh sách ưu tiên.",
      "Phân biệt nguy cơ churn với khả năng được giữ lại nhờ can thiệp."
    ],
    "sections": [
      {
        "title": "Định nghĩa churn phải phù hợp chu kỳ mua",
        "text": "Với bán lẻ, tạm định nghĩa churn là không có đơn trong 30 ngày sau ngày chốt t. Cần kiểm tra 30 ngày có hợp lý với sản phẩm mua hàng tháng hay mua mỗi quý. Với thuê bao, hủy hợp đồng hoặc không gia hạn có thể là nhãn phù hợp hơn.\n\nChỉ đưa vào cohort khách thực sự có cơ hội tiếp tục dùng dịch vụ. Nhãn không có đơn không tự đồng nghĩa khách đã chuyển sang đối thủ; đó là định nghĩa vận hành cần được ghi rõ."
      },
      {
        "title": "Tạo bảng snapshot và chờ nhãn trưởng thành",
        "text": "Mỗi dòng là customer_id và snapshot_date. Feature chỉ dùng sự kiện đã biết tại t: RFM 90 ngày, lịch sử hỗ trợ, thay đổi tần suất. Target dùng cửa sổ tương lai [t,t+30).\n\nĐến ngày 15/04, chưa thể biết nhãn đầy đủ của snapshot 01/04. Không biến phần tương lai chưa quan sát thành số 0. Khi validation ở thời điểm v, tập train chỉ được dùng các snapshot có nhãn đã sẵn sàng tại v. Quy tắc này quyết định khoảng cách giữa các kỳ train và đánh giá."
      },
      {
        "title": "So mô hình với quy tắc recency trước",
        "text": "Dùng split thời gian và một pipeline fit trên train. Baseline có thể xếp khách theo số ngày từ lần mua cuối. So logistic và forest với baseline trên cùng cohort, cùng ngân sách chăm sóc.\n\nClass weight có thể đổi ưu tiên tối ưu khi mất cân bằng, nhưng không tạo thêm thông tin và có thể làm score không còn là xác suất được hiệu chỉnh. Nếu resampling, thực hiện trong train của từng fold; không resample cả dữ liệu rồi mới chia."
      },
      {
        "title": "Đánh giá top K theo số khách đội chăm sóc xử lý được",
        "text": "Trong bộ 10 khách minh họa của biểu đồ, có 5 người churn. Lấy top 5 score tìm đúng 3: precision@5=3/5=60%, recall@5=3/5=60%. Lấy top 7 tìm đúng 4: precision@7=4/7≈57,1%, recall@7=80%.\n\nĐường này thể hiện đánh đổi giữa độ tập trung và độ phủ. Khi bằng score ở ranh giới K, phải quy định cách xử lý hòa. Báo cáo thêm lift so với tỷ lệ churn gốc 50%: lift@5=0,6/0,5=1,2. Đây là dữ liệu nhỏ giả lập để học phép tính."
      },
      {
        "title": "Bàn giao danh sách để hành động và đo tác động",
        "text": "Xuất customer_id, ngày chốt, score, thứ hạng, phiên bản mô hình và thông tin cần cho chăm sóc. Áp dụng quyền liên hệ, khách đã có chiến dịch và giới hạn số lần gọi theo quy tắc vận hành.\n\nMột khách nguy cơ cao có thể không phản ứng với ưu đãi; khách nguy cơ thấp có thể vẫn mua mà không cần giảm giá. Dùng thử nghiệm để đo tác động tăng thêm và lợi nhuận, không lấy số khách được giữ lại trong danh sách làm bằng chứng mô hình tạo ra toàn bộ kết quả."
      }
    ],
    "worked": {
      "title": "Chọn ngưỡng với một đội chăm sóc nhỏ",
      "steps": [
        "Ở validation: ngưỡng 0,7 chọn 60 khách; 0,5 chọn 110; 0,3 chọn 200.",
        "Đội chỉ xử lý 100 lượt: có thể đánh giá chiến lược top 100 thay vì mặc định 0,5.",
        "Sau khi chốt chiến lược, đo precision@100 và recall@100 trên kỳ test đủ nhãn.",
        "Pilot chăm sóc có đối chứng để phân biệt dự đoán đúng với giữ khách thành công."
      ],
      "conclusion": "Chất lượng xếp hạng và hiệu quả hành động đều cần được đo."
    },
    "exercise": "Có thể nói khách điểm 0,9 chắc sẽ được giữ lại nếu gọi điện không?",
    "answer": "Không. Điểm churn ước lượng nguy cơ theo mô hình, không ước lượng tác động của cuộc gọi lên khách đó.",
    "takeaway": "Chốt nhãn, tách thời gian và đo giá trị của hành động sau dự đoán.",
    "sources": [
      {
        "title": "scikit-learn · Chọn ngưỡng phân loại",
        "url": "https://scikit-learn.org/stable/modules/classification_threshold.html"
      },
      {
        "title": "scikit-learn · Data leakage",
        "url": "https://scikit-learn.org/stable/common_pitfalls.html"
      }
    ]
  },
  {
    "id": "ml-16",
    "category": "Ứng dụng trong Data Analytics",
    "title": "Từ mô hình Machine Learning đến quyết định kinh doanh",
    "intro": "Prediction chỉ có giá trị khi một hành động dựa trên nó tạo lợi ích sau chi phí. Bài này tính giá trị kỳ vọng, đọc một thử nghiệm nhỏ và thiết kế bảng theo dõi khi vận hành.",
    "goals": [
      "Tách xác suất rủi ro khỏi tác động của can thiệp.",
      "Tính lợi ích và đọc độ bất định của kết quả thử nghiệm."
    ],
    "sections": [
      {
        "title": "Từ score sang chính sách quyết định",
        "text": "Với bài toán chỉ có hai loại lỗi và xác suất được hiệu chỉnh, dự đoán dương khi C_FP(1−p)<C_FN·p. Suy ra threshold=C_FP/(C_FP+C_FN). Ví dụ C_FP=20 và C_FN=80 cho threshold=0,2.\n\nCông thức giả định tổn thất đúng như ma trận chi phí và phân loại đúng có chi phí 0. Trong chăm sóc khách hàng, hành động còn có chi phí và hiệu quả khác nhau theo người; không thể tự xem xác suất churn là xác suất gọi điện sẽ có ích.",
        "formula": {
          "math": "p>\\frac{C_{FP}}{C_{FP}+C_{FN}}",
          "reading": "Đây là quy tắc cho chi phí sai phân loại, không phải công thức đo uplift của một chiến dịch."
        }
      },
      {
        "title": "Tính giá trị tăng thêm của hành động",
        "text": "Giả sử bằng chứng thử nghiệm cho thấy một hành động tăng xác suất mua lại 0,08 ở một nhóm. Một lần mua lại tạo 200.000đ lợi nhuận đóng góp, chi phí hành động 10.000đ/người. Giá trị kỳ vọng tăng thêm=0,08×200.000−10.000=6.000đ/người.\n\nNếu chưa đo được mức tăng 0,08, đây chỉ là giả định để phân tích kịch bản. Không thay uplift bằng score churn 0,8. Cũng cần tránh tính trùng doanh thu thay vì lợi nhuận hoặc bỏ sót chi phí ưu đãi.",
        "formula": {
          "math": "\\Delta V=\\big[P(Y=1\\mid do(A=1))-P(Y=1\\mid do(A=0))\\big]m-c",
          "reading": "m là lợi nhuận từ kết quả mong muốn; c là chi phí tăng thêm. Hai xác suất mô tả tác động can thiệp, cần thiết kế nghiên cứu phù hợp."
        }
      },
      {
        "title": "Đọc thử nghiệm 28/100 so với 20/100",
        "text": "Giả sử chia ngẫu nhiên độc lập: nhóm chăm sóc có 28/100 người mua lại, đối chứng có 20/100. Chênh lệch quan sát là 8 điểm phần trăm. Theo giả định lợi nhuận trên, 100 lượt chăm sóc có lợi ích quan sát 8×200.000−100×10.000=600.000đ.\n\nNhưng sai số chuẩn xấp xỉ của chênh lệch là √(0,28×0,72/100+0,20×0,80/100)≈0,060. Khoảng tin cậy Wald 95% xấp xỉ là 0,08±1,96×0,060, tức [−3,8;19,8] điểm phần trăm. Kết quả này còn tương thích với không có hiệu quả; không thể khẳng định chiến dịch đã sinh lời chắc chắn."
      },
      {
        "title": "Dashboard cần nối được quyết định với kết quả",
        "text": "Lưu dự đoán theo ngày, ID khách và phiên bản; lưu hành động thực tế, nhóm thử nghiệm, chi phí và kết quả sau đủ cửa sổ nhãn. Nhờ đó có thể phân biệt mô hình xếp hạng kém với việc danh sách không được xử lý.",
        "table": {
          "caption": "Bốn lớp theo dõi khi vận hành",
          "columns": [
            "Lớp",
            "Theo dõi",
            "Dấu hiệu cần điều tra"
          ],
          "rows": [
            [
              "Dữ liệu",
              "Tỷ lệ thiếu, phân phối feature, độ trễ",
              "Feature đổi đơn vị hoặc thiếu nguồn"
            ],
            [
              "Mô hình",
              "Precision@K, calibration, sai số theo nhóm",
              "Chất lượng giảm sau khi nhãn đủ"
            ],
            [
              "Thực thi",
              "Số khách được xử lý, thời gian, chi phí",
              "Danh sách tốt nhưng không được dùng"
            ],
            [
              "Kinh doanh",
              "Uplift và lợi nhuận so đối chứng",
              "Tỷ lệ mua cao nhưng không có lợi ích tăng thêm"
            ]
          ]
        }
      },
      {
        "title": "Drift là tín hiệu kiểm tra, không phải lệnh train lại",
        "text": "Phân phối feature thay đổi có thể do mùa vụ, thay đổi sản phẩm hoặc lỗi pipeline. Kiểm tra nguồn dữ liệu trước; chờ nhãn trưởng thành để đo chất lượng khi cần. Phân phối đổi không luôn đồng nghĩa mô hình hỏng, và chất lượng có thể giảm dù phân phối quan sát trông ổn.\n\nCan thiệp cũng thay đổi nhãn: khách được ưu đãi có thể ở lại. So metric sau triển khai cần xét chính sách hành động và nhóm đối chứng. Khi thay mô hình, so ứng viên với phiên bản hiện tại trên dữ liệu đúng thời điểm, có tiêu chí chấp nhận và khả năng quay về bản trước."
      }
    ],
    "worked": {
      "title": "Tính hiệu quả pilot bằng số minh họa",
      "steps": [
        "Hai nhóm ngẫu nhiên có 100 khách mỗi nhóm. Nhóm chăm sóc có 28 người quay lại, đối chứng có 20.",
        "Chênh lệch quan sát = 28% − 20% = 8 điểm phần trăm.",
        "Nếu giá trị đóng góp mỗi người quay lại là 200 nghìn và chi phí pilot 1 triệu: lợi ích ròng quan sát minh họa = 8 × 200 nghìn − 1 triệu = 600 nghìn.",
        "Mẫu nhỏ còn bất định; tính khoảng tin cậy, kiểm tra thiết kế và thời gian theo dõi trước khi mở rộng."
      ],
      "conclusion": "Điểm mô hình, metric dự đoán và lợi ích kinh doanh là các lớp cần kiểm tra riêng."
    },
    "exercise": "Phân bố score thay đổi có đủ để tự động retrain không?",
    "answer": "Chưa đủ. Kiểm tra nguồn, định nghĩa feature, thay đổi khách và chất lượng khi nhãn có sẵn; theo quy trình đã chốt và đánh giá mô hình mới trước khi thay.",
    "takeaway": "ML hỗ trợ quyết định; giá trị cần được đo bằng kết quả sau hành động.",
    "sources": [
      {
        "title": "scikit-learn · Đánh giá mô hình",
        "url": "https://scikit-learn.org/stable/modules/model_evaluation.html"
      },
      {
        "title": "Đọc thêm · Thống kê và A/B test trong DataLab",
        "url": "/theory/statistics"
      }
    ]
  }
]
