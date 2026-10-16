import {appliedMathConcepts} from './appliedMathConcepts'
import {appliedMathApplications} from './appliedMathApplications'
import {appliedMathCurriculum,appliedMathIntroduction} from './appliedMathCurriculum'
type Exercise = [title:string,question:string,formula:string,answer:number,unit:string,note:string]
const groups: Exercise[][] = [
 [
 ['Thứ tự phép tính','Một đơn có 3 sản phẩm giá 80 nghìn đồng/sản phẩm, phí giao hàng 20 nghìn. Tổng tiền là bao nhiêu nghìn đồng?','3 × 80 + 20 = 260',260,'nghìn đồng','Nhân số lượng với đơn giá trước, rồi cộng phí giao hàng.'],
 ['Phân số và số thập phân','Một nhóm có 8 người, trong đó 3 người dùng SQL. Viết tỷ lệ người dùng SQL dưới dạng số thập phân.','3 ÷ 8 = 0,375',0.375,'','Phân số 3/8 tương đương số thập phân 0,375. Đây chưa phải số phần trăm.'],
 ['Số âm và làm tròn','Cửa hàng thu 125,75 triệu đồng và chi 140,2 triệu đồng. Lợi nhuận làm tròn đến 1 chữ số thập phân là bao nhiêu triệu đồng?','125,75 − 140,2 = −14,45 ≈ −14,5',-14.5,'triệu đồng','Kết quả âm thể hiện lỗ. Trong bài này, chữ số 5 được làm tròn ra xa 0.'],
 ],
 [
 ['Đọc tỷ số','Một chiến dịch có 60 khách mới và 40 khách cũ. Có bao nhiêu khách mới trên mỗi khách cũ?','60 ÷ 40 = 1,5',1.5,'khách mới/khách cũ','Tỷ số so sánh hai đại lượng; mẫu số ở đây là khách cũ, không phải tổng khách.'],
 ['Quy đổi tỷ lệ','Bảng khảo sát có tỷ lệ chọn A : B = 2 : 3. Nếu có 250 lượt chọn và mỗi lượt chỉ chọn một đáp án, A có bao nhiêu lượt?','250 × 2 ÷ (2 + 3) = 100',100,'lượt','Cộng các phần của tỷ lệ trước khi phân bổ tổng.'],
 ['Phân bổ ngân sách','Hai nhóm chia ngân sách 90 triệu đồng theo tỷ lệ 2 : 1. Nhóm thứ nhất nhận bao nhiêu triệu đồng?','90 × 2 ÷ 3 = 60',60,'triệu đồng','Kiểm tra tổng phân bổ: 60 + 30 = 90 triệu đồng.'],
 ],
 [
 ['Tính phần trăm','Có 45 đơn hoàn thành trong tổng 60 đơn. Tỷ lệ hoàn thành là bao nhiêu phần trăm?','45 ÷ 60 × 100 = 75',75,'%','Mẫu số là toàn bộ 60 đơn thuộc phạm vi đang xét.'],
 ['Phần trăm và điểm phần trăm','Tỷ lệ chuyển đổi tăng từ 20% lên 25%. Mức tăng là bao nhiêu điểm phần trăm?','25 − 20 = 5',5,'điểm phần trăm','Tăng 5 điểm phần trăm khác với tăng 25% tương đối: (25 − 20) / 20 = 25%.'],
 ['Tăng rồi giảm liên tiếp','Giá ban đầu 100 nghìn đồng, tăng 20% rồi giảm 20% trên giá mới. Giá cuối là bao nhiêu nghìn đồng?','100 × 1,2 × 0,8 = 96',96,'nghìn đồng','Hai lần thay đổi dùng hai mức gốc khác nhau nên không triệt tiêu nhau.'],
 ],
 [
 ['Trung bình cộng','Doanh thu ba ngày là 80, 100 và 120 triệu đồng. Trung bình mỗi ngày là bao nhiêu triệu đồng?','(80 + 100 + 120) ÷ 3 = 100',100,'triệu đồng/ngày','Ba ngày có trọng số bằng nhau.'],
 ['Trung bình có trọng số','Bán 2 sản phẩm giá 100 nghìn và 8 sản phẩm giá 150 nghìn. Giá bán bình quân là bao nhiêu nghìn đồng/sản phẩm?','(2 × 100 + 8 × 150) ÷ (2 + 8) = 140',140,'nghìn đồng/sản phẩm','Trọng số là số sản phẩm bán, không phải số mức giá.'],
 ['Gộp trung bình hai nhóm','Nhóm A có 10 đơn, giá trị bình quân 200 nghìn/đơn; B có 30 đơn, bình quân 100 nghìn/đơn. Bình quân chung là bao nhiêu nghìn/đơn?','(10 × 200 + 30 × 100) ÷ 40 = 125',125,'nghìn đồng/đơn','Không lấy (200 + 100) / 2 vì hai nhóm có số đơn khác nhau.'],
 ],
 [
 ['Tỷ trọng trên tổng','Kênh online thu 120 triệu và offline thu 180 triệu. Online chiếm bao nhiêu phần trăm tổng doanh thu?','120 ÷ (120 + 180) × 100 = 40',40,'%','Tổng phải bao gồm các kênh trong cùng khoảng thời gian.'],
 ['Tỷ trọng trong nhóm','Miền Bắc có 50 đơn, trong đó Hà Nội có 30 đơn. Hà Nội chiếm bao nhiêu phần trăm đơn của miền Bắc?','30 ÷ 50 × 100 = 60',60,'%','Mẫu số là miền Bắc, không phải đơn toàn quốc.'],
 ['Đọc thay đổi cơ cấu','Tổng doanh thu tăng từ 200 lên 300 triệu. Kênh A tăng từ 100 lên 120 triệu. Tỷ trọng mới của A là bao nhiêu phần trăm?','120 ÷ 300 × 100 = 40',40,'%','Doanh thu A tăng nhưng tỷ trọng giảm từ 50% xuống 40% vì tổng tăng nhanh hơn.'],
 ],
 [
 ['Tăng trưởng theo tháng','Doanh thu tháng trước 80 triệu, tháng này 100 triệu. Tăng trưởng MoM là bao nhiêu phần trăm?','(100 − 80) ÷ 80 × 100 = 25',25,'%','MoM so sánh hai tháng liên tiếp; QoQ so sánh hai quý liên tiếp; YoY so với cùng kỳ năm trước.'],
 ['Tăng trưởng lũy kế','Doanh thu tăng 10% trong tháng 2 rồi tăng 20% trong tháng 3. Tăng trưởng từ tháng 1 đến tháng 3 là bao nhiêu phần trăm?','(1,1 × 1,2 − 1) × 100 = 32',32,'%','Nhân các hệ số tăng trưởng, không cộng 10% và 20%.'],
 ['CAGR: tăng trưởng bình quân năm','Doanh thu từ 100 lên 121 triệu sau đúng 2 năm. CAGR là bao nhiêu phần trăm/năm?','((121 ÷ 100)^(1 ÷ 2) − 1) × 100 = 10',10,'%/năm','CAGR là tốc độ tăng đều tương đương; không có nghĩa từng năm thực tế đều tăng 10%.'],
 ],
 [
 ['Chỉ số gốc 100','Doanh thu kỳ gốc 80 triệu, kỳ hiện tại 100 triệu. Chỉ số với kỳ gốc bằng 100 là bao nhiêu?','100 ÷ 80 × 100 = 125',125,'điểm chỉ số','Chỉ số 125 nghĩa là bằng 125% mức gốc, tức tăng 25%.'],
 ['Chuẩn hóa Min-Max','Một biến có min = 10, max = 50. Giá trị x = 30 được chuẩn hóa về [0, 1] thành bao nhiêu?','(30 − 10) ÷ (50 − 10) = 0,5',0.5,'','Nếu max bằng min thì mẫu số bằng 0 và cần quy tắc xử lý riêng.'],
 ['Z-score cơ bản','Điểm x = 70, trung bình = 50, độ lệch chuẩn = 10. Z-score của x là bao nhiêu?','(70 − 50) ÷ 10 = 2',2,'','Giá trị cao hơn trung bình 2 độ lệch chuẩn; điều này chưa tự chứng minh đó là dữ liệu lỗi.'],
 ],
 [
 ['Tìm giá trị chưa biết','Doanh thu = giá × số lượng. Doanh thu 600 nghìn, giá 50 nghìn/sản phẩm. Đã bán bao nhiêu sản phẩm?','600 ÷ 50 = 12',12,'sản phẩm','Chia hai vế cho giá để tìm số lượng.'],
 ['Biến đổi công thức','Biên lợi nhuận = lợi nhuận / doanh thu. Doanh thu 200 triệu và biên lợi nhuận 15%. Lợi nhuận là bao nhiêu triệu đồng?','200 × 0,15 = 30',30,'triệu đồng','Đổi 15% thành 0,15 trước khi nhân.'],
 ['Tính ngược giá trước giảm','Sau khi giảm 20%, giá còn 160 nghìn đồng. Giá trước giảm là bao nhiêu nghìn đồng?','160 ÷ (1 − 0,2) = 200',200,'nghìn đồng','Giá sau giảm bằng 80% giá gốc; không cộng 20% trên 160 để tìm giá gốc.'],
 ],
 [
 ['Năng suất','Một nhóm xử lý 240 hồ sơ trong 8 giờ. Năng suất là bao nhiêu hồ sơ/giờ?','240 ÷ 8 = 30',30,'hồ sơ/giờ','Luôn gắn đơn vị với kết quả; đây là năng suất của cả nhóm.'],
 ['Tỷ lệ sử dụng công suất','Máy có thể sản xuất 500 sản phẩm/ngày nhưng thực tế sản xuất 400 sản phẩm/ngày. Mức sử dụng công suất là bao nhiêu phần trăm?','400 ÷ 500 × 100 = 80',80,'%','So sánh thực tế với công suất trong cùng đơn vị và khoảng thời gian.'],
 ['Tỷ lệ lỗi','Kiểm tra 400 sản phẩm, có 12 sản phẩm lỗi. Tỷ lệ sản phẩm lỗi là bao nhiêu phần trăm?','12 ÷ 400 × 100 = 3',3,'%','Đếm sản phẩm lỗi, không đếm số lỗi nếu một sản phẩm có thể có nhiều lỗi.'],
 ],
 [
 ['Chỉ số trên mỗi đơn vị','Doanh thu 900 nghìn từ 30 đơn. Giá trị đơn bình quân là bao nhiêu nghìn đồng/đơn?','900 ÷ 30 = 30',30,'nghìn đồng/đơn','Tử số và mẫu số phải thuộc cùng tập đơn.'],
 ['Tần suất trên 1.000','Có 15 sự kiện trong 5.000 lượt quan sát. Số sự kiện trên 1.000 lượt là bao nhiêu?','15 ÷ 5000 × 1000 = 3',3,'sự kiện/1.000 lượt','Hệ số 1.000 giúp dễ đọc các tỷ lệ nhỏ; đây không phải 3%.'],
 ['Mật độ','Một khu vực có 2.400 cư dân trên diện tích 12 km². Mật độ là bao nhiêu người/km²?','2400 ÷ 12 = 200',200,'người/km²','Mật độ là số lượng trên diện tích, khác với tỷ trọng trên tổng dân số.'],
 ],
 [
 ['Chênh lệch tuyệt đối và tương đối','Doanh thu tăng từ 200 lên 250 triệu đồng. Chênh lệch tuyệt đối là bao nhiêu triệu đồng?','250 − 200 = 50',50,'triệu đồng','Chênh lệch tương đối là 50 / 200 = 25%; luôn nói rõ mốc so sánh.'],
 ['Thực tế so với mục tiêu','Mục tiêu 500 đơn, thực tế 450 đơn. Tỷ lệ đạt mục tiêu là bao nhiêu phần trăm?','450 ÷ 500 × 100 = 90',90,'%','Chênh lệch so với mục tiêu là −50 đơn, tương đương −10%.'],
 ['Đóng góp vào thay đổi','Tổng doanh thu tăng 50 triệu; kênh A đóng góp mức tăng 30 triệu. A đóng góp bao nhiêu phần trăm mức tăng chung?','30 ÷ 50 × 100 = 60',60,'%','Đóng góp vào mức tăng khác tỷ trọng doanh thu; có thể vượt 100% nếu kênh khác giảm.'],
 ],
 [
 ['Kinh doanh: từ doanh thu đến lợi nhuận','Bán 100 sản phẩm giá 50 nghìn/sản phẩm. Chi phí biến đổi 30 nghìn/sản phẩm và chi phí cố định 1.000 nghìn. Lợi nhuận là bao nhiêu nghìn đồng?','100 × (50 − 30) − 1000 = 1000',1000,'nghìn đồng','Trừ cả chi phí biến đổi lẫn cố định; số liệu giả lập và chưa xét thuế.'],
 ['Nhân sự và giáo dục: gộp tỷ lệ','Lớp A có 20 người, 80% hoàn thành đào tạo. Lớp B có 30 người, 60% hoàn thành. Tỷ lệ hoàn thành chung là bao nhiêu phần trăm?','(20 × 0,8 + 30 × 0,6) ÷ 50 × 100 = 68',68,'%','Gộp số người hoàn thành rồi chia tổng người; không lấy trung bình hai tỷ lệ.'],
 ['So sánh công bằng khi dữ liệu có quy mô khác nhau','Nhóm B có bao nhiêu sự cố trên 1.000 lượt hoạt động?','12 ÷ 2000 × 1000 = 6',6,'sự cố/1.000 lượt','Nhóm B có 12 sự cố trong 2.000 lượt. Chia cả số sự cố và số lượt cho 2 để quy về 1.000 lượt: 12 ÷ 2 = 6. Nhóm A có 10 sự cố trên cùng 1.000 lượt, nên B có tần suất sự cố thấp hơn trong dữ liệu này.'],
 ],
]
export const appliedMathLessons = groups.flatMap((lessons,groupIndex)=>lessons.map(([title,question,formula,answer,unit,note],index)=>({id:`math-${String(groupIndex+1).padStart(2,'0')}-${index+1}`,title,question,formula,answer,unit,note,application:appliedMathApplications[groupIndex*3+index],concept:appliedMathConcepts[groupIndex*3+index],category:appliedMathCurriculum[groupIndex].title})))

export const appliedMathCourseLessons = [appliedMathIntroduction, ...appliedMathLessons]
