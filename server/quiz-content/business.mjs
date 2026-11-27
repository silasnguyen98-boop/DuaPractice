import { chart, items, num, q, rates, set, table, variants } from './helpers.mjs'

const metricSet = (id, title, level, description, writers) => set(id, title, level, description, variants(...writers))
const measure = (prompt, rows, answer, alternatives, explanation, percent = false) => (percent ? rates : num)(
  prompt, answer, alternatives, explanation, (Object.keys(rows).length ? table(['Chỉ số', 'Giá trị'], Object.entries(rows)) : undefined),
)
const ratio = (prompt, rows, answer, alternatives, explanation) => measure(prompt, rows, answer, alternatives, explanation, true)

export const businessSets = [
metricSet('biz-sales','Sales Metrics','Cơ bản','Doanh thu thuần, AOV và tốc độ tăng trưởng.',[
i => measure('Doanh thu thuần trước thuế là bao nhiêu triệu?', {'Bán trước giảm giá':140+i*20,'Giảm giá':10,'Hoàn tiền':5},125+i*20,[130+i*20,135+i*20,140+i*20],'Doanh thu thuần trừ cả giảm giá và hoàn tiền.'),
i => measure('AOV trên các đơn đã thanh toán là bao nhiêu nghìn?', {'Doanh thu từ đơn đã thanh toán':60000+i*20000,'Đơn đã thanh toán':200,'Đơn đang chờ':40},300+i*100,[250+i*250/3,200+i*100,340+i*100].map(Math.round),'Chia doanh thu tương ứng cho số đơn đã thanh toán.'),
i => ratio('Doanh thu tăng bao nhiêu so với tháng trước?', {'Tháng trước':80+i*40,'Tháng này':100+i*50},25,[20,33.33,125],'Mẫu số của tăng trưởng là kỳ gốc.'),
i => ratio('Cửa hàng hoàn thành bao nhiêu phần trăm chỉ tiêu?', {'Mục tiêu':200+i*50,'Thực tế':180+i*45},90,[10,111.11,80],'Lấy thực tế chia mục tiêu.'),
i => q('Doanh thu '+['chi nhánh ven sông','chi nhánh trung tâm'][i]+' đứng yên, số đơn giảm 20%. Với cùng cách tính, AOV thay đổi thế nào?', 'Tăng 25%', ['Tăng 20%','Giảm 20%','Không đổi'], 'Cùng doanh thu chia cho 80% số đơn cũ nên AOV gấp 1,25 lần.')
]),
metricSet('biz-marketing','Marketing Metrics','Trung bình','CTR, CPC, CPA và ROAS theo mục tiêu chiến dịch.',[
i => ratio('CTR chiến dịch là bao nhiêu?', {'Hiển thị':20000*(i+1),'Nhấp':600*(i+1),'Mua':60*(i+1)},3,[0.3,10,30],'CTR là lượt nhấp chia lượt hiển thị.'),
i => measure('CPC trung bình là bao nhiêu đồng?', {'Chi phí':1200000+i*400000,'Lượt nhấp':400,'Đơn':20},3000+i*1000,[60000+i*20000,400,2400+i*800],'CPC dùng lượt nhấp làm mẫu số.'),
i => measure('CPA mua hàng là bao nhiêu nghìn đồng?', {'Chi phí (nghìn)':1800+i*600,'Lượt nhấp':600,'Lượt mua':30},60+i*20,[3+i,30,45+i*20],'CPA mua hàng lấy chi phí chia số lượt mua được ghi nhận.'),
i => measure('ROAS của quảng cáo là bao nhiêu lần?', {'Doanh thu quy gán':48+i*12,'Chi phí quảng cáo':12,'Giá vốn':18},4+i,[3+i,2+i,5+i],'ROAS dùng doanh thu quy gán chia chi phí quảng cáo, chưa trừ giá vốn.'),
i => q('Chiến dịch '+['A','B'][i]+' có CTR cao hơn nhưng tỷ lệ mua sau nhấp chỉ bằng một nửa. Muốn chọn kênh tiết kiệm cho mục tiêu mua, so gì?', 'CPA mua hàng với cùng quy tắc quy gán', ['CTR của hai kênh','Số lượt hiển thị mỗi kênh','CPC mà không xem chuyển đổi'], 'Chi phí trên một hành động mua phù hợp trực tiếp với mục tiêu.')
]),
metricSet('biz-finance','Financial Metrics','Trung bình','Lợi nhuận, margin và hiệu quả khoản đầu tư.',[
i => measure('Lợi nhuận gộp là bao nhiêu triệu?', {'Doanh thu thuần':200+i*40,'Giá vốn':120+i*24,'Chi phí quản lý':30},80+i*16,[50+i*16,120+i*24,170+i*40],'Lợi nhuận gộp lấy doanh thu thuần trừ giá vốn.'),
i => ratio('Biên lợi nhuận gộp bằng bao nhiêu?', {'Doanh thu thuần':100+i*50,'Giá vốn':70+i*35},30,[70,42.86,23.08],'Biên gộp là lợi nhuận gộp chia doanh thu thuần.'),
i => ratio('ROI nếu tính lãi ròng trên vốn đầu tư là bao nhiêu?', {'Vốn bỏ ra':80+i*40,'Tổng thu về':100+i*50},25,[20,80,125],'Lấy tổng thu trừ vốn, chia phần chênh cho vốn.'),
i => measure('Cần bán bao nhiêu đơn để hòa vốn nếu giá và chi phí không đổi?', {'Chi phí cố định (nghìn)':18000+i*6000,'Giá mỗi đơn (nghìn)':100,'Biến phí mỗi đơn (nghìn)':40},300+i*100,[180+i*60,450+i*150,600+i*200],'Chia định phí cho số dư đảm phí 60 nghìn mỗi đơn.'),
i => q('Biên gộp '+['xưởng A','cửa hàng B'][i]+' giữ nguyên, biên ròng giảm. Nên rà soát phần nào trước?', 'Chi phí vận hành, lãi vay và thuế so với doanh thu', ['Chỉ giá vốn trên doanh thu','Chỉ số lượng dùng để tính AOV','Chênh giữa đơn đặt và đơn giao'], 'Các khoản nằm sau lợi nhuận gộp có thể làm biên ròng giảm.')
]),
metricSet('biz-banking','Banking Metrics','Nâng cao','NIM, NPL, CASA và LDR theo mẫu số được định nghĩa.',[
i => ratio('Tính NIM cho cả năm theo tài sản sinh lãi bình quân.', {'Thu lãi':60+i*30,'Chi lãi':30+i*15,'Tài sản sinh lãi bình quân':1000+i*500},3,[6,30,4.5],'Thu nhập lãi thuần chia tài sản sinh lãi bình quân.'),
i => ratio('Tỷ lệ NPL trên dư nợ gộp bằng bao nhiêu?', {'Dư nợ gộp':800+i*400,'Nợ xấu':24+i*12,'Dự phòng đã trích':8+i*4},3,[2,1,33.33],'Tử số là nợ xấu, mẫu là dư nợ gộp theo yêu cầu.'),
i => ratio('CASA là phần tiền gửi không kỳ hạn trong tổng tiền gửi khách hàng. Tính CASA.', {'Không kỳ hạn':180+i*60,'Có kỳ hạn':420+i*140},30,[42.86,70,25],'Mẫu số gồm cả tiền gửi không kỳ hạn và có kỳ hạn.'),
i => ratio('Theo định nghĩa bài này, LDR = dư nợ cho vay khách hàng / tiền gửi khách hàng. Tính LDR.', {'Cho vay khách hàng':720+i*180,'Tiền gửi khách hàng':900+i*225,'Giấy tờ có giá':100+i*25},80,[72,125,90],'Chỉ dùng mẫu số tiền gửi khách hàng trong đề.'),
i => q('Tỷ lệ nợ xấu của '+['danh mục bán lẻ','danh mục doanh nghiệp'][i]+' giảm nhưng số tiền nợ xấu tăng. Hai điều này cùng xảy ra khi nào?', 'Tổng dư nợ tăng nhanh hơn nợ xấu', ['Tổng dư nợ giảm trong khi nợ xấu tăng','Tổng dư nợ tăng cùng tỷ lệ với nợ xấu','Tổng dư nợ không đổi'], 'Mẫu số tăng nhanh hơn có thể kéo tỷ lệ xuống dù tử số tăng.')
]),
metricSet('biz-ecommerce','E-commerce Metrics','Trung bình','Chuyển đổi, bỏ giỏ và chỉ số sau mua.',[
i => ratio('Tỷ lệ phiên có mua hàng bằng bao nhiêu?', {'Phiên truy cập':2000*(i+1),'Phiên có mua':100*(i+1),'Người dùng':1500*(i+1)},5,[6.67,10,20],'Tử và mẫu đều phải dùng đơn vị phiên.'),
i => ratio('Tỷ lệ bỏ giỏ theo các giỏ được tạo trong kỳ bằng bao nhiêu?', {'Giỏ được tạo':500*(i+1),'Giỏ đã mua':300*(i+1),'Phiên truy cập':2000*(i+1)},40,[60,10,66.67],'Giỏ bỏ là giỏ tạo trừ giỏ đã mua, chia cho giỏ tạo.'),
i => ratio('Tỷ lệ hoàn trên đơn đã giao bằng bao nhiêu?', {'Đặt':1000*(i+1),'Đã giao':800*(i+1),'Hoàn sau giao':40*(i+1)},5,[4,20,8],'Dùng quần thể đã giao làm mẫu phù hợp với định nghĩa.'),
i => measure('Doanh thu thuần trên mỗi phiên truy cập bằng bao nhiêu đồng?', {'Doanh thu thuần':25000000+i*5000000,'Phiên':5000,'Đơn':250},5000+i*1000,[100000+i*20000,2500+i*500,6000+i*2000],'Chia doanh thu thuần cho số phiên, không chia cho số đơn.'),
i => q('Ngày sale '+['giữa tháng','cuối tháng'][i]+' có nhiều người thêm giỏ hơn nhưng ít người mua hơn. Bước khoanh vùng trực tiếp nhất?', 'So các tỷ lệ từ giỏ tới thanh toán và thanh toán tới mua theo thiết bị', ['Chỉ so traffic từ quảng cáo','Chỉ tính giá trị giỏ hàng trung bình','Chỉ xem tỷ lệ hoàn sau giao'], 'Tách các bước sau khi thêm giỏ giúp xác định điểm rơi.')
]),
metricSet('biz-product','Product Metrics','Trung bình','DAU, MAU, stickiness và activation.',[
i => ratio('Stickiness theo DAU/MAU của ngày được báo cáo?', {'DAU':2400+i*600,'MAU':12000+i*3000},20,[25,16.67,50],'Tỷ lệ là người hoạt động ngày chia người hoạt động tháng.'),
i => measure('Có bao nhiêu người khác nhau hoạt động trong hai ngày?', {'Ngày 1':100+i*10,'Ngày 2':130+i*10,'Hoạt động cả hai':50},180+i*20,[230+i*20,130+i*10,50],'Tính hợp hai tập, trừ phần giao khỏi tổng.'),
i => ratio('Tỷ lệ activation trong 7 ngày của cohort đã đủ 7 ngày bằng bao nhiêu?', {'Đăng ký đủ thời gian quan sát':400+i*100,'Hoàn tất bước chính trong 7 ngày':120+i*30},30,[70,40,33.33],'Tính số đạt mốc trên cohort đã có đủ cửa sổ quan sát.'),
i => q('Sự kiện '+['mở App','mở trang chính'][i]+' có thể bắn nhiều lần mỗi ngày. Tính DAU của ngày cần gì?', 'Đếm user_id duy nhất đủ định nghĩa hoạt động trong ngày', ['Đếm tất cả sự kiện','Đếm session_id duy nhất','Trung bình số sự kiện trên mỗi phiên'], 'DAU đo người, một người chỉ đóng góp một lần trong ngày.'),
i => q('MAU tăng nhanh, DAU '+['đi ngang','tăng chậm hơn'][i]+'. Phát biểu nào có thể kiểm tra trực tiếp từ hai chỉ số?', 'DAU/MAU giảm, cần tách cohort để hiểu nguyên nhân', ['Retention của mọi cohort chắc chắn giảm','Mọi người dùng đều hoạt động ít đi','Doanh thu trên người dùng chắc chắn giảm'], 'Tỷ lệ giảm nếu mẫu tăng nhanh hơn tử; nguyên nhân cần thêm phân tích.')
]),
metricSet('biz-customer','Customer Metrics','Nâng cao','CAC, CLV, churn và sự khác biệt giữa số khách và doanh thu.',[
i => measure('CAC tăng thêm tính từ chi phí thu hút và khách mới trong kỳ là bao nhiêu nghìn?', {'Chi thu hút (nghìn)':24000+i*6000,'Khách mới':120+i*30,'Tổng khách hoạt động':800+i*200},200,[30,120,240],'CAC chia chi phí thu hút cho số khách mới phù hợp.'),
i => ratio('Tỷ lệ churn theo khách đầu kỳ là bao nhiêu?', {'Khách đầu kỳ':500*(i+1),'Khách đầu kỳ rời đi':35*(i+1),'Khách mới':80*(i+1)},7,[6.03,16,93],'Khách mới không thuộc tập khách đầu kỳ có thể rời trong định nghĩa này.'),
i => measure('Ước lượng CLV gộp theo biên lợi nhuận, bỏ qua chiết khấu, tính bằng nghìn.', {'Doanh thu mỗi tháng':500+i*100,'Biên gộp':'40%','Số tháng duy trì':10},2000+i*400,[5000+i*1000,200+i*40,1250+i*250],'Doanh thu tháng nhân biên gộp rồi nhân thời gian duy trì.'),
i => measure('CLV/CAC bằng bao nhiêu lần?', {'CLV đóng góp (nghìn)':900+i*300,'CAC (nghìn)':300},3+i,[2+i,4+i,1+i],'Chia CLV và CAC sau khi xác nhận cùng đơn vị tiền.'),
i => q('Churn theo khách '+['tháng 3','tháng 4'][i]+' thấp nhưng churn theo doanh thu cao. Tình huống nào phù hợp?', 'Ít khách rời, nhưng họ chiếm phần lớn doanh thu bị mất', ['Nhiều khách giá trị thấp rời đi và không mất doanh thu','Tỷ lệ hai loại churn luôn bằng nhau','Khách mới làm tăng số người đầu kỳ tự động'], 'Trọng số doanh thu mỗi khách khác nhau nên hai tỷ lệ có thể lệch.')
]),
metricSet('biz-hr','HR Metrics','Trung bình','Headcount, turnover, retention và cohort nhân sự.',[
i => measure('Headcount cuối kỳ là bao nhiêu?', {'Đầu kỳ':80+i*20,'Vào làm':14+i*2,'Nghỉ':9+i*2},85+i*20,[94+i*22,89+i*22,71+i*18],'Headcount đầu kỳ cộng gia nhập trừ nghỉ.'),
i => ratio('Turnover theo headcount bình quân đầu và cuối kỳ là bao nhiêu?', {'Đầu kỳ':90+i*45,'Cuối kỳ':110+i*55,'Nghỉ trong kỳ':10+i*5},10,[9.09,11.11,5],'Headcount bình quân là 100 hoặc 150, lấy số nghỉ chia mức bình quân.'),
i => ratio('Tỷ lệ giữ chân của cohort tuyển mới sau 90 ngày?', {'Nhân viên trong cohort':40+i*20,'Còn làm ở ngày 90':34+i*17},85,[15,70,80],'Mẫu số là nhóm khi bắt đầu, tử là người còn lại từ chính nhóm đó.'),
i => measure('Tính headcount theo người. Nhóm có 8 nhân viên toàn thời gian và '+[4,6][i]+' người làm nửa thời gian.',{},12+i*2,[8,10+i,16+i*4],'Headcount đếm con người, trong khi FTE quy đổi theo thời lượng.'),
i => q('So tỷ lệ nghỉ giữa '+['hai khối có quy mô 30 và 600','hai khối có quy mô 20 và 400'][i]+'. Chỉ số nào nên xem cùng phần trăm?', 'Số người nghỉ và số người trong mẫu của mỗi khối', ['Chỉ thứ hạng turnover','Chỉ số ghế trống cuối kỳ','Mức lương cao nhất'], 'Số tuyệt đối và mẫu số giúp đọc được độ lớn và độ biến động của tỷ lệ.')
]),
]

export const challengeSets = [
metricSet('data-detective-challenge','Data Detective','Nâng cao','Lần nguồn sai lệch và kiểm tra giả thuyết bất thường.',[
i => q('Kho mới nhập lại tệp và số đơn tăng, nhưng số mã đơn duy nhất đứng yên. Kiểm tra đầu tiên?', 'Đếm dòng trên mỗi mã và đối chiếu batch nhập lại', ['Kiểm tra tháng có ít ngày hơn','Thay chỉ số bằng tổng doanh thu','Lấy trung bình đơn của bảng khách'], 'Chênh giữa số dòng và khóa duy nhất là tín hiệu có thể trùng lần nạp.',table(['Kỳ','Dòng','Mã duy nhất'],[['Trước',600+i*200,600+i*200],['Sau',780+i*200,600+i*200]])),
i => q('Một chi nhánh bị tụt về 0 đúng sau '+['lần refresh lúc 8h','lần nhập Log lúc 12h'][i]+'. Làm gì trước khi nói nhu cầu giảm?', 'Đối chiếu độ mới, số dòng và log nguồn của chi nhánh', ['So ngay với giá đối thủ','Xóa điểm 0 khỏi mọi báo cáo','Đưa về bình quân các chi nhánh'], 'Mất dữ liệu có thể biểu hiện giống không có giao dịch.'),
i => q('Đơn hợp lệ tăng bình thường, nhưng AOV gấp 1000 lần sau '+['đổi đối tác giao dịch','đổi định dạng CSV'][i]+'. Kiểm tra gì?', 'Đơn vị của trường tiền và cách chuyển đổi lúc nhập', ['Tỷ lệ mã khách bỏ trống trước khi đổi','Số chi nhánh trong bảng lịch','Thứ tự màu theo nhóm hàng'], 'Hệ số 1000 thường gợi ý đồng và nghìn đồng bị trộn.'),
i => q('Múi giờ của '+['Web','App'][i]+' đổi từ giờ địa phương sang UTC, số phiên giảm ở ngày này và bù đúng ngày sau. Giả thuyết ưu tiên?', 'Lệch ranh giới ngày khi gom sự kiện', ['Một nhóm khách mới xuất hiện ngẫu nhiên','Khai trương chi nhánh mới','Các phiên đã bị xóa vĩnh viễn'], 'Kiểm tra cách quy đổi múi giờ trước khi gán ngày báo cáo.'),
i => q('Sau khi nối bảng voucher, doanh thu chỉ tăng ở các đơn có '+['hai mã ưu đãi','nhiều lần đổi mã'][i]+'. Điều gì giải thích được?', 'Nối một-nhiều làm lặp số tiền cấp đơn', ['Cột ngày đổi sang text làm giá gấp đôi','Chỉ những đơn này bị lọc mất hoàn toàn','Voucher đã luôn nằm ở cùng mức chi tiết đơn'], 'Đếm số dòng sau nối theo mã đơn, rồi đưa dữ liệu về đúng mức chi tiết.')
]),
metricSet('funnel-analysis','Funnel Analysis','Trung bình','Xác định điểm rơi dựa trên mẫu số từng bước.',[
i => rates('Tỷ lệ từ thêm giỏ đến bắt đầu thanh toán là bao nhiêu?',60,[30,72,40],'Chia bước thanh toán cho bước giỏ.',chart('Người dùng theo bước',[['Truy cập',1000*(i+1)],['Thêm giỏ',500*(i+1)],['Thanh toán',300*(i+1)],['Mua',180*(i+1)]])),
i => rates('Tỷ lệ chuyển đổi toàn phễu là bao nhiêu?',12,[60,40,30],'Chia số mua cho số vào phễu.',chart('Luồng mua hàng',[['Truy cập',500*(i+1)],['Thêm giỏ',200*(i+1)],['Mua',60*(i+1)]])),
i => q('Bước nào mất tỷ lệ cao nhất so với ngay trước nó?', 'Thanh toán → Mua',['Truy cập → Xem sản phẩm','Xem sản phẩm → Thêm giỏ','Thêm giỏ → Thanh toán'],'Tỷ lệ rơi lần lượt 20%, 25%, 25% và 50%.',chart('Lượng người tiếp tục',[['Truy cập',1000*(i+1)],['Xem sản phẩm',800*(i+1)],['Thêm giỏ',600*(i+1)],['Thanh toán',450*(i+1)],['Mua',225*(i+1)]])),
i => q('Đếm 300 sự kiện thêm giỏ và 180 sự kiện mua ở '+['App','Web'][i]+'. Muốn đo phễu người dùng, chỉnh thế nào?', 'Ghép các bước theo user, đúng thứ tự và trong cửa sổ đã chọn', ['Lấy 180/300 luôn là tỷ lệ người dùng','Chỉ xóa các lượt mua trùng và giữ mọi sự kiện giỏ','Sắp xếp tổng các sự kiện theo tên'], 'Một người có thể bắn nhiều sự kiện hoặc mua mà không qua bước trong cửa sổ.'),
i => q('Phễu của nhóm '+['Mobile','Desktop'][i]+' có nhiều lượt mua hơn lượt thanh toán. Việc nào giúp kiểm tra tính hợp lệ?', 'Xác minh thứ tự, đường tắt hợp lệ và sự kiện bị thiếu theo người', ['Ép lượt mua bằng lượt thanh toán','Cộng hai bước làm một nhóm','Chuyển trục phần trăm sang số tuyệt đối'], 'Nếu đây là phễu tuần tự, mẫu của bước sau phải là tập con của bước trước.')
]),
metricSet('cohort-retention','Cohort & Retention Analysis','Nâng cao','Đọc bảng cohort đúng tuổi và xử lý dữ liệu chưa đủ kỳ.',[
i => rates('Retention tháng 2 của cohort tháng '+[1,2][i]+' là bao nhiêu?',30,[50,60,70],'Mẫu số luôn là cỡ cohort ban đầu.',table(['Cohort','M0','M1','M2'],[['Tháng '+[1,2][i],200*(i+1),100*(i+1),60*(i+1)],['Tháng '+[2,3][i],300*(i+1),180*(i+1),'Chưa đủ kỳ']])),
i => rates('Retention M1 gộp trên hai cohort là bao nhiêu?',60,[50,55,70],'Cộng số còn lại rồi chia cho cỡ hai cohort cộng lại.',table(['Cohort','M0','M1'],[['A',100*(i+1),30*(i+1)],['B',300*(i+1),210*(i+1)]])),
i => q('Cohort '+['tháng này','tuần này'][i]+' chưa đủ điều kiện quan sát M2. Ô M2 nên hiển thị thế nào?', 'Chưa đủ kỳ hoặc để trống có chú giải', ['0% để dễ so','Sao chép M1 sang M2','Dùng 100% làm điểm đầu'], 'Chưa quan sát được không đồng nghĩa không ai quay lại.'),
i => q('So nhóm đăng ký '+['tháng 1 và tháng 2','tháng 3 và tháng 4'][i]+' để đánh giá giữ chân sau hai tháng. So những ô nào?', 'So M2 với M2 của hai nhóm đủ kỳ', ['So hai nhóm trong cùng tháng lịch bất kể tuổi','So M2 nhóm cũ với M1 nhóm mới','So M0 với M0'], 'Cùng tuổi cohort giữ thời gian tiếp xúc tương đương.'),
i => q('Retention đúng tháng N của cohort '+['A','B'][i]+' tăng từ M1 lên M2. Điều này có thể xảy ra không?', 'Có, người vắng M1 có thể quay lại M2', ['Không, mọi định nghĩa retention đều chỉ giảm','Có, chỉ khi mẫu số M2 lấy số còn lại M1','Chỉ có nếu cỡ M0 đổi'], 'Định nghĩa hoạt động đúng tháng cho phép quay lại sau một kỳ vắng.')
]),
metricSet('business-case-challenge','Business Case Challenge','Nâng cao','Ra quyết định từ kết quả, ràng buộc và bằng chứng.',[
i => q('Ngân sách chỉ đủ chạy một đề xuất. Muốn tối đa lợi nhuận tăng thêm, chọn phương án nào nếu bảng đã tính đủ chi phí phát sinh?', ['B','A'][i], [ ['A','Hai phương án bằng nhau','Chọn phương án có doanh thu trung bình cao hơn chưa nhìn chi phí'],['B','Hai phương án bằng nhau','Chọn phương án có doanh thu thấp hơn để giảm rủi ro'] ][i], 'So doanh thu tăng thêm trừ chi phí tăng thêm cho từng phương án.',table(['Phương án','Doanh thu tăng','Chi phí tăng'],[['A',100+i*20,85-i*10],['B',80,50]])),
i => q('Tổng tỷ lệ mua tăng nhưng tỷ lệ của từng kênh đều giảm. Giải thích nào khả dĩ?', 'Tỷ trọng phiên chuyển mạnh sang kênh có tỷ lệ mua cao hơn', ['Tổng luôn là trung bình không trọng số','Mọi mẫu đều bắt buộc dùng cùng kích thước','Mỗi kênh giảm thì tổng không thể tăng'], 'Tỷ trọng nhóm thay đổi có thể làm chỉ số tổng đổi chiều.',table(['Kênh','Tỷ lệ trước','Tỷ lệ sau','Tỷ trọng trước','Tỷ trọng sau'],[['Web','30%','29%','20%','80%'],['App','10%','9%','80%','20%']].map((r,j)=>i ? [j?'Cửa hàng':'Đặt trước',...r.slice(1)] : r))),
i => q('Đơn '+['giao lỗi','xử lý quá SLA'][i]+' tăng sau một bản cập nhật, nhưng nhà vận chuyển cũng vừa đổi chính sách. Bước nào củng cố nhận định về tác động bản cập nhật?', 'So nhóm có và chưa có bản cập nhật qua cùng kỳ, kiểm tra khác biệt tiếp xúc với chính sách', ['So đúng một ngày trước và sau rồi quy toàn bộ chênh cho bản cập nhật','Lấy tổng lỗi và bỏ qua ngày thay đổi','Giữ mọi nguồn, chỉ thay tên KPI'], 'Cần một so sánh có thể tách tác động khỏi thay đổi đồng thời.'),
i => q('Sếp muốn dừng vùng '+['Bắc','Nam'][i]+' vì biên gộp thấp. Kiểm tra nào quan trọng trước khi quyết định?', 'Ước lượng chi phí tránh được, phần đóng góp mất đi và ảnh hưởng tới vùng khác', ['So biên gộp với vùng cao nhất và dừng ngay','Dừng theo doanh thu tuyệt đối thấp nhất','Chỉ cộng chi phí cố định đã phân bổ'], 'Một phần chi phí phân bổ có thể vẫn tồn tại; quyết định dựa trên dòng tiền thay đổi.'),
i => q('Chỉ số '+['doanh thu','lượt mua'][i]+' đã tăng, nhưng ghi nhận một ngày còn thiếu tệp đối soát. Cách báo cáo nào phù hợp?', 'Nêu kết quả tạm thời, phạm vi thiếu và thời điểm kiểm tra lại', ['Khẳng định mức tăng chính xác theo báo cáo hiện tại','Điền ngày thiếu bằng 0 rồi công bố','Bỏ mốc thời gian để so nhiều tín hiệu khác'], 'Kết luận rõ mức chắc chắn giúp tránh biến số tạm thành quyết định cuối.')
]),
]
