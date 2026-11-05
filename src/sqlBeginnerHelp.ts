import type {SqlLesson} from './sqlLessons'
export const sqlTableHelp:Record<string,{label:string;row:string}>={
 Customers:{label:'Khách hàng',row:'Mỗi dòng là thông tin của một khách hàng.'},
 Orders:{label:'Đơn hàng',row:'Mỗi dòng là một đơn hàng. Một khách hàng có thể có nhiều đơn.'},
 Products:{label:'Sản phẩm',row:'Mỗi dòng là một sản phẩm, kèm giá bán và giá vốn.'},
 OrderItems:{label:'Chi tiết đơn hàng',row:'Mỗi dòng là một sản phẩm trong một đơn hàng. Một đơn có thể có nhiều dòng chi tiết.'},
 Regions:{label:'Khu vực',row:'Mỗi dòng là một khu vực bán hàng.'},
}
export const sqlColumnHelp:Record<string,string>={CustomerID:'Mã khách hàng',CustomerName:'Tên khách hàng',City:'Thành phố',Region:'Khu vực',Email:'Email',Phone:'Số điện thoại',SignupDate:'Ngày đăng ký',ProductID:'Mã sản phẩm',ProductName:'Tên sản phẩm',Category:'Danh mục sản phẩm',Price:'Giá bán (VNĐ)',Cost:'Giá vốn (VNĐ)',OrderID:'Mã đơn hàng',OrderDate:'Ngày đặt hàng',Revenue:'Doanh thu (VNĐ)',Status:'Trạng thái đơn',Discount:'Tỷ lệ giảm giá',ShippedDate:'Ngày giao hàng',Quantity:'Số lượng',UnitPrice:'Đơn giá (VNĐ)',RegionID:'Mã khu vực',RegionName:'Tên khu vực'}
const trackSteps:Record<string,string[]>={
 intro:['Đọc bảng dữ liệu: dòng là một bản ghi, cột là một thông tin.','Sửa câu SQL khởi đầu theo yêu cầu; bấm Chạy truy vấn để xem thay đổi.'],
 select:['Xác định bảng cần đọc sau FROM.','Chọn các cột cần trả về sau SELECT. Nếu đề yêu cầu đổi tên, dùng AS.'],
 where:['Bắt đầu bằng các cột và bảng được yêu cầu.','Dùng WHERE để chỉ giữ những dòng thỏa điều kiện. AND cần đúng cả hai điều kiện; OR chỉ cần đúng một điều kiện.'],
 'like-null':['Chọn các cột cần lấy từ bảng.','Dùng LIKE để tìm theo mẫu chữ, hoặc IS NULL / IS NOT NULL để kiểm tra dữ liệu thiếu. Chuỗi rỗng không phải NULL.'],
 order:['Chọn các cột đề yêu cầu.','Thêm ORDER BY: ASC là tăng dần, DESC là giảm dần. Nếu có nhiều tiêu chí, viết theo đúng thứ tự ưu tiên của đề.'],
 strings:['Chọn cột mã để biết kết quả thuộc dòng nào.','Áp dụng hàm xử lý chuỗi vào cột cần biến đổi, rồi đặt tên cột kết quả bằng AS theo đề.'],
 'numeric-date':['Xác định cột số hoặc ngày cần xử lý.','Dùng hàm theo yêu cầu, chú ý đơn vị và đặt tên cột kết quả. Ngày được viết theo năm-tháng-ngày.'],
 'case-null':['Xác định các trường hợp cần phân loại hoặc giá trị bị thiếu.','Dùng CASE WHEN cho từng trường hợp, hoặc hàm xử lý NULL nếu đề cần giá trị thay thế.'],
 aggregate:['Lọc những dòng cần tính trước nếu đề có điều kiện.','Dùng COUNT, SUM, AVG, MIN hoặc MAX để tính kết quả; đặt đúng tên cột bằng AS.'],
 'group-having':['Lọc và nối dữ liệu trước nếu đề yêu cầu.','Dùng GROUP BY để chia nhóm, tính kết quả mỗi nhóm bằng hàm tổng hợp. Dùng HAVING khi cần lọc sau khi tính theo nhóm.'],
 join:['Xác định cột mã dùng để nối hai bảng.','Chọn kiểu JOIN theo đề, viết điều kiện nối bằng ON và chỉ trả về các cột cần lấy.'],
 subquery:['Tách đề thành câu hỏi nhỏ: cần tính hoặc tìm danh sách nào trước?','Viết truy vấn con cho câu hỏi nhỏ, rồi dùng kết quả đó trong truy vấn chính.'],
 mixed:['Tách yêu cầu thành các bước: lấy bảng nào, nối ra sao, lọc gì, tính gì.','Làm lần lượt từng bước, chạy thử sau mỗi lần thêm điều kiện; sau cùng mới sắp xếp và giới hạn số dòng nếu cần.'],
}
export function sqlBeginnerSteps(lesson:SqlLesson){
 const start=trackSteps[lesson.track] ?? ['Đọc yêu cầu và xác định bảng cần dùng.','Viết truy vấn theo từng phần rồi chạy thử.']
 if(lesson.id==='sql-basic-select-01')return ['Đọc bảng Customers bên dưới: mỗi dòng là một khách hàng.','Dùng SELECT để chọn dữ liệu. Dấu * có nghĩa là lấy tất cả các cột.','Dùng FROM để chỉ bảng cần đọc: Customers. Kết thúc câu lệnh bằng dấu ;.']
 const guidance:[RegExp,string][]=[
  [/\bDISTINCT\b/i,'DISTINCT đứng ngay sau SELECT; nó loại các dòng kết quả trùng nhau, không xóa dữ liệu gốc.'],
  [/\bTOP\b/i,'Viết TOP n ngay sau SELECT để lấy tối đa n dòng; sắp xếp trước để xác định những dòng nào được lấy.'],
  [/\bLEFT\s*\(/i,'LEFT(cột, số_ký_tự) lấy đoạn đầu của chuỗi.'],
  [/\bRIGHT\s*\(/i,'RIGHT(cột, số_ký_tự) lấy đoạn cuối của chuỗi.'],
  [/\bSUBSTRING\s*\(/i,'SUBSTRING(cột, vị_trí_đầu, số_ký_tự) lấy một đoạn; vị trí đầu tiên là 1.'],
  [/\bREPLACE\s*\(/i,'REPLACE(cột, chữ_cũ, chữ_mới) thay chuỗi con trong mỗi giá trị.'],
  [/\bDATEADD\s*\(/i,'DATEADD(day/month/year, số_lượng, cột_ngày) cộng khoảng thời gian; số âm để trừ.'],
  [/\bDATEDIFF\s*\(/i,'DATEDIFF(day/month/year, ngày_đầu, ngày_cuối) đếm ranh giới lịch theo đơn vị được chọn.'],
  [/\bCOALESCE\s*\(|\bISNULL\s*\(/i,'COALESCE(cột, giá_trị_thay_thế) dùng giá trị thay thế khi cột là NULL; số 0 và chuỗi rỗng không tự biến thành NULL.'],
  [/\bNULLIF\s*\(/i,'NULLIF(a, b) trả NULL nếu hai giá trị bằng nhau. Với phép chia, NULLIF(mẫu_số, 0) tránh chia cho 0.'],
  [/\bCOUNT\s*\(/i,'COUNT(*) đếm mọi dòng; COUNT(cột) chỉ đếm giá trị không NULL. Chọn đúng kiểu đếm theo đề.'],
  [/\bSUM\s*\(/i,'SUM(cột_số) cộng các giá trị. Nếu đã JOIN chi tiết, kiểm tra mỗi đơn có bị lặp nhiều dòng trước khi cộng.'],
  [/\bAVG\s*\(/i,'AVG(cột_số) tính trung bình các giá trị không NULL; kết quả không có quan sát sẽ là NULL.'],
  [/\bNOT EXISTS\b/i,'NOT EXISTS giữ dòng ở truy vấn ngoài khi truy vấn con không tìm thấy dòng liên quan.'],
 ]
 const specific=guidance.filter(([pattern])=>pattern.test(lesson.answer)).map(([,text])=>text).slice(0,2)
 return ["Bảng dùng trong bài: "+(lesson.tables??[]).map(name=>(sqlTableHelp[name]?.label??name)+" ("+name+")").join(', ')+".",...start,...specific,'Đối chiếu tên cột và dữ liệu với bảng kết quả mong muốn, sau đó bấm “Kiểm tra bài”.']
}
export function sqlBeginnerInstruction(lesson:SqlLesson){return lesson.instruction.replace(/ Trả đúng tên và thứ tự cột như yêu cầu\./g,'').replace(/ Không yêu cầu thứ tự dòng\./g,'').replace(/ Giữ đúng thứ tự dòng đã nêu\./g,'')}
export function explainBasicSqlError(message:string){
 if(message.includes('no such table:'))return `Không tìm thấy bảng ${message.split('no such table:')[1].trim()}. Hãy dùng đúng tên bảng trong mục “Dữ liệu để làm bài”.`
 if(message.includes('no such column:'))return `Không tìm thấy cột ${message.split('no such column:')[1].trim()}. Kiểm tra tên cột; nếu bạn đang viết chữ như Paid, hãy đặt trong dấu nháy đơn: 'Paid'.`
 if(message.includes('syntax error'))return `Câu SQL chưa đúng cú pháp. Kiểm tra dấu phẩy giữa các cột, thứ tự các phần và dấu nháy. Chi tiết: ${message}`
 return message
}
