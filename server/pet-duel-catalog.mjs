import {readFileSync} from 'node:fs'
const arena=JSON.parse(readFileSync(new URL('./arena-catalog.json',import.meta.url),'utf8'))
const question=(id,text,options,explanation)=>({id,text,options,answer:0,explanation})
export const petDuelCatalog={
 python:arena.find(r=>r.id==='python').questions,
 sql:arena.find(r=>r.id==='sql').questions,
 riddles:[
 question('riddle-01','Trong một cuộc đua, bạn vượt người đang đứng thứ hai. Ngay sau đó bạn đứng thứ mấy?',['Thứ hai','Thứ nhất','Thứ ba','Không thể biết'],'Bạn chiếm vị trí của người vừa bị vượt: vị trí thứ hai.'),
 question('riddle-02','Một con gà trống đứng trên mái nhà và “đẻ trứng”. Trứng lăn về phía nào?',['Không có quả trứng nào','Phía trái','Phía phải','Phía thấp hơn'],'Gà trống không đẻ trứng.'),
 question('riddle-03','Trong một năm không nhuận, có bao nhiêu tháng có ít nhất 28 ngày?',['12 tháng','1 tháng','2 tháng','11 tháng'],'Mọi tháng đều có ít nhất 28 ngày, không riêng tháng Hai.'),
 question('riddle-04','Một kg bông và một kg sắt, bên nào nặng hơn?',['Nặng bằng nhau','Sắt nặng hơn','Bông nặng hơn','Tùy hình dạng'],'Cả hai đều có khối lượng một kg.'),
 question('riddle-05','Bạn có 3 viên thuốc, uống viên đầu ngay bây giờ rồi cứ 30 phút uống một viên. Bao lâu thì uống xong?',['60 phút','90 phút','30 phút','120 phút'],'Các viên được uống ở phút 0, 30 và 60.'),
 question('riddle-06','Một người có 5 quả táo và bạn lấy đi 2 quả. Bạn đang có bao nhiêu quả táo vừa lấy?',['2 quả','3 quả','5 quả','7 quả'],'Câu hỏi hỏi số táo bạn lấy, không hỏi số còn lại của người kia.'),
 question('riddle-07','Hai người cha và hai người con cùng ăn 3 quả táo, mỗi người một quả. Ít nhất có bao nhiêu người?',['3 người','4 người','2 người','5 người'],'Ba người gồm ông, bố và con; bố vừa là người cha vừa là người con.'),
 question('riddle-08','Một cây cầu chịu được tối đa 100 kg. Bạn nặng 60 kg và cầm túi 30 kg. Tổng khối lượng là bao nhiêu?',['90 kg','100 kg','120 kg','30 kg'],'Cộng trực tiếp 60 + 30 = 90; đừng để thông tin giới hạn làm bạn phân tâm.'),
 question('riddle-09','Nếu hôm qua là Chủ nhật, ngày mai là thứ mấy?',['Thứ Ba','Thứ Hai','Thứ Tư','Thứ Bảy'],'Hôm nay là thứ Hai, nên ngày mai là thứ Ba.'),
 question('riddle-10','Một người chạy quanh hồ tròn một vòng rồi về đúng điểm xuất phát. Khoảng cách thẳng giữa điểm đầu và điểm cuối là bao nhiêu?',['0 mét','Bằng chu vi hồ','Bằng bán kính hồ','Bằng đường kính hồ'],'Hai điểm trùng nhau nên khoảng cách thẳng bằng 0, dù quãng đường đã chạy không bằng 0.'),
 question('riddle-11','Một căn phòng có 4 góc, mỗi góc có một con mèo. Mỗi con nhìn thấy 3 con còn lại. Có tất cả bao nhiêu con mèo?',['4 con','12 con','16 con','3 con'],'Chỉ có bốn con mèo; các con nhìn thấy nhau.'),
 question('riddle-12','Bạn gấp đôi một tờ giấy một lần. Nếu đếm từng lớp giấy chồng lên nhau, có bao nhiêu lớp?',['2 lớp','1 lớp','3 lớp','4 lớp'],'Một lần gấp đôi tạo hai lớp giấy chồng lên nhau.')
 ],
 'data-analyst':[
 question('da-01','EDA thường là viết tắt của khái niệm nào?',['Exploratory Data Analysis — phân tích khám phá dữ liệu','Estimated Daily Average — trung bình ngày ước tính','External Data Archive — kho lưu ngoài','Event Delivery Action — thao tác gửi sự kiện'],'EDA là phân tích khám phá để hiểu đặc điểm, phân bố và vấn đề trong dữ liệu.'),
 question('da-02','KPI được hiểu phù hợp nhất là gì?',['Chỉ số hiệu suất chủ chốt gắn với mục tiêu','Bất kỳ cột dữ liệu nào','Một loại cơ sở dữ liệu','Số lượng biểu đồ trong báo cáo'],'KPI là Key Performance Indicator: chỉ số được chọn để theo dõi mục tiêu quan trọng.'),
 question('da-03','“Median” của một dãy số là gì?',['Giá trị trung vị sau khi sắp xếp','Giá trị xuất hiện nhiều nhất','Tổng mọi giá trị','Giá trị lớn nhất'],'Trung vị nằm giữa dãy đã sắp xếp; nếu có số phần tử chẵn, lấy trung bình hai giá trị giữa.'),
 question('da-04','“Outlier” trong dữ liệu thường chỉ điều gì?',['Điểm dữ liệu khác biệt rõ so với phần lớn quan sát','Một hàng luôn phải xóa','Tên của một biểu đồ','Cột chứa toàn chữ'],'Outlier là quan sát khác biệt; cần tìm hiểu nguyên nhân chứ không tự động xóa.'),
 question('da-05','“Correlation” nói về điều gì?',['Mối liên hệ giữa các biến, không tự chứng minh nhân quả','Bằng chứng chắc chắn rằng A gây ra B','Số hàng trùng trong bảng','Khóa chính của bảng'],'Tương quan mô tả liên hệ; chỉ từ tương quan chưa thể kết luận quan hệ nhân quả.'),
 question('da-06','Trong ETL, ba bước lần lượt là gì?',['Extract, Transform, Load','Estimate, Test, Launch','Export, Track, Label','Edit, Transfer, Link'],'ETL là trích xuất, biến đổi rồi nạp dữ liệu.'),
 question('da-07','Một “cohort” trong phân tích người dùng thường là gì?',['Nhóm người dùng có chung đặc điểm hoặc mốc bắt đầu','Tất cả khách hàng ở mọi thời điểm','Một bản sao dữ liệu lỗi','Một công thức tính doanh thu'],'Ví dụ cohort đăng ký tháng Ba giúp theo dõi cùng một nhóm theo thời gian.'),
 question('da-08','“Conversion rate” thường được tính như thế nào?',['Số đối tượng hoàn tất hành động mục tiêu chia số đối tượng đủ điều kiện được xét','Tổng doanh thu chia số nhân viên','Số dòng chia số cột','Số biểu đồ chia số trang'],'Cần xác định rõ hành động mục tiêu, mẫu số và khoảng thời gian khi tính tỷ lệ chuyển đổi.'),
 question('da-09','“Retention” thường đo điều gì?',['Mức độ một nhóm người dùng tiếp tục quay lại theo thời gian','Số người dùng mới trong một ngày','Dung lượng tệp dữ liệu','Tốc độ tải biểu đồ'],'Retention theo dõi sự duy trì hoạt động/quay lại của một nhóm qua các mốc thời gian.'),
 question('da-10','“Dimension” trong báo cáo thường dùng để làm gì?',['Phân nhóm hoặc mô tả dữ liệu, như khu vực và kênh','Chỉ chứa phép cộng','Luôn là doanh thu','Thay thế mọi chỉ số'],'Dimension giúp phân tách chỉ số, ví dụ doanh thu theo khu vực.'),
 question('da-11','Một “metric” là gì?',['Đại lượng định lượng được dùng để đo lường','Một kiểu màu trên dashboard','Bất kỳ đoạn văn mô tả nào','Một mật khẩu truy cập'],'Metric là đại lượng đo lường như số đơn hàng, doanh thu hoặc tỷ lệ chuyển đổi.'),
 question('da-12','Mục tiêu chính của việc phân chia nhóm ngẫu nhiên trong A/B test là gì?',['Giảm sai lệch có hệ thống giữa các nhóm trước khi so sánh','Đảm bảo B luôn thắng A','Làm hai nhóm có cùng kết quả','Loại bỏ nhu cầu đo lường'],'Phân nhóm ngẫu nhiên giúp các nhóm có thể so sánh công bằng hơn; vẫn cần đủ mẫu và phân tích phù hợp.'),
 question('da-13','“Data quality” thường liên quan đến yếu tố nào?',['Tính chính xác, đầy đủ và nhất quán của dữ liệu','Chỉ màu sắc của dashboard','Chỉ số lượng tệp','Chỉ độ dài tên cột'],'Chất lượng dữ liệu gồm nhiều khía cạnh; nhiều dữ liệu chưa đồng nghĩa dữ liệu tốt.'),
 question('da-14','“Missing value” là gì?',['Giá trị bị thiếu hoặc chưa được ghi nhận','Mọi giá trị bằng 0','Mọi chuỗi có khoảng trắng','Giá trị lớn nhất của cột'],'Thiếu dữ liệu không đồng nghĩa với giá trị 0; cách xử lý phụ thuộc ngữ cảnh.'),
 question('da-15','Dashboard phù hợp nhất với mục đích nào?',['Theo dõi và trình bày những thông tin/chỉ số quan trọng','Lưu thay toàn bộ dữ liệu gốc','Tự chứng minh mọi giả thuyết','Thay thế hoàn toàn câu hỏi kinh doanh'],'Dashboard giúp theo dõi và hiểu dữ liệu; vẫn cần mục tiêu, ngữ cảnh và nguồn dữ liệu đúng.')
 ]
}
