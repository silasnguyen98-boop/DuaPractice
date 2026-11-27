import { items, num, q, rates, set, table, variants } from './helpers.mjs'

export const statsSets = [
set('stats-descriptive','Descriptive Statistics','Cơ bản','Đo trung tâm và chọn chỉ số đại diện.',variants(
i => num('Median của năm đơn hàng trong bảng là bao nhiêu?', 30+i, [20+i,40+i,68+i], 'Sắp tăng dần và chọn giá trị thứ ba.',table(['Đơn','Giá trị'],[['A',40+i],['B',10+i],['C',30+i],['D',20+i],['E',240+i]])),
i => num('Số cuộc gọi trung bình trong bốn ca là bao nhiêu?', 17+2*i, [16+2*i,18+2*i,68+8*i], 'Cộng số liệu rồi chia đều cho bốn ca.',table(['Ca','Cuộc gọi'],[['A',10+2*i],['B',16+2*i],['C',18+2*i],['D',24+2*i]])),
i => q('Đơn lớn bất thường xuất hiện trong '+['giá trị giỏ hàng','chi phí vận chuyển'][i]+'. Chỉ số nào đại diện một đơn điển hình tốt hơn?', 'Median của các đơn', ['Mean không trọng số','Tổng chia số của nhóm có đơn cực đại','Giá trị lớn nhất'], 'Median ít đổi hơn trước một vài giá trị cực lớn.'),
i => num('Chọn mode của mẫu mã '+['gói dịch vụ','nhóm ưu đãi'][i]+'.', 'B',['A','C','D'],'Mode là giá trị xuất hiện nhiều nhất.',table(['Mã','Số lần'],[['A',8+i],['B',14+i],['C',10+i],['D',2+i]])),
i => num('Hai cửa hàng có số đơn và AOV như bảng. AOV chung là bao nhiêu?', 175+i*10,[150+i*10,125+i*10,200+i*10],'Tính mean theo trọng số số đơn: (AOV A × 10 + AOV B × 30) / 40.',table(['Cửa hàng','Đơn','AOV (nghìn)'],[['A',10,100+i*10],['B',30,200+i*10]]))
)),
set('stats-distribution','Data Distribution','Trung bình','Độ phân tán, độ lệch và chuẩn hóa.',variants(
i => num('Phương sai tổng thể của ba giá trị '+(i+1)+', '+(i+3)+', '+(i+5)+' xấp xỉ bao nhiêu?', '2,67',['4','8','1,63'],'Ba độ lệch bình phương là 4, 0, 4. Tổng chia 3.'),
i => num('Mẫu '+['đơn hoàn','đơn giao trễ'][i]+' có phương sai 16. Độ lệch chuẩn là bao nhiêu?',4,[8,16,256],'Độ lệch chuẩn là căn bậc hai của phương sai.'),
i => q('Phần lớn '+['đơn hàng','chuyến giao'][i]+' có giá trị thấp và một vài trường hợp cực lớn. Hình dạng nào hợp?', 'Lệch phải với đuôi dài về giá trị lớn', ['Lệch trái','Đối xứng hoàn toàn','Đều giữa mọi khoảng'], 'Đuôi dài nằm phía các giá trị cực lớn.'),
i => num('Một quan sát là '+[26,34][i]+', mean '+[20,25][i]+', độ lệch chuẩn '+[3,6][i]+'. Z-score là bao nhiêu?', [2,1.5][i], [[6,3,-2],[9,0.67,-1.5]][i], 'Lấy giá trị trừ mean rồi chia độ lệch chuẩn.'),
i => q('Cộng đều '+[50,100][i]+' vào mọi giá trị. Điều gì xảy ra với mean và độ lệch chuẩn?', 'Mean tăng đúng lượng cộng; độ lệch chuẩn giữ nguyên', ['Cả hai tăng đúng lượng cộng','Cả hai giữ nguyên','Mean giữ nguyên; độ lệch chuẩn tăng'], 'Dịch toàn bộ phân phối không thay đổi khoảng cách so với mean.')
)),
set('stats-probability','Probability','Trung bình','Xác suất có điều kiện và tổ hợp biến cố.',variants(
i => rates('Trong nhóm đã mua, bao nhiêu phần trăm đến từ App?', [60,75][i],[30,50,80],'Chỉ nhóm đã mua thuộc mẫu số.',table(['Kênh','Mua','Không mua'],[['App',i?30:12,18],['Web',i?10:8,42]])),
i => rates('Hai sự cố độc lập xảy ra với xác suất '+[10,20][i]+'% và 30%. Xác suất cả hai?', [3,6][i],[30,40+i*10,10+i*10],'Với biến cố độc lập, nhân hai xác suất.'),
i => rates('Trong '+[100,200][i]+' khách có '+[15,30][i]+' hủy. Chọn ngẫu nhiên một khách, xác suất không hủy là bao nhiêu?',85,[15,65,95],'Phần bù của hủy là 100% trừ tỷ lệ hủy.'),
i => rates('Một nhóm có 45% dùng App, 40% dùng Web, '+[15,20][i]+'% dùng cả hai. Bao nhiêu dùng ít nhất một kênh?', [70,65][i],[85,45,40],'Cộng hai nhóm rồi trừ phần giao bị đếm hai lần.'),
i => rates('Có 3 vé trúng và 2 vé thường. Nếu rút hai vé '+['không hoàn lại','có hoàn lại'][i]+', xác suất cả hai vé trúng?', [30,36][i],[60,12,50],'Lượt đầu là 3/5. Lượt sau là 2/4 khi không hoàn lại hoặc 3/5 khi hoàn lại.')
)),
set('stats-expected-value','Expected Value','Trung bình','Lấy trung bình có trọng số và ra quyết định.',variants(
i => num('Chiến dịch có xác suất 25% lãi '+[100,120][i]+' triệu, còn lại lỗ 20 triệu. Kỳ vọng lãi ròng?', [10,15][i],[25+i*5,40+i*5,-5],'Nhân từng kết quả với xác suất, giữ dấu trừ cho khoản lỗ.'),
i => num('Mỗi khách có '+[20,30][i]+'% cơ hội mua. Tiếp cận 100 khách, số đơn kỳ vọng?', [20,30][i],[10,50,100],'Tổng kỳ vọng bằng số khách nhân xác suất mua trung bình.'),
i => num('Một lượt quay cho '+[200,400][i]+' điểm với xác suất 10%. Phí mỗi lượt là 15 điểm. Kỳ vọng điểm ròng?', [5,25][i],[20+i*20,-15,15+i*20],'Kỳ vọng thưởng trừ phí chắc chắn.'),
i => q('Phương án A chắc lãi 15. B có '+[20,30][i]+'% lãi 80, còn lại lỗ 10. Nếu chỉ tối đa hóa kỳ vọng, chọn gì?', ['A','B'][i], [ ['B','Hai phương án bằng nhau','Thiếu số lần lặp nên không tính được'],['A','Hai phương án bằng nhau','Thiếu số lần lặp nên không tính được'] ][i], 'Kỳ vọng B lần lượt là 8 hoặc 17; A luôn là 15.'),
i => num('Xác suất hoàn đơn là 5%, chi phí mỗi lần hoàn '+[40,60][i]+' nghìn. Dự phòng kỳ vọng trên mỗi đơn là bao nhiêu nghìn?', [2,3][i],[5,8,40+i*20],'Chi phí bằng 0 khi không hoàn. Nhân chi phí hoàn với 5%.')
)),
set('stats-correlation-regression','Correlation & Regression','Nâng cao','Diễn giải hệ số, dự báo và giới hạn của mô hình.',variants(
i => q('Tương quan giữa '+['nắng và doanh số đồ lạnh','số người dùng và số yêu cầu hỗ trợ'][i]+' là 0,8. Phát biểu nào đúng nhất?', 'Hai biến có liên hệ tuyến tính dương khá mạnh trong mẫu', ['Một biến chắc chắn gây ra biến kia','Tăng một đơn vị tạo đúng 0,8 đơn vị','80% quan sát bằng giá trị dự báo'], 'Tương quan đo liên hệ tuyến tính, không trực tiếp cho biết nhân quả hoặc hệ số dốc.'),
i => num('Dự báo y = 10 + 2x, với x = '+[8,15][i]+'. Dự báo y là bao nhiêu?', [26,40][i],[[16,18,36],[30,25,50]][i],'Thay x vào hệ số dốc và cộng hệ số chặn.'),
i => num('Quan sát y = '+[70,82][i]+', dự báo lần lượt '+[74,89][i]+'. Phần dư (quan sát trừ dự báo)?', [-4,-7][i],[[4,0,-74],[7,0,-89]][i],'Phần dư âm nghĩa là dự báo cao hơn quan sát.'),
i => q('Mô hình học trên ngân sách 0–'+[50,80][i]+' triệu. Muốn dự đoán ở 180 triệu, điều gì cần nêu?', 'Đây là ngoại suy ngoài miền quan sát, cần xác minh thêm', ['Hệ số dốc đảm bảo giữ nguyên cho mọi ngân sách','Phần dư luôn bằng 0 khi ngoại suy','R² cao làm ngoại suy không còn rủi ro'], 'Quan hệ ngoài miền dữ liệu có thể khác quan hệ mô hình đã học.'),
i => q('Mô hình có R² = '+['0,64','0,81'][i]+' trên tập đánh giá. Cách diễn giải nào sát nhất?', 'Mức giảm sai số bình phương so với dự báo bằng mean trên tập đó', ['Xác suất từng dự báo đúng chính xác','Tỷ lệ trường hợp có quan hệ nhân quả','Mức tăng y với mỗi đơn vị x'], 'R² so sai số bình phương với một đường cơ sở, không phải tỷ lệ dự báo đúng từng điểm.')
)),
set('stats-sampling','Sampling & Sampling Bias','Trung bình','Lấy mẫu đại diện và phát hiện sai lệch.',items(`
Gửi khảo sát hài lòng qua App để suy ra tất cả khách, nhiều khách chỉ mua tại quầy. Sai lệch chính?|Thiếu bao phủ khách tại quầy|Ngẫu nhiên đơn giản|Do cỡ mẫu quá lớn|Do làm tròn điểm|Khung lấy mẫu bỏ sót một phần quần thể.
Khách không hài lòng có xu hướng không trả lời email khảo sát. Rủi ro nào?|Sai lệch do không phản hồi|Sai lệch do trùng cột|Sai số do nhập ngày|Ngẫu nhiên phân tầng|Xác suất phản hồi có liên hệ với đại lượng muốn đo.
Muốn mỗi khu vực đủ mẫu riêng để so, dù vùng nhỏ ít khách. Chọn gì?|Lấy ngẫu nhiên trong từng tầng khu vực|Chọn những khách đầu danh sách chung|Chọn một vùng và khảo sát hết|Chỉ lấy khách có nhiều đơn|Phân tầng đảm bảo số quan sát trong từng vùng.
Lấy mẫu bằng cách gọi tất cả khách ở 4 cửa hàng chọn ngẫu nhiên. Đây là gì?|Lấy mẫu theo cụm|Lấy mẫu phân tầng từng cửa hàng|Lấy ngẫu nhiên từng khách trên toàn hệ thống|Lấy mẫu thuận tiện theo người rảnh|Cửa hàng là đơn vị được chọn, sau đó lấy toàn bộ khách trong cụm.
Khảo sát 10.000 khách từ danh sách VIP để ước lượng mức chi toàn hệ thống. Cỡ lớn giải quyết được gì?|Có thể giảm dao động ngẫu nhiên trong danh sách VIP, vẫn lệch bao phủ|Xóa mất mọi sai lệch lấy mẫu|Biến mẫu VIP thành mẫu ngẫu nhiên toàn hệ thống|Đảm bảo trung bình giảm|Cỡ mẫu tăng không tự sửa cách chọn.
Trong mẫu, vùng A đại diện gấp đôi tỷ trọng thật trong quần thể. Ước lượng chung nên làm gì?|Áp trọng số theo tỷ trọng quần thể của từng vùng|Cân bằng bằng cách nhân đôi toàn bộ cỡ mẫu|Lấy bình quân vùng không trọng số trong mọi trường hợp|Chỉ giữ vùng A|Trọng số phản ánh tỷ trọng quần thể khi lấy mẫu không theo tỷ lệ.
Ở cửa hàng, chỉ hỏi người đến vào sáng thứ Hai. Bước cải thiện trực tiếp?|Lấy mẫu ở nhiều khung giờ và ngày được chọn trước|Tăng số người hỏi cùng một buổi|Đổi loại biểu đồ điểm số|Tách tuổi sau khi đã khảo sát|Mở rộng khung quan sát giúp bao phủ nhóm đến giờ khác.
Mỗi hàng là một đơn và khách mua nhiều có nhiều dòng. Muốn hỏi ngẫu nhiên theo khách, lấy mẫu từ đâu?|Danh sách khách duy nhất đủ điều kiện|Mọi dòng đơn với xác suất bằng nhau|Danh sách đơn điển hình theo ngày|Chỉ khách có một đơn|Đơn vị lấy mẫu phải là khách để mỗi khách có cơ hội như nhau.
Phiếu hỏi chỉ phát cho khách còn dùng sản phẩm, mục tiêu tìm lý do rời bỏ. Vấn đề chính?|Bỏ sót người đã rời bỏ|Cần nhiều phiếu hơn cho cùng danh sách|Cần đổi mean thành median|Cần chuẩn hóa vùng theo mã|Đối tượng có thông tin trọng tâm đã bị loại khỏi khung.
Dùng mỗi bản ghi thứ 7 khi nguồn lặp chu kỳ một tuần. Điều cần kiểm tra?|Bước lấy mẫu có trùng chu kỳ tạo lệch không|Tên cột có ngắn không|Trung vị khóa có bằng 7 không|Số biến nhị phân nhiều hay ít|Lấy hệ thống có thể chỉ chọn cùng một vị trí trong chu kỳ.
`)),
set('stats-hypothesis','Hypothesis Testing','Nâng cao','P-value, quyết định và hai loại sai lầm.',variants(
i => q('Với mức ý nghĩa 5%, p-value bằng '+['0,04','0,07'][i]+'. Quyết định nào chuẩn?', ['Bác bỏ giả thuyết không','Chưa đủ bằng chứng bác bỏ giả thuyết không'][i], i ? ['Bác bỏ giả thuyết không','Chứng minh giả thuyết không đúng tuyệt đối','Giảm mức ý nghĩa để bác bỏ'] : ['Chưa đủ bằng chứng bác bỏ giả thuyết không','Chứng minh giả thuyết thay thế luôn đúng','Cho rằng xác suất giả thuyết không là 4%'], 'So p-value với ngưỡng được định trước.'),
i => q('Kết luận '+['giao diện mới có hiệu quả','ưu đãi làm tăng tỷ lệ mua'][i]+' dù thực tế không có hiệu ứng. Đó là gì?', 'Sai lầm loại I', ['Sai lầm loại II','Kiểm định có công suất 100%','Sai số làm tròn'], 'Loại I là bác bỏ giả thuyết không trong khi nó đúng.'),
i => q('Không phát hiện '+['hiệu ứng giảm đơn hoàn','hiệu ứng tăng giữ chân'][i]+', dù hiệu ứng thực sự tồn tại. Đó là gì?', 'Sai lầm loại II', ['Sai lầm loại I','Hiệu ứng chắc chắn bằng 0','Quyết định đúng do ngưỡng nhỏ'], 'Loại II là không bác bỏ giả thuyết không khi nó sai.'),
i => q('Thử '+[15,30][i]+' KPI và chỉ công bố mục có p nhỏ nhất. Cách nào xử lý rủi ro dương giả?', 'Định trước KPI chính hoặc điều chỉnh nhiều phép thử', ['Giảm số nhóm sau khi xem dữ liệu','Thay mọi p-value bằng giá trị nhỏ nhất','Xem p nhỏ nhất như một lần kiểm định duy nhất'], 'Kiểm định nhiều lần làm xác suất có ít nhất một dương giả tăng.'),
i => q('P-value bằng '+['0,01','0,03'][i]+'. Diễn giải nào đúng với giả định kiểm định?', 'Xác suất quan sát thống kê ít nhất cực đoan như đã thấy nếu giả thuyết không đúng', ['Xác suất giả thuyết không đúng bằng p','Xác suất hiệu ứng thật bằng 1 trừ p','Kích thước hiệu ứng bằng p'], 'P-value được tính dưới giả thuyết không, không phải xác suất của giả thuyết.')
)),
set('stats-ab-testing','A/B Testing','Nâng cao','Phân nhóm, tính uplift và đọc kết quả thử nghiệm.',variants(
i => rates('Tính uplift tương đối của B so với A.', [20,25][i],[2,5,10],'Chênh tỷ lệ chia cho tỷ lệ ở A. Điểm phần trăm đo chênh tuyệt đối.',table(['Nhóm','Người dùng','Chuyển đổi'],[['A',1000,i?80:100],['B',1000,i?100:120]])),
i => q('Tính năng được thấy nhiều lần bởi cùng tài khoản '+['trên App','trên App và Web'][i]+'. Chọn đơn vị phân nhóm nào để giảm giao thoa?', 'Tài khoản cố định vào một biến thể', ['Mỗi lần mở trang chọn lại ngẫu nhiên','Mỗi giao dịch chọn lại ngẫu nhiên','Một biến thể cho ngày chẵn, một cho ngày lẻ'], 'Người dùng xem cả hai biến thể làm nhiễu việc gán tác động.'),
i => q('Cỡ nhóm dự kiến 50/50 nhưng ghi nhận '+['6000/4000','7000/3000'][i]+'. Làm gì trước khi tin kết quả?', 'Điều tra sai lệch tỷ lệ mẫu và theo dõi định danh/phân nhóm', ['Cắt bớt nhóm lớn đến khi bằng nhau rồi tuyên bố thắng','Chuyển mức ý nghĩa thành 10%','Chỉ xem tỷ lệ nhấp thay vì KPI'], 'Lệch phân bổ lớn có thể báo lỗi gán nhóm hay thu thập.'),
i => q('Đội xem p-value mỗi '+['sáng','giờ'][i]+' và muốn dừng ngay khi < 0,05. Cách nào hợp lệ hơn?', 'Định trước thời điểm kết thúc hoặc dùng phương pháp tuần tự', ['Dừng lần đầu p < 0,05 với kiểm định cố định','Luôn kéo dài nếu kết quả bất lợi','Đổi KPI chính sau mỗi lần xem'], 'Xem và dừng tùy ý làm sai ngưỡng dương giả của kiểm định cố định.'),
i => q('Tỷ lệ mua tăng nhưng '+['tỷ lệ hoàn','thời gian tải'][i]+' cũng tăng quá ngưỡng đã chốt. Nên kết luận thế nào?', 'Đánh giá KPI chính cùng chỉ số an toàn trước khi triển khai', ['Triển khai nếu KPI chính có p nhỏ','Hủy thử nghiệm mà không xem mẫu','Bỏ chỉ số an toàn vì không phải KPI chính'], 'Chỉ số an toàn bảo vệ các kết quả quan trọng mà mục tiêu chính có thể che khuất.')
)),
]
