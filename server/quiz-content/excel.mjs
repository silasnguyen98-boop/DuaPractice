import { items, set } from './helpers.mjs'

export const excelSets = [
set('excel-fundamentals','Excel Fundamentals','Cơ bản','Kiểu dữ liệu và tham chiếu ô.',items(`
Kéo công thức =B2*$F$1 từ C2 đến C5 để tính tiền theo một tỷ giá duy nhất. Công thức tại C5 là gì?|=B5*$F$1|=B2*$F$1|=B5*$F$4|=$B$5*F5|B2 thay đổi theo dòng còn $F$1 cố định cả cột lẫn dòng.
Kéo =$B2*C$1 từ D2 qua E3. Công thức mới là gì?|=$B3*D$1|=$C3*D$2|=$B2*C$1|=$B3*C$2|Cột B và dòng 1 cố định. Hai phần còn lại tăng một đơn vị.
Một CSV chứa mã 00125. Cần giữ nguyên mã ngay khi nhập vào Excel. Nên chọn kiểu cột nào?|Văn bản|Số nguyên và tăng chữ số thập phân|Số nguyên với dấu phân cách hàng nghìn|Ngày theo locale của nguồn|Mã là định danh. Kiểu văn bản giữ số 0 ở đầu.
Một ô chứa 0,075 và định dạng phần trăm có một chữ số thập phân. Ô hiển thị gì?|7,5%|0,075%|0,1%|75,0%|Định dạng phần trăm nhân giá trị hiển thị với 100.
Hai ô chứa 2,49 và cùng hiển thị 2 do định dạng không có số lẻ. SUM hai ô trả giá trị số nào trước định dạng?|4,98|4|5|4,90|SUM dùng giá trị gốc. Định dạng chỉ thay đổi cách hiển thị.
Công thức =A2+B2 hiện #VALUE! khi B2 là chuỗi N/A. Nên làm gì trước khi tính?|Đánh dấu và xử lý giá trị không phải số theo quy tắc nghiệp vụ|Đổi định dạng B2 từ Văn bản sang Số|Định dạng ô kết quả là Tiền tệ|Chuyển B2 thành 0 cho mọi báo cáo|Cần quyết định N/A là thiếu dữ liệu hay thực sự bằng 0.
Bảng có mã khách ở cột A và chi phí ở cột B. Muốn xếp chi phí giảm dần mà giữ liên kết khách. Chọn vùng nào?|Cả vùng dữ liệu, khai báo hàng tiêu đề|Chỉ B2:B cuối|Cả cột A với thứ tự giảm dần|Chỉ hàng tiêu đề|Excel phải di chuyển toàn bộ bản ghi cùng nhau.
Một ngày hợp lệ tại A2 tăng thêm 7 bằng =A2+7. Ý nghĩa là gì?|Sau 7 ngày lịch|Sau 7 ngày làm việc|Sau 7 giờ|Tuần thứ 7 của năm|Phần nguyên của số sê-ri ngày đếm theo ngày lịch.
Ba ô lần lượt chứa số 2, chuỗi mã A2, và trống. COUNT và COUNTA lần lượt trả gì?|1 và 2|2 và 2|1 và 3|2 và 3|COUNT chỉ tính số. COUNTA tính các ô có giá trị.
Bảng có hơn 2.000 dòng, tháng tới sẽ nối thêm. Phạm vi nào phù hợp cho công thức tổng cột Doanh thu?|Tham chiếu có cấu trúc của Excel Table|Vùng cố định B2:B2001|Chỉ hàng cuối B2001|Tham chiếu đến ô đang chọn|Tham chiếu bảng mở rộng cùng những hàng được thêm vào bảng.
`)),
set('excel-logical','Excel Logical Functions','Cơ bản','Điều kiện kết hợp và thứ tự xét nhánh.',items(`
Đơn được duyệt khi số tiền ≥ 500 và trạng thái là Đã trả. Khoản 500, Đã trả nên rơi vào nhánh nào?|Duyệt với AND(B2>=500,C2="Đã trả")|Từ chối với AND(B2>500,C2="Đã trả")|Duyệt với OR(B2>=500,C2="Đã trả") luôn đáp ứng yêu cầu|Chờ với AND(B2>=500,C2<>"Đã trả")|Cả hai điều kiện phải đúng và biên 500 được tính.
Gắn cờ đơn cần rà soát nếu bị hoàn hoặc giao trễ. Một đơn có cả hai vấn đề được tính thế nào theo OR?|TRUE và chỉ được gắn một cờ|FALSE vì hai điều kiện cùng đúng|TRUE và sinh hai bản ghi|FALSE vì cần kiểm tra AND trước|OR trả một giá trị TRUE khi ít nhất một điều kiện đúng.
IFS(A2>=60,"Đạt",A2>=85,"Xuất sắc",TRUE,"Chưa đạt") cho A2=92 trả gì?|Đạt|Xuất sắc|Chưa đạt|#N/A|IFS trả kết quả của điều kiện đúng đầu tiên.
Muốn phân 85+ là Xuất sắc, 60–84 là Đạt, còn lại Chưa đạt. Sắp điều kiện theo thứ tự nào?|>=85, >=60, TRUE|>=60, >=85, TRUE|TRUE, >=85, >=60|<85, >=60, TRUE|Xét ngưỡng cao trước vì nó là tập con của ngưỡng 60.
Ô A2 chứa 0 hợp lệ, ô A3 chưa có dữ liệu. Kiểm tra ô thật sự trống bằng hàm nào?|ISBLANK(A3)|A3=0|ISNUMBER(A2)|NOT(A2)|ISBLANK phân biệt ô trống thật và giá trị số 0.
Chi phí 0 làm tỷ lệ ra lỗi chia cho 0. Cách nào nêu rõ nguyên nhân trong kết quả?|IF(B2=0,"Chưa có chi phí",A2/B2)|IFERROR(A2/B2,0)|IF(A2=0,"Chưa có chi phí",A2/B2)|IF(B2>=0,A2/B2,"Chưa có chi phí")|Kiểm tra mẫu số và hiển thị trạng thái riêng giữ được ý nghĩa của số 0.
Muốn gắn cờ khi tăng trưởng nằm ngoài khoảng đóng từ -5% đến 5%. Điều kiện đúng là gì?|OR(A2<-5%,A2>5%)|AND(A2<-5%,A2>5%)|OR(A2<=-5%,A2>=5%)|AND(A2>=-5%,A2<=5%)|Một giá trị nằm ngoài về bên trái hoặc bên phải. Hai mốc thuộc khoảng.
A2 là 120 và B2 là 80. =IF(AND(A2>100,B2>100),"Cả hai","Thiếu") trả gì?|Thiếu|Cả hai|TRUE|#VALUE!|Điều kiện thứ hai sai nên AND là FALSE và IF lấy nhánh cuối.
Muốn xử lý riêng mã không tìm thấy từ XLOOKUP, các lỗi khác vẫn hiện. Dùng cơ chế nào?|Đối số if_not_found của XLOOKUP|IFERROR trả 0 cho mọi lỗi|IFNA trả đúng cả lỗi chia 0|ISBLANK áp vào bảng nguồn|Đối số if_not_found chỉ kích hoạt khi không có kết quả tra phù hợp.
Một khách VIP được giảm khi đơn từ 300 trở lên hoặc có mã hợp lệ. Cấu trúc điều kiện đúng?|AND(VIP,OR(Don>=300,MaHopLe))|OR(VIP,AND(Don>=300,MaHopLe))|AND(OR(VIP,Don>=300),MaHopLe)|OR(AND(VIP,Don>=300),MaHopLe)|VIP là điều kiện bắt buộc, hai điều kiện đi kèm thay thế cho nhau.
`)),
set('excel-lookup','Excel Lookup Functions','Trung bình','Tra mã chính xác, tra ngưỡng và xử lý khóa lặp.',items(`
Mã nằm cột D và tên nằm cột B. Cách tra tên theo mã ổn định khi chèn cột?|XLOOKUP(E2,D:D,B:B)|VLOOKUP(E2,B:D,1,FALSE)|VLOOKUP(E2,D:F,2,FALSE)|XLOOKUP(E2,B:B,D:D)|XLOOKUP tách cột tra và cột trả về, kể cả tra về bên trái.
Giá theo mã thay đổi theo thời gian. Dữ liệu xếp từ cũ đến mới. XLOOKUP nên tìm theo thứ tự nào để lấy kết quả gần nhất?|Từ cuối lên với search_mode -1|Từ đầu với search_mode 1|Nhị phân tăng dần với search_mode 2|Khớp gần nhất với match_mode -1|Tìm từ cuối giúp lấy hàng cuối cùng của mã, với giả định dữ liệu đúng thứ tự.
Bảng hoa hồng có ngưỡng tăng dần 0, 100, 200. Doanh số 175 cần chọn mức nào?|100 với khớp chính xác hoặc nhỏ hơn gần nhất|200 với khớp chính xác hoặc lớn hơn gần nhất|0 với khớp chính xác|175 vì bỏ qua ngưỡng|175 thuộc bậc bắt đầu tại 100.
Hai chi nhánh dùng cùng mã sản phẩm và giá khác nhau. Điều kiện để tra đúng giá là gì?|Khớp cả mã sản phẩm lẫn chi nhánh|Khớp mã sản phẩm và lấy hàng đầu|Khớp chi nhánh và lấy hàng cuối|Sắp xếp theo giá rồi tra mã|Một mã chỉ xác định giá khi đi kèm chi nhánh.
VLOOKUP(E2,A:D,3,FALSE) đang lấy giá ở cột C. Chèn một cột giữa B và C làm chuyện gì xảy ra?|Chỉ số 3 có thể trỏ vào cột vừa chèn|Chỉ số 3 tự tăng thành 4|FALSE làm tra cứu chuyển về giá cũ|VLOOKUP chỉ tìm trong cột vừa chèn|Số 3 là vị trí tương đối trong vùng, không gắn với trường giá.
INDEX(C2:C6,MATCH(E2,A2:A6,0)) tìm thấy E2 lần đầu tại A4. Nó trả ô nào?|C4|C3|C2|C6|A4 đứng thứ ba trong vùng, tương ứng phần tử thứ ba của vùng C2:C6.
Mã "123" trong nguồn là văn bản, mã cần tra là số 123. Cách xử lý bền vững?|Chuẩn hóa cả hai phía thành cùng kiểu mã|Tăng độ dài của cả hai vùng tra|Đổi chế độ thành khớp gần đúng|Đổi search_mode thành -1|Tra cứu chính xác cần nhất quán kiểu dữ liệu, kể cả quy tắc số 0 đầu mã.
Tra một tên có ký tự * thật bằng chế độ wildcard. Dùng ký tự nào đứng trước * để thoát mẫu?|~|?|#|^|Dấu ngã thoát ký tự wildcard tiếp theo.
VLOOKUP(E2,A:B,2,FALSE) có hai hàng cùng mã và hai mức giá. Hàm trả về gì?|Giá ở hàng trùng đầu tiên|Tổng hai mức giá|Giá ở hàng trùng cuối cùng|Tự báo lỗi trùng khóa|VLOOKUP trả kết quả khớp đầu tiên; cần kiểm tra khóa riêng.
Muốn lấy giao điểm giữa sản phẩm theo hàng và tháng theo cột trong ma trận. Cấu trúc phù hợp?|INDEX với MATCH chính xác cho hàng và cột|MATCH tháng áp lên cột sản phẩm|INDEX với tổng hai vị trí|VLOOKUP với chỉ số cột luôn bằng 2|INDEX nhận hai vị trí độc lập, mỗi vị trí do một phép MATCH cung cấp.
`)),
set('excel-aggregation','Excel Aggregation','Trung bình','Tổng hợp theo điều kiện và mốc thời gian.',items(`
SUMIFS tính doanh thu miền Nam tháng 3. Cần cận ngày nào để tính cả đơn có giờ vào 31/3?|>=1/3 và <1/4|>1/3 và <=31/3|>=1/3 và <=31/3 lúc 00:00|>1/3 và <31/3|Khoảng nửa mở bao hết ngày cuối có dấu thời gian.
Đơn có sản lượng 1 với giá 100 và sản lượng 3 với giá 200. Giá trung bình mỗi đơn vị là bao nhiêu?|175|150|166,67|200|Tổng giá trị 700 chia tổng 4 đơn vị.
COUNTIFS(A:A,"Nam",B:B,">=100") đang đếm gì?|Số hàng vừa ở Nam vừa đạt ngưỡng|Số hàng ở Nam cộng số hàng đạt ngưỡng|Số khách duy nhất ở Nam đạt ngưỡng|Tổng doanh số Nam đạt ngưỡng|COUNTIFS đếm các dòng thỏa mọi điều kiện.
Muốn SUMIFS lấy các giá trị lớn hơn ngưỡng tại F1. Viết tiêu chí ra sao?|">"&F1|">F1"|F1&">"|"="&F1|Ghép toán tử với giá trị thực của ô.
Muốn đếm đơn trạng thái Hủy hoặc Hoàn, mỗi đơn chỉ có một trạng thái. Cách nào phù hợp?|Cộng hai COUNTIF riêng theo trạng thái|Một COUNTIFS với cả Hủy và Hoàn trên một ô|COUNT cột trạng thái|COUNTIF trạng thái không trống|Hai nhóm rời nhau nên có thể cộng số đếm.
AVERAGEIFS giá trị 10, ô trống và 0 của ba hàng đủ điều kiện. Trung bình là bao nhiêu?|5|3,33|10|0|Ô trống được bỏ qua, số 0 được giữ trong mẫu số.
SUMIFS dùng vùng cộng C2:C100, nhưng vùng điều kiện A2:A99. Khắc phục đúng?|Dùng hai vùng có cùng kích thước và cùng hàng tương ứng|Dịch vùng điều kiện sang A3:A101|Đổi SUMIFS thành COUNTIFS|Đổi vùng cộng thành hàng tiêu đề|Phép tính ghép điều kiện với ô cộng theo vị trí tương ứng.
Một giao dịch thỏa cả VIP lẫn giảm giá. Cộng hai SUMIFS sẽ gây gì?|Tính hai lần giao dịch giao nhau|Bỏ qua mọi giao dịch giao nhau|Tự loại trùng bằng mã giao dịch|Chỉ cộng giao dịch giảm giá|Muốn tổng cho phép OR, cần tránh đếm hai lần phần giao.
Bảng chi tiết nhiều dòng cho mỗi đơn. Chỉ số cần là số đơn có mặt hàng Dứa. Cách đúng?|Đếm mã đơn duy nhất sau khi lọc mặt hàng Dứa|COUNTIFS theo tên mặt hàng|SUMIFS doanh thu mặt hàng Dứa|COUNTA toàn bộ mã đơn|Số dòng chứa Dứa có thể lớn hơn số đơn.
Sau khi lọc bảng, cần tổng chỉ các dòng đang hiện và bỏ cả dòng ẩn thủ công. Dùng hàm nào?|SUBTOTAL với mã 109|SUM trên cả vùng|SUBTOTAL với mã 9|COUNTIFS theo giá trị dương|109 là SUM loại cả hàng bị lọc và hàng ẩn thủ công.
`)),
set('excel-pivot','Pivot Table','Trung bình','Cấu hình tổng hợp, nhóm và ngữ cảnh của Pivot Table.',items(`
Cần doanh thu theo chi nhánh và tháng. Bố trí trường ra sao?|Chi nhánh vào Rows, tháng vào Columns, doanh thu vào Values với Sum|Chi nhánh vào Values, tháng vào Rows, doanh thu vào Filters|Doanh thu vào Rows, COUNT tháng trong Values|Tháng vào Filters, COUNT chi nhánh trong Values|Hai chiều tạo các lát cắt, tiền được cộng tại mỗi giao điểm.
Pivot dùng Count doanh thu. Dữ liệu nguồn có nhiều số được lưu dạng văn bản. Bước tốt nhất?|Chuẩn hóa doanh thu thành số, Refresh và chọn Sum|Chỉ đổi định dạng hiển thị Pivot thành tiền tệ|Đổi Count thành Count Numbers mà giữ kiểu nguồn|Dùng trường doanh thu làm bộ lọc|Cần xử lý kiểu nguồn để phép cộng sử dụng được các giá trị.
Cần tỷ trọng doanh thu mỗi kênh trong từng tháng, tháng là cột. Chọn Show Values As nào?|% of Column Total|% of Grand Total|% of Row Total|Difference From|Mẫu số là tổng của từng cột tháng.
Nguồn có mã khách lặp. Muốn đếm số khách duy nhất theo vùng trong Pivot. Dùng gì?|Distinct Count từ Data Model|Count của trường mã khách|Count Numbers của mã khách|Sum của trường mã khách|Distinct Count đếm mỗi mã một lần trong ngữ cảnh từng vùng.
Muốn tổng theo tháng qua hai năm mà không gộp tháng 1 năm trước và năm nay. Nhóm theo gì?|Years và Months|Months riêng|Quarters riêng|Days theo số ngày trong tháng|Tách năm trước rồi mới chia theo tháng.
Pivot lấy nguồn từ Excel Table đã thêm các dòng mới và báo cáo chưa đổi. Cần làm gì?|Refresh Pivot|Đổi sắp xếp của Pivot|Sao chép công thức tổng sang dưới|Bỏ hàng Grand Total|Pivot có dữ liệu đệm và cần làm mới sau khi bảng nguồn thay đổi.
Mỗi dòng có doanh thu và chi phí. Muốn biên lợi nhuận tổng theo chi nhánh. Tính thế nào?|Chia tổng lợi nhuận cho tổng doanh thu của từng chi nhánh|Lấy trung bình phần trăm biên trên từng đơn|Lấy tổng các biên phần trăm của các đơn|Chia tổng chi phí cho số dòng|Biên tổng cần trọng số theo doanh thu.
Muốn lọc cả hai Pivot từ cùng một Slicer. Cần kiểm tra trước điều gì?|Hai Pivot dùng nguồn hoặc Data Model tương thích với Report Connections|Hai Pivot dùng cùng số hàng hiển thị|Hai Pivot có tiêu đề giống nhau|Hai Pivot không có trường trong Columns|Slicer chia sẻ được giữa các báo cáo dùng kết nối tương thích.
Một vùng thiếu doanh thu trong tháng 2 và hiện ô trống. Trước khi thay bằng 0, cần xác minh gì?|Dữ liệu đã đầy đủ và thực sự không có giao dịch|Tháng 2 đứng thứ hai trong bảng|Toàn bộ vùng có cùng màu nền|Grand Total đang hiện bên phải|Ô trống có thể do không có bản ghi hoặc do nguồn chưa cập nhật.
Muốn xem chi tiết các giao dịch tạo ra một ô tổng trong Pivot thông thường. Thao tác nào phù hợp?|Mở Show Details trên ô giá trị|Sắp xếp nhãn cột|Đổi trường sang % of Grand Total|Thay Grand Total bằng Subtotal|Show Details trích các dòng nguồn liên quan đến ô tổng khi được hỗ trợ.
`)),
set('excel-power-query','Power Query','Trung bình','Kết hợp, chuẩn hóa và đổi dạng dữ liệu.',items(`
Có hai bảng giao dịch cùng cấu trúc, một bảng tháng 1 và một bảng tháng 2. Kết hợp thế nào để có thêm dòng?|Append|Merge Left Outer|Merge Full Outer theo mã đơn|Pivot theo tháng|Append xếp hàng của các bảng theo các cột có tên tương ứng.
Bảng A có cột DoanhThu, bảng B đặt là Revenue. Append trực tiếp gây gì?|Tạo hai cột riêng và điền null vào phía thiếu|Ghép vào cùng một cột theo vị trí|Tự đổi tên DoanhThu thành Revenue|Loại toàn bộ dòng từ bảng B|Append đối chiếu tên cột, vì vậy nên chuẩn hóa tên trước.
Cần giữ tất cả đơn và thêm tên khách nếu tìm thấy mã. Chọn loại Merge nào?|Left Outer từ bảng đơn|Inner từ bảng đơn|Left Anti từ bảng đơn|Right Outer từ bảng đơn|Left Outer giữ các dòng bảng trái và để trống khi không khớp.
Cần phát hiện mã khách trong đơn chưa có trong danh mục. Phép nối nào phù hợp?|Left Anti từ bảng đơn|Left Outer rồi loại mọi dòng null|Inner từ bảng đơn|Right Anti từ bảng đơn|Left Anti lấy các dòng bên trái không có đối chiếu bên phải.
Nguồn có cột Tháng 1, Tháng 2, Tháng 3. Cần mỗi dòng giữ mã sản phẩm, tháng, doanh thu. Dùng gì?|Unpivot các cột tháng|Pivot cột mã sản phẩm|Append cột mã vào tháng|Merge theo giá trị các tháng|Unpivot chuyển tên tháng thành một cột và số liệu thành cột giá trị.
Tháng mới xuất hiện dưới dạng cột. Muốn truy vấn tự đưa tháng vào các dòng khi Refresh. Dùng cách nào?|Chọn cột định danh rồi Unpivot Other Columns|Chỉ Unpivot ba cột tháng hiện có|Chọn hết cột rồi Group By|Chỉ Pivot cột tháng hiện có|Lệnh mở rộng sang các cột ngoài nhóm định danh đã chọn.
Merge từ 800 đơn với danh mục, sau khi Expand thành 860 hàng. Điều cần kiểm tra?|Danh mục có nhiều dòng trên một khóa nối|Bảng đơn phải được sắp xếp trước khi nối|Expand luôn cộng thêm 60 hàng|Tên cột của hai bảng cần khác nhau|Một đơn có nhiều hàng khớp sẽ được nhân bản khi mở rộng.
Chuỗi ngày "03/04/2026" mang nghĩa 3 tháng 4. Môi trường nhập liệu dùng tháng/ngày. Xử lý thế nào?|Đổi kiểu bằng locale ngày/tháng đúng với nguồn|Chỉ đổi định dạng ô sau khi nhập|Ép kiểu Int64 rồi cộng số ngày|Cắt ba ký tự cuối của chuỗi|Locale phải được chỉ định trước khi chuyển chuỗi thành ngày.
Một khóa có khoảng trắng đầu/cuối rải rác trong cả hai nguồn. Làm gì trước Merge?|Trim hai cột khóa và kiểm tra khóa sau chuẩn hóa|Chỉ Trim cột số tiền|Đổi sang Full Outer để tự ghép|Thay toàn bộ mã lỗi bằng chuỗi trống|Hai phía cần biểu diễn nhất quán. Kiểm tra trùng nếu chuẩn hóa làm gộp khóa.
Các bước biến đổi chạy lại mỗi sáng. Cần kiểm tra gì khi nhà cung cấp đổi tên cột doanh thu?|Các bước tham chiếu tên cột và quy tắc xử lý schema|Chỉ giao diện màu của Applied Steps|Thứ tự các sheet trong workbook đích|Kiểu font ở tiêu đề bảng|Các bước chọn, đổi kiểu hoặc tổng hợp có thể phụ thuộc tên trường nguồn.
`)),
]
