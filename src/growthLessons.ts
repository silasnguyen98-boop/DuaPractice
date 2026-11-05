import {growthJourney} from './growthJourney'
const growthBaseLessons = [
  {
    "id": "growth-01",
    "title": "Growth Analytics là gì?",
    "category": "1. Tổng quan về Growth Analytics",
    "intro": "Có nhiều người ghé website hơn, nhưng số người mua vẫn như cũ. Vì sao việc tăng người truy cập chưa mang lại thêm khách mua?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Growth Analytics là cách dùng dữ liệu để tìm hiểu doanh nghiệp đang tăng trưởng ra sao. Bạn theo dõi người dùng từ lúc biết đến sản phẩm, bắt đầu sử dụng, quay lại cho đến khi mua hàng. Từ đó, bạn tìm bước cần cải thiện, đề xuất thay đổi rồi đo lại kết quả. Mục đích là biết nên làm gì tiếp theo, thay vì chỉ ghi nhận một con số tăng hay giảm."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Kỳ trước, website có 10.000 người dùng và 200 người mua. Kỳ sau, số người dùng tăng lên 15.000 nhưng vẫn chỉ có 200 người mua. Hai kỳ được tính trong khoảng thời gian dài bằng nhau, với cùng cách đếm người."
      }
    ]
  },
  {
    "id": "growth-02",
    "title": "Growth Analytics và Data Analyst",
    "category": "1. Tổng quan về Growth Analytics",
    "intro": "Data Analyst và Growth Analyst có thể cùng tham gia một dự án. Vậy mỗi người sẽ tập trung tìm hiểu điều gì?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Data Analyst là người phân tích dữ liệu để hỗ trợ quyết định. Họ có thể làm với dữ liệu tài chính, vận hành, sản phẩm hoặc marketing. Growth Analyst tập trung vào câu hỏi tăng trưởng: làm sao có người dùng phù hợp, giúp họ bắt đầu sử dụng, quay lại và mua hàng. Ở một số công ty, một người có thể đảm nhiệm cả hai vai trò."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Trong một dự án, Data Analyst có thể kiểm tra bảng đơn hàng có đầy đủ và chính xác không. Khi phân tích tăng trưởng, họ dùng thêm dữ liệu hành vi để tìm bước khiến khách chưa mua. Cả hai phần việc đều cần biết rõ đang đếm gì và dữ liệu có đáng tin không."
      }
    ]
  },
  {
    "id": "growth-03",
    "title": "Ứng dụng Growth Analytics trong doanh nghiệp",
    "category": "1. Tổng quan về Growth Analytics",
    "intro": "Một ứng dụng có nhiều tài khoản mới, nhưng ít người học xong bài đầu. Nhóm nên tìm thêm người đăng ký hay giúp người đã đăng ký bắt đầu học?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Mỗi loại doanh nghiệp cần theo dõi những hành vi khác nhau. Cửa hàng có thể quan tâm khách mua lại và số tiền còn lại sau chi phí. Ứng dụng thuê bao có thể quan tâm người bắt đầu sử dụng và tiếp tục trả phí. Trước khi phân tích, hãy hỏi: doanh nghiệp muốn cải thiện điều gì, ai sẽ phụ trách và kết quả phân tích sẽ giúp họ quyết định việc gì?"
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Với ứng dụng học tập, tạo tài khoản chưa có nghĩa là đã bắt đầu học. Nhóm có thể chọn “hoàn thành bài đầu” làm dấu hiệu người mới đã trải nghiệm một phần ích lợi của sản phẩm. Bước này thường được gọi là kích hoạt người dùng."
      }
    ]
  },
  {
    "id": "growth-04",
    "title": "Tăng trưởng được đo lường như thế nào?",
    "category": "2. Tư duy đo lường tăng trưởng",
    "intro": "Số khách tăng 20% nhưng doanh thu lại giảm. Muốn hiểu chuyện gì xảy ra, bạn cần xem thêm mỗi khách mang lại bao nhiêu doanh thu.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Để tính mức tăng tương đối, dùng công thức: (giá trị kỳ mới − giá trị kỳ cũ) / giá trị kỳ cũ × 100%. Nếu kỳ cũ bằng 0, hãy báo mức tăng bằng số cụ thể thay vì dùng công thức này. Trước khi so sánh, kiểm tra hai kỳ có cùng số ngày, cùng cách đo và có bị ảnh hưởng bởi mùa cao điểm hay dịp lễ không."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Kỳ trước có 1.000 khách, mỗi khách mang lại bình quân 100.000 đồng. Kỳ sau có 1.200 khách, nhưng mỗi khách chỉ mang lại 80.000 đồng. Doanh thu vì thế giảm từ 100 triệu xuống 96 triệu đồng."
      }
    ]
  },
  {
    "id": "growth-05",
    "title": "Metric và KPI trong tăng trưởng",
    "category": "2. Tư duy đo lường tăng trưởng",
    "intro": "Trên báo cáo có rất nhiều con số. Làm sao biết con số nào cần dùng để đánh giá mục tiêu của nhóm?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Metric là một chỉ số đo hoạt động, chẳng hạn số người đăng ký hoặc tỷ lệ học xong bài đầu. KPI là chỉ số được chọn để đánh giá một mục tiêu cụ thể. KPI cần có mức muốn đạt, thời hạn và người phụ trách. Với mỗi chỉ số, hãy ghi rõ lấy dữ liệu ở đâu, đếm ai, tính trong bao lâu và loại những trường hợp nào."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Nhóm muốn tỷ lệ người mới hoàn tất bài đầu trong 7 ngày đạt 40%. Khi tính, chỉ dùng những tài khoản đã đăng ký đủ 7 ngày và loại tài khoản thử của nhân viên. Như vậy mọi người trong nhóm được đo đều có đủ thời gian để học."
      }
    ]
  },
  {
    "id": "growth-06",
    "title": "Các chỉ số tăng trưởng thường gặp",
    "category": "2. Tư duy đo lường tăng trưởng",
    "intro": "Chi phí mỗi đơn, chi phí có một khách mới và doanh thu từ quảng cáo đều hữu ích. Nhưng chúng trả lời những câu hỏi khác nhau.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Bạn thường cần theo dõi người đến từ đâu, bao nhiêu người bắt đầu sử dụng, bao nhiêu người mua và bao nhiêu người quay lại. Hãy đọc những chỉ số này cùng nhau. CAC là chi phí bình quân để thu hút một khách mới: lấy tổng chi phí thu hút đã chọn chia cho số khách mới tương ứng. ROAS là doanh thu được ghi nhận cho quảng cáo chia cho tiền quảng cáo. ROAS không phải lợi nhuận."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Chi 20 triệu đồng marketing để có 100 khách mới trả tiền thì CAC là 200.000 đồng trong phạm vi chi phí đó. Nếu 20 triệu chỉ gồm tiền quảng cáo, cần nói rõ chưa tính các khoản như làm nội dung hoặc thuê người chạy chiến dịch."
      }
    ]
  },
  {
    "id": "growth-07",
    "title": "Customer Journey là gì?",
    "category": "3. Hiểu hành trình người dùng",
    "intro": "Trước khi mua hàng, một người có thể xem video, đọc đánh giá rồi quay lại website nhiều lần. Mỗi lần tiếp xúc đều là một phần trong hành trình của họ.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Customer Journey nghĩa là hành trình khách hàng: từ lúc họ biết đến sản phẩm, tìm hiểu, sử dụng cho đến khi quay lại. Mỗi lần tiếp xúc với doanh nghiệp được gọi là một điểm chạm. Hành trình này không nhất thiết đi theo đường thẳng. Khách có thể quay lại bước trước hoặc chuyển từ điện thoại sang máy tính."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Một người xem video giới thiệu, đọc đánh giá, vào website rồi vài ngày sau bấm email để mua. Nếu chỉ nhìn email ngay trước lúc mua, bạn sẽ bỏ qua những gì họ đã xem trước đó."
      }
    ]
  },
  {
    "id": "growth-08",
    "title": "Growth Funnel là gì?",
    "category": "3. Hiểu hành trình người dùng",
    "intro": "Có 1.000 người xem sản phẩm, nhưng chỉ 100 người mua. Phễu giúp bạn nhìn rõ họ đã dừng ở những bước nào.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Growth Funnel, hay phễu tăng trưởng, là một chuỗi bước mà bạn muốn người dùng đi qua. Ví dụ: xem sản phẩm → thêm vào giỏ → mua hàng. Trước khi đếm, cần chọn thời hạn hoàn thành và dùng cùng một đơn vị, chẳng hạn số người dùng khác nhau. Một người bấm nhiều lần vẫn chỉ được tính một lần ở mỗi bước."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Trong 7 ngày, 1.000 người xem sản phẩm. Trong số đó, 200 người thêm vào giỏ; trong nhóm thêm giỏ, 100 người mua thành công. Tỷ lệ từ xem đến mua là 10%, còn từ thêm giỏ đến mua là 50%."
      }
    ]
  },
  {
    "id": "growth-09",
    "title": "Giới thiệu AARRR Framework",
    "category": "3. Hiểu hành trình người dùng",
    "intro": "Bạn đã biết có bao nhiêu người đến. Nhưng họ có bắt đầu sử dụng, quay lại, giới thiệu bạn bè và trả tiền không?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "AARRR là tên viết tắt của năm nhóm câu hỏi. Acquisition: người dùng đến từ đâu? Activation: họ đã bắt đầu nhận được ích lợi chưa? Retention: họ có quay lại không? Referral: họ có giới thiệu người khác không? Revenue: họ tạo doanh thu như thế nào? Đây là khung để tránh bỏ sót câu hỏi. Mỗi sản phẩm có thể có thứ tự hành vi và cách đo khác nhau."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Với ứng dụng học tập, bạn có thể theo dõi: biết đến qua tìm kiếm → học xong bài đầu → học lại tuần sau → mời bạn → mua gói. Mỗi bước cần được mô tả đủ rõ để hệ thống ghi nhận được."
      }
    ]
  },
  {
    "id": "growth-10",
    "title": "Acquisition là gì?",
    "category": "4. Phân tích thu hút người dùng",
    "intro": "Một kênh mang lại rất đông người truy cập. Nhưng có bao nhiêu người trong số đó thực sự sử dụng hoặc mua sản phẩm?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Acquisition nghĩa là thu hút người dùng mới đến với sản phẩm. Họ có thể đến từ tìm kiếm tự nhiên, quảng cáo, lời giới thiệu hoặc đối tác. Đừng chỉ đếm có bao nhiêu người đến. Hãy xem cần bao nhiêu chi phí để thu hút họ và họ làm gì sau khi đến."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Kênh A mang lại 1.000 người mới, trong đó 20 người mua. Kênh B chỉ có 300 người mới nhưng 30 người mua. B có tỷ lệ mua cao hơn; để chọn ngân sách, bạn vẫn cần biết chi phí và số tiền còn lại sau chi phí."
      }
    ]
  },
  {
    "id": "growth-11",
    "title": "Traffic, Users và New Users",
    "category": "4. Phân tích thu hút người dùng",
    "intro": "Một người có thể vào website nhiều lần và xem nhiều trang. Vì vậy, số người, số phiên truy cập và số lượt xem không giống nhau.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Traffic là cách gọi chung về lượng truy cập; khi dùng cần nói rõ đang tính phiên hay lượt xem. Users là số người dùng khác nhau mà hệ thống nhận diện trong kỳ. New Users là những người được hệ thống ghi nhận lần đầu. Việc nhận diện không hoàn hảo. Một người đổi thiết bị hoặc xóa cookie có thể bị hệ thống coi là người mới."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "100 người dùng tạo ra 150 phiên truy cập và 450 lượt xem trang. Trong 100 người đó có 60 người mới. Không thể cộng 100 với 60 thành tổng người dùng, hoặc gọi 450 lượt xem là 450 người."
      }
    ]
  },
  {
    "id": "growth-12",
    "title": "Phân tích hiệu quả các nguồn truy cập",
    "category": "4. Phân tích thu hút người dùng",
    "intro": "Hai kênh có số người truy cập khác nhau. Bạn cần so thế nào để biết kênh nào đang thu hút khách mới hiệu quả hơn?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Khi so hai nguồn, hãy dùng cùng khoảng thời gian, cùng cách tính người mua và cùng loại chi phí. Báo cả số khách, tỷ lệ mua và chi phí. Ngoài ra, cần biết công cụ đang ghi khách cho nguồn nào. Ghi đơn hàng cho kênh cuối cùng chỉ là một quy tắc báo cáo; nó chưa chứng minh kênh đó tạo thêm toàn bộ đơn hàng."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Kênh A chi 10 triệu đồng, có 1.000 người mới và 20 khách mới trả tiền. Kênh B chi 6 triệu, có 300 người mới và 30 khách mới trả tiền. Chi phí theo kênh cho một khách mới lần lượt là 500.000 và 200.000 đồng."
      }
    ]
  },
  {
    "id": "growth-13",
    "title": "Conversion Rate là gì?",
    "category": "5. Phân tích chuyển đổi",
    "intro": "Có 120 đơn từ 1.000 người xem, nhưng chỉ 80 người đã mua. Vậy tỷ lệ người mua là 12% hay 8%?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Conversion Rate nghĩa là tỷ lệ chuyển đổi. “Chuyển đổi” là hành động bạn muốn người dùng hoàn thành, chẳng hạn đăng ký hoặc mua hàng. Nếu đo theo người, lấy số người hoàn thành hành động chia cho tổng người thuộc nhóm đang theo dõi rồi nhân 100%. Cần ghi rõ thời hạn và đếm mỗi người một lần, dù họ mua nhiều đơn."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Trong nhóm 1.000 người xem trang, có 80 người mua trong 7 ngày. Tỷ lệ người mua là 80 / 1.000 = 8%. Họ đặt tổng cộng 120 đơn, nhưng không thể dùng 120 đơn để nói 12% số người đã mua."
      }
    ]
  },
  {
    "id": "growth-14",
    "title": "Funnel Analysis cơ bản",
    "category": "5. Phân tích chuyển đổi",
    "intro": "Biết có bao nhiêu người đến đầu phễu là chưa đủ. Bạn cần xem có bao nhiêu người đi tiếp ở từng bước mua hàng.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Funnel Analysis là phân tích phễu: tính tỷ lệ đi tiếp từ bước này sang bước sau và từ đầu đến cuối. Hãy theo dõi cùng một nhóm người theo đúng thứ tự các thao tác. Nếu cần tìm hiểu kỹ hơn, có thể xem riêng điện thoại, máy tính hoặc từng nguồn khách. Trước khi kết luận trải nghiệm có lỗi, hãy kiểm tra hệ thống có ghi đủ hành vi không."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Có 1.000 người xem sản phẩm → 200 người thêm giỏ → 120 người bắt đầu thanh toán → 90 người mua. Tỷ lệ đi tiếp lần lượt là 20%, 60% và 75%. Từ đầu đến cuối, có 9% người xem đã mua."
      }
    ]
  },
  {
    "id": "growth-15",
    "title": "Drop-off Rate và xác định điểm nghẽn",
    "category": "5. Phân tích chuyển đổi",
    "intro": "Bước đầu có 800 người không đi tiếp. Có nên sửa ngay bước này, hay một bước khác có thể giúp tăng người mua hiệu quả hơn?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Drop-off Rate là tỷ lệ người không đi tiếp từ một bước sang bước sau. Nó bằng 1 trừ tỷ lệ đi tiếp của bước đó; chẳng hạn đi tiếp 20% thì không đi tiếp là 80%. Khi chọn việc ưu tiên, hãy xem cả số người dừng, số người mua có thể tăng, công sức sửa và rủi ro. Một điểm nhiều người dừng mới chỉ là nơi cần tìm hiểu, chưa phải nguyên nhân đã được xác nhận."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Phễu 1.000 → 200 → 120 → 90 có tỷ lệ không đi tiếp là 80%, 40% và 25%. Bước đầu có 800 người dừng, nhưng trong đó có thể có nhiều người chỉ muốn tham khảo. Không thể coi tất cả họ là khách sắp mua."
      }
    ]
  },
  {
    "id": "growth-16",
    "title": "Retention Rate là gì?",
    "category": "6. Phân tích giữ chân người dùng",
    "intro": "Người dùng đã học xong bài đầu. Tuần sau, có bao nhiêu người quay lại học tiếp?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Retention Rate là tỷ lệ giữ chân: trong một nhóm người bắt đầu cùng mốc, có bao nhiêu người quay lại làm hành vi bạn muốn theo dõi. Nhóm có chung mốc bắt đầu được gọi là cohort. Ví dụ, chọn nhóm hoàn tất bài đầu ở tuần 0 rồi xem ai học trong tuần 1. Cần nói rõ đang đo quay lại đúng tuần đó hay vào bất kỳ lúc nào từ tuần đó trở đi."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Có 100 người hoàn tất bài đầu ở tuần 0. Trong tuần 1, có 40 người quay lại học nên tỷ lệ giữ chân tuần 1 là 40%. Nếu chỉ mở email mà không học, người đó không được tính khi hành vi cần đo là học bài."
      }
    ]
  },
  {
    "id": "growth-17",
    "title": "Churn Rate là gì?",
    "category": "6. Phân tích giữ chân người dùng",
    "intro": "Tổng khách cuối tháng tăng, nhưng một số khách cũ vẫn rời đi. Bạn cần một cách đo riêng để nhìn thấy phần khách đã mất.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Churn nghĩa là rời bỏ. Tùy sản phẩm, có thể là hủy thuê bao hoặc không sử dụng trong một khoảng thời gian đã quy định. Với thuê bao, tỷ lệ rời bỏ khách hàng trong kỳ = số khách có từ đầu kỳ đã rời đi trong kỳ / số khách đầu kỳ × 100%. Khách mới trong kỳ không thuộc nhóm đầu kỳ để tính tỷ lệ này."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Đầu tháng có 200 khách thuê bao. Trong nhóm đó, 20 khách hủy; đồng thời có thêm 50 khách mới còn hoạt động cuối tháng. Tỷ lệ rời bỏ là 20 / 200 = 10%. Tổng cuối tháng là 230 khách nếu không có thay đổi khác."
      }
    ]
  },
  {
    "id": "growth-18",
    "title": "Cohort Analysis cơ bản",
    "category": "6. Phân tích giữ chân người dùng",
    "intro": "Nhóm người mới tháng này chưa có nhiều thời gian sử dụng như nhóm tháng trước. Làm sao so việc quay lại cho công bằng?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Cohort là một nhóm người có chung mốc bắt đầu, chẳng hạn đăng ký cùng tháng hoặc hoàn tất bài đầu cùng tuần. Cohort Analysis là theo dõi các nhóm này sau cùng một khoảng thời gian kể từ mốc bắt đầu. Trong bảng, mỗi hàng là một nhóm, mỗi cột là tuần 1, tuần 2… sau khi bắt đầu. Nếu nhóm chưa tới tuần 2, ô đó là “chưa đủ thời gian”, không phải 0%."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Nhóm A có 100 người: 40 người quay lại ở tuần 1, 30 người ở tuần 2. Nhóm B có 200 người: 100 người quay lại ở tuần 1, nhưng chưa đủ thời gian để đo tuần 2. Ở tuần 1, tỷ lệ của A là 40%, của B là 50%."
      }
    ]
  },
  {
    "id": "growth-19",
    "title": "Growth Hypothesis là gì?",
    "category": "7. Đo lường và tối ưu tăng trưởng",
    "intro": "Nhiều người dừng khi nhập số điện thoại. Nên bỏ ô này, hay sửa cách hướng dẫn nhập? Trước hết cần biết họ đang gặp khó khăn gì.",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Growth Hypothesis là một giả thuyết về cách cải thiện tăng trưởng. Hãy viết rõ nhóm người gặp khó khăn, khó khăn đó là gì, bạn định đổi điều gì và mong hành vi nào sẽ thay đổi. Cần có dữ liệu ban đầu để giải thích vì sao thử cách đó, đồng thời nói rõ kết quả nào sẽ cho thấy giả thuyết chưa đúng."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Bạn cho rằng người mới dùng điện thoại khó hoàn tất đăng ký vì phải nhập quá nhiều thông tin. Có thể thử giảm số ô bắt buộc, rồi đo tỷ lệ hoàn tất. Nhưng vẫn cần xem người đăng ký có bắt đầu sử dụng và có tăng tài khoản rác không."
      }
    ]
  },
  {
    "id": "growth-20",
    "title": "A/B Testing cho người mới",
    "category": "7. Đo lường và tối ưu tăng trưởng",
    "intro": "Nhóm B có 12% người mua, còn A có 10%. Liệu B thật sự tốt hơn, hay chênh lệch này có thể chỉ do ngẫu nhiên?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "A/B Testing là cách so hai phiên bản bằng việc chia ngẫu nhiên những người đủ điều kiện vào nhóm A hoặc B. A thường là phiên bản hiện tại, B là phiên bản muốn thử. Mỗi người cần được giữ ở cùng một nhóm trong thử nghiệm. Trước khi chạy, hãy chọn chỉ số chính, mức cải thiện cần phát hiện, số người cần theo dõi và thời điểm kết thúc. Cũng cần kiểm tra hệ thống có ghi dữ liệu đầy đủ và chia nhóm đúng kế hoạch không."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "A có 100 người mua trong 1.000 người, tức 10%. B có 120 người mua trong 1.000 người, tức 12%. B cao hơn 2 điểm phần trăm, tương đương tăng 20% so với A. Tuy nhiên, riêng hai tỷ lệ này chưa đủ để khẳng định B tốt hơn."
      }
    ]
  },
  {
    "id": "growth-21",
    "title": "Đánh giá hiệu quả cải thiện tăng trưởng",
    "category": "7. Đo lường và tối ưu tăng trưởng",
    "intro": "Tỷ lệ mua tăng có vẻ là tin tốt. Nhưng nếu mỗi đơn nhỏ đi hoặc chi phí tăng, thay đổi đó có còn đáng triển khai không?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Khi đánh giá một thay đổi, hãy xem kết quả có đủ rõ không và có giúp đạt mục tiêu kinh doanh không. Cần đặt mức cải thiện cạnh chi phí và rủi ro. Với thử nghiệm A/B, phân tích theo nhóm được chia từ đầu, kể cả người chưa dùng tính năng. Nếu tìm được một nhóm có kết quả tốt sau khi đã xem nhiều cách chia dữ liệu, hãy coi đó là gợi ý cần kiểm tra lại."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Một cách làm có thể giúp nhiều người mua hơn, nhưng khiến giá trị đơn và số tiền còn lại sau chi phí giảm. Đồng thời, doanh thu tăng sau ngày đổi giao diện chưa chắc do giao diện mới: dịp lễ hoặc nguồn khách khác cũng có thể ảnh hưởng."
      }
    ]
  },
  {
    "id": "growth-22",
    "title": "Case Study: Phân tích tăng trưởng website",
    "category": "8. Ứng dụng Growth Analytics",
    "intro": "Website có thêm người truy cập nhưng ít người mua hơn. Trong tình huống này, bạn sẽ bắt đầu kiểm tra từ đâu?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Ví dụ dùng dữ liệu giả lập của hai kỳ dài bằng nhau. Kỳ 1 có 10.000 người xem, 2.000 người thêm giỏ và 500 người mua. Kỳ 2 có 15.000 người xem, 2.100 người thêm giỏ và 450 người mua. Mỗi người được tính một lần ở mỗi bước; các bước phải xảy ra đúng thứ tự và trong cùng thời hạn đã chọn."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Số người xem tăng 50%, nhưng người mua giảm 10%. Tỷ lệ từ xem đến mua giảm từ 5% xuống 3%. Ở từng bước, xem → thêm giỏ giảm từ 20% xuống 14%; thêm giỏ → mua giảm từ 25% xuống khoảng 21,43%."
      }
    ]
  },
  {
    "id": "growth-23",
    "title": "Case Study: Phân tích hành vi người dùng ứng dụng",
    "category": "8. Ứng dụng Growth Analytics",
    "intro": "Chiến dịch mới có nhiều tài khoản đăng ký hơn. Nhưng người dùng có học bài đầu và quay lại học tiếp không?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Dữ liệu giả lập có hai nhóm đăng ký A và B. Ở A, có 1.000 đăng ký, 600 người hoàn tất bài đầu trong 7 ngày và 240 người trong nhóm đã hoàn tất quay lại học ở tuần tiếp theo sau khi hoàn tất. Ở B, có 1.500 đăng ký, 600 người hoàn tất bài đầu và 180 người quay lại. Trong ví dụ, mọi người đều đã được theo dõi đủ thời gian cho cả hai bước."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Tỷ lệ hoàn tất bài đầu của A là 60%, của B là 40%. Trong nhóm đã hoàn tất, tỷ lệ quay lại của A là 40%, của B là 30%. Đăng ký B nhiều hơn 50%, nhưng số người hoàn tất không tăng và số người quay lại giảm 25%."
      }
    ]
  },
  {
    "id": "growth-24",
    "title": "Case Study: Phân tích tăng trưởng doanh thu",
    "category": "8. Ứng dụng Growth Analytics",
    "intro": "Doanh thu tăng 30 triệu đồng, nhưng số tiền còn lại sau giá vốn và marketing lại giảm. Những khoản nào đã tạo ra chênh lệch này?",
    "sections": [
      {
        "title": "Khái niệm và cách đo",
        "text": "Dữ liệu giả lập kỳ A: 1.000 khách mua, 1.200 đơn, giá trị thuần bình quân mỗi đơn 250.000 đồng, giá vốn 180 triệu và marketing 40 triệu. Kỳ B: 1.200 khách mua, 1.500 đơn, bình quân mỗi đơn 220.000 đồng, giá vốn 198 triệu và marketing 70 triệu. Giá trị thuần mỗi đơn là phần doanh thu được ghi nhận cho đơn sau những khoản giảm trừ theo cách tính đang dùng. Hai kỳ phải dùng cùng cách tính."
      },
      {
        "title": "Ví dụ minh họa",
        "text": "Doanh thu A là 300 triệu, B là 330 triệu, tăng 10%. Số đơn tăng 25% nhưng giá trị bình quân mỗi đơn giảm 12%. Sau khi chỉ trừ giá vốn và marketing, phần còn lại giảm từ 80 triệu xuống 62 triệu, tức giảm 22,5%. Phần này chưa phải lợi nhuận ròng."
      }
    ]
  }
]

export const growthLessons = growthBaseLessons.map(lesson=>({...lesson,...growthJourney[lesson.id]}))
