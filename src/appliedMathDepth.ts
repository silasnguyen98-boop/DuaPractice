export type MathDepth = {
 reasoning: string
 pitfall: string
 title: string
 scenario: string
 question: string
 answer: number
 unit: string
 precision: number
 steps: string[]
 conclusion: string
 choices: string[]
 correctChoice: number
 limitation: string
}

export const appliedMathDepth: MathDepth[] = [
 {
  reasoning:'Trước khi tính, xác định cấp độ của từng khoản: giá theo sản phẩm, giảm giá theo tiền hàng, phí theo đơn. Viết biểu thức có ngoặc rồi mới thay số. Chỉ làm tròn ở kết quả cuối để tránh tích lũy sai số.',
  pitfall:'Áp dụng giảm giá cho cả phí vận chuyển sẽ làm sai doanh thu thuần nếu điều khoản chỉ giảm tiền hàng. Một biểu thức đúng về số học vẫn có thể sai về nghiệp vụ.',
  title:'Đối soát doanh thu sau hoàn hàng',
  scenario:'Một đơn gồm 12 sản phẩm giá 250 nghìn đồng/sản phẩm. Khách được giảm 10% tiền hàng và trả thêm 60 nghìn phí vận chuyển. Sau đó khách trả lại 2 sản phẩm, được hoàn đúng giá đã giảm; phí vận chuyển không hoàn. Bỏ qua thuế và các khoản phí khác.',
  question:'Số tiền doanh nghiệp giữ lại sau hoàn hàng là bao nhiêu nghìn đồng?',answer:2310,unit:'nghìn đồng',precision:0,
  steps:['Tiền hàng sau giảm: 12 × 250 × 0,9 = 2.700 nghìn đồng.','Tiền hoàn: 2 × 250 × 0,9 = 450 nghìn đồng.','Tiền giữ lại: 2.700 + 60 − 450 = 2.310 nghìn đồng.'],
  conclusion:'Vì sao chưa thể gọi toàn bộ tiền giữ lại là lợi nhuận?',
  choices:['Vì chưa trừ giá vốn và các chi phí liên quan.','Vì phải giảm thêm 10% trên phí vận chuyển.','Vì mọi khoản thu sau hoàn hàng đều là lợi nhuận.'],correctChoice:0,
  limitation:'Cần tách doanh thu hàng hóa, phí vận chuyển và hoàn trả khi đối soát. Số tiền giữ lại chưa phản ánh thời điểm thu tiền hay quy tắc ghi nhận doanh thu.'
 },
 {
  reasoning:'Tỷ số A/B khác tỷ trọng A/(A+B). Khi phân bổ, chuẩn hóa các trọng số bằng tổng trọng số. Nếu có mức cấp tối thiểu hoặc trần ngân sách, phân bổ phần bị ràng buộc trước rồi tính lại phần còn lại.',
  pitfall:'Dùng tỷ lệ 2 : 3 như 2/3 của tổng sẽ phân bổ sai. Khi có ràng buộc, áp dụng tỷ lệ trực tiếp lên toàn bộ ngân sách cũng có thể vi phạm quy tắc.',
  title:'Phân bổ có mức tối thiểu',
  scenario:'Ngân sách 180 triệu đồng cho ba đội A, B, C. Mỗi đội nhận trước 20 triệu để duy trì hoạt động. Phần còn lại phân theo khối lượng công việc với trọng số A : B : C = 2 : 3 : 5.',
  question:'Tổng ngân sách đội B nhận được là bao nhiêu triệu đồng?',answer:56,unit:'triệu đồng',precision:0,
  steps:['Ngân sách tối thiểu: 3 × 20 = 60 triệu. Phần còn lại: 180 − 60 = 120 triệu.','Đội B nhận thêm: 120 × 3/(2 + 3 + 5) = 36 triệu.','Tổng của B: 20 + 36 = 56 triệu. Kiểm tra: A = 44, C = 80; tổng = 180.'],
  conclusion:'Tổng ngân sách A : B : C có còn là 2 : 3 : 5 không?',
  choices:['Có, vì trọng số không đổi.','Không, tỷ lệ này chỉ áp dụng cho phần ngân sách còn lại.','Không thể kiểm tra nếu thiếu số nhân viên.'],correctChoice:1,
  limitation:'Quy tắc phân bổ là một lựa chọn quản trị. Đúng tỷ lệ chưa chứng minh ngân sách được sử dụng hiệu quả.'
 },
 {
  reasoning:'Đổi tỷ lệ về hệ số trước khi nối nhiều bước. Với chuyển đổi, số đơn bằng lượt truy cập nhân tỷ lệ chuyển đổi; thay đổi số đơn phụ thuộc đồng thời cả hai yếu tố.',
  pitfall:'Tăng tỷ lệ chuyển đổi không đảm bảo tăng số đơn. Cần phân biệt thay đổi theo điểm phần trăm, thay đổi tương đối của tỷ lệ và thay đổi đầu ra.',
  title:'Tỷ lệ tốt hơn, đầu ra có tốt hơn?',
  scenario:'Kỳ trước có 50.000 lượt truy cập và tỷ lệ chuyển đổi 4%. Kỳ này lượt truy cập giảm 20%, còn tỷ lệ chuyển đổi tăng lên 4,5%. Mỗi lượt phát sinh tối đa một đơn, cách ghi nhận không đổi.',
  question:'Số đơn kỳ này thay đổi bao nhiêu phần trăm so với kỳ trước? Dùng số âm nếu giảm.',answer:-10,unit:'%',precision:0,
  steps:['Kỳ trước: 50.000 × 0,04 = 2.000 đơn.','Kỳ này: 50.000 × 0,8 × 0,045 = 1.800 đơn.','Thay đổi số đơn: (1.800/2.000 − 1) × 100 = −10%. Tỷ lệ chuyển đổi tăng 0,5 điểm phần trăm, tương đương 12,5%.'],
  conclusion:'Kết luận nào được dữ liệu trực tiếp hỗ trợ?',
  choices:['Chiến dịch đã làm số đơn tăng vì chuyển đổi tăng.','Số đơn giảm 7,5% vì lấy −20% + 12,5%.','Số đơn giảm 10% dù tỷ lệ chuyển đổi tăng.'],correctChoice:2,
  limitation:'Chưa thể quy thay đổi cho chiến dịch nếu chưa xét nguồn truy cập, mùa vụ và cách phân nhóm người dùng.'
 },
 {
  reasoning:'Muốn gộp trung bình, hãy khôi phục tổng từ trung bình × số quan sát. Muốn tách tác động cơ cấu, giữ trọng số của một kỳ cố định rồi so sánh mức bình quân theo cùng trọng số.',
  pitfall:'Bình quân chung có thể tăng dù giá trong từng nhóm không đổi. Đó có thể là thay đổi cơ cấu bán hàng, không phải tăng giá hay cải thiện từng nhóm.',
  title:'Tách tác động cơ cấu khỏi giá bán',
  scenario:'Kỳ trước bán 80 sản phẩm phổ thông giá 100 nghìn và 20 sản phẩm cao cấp giá 300 nghìn. Kỳ này bán 50 sản phẩm mỗi loại; giá từng loại không đổi. Không có hoàn trả hoặc giảm giá.',
  question:'Giá bán bình quân chung tăng bao nhiêu nghìn đồng/sản phẩm?',answer:60,unit:'nghìn đồng/sản phẩm',precision:0,
  steps:['Bình quân cũ: (80 × 100 + 20 × 300)/100 = 140 nghìn.','Bình quân mới: (50 × 100 + 50 × 300)/100 = 200 nghìn.','Chênh lệch: 200 − 140 = 60 nghìn. Giữ trọng số cũ thì bình quân kỳ mới vẫn là 140 nghìn.'],
  conclusion:'Yếu tố nào giải thích mức tăng bình quân trong bài?',
  choices:['Giá từng sản phẩm đã tăng.','Tỷ trọng sản phẩm cao cấp tăng, còn giá từng loại không đổi.','Số loại sản phẩm tăng.'],correctChoice:1,
  limitation:'Trong dữ liệu thật, giá và cơ cấu có thể cùng đổi. Cần nêu rõ trọng số tham chiếu khi phân rã ảnh hưởng.'
 },
 {
  reasoning:'Tỷ trọng phải dùng cùng phạm vi và các nhóm không trùng nhau. Để so sánh hai kỳ, đặt tỷ trọng bên cạnh giá trị tuyệt đối và tốc độ tăng của tổng.',
  pitfall:'Tỷ trọng giảm không đồng nghĩa doanh thu giảm. Cộng tỷ trọng từ những mẫu số khác nhau hoặc những nhóm trùng khách hàng sẽ tạo tổng vô nghĩa.',
  title:'Kênh tăng trưởng nhưng mất tỷ trọng',
  scenario:'Kỳ trước kênh A đạt 120 triệu, B đạt 80 triệu. Kỳ này A đạt 150 triệu, B đạt 150 triệu. Hai kênh không trùng doanh thu và bao phủ toàn bộ doanh thu công ty.',
  question:'Tỷ trọng của A thay đổi bao nhiêu điểm phần trăm? Dùng số âm nếu giảm.',answer:-10,unit:'điểm phần trăm',precision:0,
  steps:['Tỷ trọng cũ: 120/(120 + 80) × 100 = 60%.','Tỷ trọng mới: 150/(150 + 150) × 100 = 50%.','Thay đổi: 50 − 60 = −10 điểm phần trăm. Doanh thu A vẫn tăng 30/120 = 25%.'],
  conclusion:'Nhận định nào đúng?',choices:['A giảm 10% doanh thu.','A tăng doanh thu nhưng tăng chậm hơn toàn công ty.','B chắc chắn có lợi nhuận cao hơn A.'],correctChoice:1,
  limitation:'Cơ cấu doanh thu chưa cho biết cơ cấu lợi nhuận. Cần thêm chi phí theo kênh để đánh giá hiệu quả.'
 },
 {
  reasoning:'Tăng trưởng qua nhiều kỳ là tích các hệ số. CAGR dùng số khoảng thời gian, không phải số nhãn năm. Với chuỗi có kỳ gốc bằng 0 hoặc âm, công thức tăng trưởng thông thường có thể không xác định hoặc gây hiểu sai.',
  pitfall:'Trung bình cộng của các tỷ lệ không tái tạo giá trị cuối. CAGR chỉ mô tả hai đầu kỳ nên che khuất mức giảm sâu và biến động ở giữa.',
  title:'Phục hồi sau một năm giảm sâu',
  scenario:'Doanh thu cuối năm 2023 là 200 triệu, năm 2024 là 150 triệu và năm 2025 là 242 triệu. Tính tốc độ tăng đều tương đương trong hai khoảng năm từ cuối 2023 đến cuối 2025.',
  question:'CAGR của giai đoạn là bao nhiêu phần trăm/năm?',answer:10,unit:'%/năm',precision:0,
  steps:['Tăng trưởng 2024: 150/200 − 1 = −25%. Tăng trưởng 2025: 242/150 − 1 ≈ 61,33%.','Hệ số chung: 0,75 × (242/150) = 1,21.','CAGR: [(242/200)^(1/2) − 1] × 100 = 10%/năm.'],
  conclusion:'CAGR 10%/năm cho phép nói điều gì?',choices:['Mỗi năm thực tế đều tăng 10%.','Trung bình cộng hai tốc độ năm bằng 10%.','Tăng đều 10% trong hai năm sẽ đưa 200 lên 242 triệu.'],correctChoice:2,
  limitation:'Hai chuỗi có cùng CAGR có thể có mức biến động rất khác nhau. Khi báo cáo cần kèm chuỗi theo năm và số kỳ.'
 },
 {
  reasoning:'Tham số chuẩn hóa phải được cố định theo tập tham chiếu. Với mô hình dự báo, ước lượng min, max, trung bình và độ lệch chuẩn từ tập huấn luyện rồi áp dụng sang dữ liệu mới.',
  pitfall:'Min-Max không bảo đảm dữ liệu mới luôn nằm trong [0,1]. Tính lại tham số bằng cả dữ liệu tương lai sẽ làm thay đổi thang đo và có thể gây rò rỉ dữ liệu.',
  title:'Dữ liệu mới vượt miền tham chiếu',
  scenario:'Một mô hình dùng Min-Max với min = 20 và max = 100, tính từ tập huấn luyện. Khi vận hành xuất hiện giá trị mới x = 120. Giữ nguyên tham số và không cắt ngưỡng.',
  question:'Giá trị chuẩn hóa của quan sát mới là bao nhiêu?',answer:1.25,unit:'',precision:2,
  steps:['Khoảng tham chiếu: 100 − 20 = 80.','Giá trị chuẩn hóa: (120 − 20)/80 = 1,25.','Giá trị vượt 1 vì x cao hơn max tham chiếu; công thức vẫn được áp dụng đúng.'],
  conclusion:'Cách xử lý nào phù hợp với quy tắc đã cho?',choices:['Giữ 1,25 và kiểm tra dữ liệu cùng sự thay đổi phân phối.','Tự động đổi max thành 120 cho riêng bản ghi này.','Loại bản ghi vì mọi giá trị trên 1 đều là lỗi.'],correctChoice:0,
  limitation:'Cắt ngưỡng hoặc huấn luyện lại cần một chính sách riêng. Chuẩn hóa không tự xử lý ngoại lệ và không biến dữ liệu thành phân phối chuẩn.'
 },
 {
  reasoning:'Đặt ẩn, viết quan hệ nghiệp vụ rồi giải phương trình. Với mục tiêu lợi nhuận, tách chi phí biến đổi theo số lượng khỏi chi phí cố định; kiểm tra nghiệm bằng cách thay lại.',
  pitfall:'Biên lợi nhuận tính trên doanh thu khác tỷ lệ lãi trên giá vốn. Nhầm hai mẫu số sẽ dẫn đến giá bán hoặc sản lượng mục tiêu sai.',
  title:'Tính ngược sản lượng để đạt biên lợi nhuận',
  scenario:'Giá bán 200 nghìn/sản phẩm, chi phí biến đổi 120 nghìn/sản phẩm và chi phí cố định 12.000 nghìn trong kỳ. Mục tiêu lợi nhuận bằng 20% doanh thu. Giả định bán hết sản lượng, giá và chi phí đơn vị không đổi.',
  question:'Cần bán bao nhiêu sản phẩm để đạt đúng biên lợi nhuận mục tiêu?',answer:300,unit:'sản phẩm',precision:0,
  steps:['Gọi q là số sản phẩm: lợi nhuận = (200 − 120)q − 12.000.','Mục tiêu: 80q − 12.000 = 0,2 × 200q, nên 40q = 12.000.','q = 300. Kiểm tra: doanh thu 60.000, lợi nhuận 12.000 nghìn, biên = 20%.'],
  conclusion:'Vì sao không chỉ lấy 12.000/(200 − 120) = 150 sản phẩm?',choices:['Vì 150 là điểm hòa vốn, chưa đạt biên lợi nhuận 20%.','Vì phải lấy chi phí cố định chia giá bán.','Vì chi phí cố định tăng theo từng sản phẩm.'],correctChoice:0,
  limitation:'Nếu có giới hạn công suất, chiết khấu theo sản lượng hoặc chi phí cố định tăng theo bậc, cần giải lại theo từng phạm vi.'
 },
 {
  reasoning:'Đầu ra hữu ích phụ thuộc đồng thời thời gian chạy, tốc độ và chất lượng. Khi so năng suất, quy đổi nguồn lực về cùng đơn vị như giờ công; tách sản phẩm đạt chuẩn khỏi tổng sản phẩm.',
  pitfall:'Tỷ lệ chạy máy cao chưa đảm bảo đầu ra tốt cao. Dùng giờ của cả nhóm thay cho tổng giờ công cũng làm sai so sánh năng suất giữa nhóm khác quy mô.',
  title:'Công suất sử dụng và đầu ra đạt chuẩn',
  scenario:'Một ca có 8 giờ kế hoạch, máy dừng 1 giờ. Khi chạy, tốc độ thực tế 80 sản phẩm/giờ; tốc độ lý tưởng 100 sản phẩm/giờ. Có 5% sản phẩm làm ra không đạt chuẩn, không được tính lại sau sửa chữa.',
  question:'Sản phẩm đạt chuẩn bằng bao nhiêu phần trăm công suất lý tưởng của cả ca?',answer:66.5,unit:'%',precision:1,
  steps:['Công suất lý tưởng cả ca: 8 × 100 = 800 sản phẩm.','Sản lượng thực tế: (8 − 1) × 80 = 560; đạt chuẩn: 560 × 0,95 = 532.','Tỷ lệ: 532/800 × 100 = 66,5%, cũng bằng 0,875 × 0,8 × 0,95 × 100.'],
  conclusion:'Nếu chỉ báo cáo 87,5% thời gian chạy thì thiếu điều gì?',choices:['Không thiếu vì thời gian chạy bằng hiệu quả tổng thể.','Chưa phản ánh tổn thất do tốc độ và chất lượng.','Chỉ thiếu số nhân viên bán hàng.'],correctChoice:1,
  limitation:'Ba hệ số phải được định nghĩa nhất quán, tránh tính trùng tổn thất. Công suất lý tưởng cần là mốc có căn cứ.'
 },
 {
  reasoning:'Chỉ số theo lượt, theo khách và theo thời gian phơi nhiễm trả lời các câu hỏi khác nhau. Khi gộp tần suất, cộng số sự kiện và tổng mức phơi nhiễm rồi mới quy đổi thang đo.',
  pitfall:'Một khách có thể tạo nhiều sự kiện; tần suất sự kiện không phải xác suất khách có ít nhất một sự kiện. Không lấy trung bình các rate khi mẫu số khác nhau.',
  title:'Gộp tần suất theo giờ vận hành',
  scenario:'Nhà máy A ghi nhận 6 sự cố trong 2.000 giờ máy, B ghi nhận 9 sự cố trong 1.000 giờ máy. Sự cố được ghi nhận theo cùng định nghĩa; tổng giờ máy là tổng thời gian vận hành của các máy.',
  question:'Tần suất sự cố chung trên 1.000 giờ máy là bao nhiêu?',answer:5,unit:'sự cố/1.000 giờ máy',precision:0,
  steps:['A: 6/2.000 × 1.000 = 3; B: 9/1.000 × 1.000 = 9.','Gộp tử số và mẫu số: (6 + 9)/(2.000 + 1.000) × 1.000 = 5.','Trung bình đơn giản (3 + 9)/2 = 6 sai vì hai nhà máy có thời gian vận hành khác nhau.'],
  conclusion:'Tần suất 5 sự cố/1.000 giờ có nghĩa là gì?',choices:['5% máy chắc chắn gặp sự cố.','Mỗi máy gặp đúng 5 sự cố sau 1.000 giờ.','Bình quân ghi nhận 5 sự kiện trên 1.000 giờ máy trong tập quan sát.'],correctChoice:2,
  limitation:'Cần xem loại máy, tuổi máy và mức tải trước khi so hiệu quả vận hành. Rate chưa điều chỉnh khác biệt cơ cấu.'
 },
 {
  reasoning:'Phân rã chênh lệch phải cộng lại đúng mức thay đổi tổng. Với doanh thu = giá × lượng, có thể dùng cầu nối: ảnh hưởng lượng ở giá cũ, rồi ảnh hưởng giá ở lượng mới. Cần ghi rõ thứ tự vì phần tương tác được phân bổ theo thứ tự đó.',
  pitfall:'Lấy thay đổi giá nhân lượng cũ và thay đổi lượng nhân giá cũ sẽ bỏ sót phần tương tác. Đóng góp vào tăng trưởng cũng có thể âm hoặc lớn hơn 100%.',
  title:'Cầu nối doanh thu theo giá và lượng',
  scenario:'Kỳ trước bán 100 sản phẩm giá 200 nghìn/sản phẩm. Kỳ này bán 120 sản phẩm giá 180 nghìn/sản phẩm. Phân rã theo quy ước: thay đổi lượng trước ở giá cũ, sau đó thay đổi giá ở lượng mới.',
  question:'Ảnh hưởng của thay đổi giá đến doanh thu là bao nhiêu nghìn đồng? Dùng số âm nếu giảm.',answer:-2400,unit:'nghìn đồng',precision:0,
  steps:['Doanh thu tăng: 120 × 180 − 100 × 200 = 1.600 nghìn.','Ảnh hưởng lượng: (120 − 100) × 200 = +4.000 nghìn.','Ảnh hưởng giá: (180 − 200) × 120 = −2.400 nghìn. Kiểm tra: 4.000 − 2.400 = 1.600.'],
  conclusion:'Vì sao đóng góp của lượng vào mức tăng chung là 250%?',choices:['Vì tính sai, đóng góp không thể vượt 100%.','Vì giá giảm bù trừ một phần mức tăng do lượng.','Vì lượng đã tăng 250%.'],correctChoice:1,
  limitation:'Đây là phân rã số học theo quy ước, chưa chứng minh hạ giá gây tăng lượng. Đổi thứ tự sẽ đổi phân bổ phần tương tác.'
 },
 {
  reasoning:'So sánh tỷ lệ chung có thể bị đảo chiều bởi cơ cấu nhóm. Hãy so trong từng nhóm tương đồng, rồi chuẩn hóa về cùng trọng số để tách khác biệt cơ cấu khỏi khác biệt tỷ lệ.',
  pitfall:'Một đơn vị có thể có tỷ lệ chung thấp hơn dù tỷ lệ trong từng nhóm cao hơn. Kết luận từ số tổng có thể sai nếu độ khó hoặc cơ cấu đầu vào khác nhau.',
  title:'Nghịch lý khi gộp tỷ lệ hoàn thành',
  scenario:'Trung tâm A: lớp cơ bản 90/100 người hoàn thành, lớp nâng cao 30/50. Trung tâm B: lớp cơ bản 19/20, lớp nâng cao 65/100. Chuẩn hóa cả hai trung tâm về cơ cấu 50% học viên cơ bản và 50% nâng cao.',
  question:'Tỷ lệ hoàn thành chuẩn hóa của B cao hơn A bao nhiêu điểm phần trăm?',answer:5,unit:'điểm phần trăm',precision:0,
  steps:['Tỷ lệ chung thô: A = 120/150 = 80%; B = 84/120 = 70%.','Trong từng lớp: A = 90% và 60%; B = 95% và 65%. B cao hơn ở cả hai lớp.','Cùng trọng số 50/50: A = 75%; B = 80%. Chênh lệch chuẩn hóa: 80 − 75 = 5 điểm phần trăm.'],
  conclusion:'Nhận định nào phù hợp nhất?',choices:['A chắc chắn dạy tốt hơn vì tỷ lệ chung cao hơn.','B chắc chắn dạy tốt hơn vì tỷ lệ chuẩn hóa cao hơn.','Cơ cấu lớp làm đảo chiều so sánh chung; chưa đủ bằng chứng kết luận chất lượng giảng dạy.'],correctChoice:2,
  limitation:'Chuẩn hóa xử lý khác biệt cơ cấu đã quan sát, chưa loại bỏ mọi khác biệt đầu vào. Cần thêm thông tin về tuyển sinh, tiêu chuẩn hoàn thành và mức bất định.'
 },
]
