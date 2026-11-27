import { chart, items, q } from './helpers.mjs'

export const theoryRevision = {
'bi-dax-fundamentals': items(`
Cần phân mỗi đơn thành Nhỏ hoặc Lớn để dùng làm mục trong slicer. Nhãn chỉ phụ thuộc giá trị của chính dòng khi refresh. Dùng gì?|Calculated column|Measure AVERAGE|Measure SUMX trả về tổng|Trục lấy từ bảng ngày|Calculated column tạo giá trị trên từng dòng để dùng làm trường phân loại.
Sales có năm dòng, trong đó ba dòng có Amount > 0. COUNTROWS(FILTER(Sales, Sales[Amount] > 0)) trả gì?|3|5|2|Tổng Amount dương|FILTER tạo tập ba dòng và COUNTROWS đếm số hàng trong tập đó.
Muốn hiện tên kênh khi chỉ có một kênh trong ngữ cảnh, hiện “Nhiều kênh” khi có nhiều kênh hoặc không có giá trị. Dùng gì?|SELECTEDVALUE(Channel[Name],"Nhiều kênh")|DISTINCTCOUNT(Channel[Name])|COUNTROWS(VALUES(Channel[Name]))|FIRSTNONBLANK(Channel[Name],1)|SELECTEDVALUE trả giá trị duy nhất khi chỉ còn một và trả đối số thay thế trong các trường hợp còn lại.
Hai chuỗi kênh Nam và Bắc có doanh thu 100 và 200. Slicer chỉ để Nam. SUM(Sales[Amount]) trả gì nếu có quan hệ lọc hợp lệ?|100|300|200|150|Measure SUM chạy trên các giao dịch còn lại trong filter context.
Hai dòng có giá 10 và 30, tương ứng số lượng 3 và 1. Muốn giá bán trung bình mỗi đơn vị, dùng phép tính nào?|SUMX(Sales,Sales[Qty]*Sales[Price]) / SUM(Sales[Qty])|AVERAGE(Sales[Price])|SUM(Sales[Price]) / COUNTROWS(Sales)|SUM(Sales[Qty]) / COUNTROWS(Sales)|Mỗi đơn vị có trọng số như nhau. Tổng tiền 60 chia 4 đơn vị, ra 15.
`),
'bi-dax-time': items(`
Cần một measure doanh thu cùng kỳ năm trước khi người xem chọn một tháng trên bảng lịch chuẩn. Cặp hàm nào phù hợp?|CALCULATE và SAMEPERIODLASTYEAR|SUMX và DISTINCTCOUNT|TOTALMTD và REMOVEFILTERS() toàn bộ|SELECTEDVALUE và RANKX|SAMEPERIODLASTYEAR dịch tập ngày hiện tại sang cùng kỳ năm trước để CALCULATE đánh giá lại.
Cửa hàng báo cáo năm tài chính kết thúc ngày 30/6. YTD tại ngày 31/8 nên cộng từ mốc nào?|Ngày 1/7 cùng năm dương lịch|Ngày 1/1|Ngày 1/8|Ngày 1/6|Ngày đầu năm tài chính tiếp sau 30/6 là 1/7.
Muốn tính rolling 3 tháng trọn vẹn tại ngày chốt 31/5. Khoảng nào đúng?|Ngày 1/3 đến 31/5|Ngày 1/1 đến 31/5|Ngày 1/4 đến 31/5|Ngày 1/2 đến 31/5|Ba tháng kết thúc trong tháng 5 là tháng 3, 4 và 5.
Báo cáo YoY hiện khi kỳ trước trống vì cửa hàng mới mở. Nên trả gì?|BLANK kèm chỉ dẫn chưa có kỳ so sánh|0% như tăng trưởng bằng không|100% vì có doanh thu mới|Doanh thu hiện tại nhân 100|Không có mẫu số so sánh, nên giữ trạng thái thiếu kỳ gốc.
Tồn kho cuối tháng có dữ liệu ngày 28 là 90 và ngày 30 là 70. Ngày 31 thiếu file. Theo quy tắc dùng quan sát gần nhất trong tháng, kết quả là gì?|70|160|80|0|Chọn số quan sát gần nhất tới ngày chốt. Tồn kho không cộng qua các ngày.
`),
'viz-chart-interpretation': [
  q('Ở tháng có nhiều đơn nhất, tỷ lệ giao đúng hạn có cao nhất không?', 'Không, tháng 2 có nhiều đơn nhất nhưng tỷ lệ đúng hạn thấp nhất', ['Có, cả hai cao nhất tại tháng 2','Không, tháng 1 có nhiều đơn nhất','Có, cả hai cao nhất tại tháng 3'], 'So hai dãy theo từng tháng: cao nhất của số đơn tại tháng 2, cao nhất của đúng hạn tại tháng 3.', { type:'table', columns:['Tháng','Đơn','Đúng hạn'], rows:[['Tháng 1',100,'92%'],['Tháng 2',140,'85%'],['Tháng 3',120,'96%']] }),
  q('Mục tiêu mỗi chi nhánh là 80 đơn. Chi nhánh nào hụt nhiều nhất và hụt bao nhiêu?', 'Trung hụt 13 đơn', ['Bắc hụt 13 đơn','Nam hụt 9 đơn','Trung hụt 67 đơn'], 'Lấy 80 trừ 67, kết quả là 13.', chart('Đơn theo chi nhánh',[['Bắc',81],['Trung',67],['Nam',89]])),
  ...items(`
Biểu đồ tổng cho thấy khách ghé nhiều vào tối thứ Sáu. Muốn biết hiệu ứng đến từ một cửa hàng hay toàn chuỗi, cần xem gì?|Phân tách theo cửa hàng và so theo cùng khung giờ|Chỉ xem tổng của cả tuần|Chỉ đổi từ đường sang cột|Tắt chú thích của cửa hàng nhỏ|Phân tách giữ cấp dữ liệu cần thiết để thấy mức đóng góp từng điểm.
Một histogram có đỉnh ở khoảng 5 đến 10 phút, đuôi kéo dài đến 90 phút. Nhận xét nào phù hợp?|Đơn tập trung ở thời gian giao thấp hơn và có một số trường hợp rất lâu|Mọi đơn giao trong đúng 5 phút|Trung bình chắc chắn dưới 5 phút|Thời gian giao được phân phối đều|Đỉnh cho biết khoảng nhiều quan sát nhất. Đuôi dài cho thấy có các giá trị lớn.
Thanh xếp chồng 100% cho thấy nhóm VIP từ 20% lên 40% trong khi tổng khách giảm từ 500 xuống 200. Số khách VIP thay đổi thế nào?|Giảm từ 100 xuống 80|Tăng từ 100 lên 200|Tăng từ 40 lên 80|Không đổi do hai thanh cùng dài|Nhân tỷ trọng với tổng của từng kỳ để khôi phục số khách thật.
`),
],
'stats-descriptive': items(`
Một cửa hàng có 40 đơn. Hai đơn giá trị lớn bị đếm trùng. Chỉ số nào dùng để đối soát số tiền bị thổi lên trực tiếp nhất?|Tổng giá trị của hai dòng trùng|Mức giảm của trung vị sau khi bỏ hai đơn|Mode của mã đơn|Độ dài mã cửa hàng|Tổng sai lệch bằng tổng phần giá trị được cộng thêm do trùng.
Các mức 1, 2 và 3 có tần suất lần lượt 8, 8 và 3. Báo mode thế nào?|Có hai mode là 1 và 2|Mode là 3 vì có đúng ba mức|Mode là 1,5|Chỉ 1 là mode|Hai giá trị cùng có tần suất cao nhất.
Sáu giá trị đã sắp xếp là 2, 4, 7, 9, 20, 30. Median bằng bao nhiêu?|8|7|9|12|Với số lượng chẵn, trung vị là trung bình của phần tử thứ ba và thứ tư.
Bốn trong năm đơn có giá 15, 20, 30, 40. Trung bình của cả năm đơn là 27. Giá trị còn thiếu là bao nhiêu?|30|27|40|45|Tổng cần là 27 × 5 = 135. Bốn giá trị đã biết cộng được 105.
Nhãn nhóm khách là Mới, Quay lại và VIP. Chỉ số trung tâm nào áp dụng trực tiếp?|Mode theo tần suất của từng nhãn|Mean của ba nhãn|Median của nhãn sắp xếp chữ cái|Tổng các nhãn|Mode áp dụng cho biến danh mục vì cần đếm tần suất.
`),
'stats-distribution': items(`
Nhóm A giao từ 2 đến 18 phút. Nhóm B giao từ 6 đến 12 phút. So khoảng biến thiên của hai nhóm?|A rộng hơn 10 phút|A rộng hơn 8 phút|B rộng hơn 10 phút|Hai khoảng bằng nhau|Range của A là 16, của B là 6.
Một box plot cho Q1 = 8 và Q3 = 20. Theo quy tắc 1,5 × IQR, cận trên để gắn cờ ngoại lệ là bao nhiêu?|38|32|30|50|IQR là 12. Cận trên bằng 20 + 1,5 × 12 = 38.
Thời lượng đổi từ giờ sang phút. Mean nhân 60, phương sai nhân bao nhiêu?|3.600|60|120|Không đổi|Phương sai dựa trên độ lệch bình phương, nhân 60².
Phân phối có median 20 và percentile 90 bằng 45. Diễn giải nào đúng?|Khoảng 90% quan sát ở mức 45 hoặc thấp hơn|90% quan sát ở đúng 45|Chỉ 10% ở dưới 45|Trung bình luôn là 45|Percentile 90 biểu diễn ngưỡng phía dưới chứa khoảng 90% mẫu.
Hai nhóm có cùng trung bình nhưng nhóm B có độ lệch chuẩn gấp đôi. Đọc thế nào?|B có độ phân tán quanh trung bình lớn hơn|B có giá trị trung bình gấp đôi|B có số quan sát gấp đôi|B bắt buộc có nhiều giá trị dương hơn|Độ lệch chuẩn đo độ phân tán, không xác định số quan sát hay dấu.
`),
'stats-probability': items(`
Một đơn hoặc đến từ App hoặc từ Web. Nếu 35% đến từ App và không có kênh khác, xác suất đồng thời thuộc hai nhóm là bao nhiêu?|0%|35%|22,75%|65%|Các nhóm loại trừ nhau. Không đơn nào có mặt trong giao của hai nhóm.
Tỷ lệ lỗi của xưởng A là 5% và xưởng B là 1%. A làm 25% tổng sản phẩm. Lấy ngẫu nhiên một sản phẩm, xác suất lỗi là bao nhiêu?|2%|3%|5%|1,25%|Dùng xác suất toàn phần: 0,25 × 0,05 + 0,75 × 0,01.
Xác suất mất kết nối mỗi lần thử là 10%, hai lần thử độc lập. Xác suất ít nhất một lần mất kết nối?|19%|20%|1%|81%|Lấy 1 trừ xác suất cả hai lần không mất, tức 1 − 0,9².
Trong 100 đơn có 30 trả phí giao, 20 dùng mã và 10 có cả hai. Việc dùng mã và trả phí giao có độc lập trong bảng này không?|Không, đồng thời là 10% thay vì 6% nếu độc lập|Có, vì có đơn thỏa cả hai|Có, vì 30% và 20% cộng lại dưới 100%|Không, vì 30% khác 20%|Độc lập đòi tích hai xác suất biên bằng xác suất đồng thời. 0,30 × 0,20 = 0,06, khác 0,10.
Máy báo động phát hiện 9 trên 10 lỗi và cũng báo nhầm ở 10 trên 90 ca không lỗi. Trong số ca có cảnh báo, bao nhiêu thực sự lỗi?|9/19|9/10|19/100|10/19|Có 19 cảnh báo gồm 9 đúng và 10 sai. Lấy 9 chia 19.
`),
'stats-expected-value': items(`
Giải thưởng kỳ vọng là 12 điểm mỗi lượt. Chơi 20 lượt với phí 8 điểm/lượt. Tổng điểm ròng kỳ vọng?|80|240|160|20|Tổng ròng kỳ vọng là 20 × (12 − 8).
Một chương trình lãi 60 triệu nếu thành công và lỗ 20 triệu nếu thất bại. Xác suất thành công hòa vốn theo kỳ vọng là bao nhiêu?|25%|33,33%|50%|75%|Giải 60p − 20(1 − p) = 0, thu được p = 0,25.
Hai lựa chọn có kỳ vọng bằng nhau. Một lựa chọn hầu như ổn định, lựa chọn kia có thể lỗ nặng. Cần thêm chỉ số gì nếu ngân sách chịu lỗ thấp?|Xác suất hoặc mức lỗ vượt ngưỡng chịu đựng|Trung bình đã tính lại với mẫu số gấp đôi|Chỉ kết quả ở tình huống tốt nhất|Số chữ số sau dấu phẩy của kỳ vọng|Kỳ vọng không mô tả phần đuôi bất lợi. Ràng buộc cần đo trực tiếp.
Chăm sóc một khách dự kiến tăng xác suất mua thêm 8 điểm phần trăm. Mỗi đơn đóng góp 150 nghìn. Giá trị tăng kỳ vọng cho một khách là bao nhiêu?|12 nghìn|18,75 nghìn|8 nghìn|150 nghìn|Lấy 0,08 nhân 150 nghìn, giả sử giá trị mỗi đơn giữ nguyên.
Lãi kỳ vọng từ hai sản phẩm là 18 và 22 triệu. Nhu cầu hai sản phẩm có thể tương quan. Kỳ vọng của tổng lợi nhuận là gì?|40 triệu|20 triệu|396 triệu|Chưa tính được vì cần độc lập|Tính tuyến tính của kỳ vọng giữ nguyên khi cộng hai biến, kể cả có tương quan.
`),
'stats-correlation-regression': items(`
Với mô hình y = 15 + 3x, hệ số 3 có nghĩa gì nếu x đo triệu chi quảng cáo và y là số đơn dự báo?|Thêm 1 triệu chi phí gắn với thêm 3 đơn dự báo|Chi thêm 3 triệu tạo đúng 1 đơn|Doanh số tăng đúng 3% khi chi 1 triệu|Giá trị dự báo khi không chi là 3 đơn|Hệ số dốc là lượng thay đổi của y dự báo trên mỗi đơn vị x.
Đồ thị phần dư lớn dần khi giá trị dự báo tăng. Điều nào đáng xem lại?|Giả định phương sai sai số không đổi|Sự tồn tại của biến phụ thuộc|Tổng dự báo có bằng đúng 1 không|Việc phần dư bắt buộc không âm|Hình quạt là tín hiệu độ phân tán sai số phụ thuộc vào mức dự báo.
Đổi x từ triệu đồng sang nghìn đồng với quan hệ tuyến tính. Hệ số tương quan Pearson thay đổi thế nào?|Giữ nguyên|Nhân 1.000|Chia 1.000|Đảo dấu|Đổi sang đơn vị dương khác không làm đổi tương quan chuẩn hóa.
Tương quan Pearson gần 0 nhưng scatter có dạng chữ U rõ. Kết luận nào hợp lý?|Một quan hệ phi tuyến vẫn có thể mạnh|Hai biến chắc chắn độc lập|Chỉ cần bỏ mọi điểm bên phải đỉnh|Hồi quy tuyến tính luôn nắm bắt được dạng chữ U|Pearson đo thành phần tuyến tính và có thể nhỏ với quan hệ cong.
Mô hình mới có RMSE trên tập huấn luyện giảm từ 12 xuống 6 nhưng RMSE tập kiểm tra tăng từ 14 lên 24. Đây là dấu hiệu gì?|Mô hình có thể quá khớp tập huấn luyện|Mô hình chắc chắn tổng quát tốt hơn|Hai RMSE không bao giờ được so|Sai số của tập kiểm tra chắc chắn do đổi đơn vị|Giảm lỗi huấn luyện đi kèm tăng lỗi ngoài mẫu là tín hiệu quá khớp.
`),
'stats-hypothesis': items(`
Khoảng tin cậy 95% cho mức chênh theo điểm phần trăm là từ -1 đến 4. Với kiểm định hai phía tương ứng ở mức 5%, kết quả nào hợp?|Chưa bác bỏ mức chênh bằng 0|Bác bỏ mức chênh bằng 0|Chứng minh mức tác động bằng 0|Chứng minh chắc chắn mức tăng 4 điểm|Khoảng còn chứa 0, nên kiểm định tương ứng chưa bác bỏ.
Giữ cỡ mẫu và chọn mức ý nghĩa 1% thay vì 5% với cùng phép thử. Khả năng mắc sai lầm loại I được kiểm soát ra sao?|Ngưỡng cho sai lầm loại I thấp hơn|Ngưỡng cho sai lầm loại I cao hơn|Không thay đổi vì cùng dữ liệu|Sai lầm loại I trở thành 0 trong mọi trường hợp|Alpha là giới hạn dương giả theo thiết kế kiểm định.
Mức tăng 0,02 điểm phần trăm có p rất nhỏ do cỡ mẫu lớn. Cần xem gì trước khi đề xuất triển khai?|Kích thước tác động, khoảng tin cậy và chi phí triển khai|Duy nhất số chữ số của p-value|Chỉ mức ý nghĩa 5%|Số dòng dữ liệu bị làm tròn|Ý nghĩa thống kê khác với hiệu quả thực tế và chi phí.
Kỳ vọng đo thay đổi nhỏ nhưng thử nghiệm thường có nhiễu lớn. Cách nào hợp lý để tăng công suất khi các yếu tố khác giữ nguyên?|Tăng cỡ mẫu đã định trước|Giảm cỡ mẫu để loại nhiễu|Giảm alpha từ 5% xuống 0,1%|Chỉ xem dữ liệu nhóm thắng|Mẫu lớn giúp giảm sai số chuẩn và dễ phát hiện hiệu ứng nhỏ hơn.
Kiểm định một phía được chọn sau khi thấy B tốt hơn A. Rủi ro chính là gì?|Tỷ lệ dương giả thực tế có thể vượt ngưỡng đã công bố|Kích thước hiệu ứng phải bằng 0|Nhóm B bị loại khỏi phân tích|Phương sai của hai nhóm chắc chắn bằng nhau|Hướng kiểm định cần được chốt trước khi xem kết quả nếu muốn giữ diễn giải ngưỡng sai lầm.
`),
'stats-ab-testing': items(`
A có 10 mua trên 200 người, B có 21 trên 300. Chênh chuyển đổi tuyệt đối của B so với A là bao nhiêu?|2 điểm phần trăm|40 điểm phần trăm|5 điểm phần trăm|1 điểm phần trăm|A là 5%, B là 7%. Chênh tuyệt đối là 2 điểm phần trăm.
Một tính năng chỉ hiện khi khách rời giỏ. Muốn ước lượng tác động trên mọi tài khoản đã được phân ngẫu nhiên ban đầu. Dùng mẫu nào?|Giữ toàn bộ tài khoản đã phân theo nhóm ban đầu|Chỉ giữ người nhìn thấy tính năng trong B và toàn bộ A|Loại mọi lượt không mua|Chỉ giữ người đi tới trang thanh toán ở cả hai nhóm|Phân tích theo nhóm được gán ban đầu giữ tính ngẫu nhiên của thiết kế.
Nhóm B đo lượt mua bằng sự kiện mới, còn A dùng sự kiện cũ. Tổng theo máy chủ ổn định. Bước nào cần làm trước khi diễn giải chênh lệch?|Đối soát cách ghi nhận ở hai nhánh với cùng một nguồn chuẩn|Tăng thời gian thử và bỏ qua khác chuẩn ghi nhận|Lấy trung bình của hai sự kiện trước khi xem|Chỉ lấy người dùng A làm đối chứng cho B ở tháng khác|Sai khác đo lường giữa nhánh có thể tạo tác động giả.
Khảo sát khách cho thấy hiệu ứng mạnh ở phân nhóm mà đội chỉ tìm ra sau khi xem hàng chục cách chia. Nên xử lý ra sao?|Ghi nhận là phát hiện thăm dò và xác nhận trên thử nghiệm mới|Công bố ngay như giả thuyết đã đăng ký|Chuyển tên phân nhóm thành KPI chính|Loại mọi phân nhóm còn lại và tính lại sai số như một phép thử|Phân nhóm hậu nghiệm tăng nguy cơ phát hiện ngẫu nhiên.
Thử nghiệm tính năng dùng chung cho mọi thành viên cùng một công ty. Đơn vị phân nhóm nào giảm việc một công ty được tiếp xúc cả hai biến thể?|Công ty|Từng lượt truy cập|Từng nhân viên|Từng giao dịch|Phân nhóm theo cụm công ty giúp hạn chế giao thoa giữa hai nhánh trong cùng tổ chức.
`),
}
