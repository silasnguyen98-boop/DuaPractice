import { items, chart, q, table } from './helpers.mjs'

export const businessRevision = {
'biz-sales': items(`
Tháng 4 có 125 triệu doanh thu thuần, tháng 5 có 150 triệu. Phần tăng tuyệt đối để ghi vào báo cáo là bao nhiêu?|25 triệu|20 triệu|30 triệu|275 triệu|Mức tăng tuyệt đối là 150 trừ 125. Mức tăng tương đối mới là 20%.
Web có 90 triệu doanh thu, App 60 triệu, cửa hàng 50 triệu. App đóng góp bao nhiêu phần trăm tổng doanh thu?|30%|40%|33,33%|60%|Mẫu số gồm cả ba kênh, tức 200 triệu. App đóng góp 60/200.
Kỳ trước có 100 đơn và AOV 200 nghìn. Kỳ này có 120 đơn và AOV 180 nghìn. Doanh thu thay đổi thế nào?|Tăng 8%|Tăng 10%|Giảm 10%|Tăng 20%|Doanh thu tăng từ 20 lên 21,6 triệu. Tác động đồng thời của số đơn và AOV là 1,2 × 0,9.
Điểm bán A có 10 đơn, AOV 500 nghìn. Điểm B có 40 đơn, AOV 200 nghìn. Muốn báo cáo AOV toàn chuỗi, làm gì?|Chia tổng 13 triệu cho 50 đơn|Lấy trung bình đơn giản của 500 và 200 nghìn|Lấy doanh thu điểm B chia 50 đơn|Lấy doanh thu điểm A chia 10 đơn rồi nhân 2|AOV chung lấy tổng doanh thu của hai điểm chia tổng số đơn của hai điểm.
Hai tuần trước và sau chương trình có 7 và 5 ngày mở bán. Chỉ số nào giúp so hiệu suất theo ngày mở bán?|Doanh thu thuần mỗi kỳ chia số ngày mở bán của chính kỳ đó|So trực tiếp tổng doanh thu hai kỳ|Chia cả hai tổng cho 7 ngày|Chỉ so doanh thu của ngày cao nhất|Chuẩn hóa theo số ngày mở bán giúp tách bớt ảnh hưởng của chênh lệch thời lượng.
`),
'biz-marketing': items(`
Chi 1,2 triệu cho 40.000 lượt hiển thị. CPM bằng bao nhiêu?|30.000 đồng|30 đồng|3.000 đồng|48.000 đồng|CPM là chi phí trên 1.000 lượt hiển thị. Lấy 1,2 triệu chia 40.000 rồi nhân 1.000.
Có 800 lượt nhấp tạo ra 64 đơn. Tỷ lệ chuyển đổi từ nhấp sang mua là bao nhiêu?|8%|12,5%|6,4%|80%|Đơn mua là tử số và lượt nhấp là mẫu số. 64/800 bằng 8%.
Mỗi đơn đem về 180 nghìn doanh thu và tốn 90 nghìn chi phí biến đổi ngoài quảng cáo. CPA tối đa để hòa vốn trên mỗi đơn là bao nhiêu?|90 nghìn|180 nghìn|45 nghìn|270 nghìn|Phần còn lại trước quảng cáo là 180 trừ 90. Đây là ngân sách tối đa cho một đơn theo giả định đề bài.
Một đơn được cả hai nền tảng nhận công do cùng nằm trong cửa sổ quy gán. Cộng số đơn từ hai nền tảng có rủi ro gì?|Tính một đơn nhiều lần trong tổng toàn kênh|Bỏ sót mọi đơn phát sinh từ tìm kiếm|Luôn làm CPA từng kênh tăng|Làm số lượt hiển thị tự giảm|Cần đối soát bằng mã đơn hoặc dùng mô hình quy gán chung.
Chiến dịch có 20.000 lượt hiển thị trên 8.000 người. Tần suất hiển thị bình quân là bao nhiêu?|2,5 lượt/người|0,4 lượt/người|4 lượt/người|12 lượt/người|Tần suất bình quân bằng lượt hiển thị chia lượng người tiếp cận.
`),
'biz-finance': items(`
Một công ty thu 320 triệu, giá vốn 180 triệu, chi phí bán hàng và quản lý 85 triệu. Bỏ qua các khoản khác, lợi nhuận hoạt động là bao nhiêu?|55 triệu|140 triệu|95 triệu|235 triệu|Lợi nhuận hoạt động trừ cả giá vốn và chi phí bán hàng, quản lý.
Hai dòng có biên gộp 40% và 10%, doanh thu lần lượt 100 và 300 triệu. Biên gộp chung là bao nhiêu?|17,5%|25%|20%|30%|Tổng lãi gộp 40 + 30 = 70 triệu. Chia cho tổng doanh thu 400 triệu.
Phương án đầu tư cần 120 triệu, tạo dòng tiền ròng đều 30 triệu/năm. Bỏ qua giá trị thời gian, bao lâu hoàn vốn?|4 năm|3 năm|5 năm|2,5 năm|Bốn năm dòng tiền ròng bù đúng vốn đầu tư ban đầu.
Sản phẩm giá 120 nghìn có biến phí 75 nghìn mỗi đơn vị. Số dư đảm phí mỗi đơn vị là bao nhiêu?|45 nghìn|75 nghìn|120 nghìn|195 nghìn|Giá bán trừ biến phí cho biết phần còn lại để bù định phí và sinh lời.
Lợi nhuận dương nhưng dòng tiền hoạt động giảm do công nợ phải thu tăng. Giải thích nào hợp lý?|Doanh thu đã ghi nhận nhưng một phần tiền bán chưa thu|Giá vốn được hoàn lại bằng tiền mặt ngay|Lợi nhuận và dòng tiền luôn trùng nhau|Công nợ phải thu tăng đồng nghĩa vốn góp tăng|Kế toán dồn tích có thể ghi doanh thu trước thời điểm nhận tiền.
`),
'biz-banking': items(`
Thu nhập lãi thuần tăng từ 30 lên 33 tỷ đồng nhưng tài sản sinh lãi bình quân tăng từ 1.000 lên 1.200 tỷ. NIM thay đổi thế nào?|Giảm 0,25 điểm phần trăm|Tăng 0,25 điểm phần trăm|Tăng 10 điểm phần trăm|Không đổi|NIM chuyển từ 3% xuống 2,75% vì tài sản sinh lãi tăng nhanh hơn thu nhập lãi thuần.
Dự phòng nợ xấu là 18 tỷ đồng trên 24 tỷ nợ xấu. Theo định nghĩa dự phòng chia số dư nợ xấu, tỷ lệ bao phủ là bao nhiêu?|75%|25%|133,33%|42%|Tử số là dự phòng, mẫu là nợ xấu. 18/24 bằng 75%.
Tiền gửi không kỳ hạn 120 tỷ, có kỳ hạn 280 tỷ. Khách chuyển 40 tỷ từ có kỳ hạn sang không kỳ hạn. CASA tăng bao nhiêu điểm phần trăm?|10|4|14,29|33,33|Tổng tiền gửi giữ ở 400 tỷ. CASA tăng từ 30% lên 40%.
Cho vay khách hàng đứng ở 760 tỷ, còn tiền gửi giảm từ 950 xuống 800 tỷ. Theo LDR cho vay chia tiền gửi, rủi ro nào nên xem tiếp?|Áp lực nguồn vốn tăng vì LDR tiến từ 80% lên 95%|LDR giảm vì tiền gửi ít đi|Chất lượng tín dụng cải thiện vì LDR vẫn dưới 100%|CASA chắc chắn giảm 15 điểm phần trăm|Tiền gửi giảm trong khi danh mục vay giữ nguyên làm tỷ lệ sử dụng nguồn vốn cao hơn.
Quý này có thu nhập lãi thuần 9 tỷ, tài sản sinh lãi bình quân 900 tỷ. Đề bài quy đổi năm bằng cách nhân kết quả quý với 4. NIM quy đổi là bao nhiêu?|4%|1%|0,25%|9%|Tỷ lệ quý là 1% và phép quy đổi được đề bài quy định là nhân 4.
`),
'biz-ecommerce': items(`
Có 80 phiên mua tạo 100 đơn, một phiên có thể tạo nhiều đơn. Khi tính tỷ lệ phiên mua trong 1.600 phiên, tử số là gì?|80 phiên|100 đơn|20 đơn tăng thêm|1.600 phiên|Tỷ lệ chuyển đổi cấp phiên đếm mỗi phiên mua một lần.
Từ 600 giỏ có 360 giỏ vào thanh toán và 270 giỏ mua. Tỷ lệ bỏ ở bước thanh toán là bao nhiêu?|25%|15%|45%|55%|Có 90 trên 360 giỏ rời ở bước này. Chia theo điểm vào thanh toán.
Giao 720 đơn đúng hạn và 80 đơn trễ trong kỳ. Tỷ lệ giao đúng hạn trên đơn đã giao?|90%|80%|88,89%|92%|Có 800 đơn đã giao thuộc mẫu số. 720/800 bằng 90%.
Chương trình giảm giá làm doanh thu tăng nhưng số tiền hoàn tăng nhanh. Chỉ số nào cho thấy tác động lên khoản thực thu từ bán hàng?|Doanh thu sau giảm giá và hoàn tiền theo cùng định nghĩa qua hai kỳ|Tổng giá niêm yết của hàng trong giỏ|Doanh thu đặt hàng trước hoàn|Số phiên có sử dụng mã giảm|Doanh thu sau các khoản giảm giúp theo dõi số thu từ bán hàng nhất quán.
Ngày sale có 240 khách mua, trong đó 96 khách lần đầu. Tỷ trọng khách quay lại là bao nhiêu?|60%|40%|66,67%|96%|Có 144 khách đã mua trước đây. 144/240 = 60%.
`),
'biz-product': items(`
DAU của ba ngày lần lượt là 900, 1.200 và 1.500. MAU của tháng là 6.000. Tính stickiness theo DAU bình quân của ba ngày chia MAU.|20%|60%|25%|15%|DAU bình quân là 1.200, chia 6.000 ra 20%.
Trong 200 người kích hoạt đầu tuần, 70 người thực hiện hành động chính đúng ngày thứ 7. Day-7 retention theo hành động này là bao nhiêu?|35%|65%|70%|53,85%|70 người trở lại tại mốc D7 chia 200 người ban đầu.
Một plugin có 240 lượt sử dụng từ 60 user. Trong tháng có 300 user đủ quyền, đều thuộc cùng tập đang theo dõi. Tỷ lệ sử dụng theo người?|20%|80%|25%|40%|Mẫu số là số user đủ quyền và tử số là user duy nhất đã sử dụng.
Tỷ lệ activation của nhóm mới giảm sau khi đổi phiên bản. Dữ liệu tự theo dõi cho biết sự kiện hoàn tất có thể đổi tên. Nên làm gì trước?|Đối chiếu sự kiện cũ và mới với hành động thật rồi tính lại theo cùng định nghĩa|So tất cả hoạt động với tuần có lưu lượng cao nhất|Tăng cửa sổ activation cho riêng phiên bản mới|Loại thiết bị có tỷ lệ thấp nhất|Định nghĩa và cách ghi nhận phải ổn định trước khi diễn giải biến động.
Đầu tháng có 1.000 người dùng hoạt động. Đến tháng sau 730 người trong số đó còn hoạt động, cộng 270 người mới. Điều nào đúng?|Tổng người hoạt động không đổi và giữ chân nhóm cũ là 73%|Giữ chân nhóm cũ là 100%|Tháng sau có nhiều hơn 27% người hoạt động|Số người chưa quay lại là 730|Tăng thêm 270 người mới bù 270 người cũ vắng. Retention đo riêng nhóm cũ.
`),
'biz-customer': items(`
Chi phí thu hút giảm từ 30 xuống 28 triệu nhưng khách mới giảm từ 150 xuống 100. CAC biến động thế nào?|Tăng từ 200 lên 280 nghìn|Giảm từ 300 xuống 280 nghìn|Giảm từ 200 xuống 180 nghìn|Tăng từ 180 lên 200 nghìn|Mẫu số giảm mạnh hơn chi phí nên CAC đi lên.
Đầu tháng có 400 khách. Cuối tháng có 440 khách, trong đó 80 khách mới. Giả sử không có tái kích hoạt, số khách đầu kỳ rời đi là bao nhiêu?|40|80|20|60|Cuối kỳ còn 360 khách từ nhóm đầu kỳ. 400 trừ 360 bằng 40.
Một khách tạo 120 nghìn lợi nhuận đóng góp mỗi tháng. CAC là 420 nghìn. Nếu lợi nhuận đều, cần tối thiểu bao nhiêu tháng trọn vẹn để thu hồi CAC?|4 tháng|3 tháng|3,5 tháng trọn vẹn|5 tháng|Sau ba tháng thu 360 nghìn, chưa đủ. Đến cuối tháng thứ tư đạt 480 nghìn.
Nhóm đầu kỳ đem về 100 triệu doanh thu định kỳ. Tháng sau mất 12 triệu do rời bỏ, giảm gói 3 triệu, tăng gói 20 triệu. NRR là bao nhiêu?|105%|85%|88%|120%|NRR chỉ xét nhóm đầu kỳ, cộng mở rộng và trừ doanh thu bị mất hoặc giảm gói.
CLV 1,2 triệu của kênh A là doanh thu, còn 900 nghìn của B tính theo lợi nhuận đóng góp. Bước nào cần làm trước khi so hiệu quả?|Tính lại hai CLV theo cùng định nghĩa, đơn vị và thời hạn|So trực tiếp vì cả hai đều mang nhãn CLV|Chia riêng CLV của A cho số kênh|Chọn B vì giá trị thấp hơn|Chênh lệch định nghĩa khiến thứ hạng từ hai giá trị gốc thiếu ý nghĩa.
`),
'biz-hr': items(`
Mục tiêu có 105 vị trí, 96 đã có người và 9 đang tuyển. Tỷ lệ vị trí trống trên tổng vị trí theo kế hoạch?|8,57%|9,38%|91,43%|10,5%|Dùng 9 vị trí trống chia 105 vị trí theo kế hoạch.
20 người nghỉ trong năm, trong đó 12 tự xin nghỉ. Headcount bình quân 160. Turnover tự nguyện là bao nhiêu?|7,5%|12,5%|60%|8%|Chỉ người nghỉ tự nguyện nằm trong tử số. 12/160 bằng 7,5%.
Có 7 lao động toàn thời gian và 4 người làm 75% giờ chuẩn. FTE của đội là bao nhiêu?|10|11|7,75|9|Mỗi người toàn thời gian là 1 FTE. Bốn người 75% cộng thêm 3 FTE.
Cần tính trung vị thời gian tuyển từ lúc mở vị trí tới khi ký được người. Ba hồ sơ đã hoàn thành mất 14, 25 và 90 ngày. Hai hồ sơ đang mở cần được xử lý thế nào khi báo chỉ số cho hồ sơ đã hoàn thành?|Báo 25 ngày và ghi rõ mẫu gồm ba hồ sơ đã hoàn thành|Báo 43 ngày vì đó là trung vị|Gán hai hồ sơ đang mở bằng 0 ngày rồi báo 14 ngày|Loại hồ sơ 90 ngày để giữ 19,5 ngày|Trung vị của ba hồ sơ hoàn thành là 25. Phạm vi đo cần ghi rõ vì hồ sơ mở chưa có thời điểm ký.
28 trong 40 lời mời đã gửi được chấp nhận. Có 4 lời còn chờ, bài này tính trên lời mời đã có phản hồi. Tỷ lệ chấp nhận là bao nhiêu?|77,78%|70%|90%|66,67%|Loại 4 lời mời đang chờ khỏi mẫu số. Tỷ lệ là 28/36.
`),
'data-detective-challenge': items(`
Một ngày có 95% người dùng trên cùng một phiên bản trình duyệt. Trước đó các phiên bản phân tán. Kiểm tra gì đầu tiên?|Đối chiếu trường user-agent thô với logic phân loại và giá trị mặc định mới|Chọn phiên bản phổ biến cũ làm giá trị mặc định|Tăng ngưỡng phát hiện bất thường từ 95 lên 100%|Gộp mọi trình duyệt thành một nhóm để tính lại|Nguồn thô giúp phân biệt hành vi thật và lỗi chuẩn hóa.
Tổng ghép hai hệ thống tăng đúng 60 đơn, trong khi chỉ 60 đơn có mã khác kiểu dữ liệu. Cần thử phép kiểm nào?|Chuẩn hóa mã về cùng kiểu rồi kiểm tra giao và phần lệch, giữ số 0 đầu nếu có|Nối phần lệch bằng cách so giờ đặt gần nhất|Gộp các đơn cùng khách thành một|Bỏ 60 bản ghi để khớp báo cáo kỳ trước|Chuyển kiểu nhất quán và kiểm tra khóa giúp xác nhận sự khác biệt về biểu diễn.
Số khách mới đột ngột bằng số khách đăng nhập lại sau khi chuyển hệ thống định danh. Giả thuyết nào đáng kiểm tra?|Cùng người nhận mã mới nên bị gắn lần đầu|Tất cả khách đồng loạt mua nhiều đơn hơn|Cột ngày ghi nhận bị sai chỉ ở quý trước|Trung bình lượt mua mỗi khách tăng|Đối chiếu ánh xạ mã cũ/mới với danh sách đăng ký để kiểm tra nhận diện.
Một nhóm có 2 đơn hoàn trên 3, còn toàn chuỗi 100 trên 2.000. Làm gì trước khi báo nhóm này có lỗi hệ thống?|Xem số mẫu, lặp qua nhiều kỳ và đọc chi tiết các đơn hoàn|Gom nhóm này vào tổng rồi coi như bình thường|Chọn kết luận từ tỷ lệ 66,7% vì đó là mức lớn nhất|Thay tỷ lệ bằng số điểm trên mỗi khách|Mẫu rất nhỏ tạo tỷ lệ dễ dao động. Cần kiểm tra bằng chứng bổ sung trước khi quy nguyên nhân.
Biểu đồ mục tiêu 200 triệu giữ nguyên sau khi nhập kế hoạch từng ngày. Từ đâu xác minh số liệu thay mới đã được sử dụng?|Đối chiếu phiên bản kế hoạch, ngày hiệu lực và bảng mà báo cáo đang đọc|Sắp các cột biểu đồ theo ngày giảm dần|Đổi các giá trị triệu thành đồng trước|Đổi phép cộng sang trung bình|Có thể báo cáo vẫn dùng bảng cũ hoặc lọc theo ngày hiệu lực chưa đúng.
`),
'funnel-analysis': [
  q('So hai thiết bị, thiết bị nào có tỷ lệ từ thanh toán đến mua cao hơn?', 'Desktop cao hơn 10 điểm phần trăm', ['Mobile cao hơn 5 điểm phần trăm', 'Desktop cao hơn 60 điểm phần trăm', 'Hai thiết bị bằng nhau'], 'Mobile có 55/100 = 55%, Desktop có 39/60 = 65%.', table(['Thiết bị','Thanh toán','Mua'],[['Mobile',100,55],['Desktop',60,39]])),
  q('Nếu chỉ có thể cải thiện một bước và mỗi người ở lại có cơ hội đi tiếp như trước, thêm 10 người tại bước nào dự kiến tạo nhiều lượt mua nhất?', 'Thêm 10 người ở bước thanh toán', ['Thêm 10 người ngay ở bước xem', 'Thêm 10 người ở bước thêm giỏ', 'Ba cách luôn tạo số mua giống nhau'], 'Bước thanh toán đã gần cuối, số lượt mua kỳ vọng trên mỗi người ở bước đó cao nhất.', chart('Người đi qua từng bước',[['Xem',800],['Giỏ',400],['Thanh toán',200],['Mua',100]])),
  ...items(`
760 người vào phễu trong tháng này. 50 người mua trong tháng sau và vẫn nằm trong cửa sổ 7 ngày kể từ lúc vào. Nếu báo chuyển đổi theo cohort bắt đầu, 50 lượt mua tính vào đâu?|Cohort tháng này theo ngày vào phễu|Cohort tháng sau theo ngày mua|Cả hai cohort nếu đều có đủ dữ liệu|Loại toàn bộ 50 vì mua khác tháng|Cohort được xác định bằng thời điểm bắt đầu. Cửa sổ quy định việc có tính chuyển đổi hay không.
Phễu yêu cầu thêm giỏ trước thanh toán. Một tài khoản mở trang thanh toán hôm thứ Hai rồi thêm giỏ hôm thứ Ba, không thanh toán lại. Người đó được tính đến bước nào?|Đến thêm giỏ, chưa hoàn thành bước thanh toán theo thứ tự|Đến thanh toán vì đã có đủ hai sự kiện|Không vào bước nào vì sự kiện đầu sai thứ tự|Hoàn thành mua vì tới trang thanh toán|Phễu tuần tự cần sự kiện thanh toán xảy ra sau sự kiện giỏ thuộc cùng lần đi qua.
Tuần trước bước thanh toán có 400 người và 220 mua. Tuần này có 300 người thanh toán và 195 mua. Nhận xét nào đúng?|Tỷ lệ mua sau thanh toán tăng, số mua tuyệt đối giảm|Cả tỷ lệ và số lượt mua đều giảm|Tỷ lệ tăng và số mua tăng cùng mức|Hai kỳ có tỷ lệ mua bằng nhau|Tỷ lệ tăng từ 55% lên 65%, nhưng cuối phễu giảm từ 220 xuống 195.
`),
],
'cohort-retention': items(`
Hai chiến dịch có cùng retention M1 là 40%. Cohort A có 150 người, B có 500 người. So số người còn lại ở M1 thế nào?|B nhiều hơn 140 người|B nhiều hơn 350 người|A nhiều hơn 140 người|Hai cohort có số người bằng nhau|A còn 60 người, B còn 200 người. Cùng tỷ lệ nhưng nền khác nhau.
100 người ở M0, 60 hoạt động M1, 45 hoạt động M2. Nếu M2 chỉ gồm người đã hoạt động M1, tỷ lệ tiếp tục từ M1 sang M2 là bao nhiêu?|75%|45%|60%|15%|Tỷ lệ chuyển tiếp dùng 60 làm nền, khác retention M2 theo cohort gốc.
Một khách đăng ký tháng 1, mua lần đầu tháng 2, mua lại tháng 3. Nếu cohort theo tháng mua đầu, giao dịch tháng 3 nằm ở vị trí nào?|Cohort tháng 2 tại M1|Cohort tháng 1 tại M2|Cohort tháng 3 tại M0|Cohort tháng 2 tại M2|M0 là tháng mua đầu. Tháng liền sau là M1.
Cohort A có nhiều khách doanh nghiệp hơn B và khách doanh nghiệp thường giữ chân cao hơn. Kiểm tra nào giúp so chất lượng giữ chân?|So cùng tuổi theo loại khách hoặc chuẩn hóa theo cơ cấu chung|So tổng số khách còn lại dù cỡ cohort khác|So M2 của A với M1 của B|Chỉ giữ cohort có cỡ lớn hơn|Cơ cấu khách hàng khác nhau có thể chi phối tỷ lệ tổng mà không phản ánh thay đổi trong từng nhóm.
Tại M2, 30 trên 100 khách hoạt động và 70 đã từng hoạt động ở ít nhất một tháng sau M0 tính đến M2. Retention đúng kỳ M2 là bao nhiêu?|30%|70%|42,86%|100%|Chỉ hành động đúng trong M2 được đếm theo định nghĩa yêu cầu.
`),
'business-case-challenge': items(`
Hai cửa hàng có cùng mức bán 50 món/ngày, hết hàng 2 ngày và 8 ngày tương ứng. Cách nào giúp ước lượng nhu cầu khi có hàng?|So bán mỗi ngày còn hàng và dùng thông tin hết hàng để diễn giải nhu cầu bị che khuất|So doanh thu cả tháng rồi kết luận cửa hàng bán thấp ít nhu cầu hơn|Điền doanh thu ngày hết hàng bằng 0 rồi dùng làm chỉ số nhu cầu|Loại điểm bán thường hết hàng khỏi quyết định nhập|Khi hết hàng, quan sát bán ra bị chặn bởi nguồn cung.
Cần giảm chi phí giao mà vẫn giữ thời gian giao trong SLA. Phương án nào hợp?|Xếp hạng theo chi phí trong các phương án đã đạt ngưỡng SLA|Chọn phương án rẻ nhất rồi công bố bất kể SLA|Chọn phương án nhanh nhất bất kể chi phí|Lấy trung bình chi phí và thời gian thô theo cùng một trọng số|SLA là ràng buộc và chi phí là mục tiêu tối ưu trong tập phương án đủ điều kiện.
Số đơn tăng sau khuyến mãi nhưng tỷ suất đóng góp giảm. Bộ dữ liệu nào làm rõ hiệu quả tăng thêm?|Đơn, giảm giá, biến phí, và nhóm hoặc kỳ đối chứng phù hợp|Chỉ số lần xem banner và doanh số thô|Chỉ tổng tiền giảm giá và số lượt đăng nhập|Chỉ biên lợi nhuận của tháng chưa diễn ra khuyến mãi|Cần đo lợi nhuận tăng thêm và ước lượng trạng thái nếu không chạy chương trình.
Hỗ trợ có 300 yêu cầu về tính năng A và 150 về B. A có 30.000 người dùng, B có 5.000. Ưu tiên theo lỗi trên mỗi người dùng, nguyên tắc nào hợp?|Rà soát B trước vì tỷ lệ 3% so với 1% của A|Rà A trước vì có gấp đôi lượt|Hai tính năng có tỷ lệ bằng nhau|Ưu tiên A vì có tệp người dùng lớn hơn|Tỷ lệ chuẩn hóa theo người dùng của từng tính năng phục vụ mục tiêu đã chọn.
Dự báo tuần tới cần đặt hàng hôm nay. Báo cáo biết chính xác số đơn của tuần tới chỉ sau cuối tuần. Khi kiểm tra mô hình lịch sử, cần loại trường nào khỏi đầu vào?|Số đơn ghi nhận sau thời điểm ra quyết định|Lượng hàng đang có tại thời điểm dự báo|Ngày trong tuần đã biết trước|Giá niêm yết đã công bố trước kỳ|Dùng dữ liệu chỉ có sau thời điểm dự báo làm rò rỉ thông tin và thổi phồng chất lượng kiểm tra.
`),
}
