import type {SqlLesson} from './sqlLessons'
type Rule={syntax:string;meaning:string}
const focusedTips:Record<string,string>={
 'sql-basic-intro-01':'Câu SQL khởi đầu mới lấy cột CustomerID. Thay tên cột đó bằng dấu * để xem toàn bộ các cột của Customers.',
 'sql-basic-intro-02':'Giữ FROM Customers. Sau SELECT, thay CustomerID bằng tên cột chứa tên khách hàng.',
 'sql-basic-intro-03':'Sau SELECT, liệt kê cột tên khách hàng rồi cột thành phố. Dùng dấu phẩy để ngăn cách hai cột.',
 'sql-basic-intro-04':'Đọc bảng Products và chọn cột chứa tên sản phẩm. Bài này chỉ cần một cột trong kết quả.',
 'sql-basic-intro-05':'Chọn cột tên sản phẩm trước, cột giá bán sau. Bạn chỉ cần đọc giá hiện có, chưa cần tính toán.',
 'sql-basic-intro-06':'Giữ cột ProductID, thay cột danh mục bằng cột tên sản phẩm. Giữ nguyên bảng Products.',
 'sql-basic-intro-07':'Chọn cột City từ Customers. Đừng thêm DISTINCT vì đề muốn giữ cả các thành phố xuất hiện nhiều lần.',
 'sql-basic-intro-08':'Chọn cột mã sản phẩm trước rồi đến cột giá bán, từ bảng Products. Không cần thêm điều kiện lọc.',
 'sql-basic-order-01':'Xếp sản phẩm theo Price từ thấp đến cao. Nếu hai sản phẩm cùng giá, dùng ProductID tăng dần để xác định thứ tự.',
 'sql-basic-order-02':'Xếp Revenue từ cao xuống thấp. Với các đơn cùng doanh thu, xếp tiếp theo OrderID tăng dần.',
 'sql-basic-order-03':'Xếp theo City trước. Trong cùng thành phố, xếp tiếp theo CustomerName; nếu tên cũng giống nhau, dùng CustomerID. Cả ba cột đều tăng dần.',
 'sql-basic-order-04':'Ưu tiên OrderDate tăng dần. Các đơn cùng ngày được xếp theo Revenue giảm dần, rồi OrderID tăng dần nếu doanh thu cũng bằng nhau.',
 'sql-basic-order-05':'Tính Price - Cost và đặt tên là Profit. Sau đó xếp Profit giảm dần; dùng ProductID tăng dần khi lợi nhuận bằng nhau.',
 'sql-basic-order-07':'Xếp Price tăng dần, rồi ProductID tăng dần nếu cùng giá. Sau khi xác định thứ tự, chỉ lấy hai dòng đầu.',
 'sql-basic-order-08':'Lọc các đơn Paid trước. Xếp Revenue giảm dần, rồi OrderID tăng dần nếu cùng doanh thu; chỉ lấy ba dòng đầu.',
 'sql-basic-select-08':'Xếp Price từ cao xuống thấp, rồi ProductID tăng dần nếu cùng giá. Chỉ giữ năm dòng đầu trong thứ tự này.',
 'sql-basic-select-09':'Xếp OrderDate giảm dần để ngày mới nhất lên trước. Các đơn cùng ngày xếp theo OrderID giảm dần; chỉ giữ ba dòng đầu.',
 'sql-basic-strings-01':'Giữ CustomerID để nhận biết từng khách hàng. Ghép tên, dấu ngăn cách và thành phố thành cột Label; dấu ngăn cách phải là một phần chữ riêng.',
 'sql-basic-strings-02':'Lấy ba ký tự đầu của ProductName và đặt tên cột là Prefix. Kết quả vẫn cần ProductID để biết đoạn chữ thuộc sản phẩm nào.',
 'sql-basic-strings-03':'Lấy bốn ký tự cuối của Phone. Nếu số điện thoại đang thiếu, giữ nguyên NULL; không tự thay bằng chữ hoặc số khác.',
 'sql-basic-strings-04':'Bắt đầu từ ký tự thứ hai của CustomerName, lấy tiếp ba ký tự. Vị trí và số ký tự là hai đối số khác nhau.',
 'sql-basic-strings-05':'Bỏ khoảng trắng ở hai đầu CustomerName. Đừng xóa khoảng trắng ở giữa các từ trong tên.',
 'sql-basic-strings-06':'Thay dấu gạch nối trong CustomerName bằng một khoảng trắng. Dữ liệu tên ở bảng gốc vẫn được giữ nguyên.',
 'sql-basic-strings-07':'Chuyển Email thành chữ thường trong kết quả. Giữ CustomerID và đặt tên cột mới theo đúng đề.',
 'sql-basic-strings-08':'Chuyển Category thành chữ hoa trong kết quả. Giữ ProductID và đặt tên cột mới theo đúng đề.',
 'sql-basic-strings-09':'Làm sạch khoảng trắng ở hai đầu CustomerName trước, rồi mới đếm số ký tự của tên đã làm sạch.',
 'sql-basic-strings-10':'Ghép phần chữ ORD- với OrderID. Đặt phần chữ trong nháy đơn, còn tên cột OrderID để ngoài nháy.',
 'sql-basic-numeric-date-01':'Đổi Price từ đồng sang triệu đồng bằng cách chia cho 1000000.0, rồi làm tròn hai chữ số sau dấu thập phân. Dùng .0 để phép chia giữ phần lẻ.',
 'sql-basic-numeric-date-02':'Tính Price - Cost trước, rồi lấy trị tuyệt đối để kết quả không âm. Đặt tên cột kết quả là Gap.',
 'sql-basic-numeric-date-03':'Lấy phần năm trong OrderDate, không lấy cả ngày. Giữ OrderID để xác định năm đó thuộc đơn hàng nào.',
 'sql-basic-numeric-date-04':'Lấy phần tháng trong OrderDate. Kết quả của MONTH là số tháng, không phải tên tháng bằng chữ.',
 'sql-basic-numeric-date-05':'Cộng thêm bảy ngày vào OrderDate. Chọn đơn vị day trong DATEADD; không cộng trực tiếp số 7 vào chuỗi ngày.',
 'sql-basic-numeric-date-06':'Cộng thêm một tháng vào OrderDate, không phải 30 ngày. Nếu tháng mới không có ngày tương ứng, DATEADD dùng ngày cuối tháng đó.',
 'sql-basic-numeric-date-07':'Cộng thêm một năm vào SignupDate để tìm ngày kỷ niệm. Giữ CustomerID trong kết quả.',
 'sql-basic-numeric-date-08':'Lấy OrderDate làm ngày đầu và ShippedDate làm ngày cuối, chọn đơn vị day. Đổi chỗ hai ngày sẽ làm đổi dấu kết quả.',
 'sql-basic-numeric-date-09':'Đếm các mốc tháng từ OrderDate đến ngày 2026-04-01. Đây là số lần qua tháng mới, không phải số tháng tròn đã trôi qua.',
 'sql-basic-numeric-date-10':'Tính số ngày từ OrderDate đến ShippedDate, rồi dùng cùng phép tính trong WHERE để chỉ giữ kết quả lớn hơn 3.',

}
const definitions:Record<string,string>={
 CONCAT:'Ghép các phần chữ theo thứ tự trong ngoặc. Muốn có khoảng trắng hoặc dấu gạch nối, hãy thêm chúng như một phần chữ riêng.',
 LEFT:'Lấy một số ký tự ở đầu chuỗi. Đối số thứ hai là số ký tự muốn lấy.',
 RIGHT:'Lấy một số ký tự ở cuối chuỗi. Giá trị NULL vẫn là NULL nếu bạn không thay thế nó.',
 SUBSTRING:'Lấy một đoạn chữ: lần lượt truyền chuỗi, vị trí bắt đầu và số ký tự. Vị trí đầu tiên là 1.',
 REPLACE:'Thay một đoạn chữ bằng đoạn khác trong từng giá trị, không sửa dữ liệu gốc.',
 LENGTH:'Đếm số ký tự của chuỗi, có tính cả khoảng trắng. Nếu chỉ muốn đếm phần chữ đã làm sạch, dùng TRIM trước.',
 LEN:'Đếm số ký tự của chuỗi; các khoảng trắng ở cuối không được tính.',
 TRIM:'Bỏ khoảng trắng ở đầu và cuối chuỗi.',LTRIM:'Bỏ khoảng trắng ở đầu chuỗi.',RTRIM:'Bỏ khoảng trắng ở cuối chuỗi.',
 UPPER:'Chuyển chữ thành chữ hoa.',LOWER:'Chuyển chữ thành chữ thường.',
 ROUND:'Làm tròn số. Đối số thứ hai cho biết giữ bao nhiêu chữ số sau dấu thập phân.',ABS:'Lấy trị tuyệt đối: kết quả không âm.',
 YEAR:'Lấy phần năm từ một ngày.',MONTH:'Lấy phần tháng từ một ngày.',DAY:'Lấy phần ngày trong tháng.',
 DATEADD:'Cộng thêm một khoảng thời gian vào ngày. Chọn day, month hoặc year; dùng số âm nếu muốn trừ.',
 DATEDIFF:'Đếm số lần đi qua mốc ngày, tháng hoặc năm giữa hai thời điểm, tùy đơn vị đã chọn. Ví dụ 31/01 đến 01/02 đi qua một mốc tháng.',
 COUNT:'Đếm số dòng hoặc số giá trị. COUNT(*) đếm mọi dòng; COUNT(cột) chỉ đếm giá trị không NULL.',
 SUM:'Cộng các giá trị của một cột số. Giá trị NULL được bỏ qua; nếu không có giá trị để cộng, kết quả là NULL.',
 AVG:'Tính trung bình các giá trị không NULL. Giá trị bị thiếu không được tự tính thành 0.',MIN:'Lấy giá trị nhỏ nhất.',MAX:'Lấy giá trị lớn nhất.',
 COALESCE:'Lấy giá trị đầu tiên không phải NULL, xét từ trái sang phải. Có thể dùng để thay kết quả bị thiếu bằng 0 hoặc một giá trị khác.',
 ISNULL:'Nếu đối số đầu là NULL, dùng đối số thứ hai thay thế. Số 0 và chuỗi rỗng không phải NULL.',
 NULLIF:'Trả NULL khi hai đối số bằng nhau. Trong phép chia, NULLIF(mẫu_số, 0) giúp tránh chia cho 0.',
}
export function sqlBasicGuidance(lesson:SqlLesson){
 const sql=lesson.answer.toUpperCase(),rules:Rule[]=[]
 const add=(syntax:string,meaning:string)=>rules.push({syntax,meaning})
 if(['intro','select'].includes(lesson.track)){
  add('SELECT','Chọn các cột muốn xem. Dùng dấu phẩy giữa các cột; thứ tự viết cũng là thứ tự cột trong kết quả.')
  add('FROM','Chỉ ra bảng chứa dữ liệu bạn cần đọc.')
  if(/SELECT\s+\*/.test(sql))add('*','Đặt sau SELECT để lấy tất cả các cột của bảng.')
  if(/\bDISTINCT\b/.test(sql))add('DISTINCT','Đặt ngay sau SELECT để mỗi dòng kết quả giống nhau chỉ xuất hiện một lần. Bảng gốc không bị thay đổi.')
  if(/\bAS\b/.test(sql))add('AS','Đặt tên cho cột trong kết quả, không đổi tên cột của bảng gốc.')
 }
 if(['where','like-null'].includes(lesson.track)&&/\bWHERE\b/.test(sql))add('WHERE','Đặt sau FROM (và JOIN nếu có) để chỉ giữ những dòng thỏa điều kiện.')
 if(lesson.track==='where'){
  if(/\bAND\b/.test(sql)&&!/\bBETWEEN\b/.test(sql))add('AND','Giữ dòng khi tất cả điều kiện nối bằng AND đều đúng.')
  if(/\bOR\b/.test(sql))add('OR','Giữ dòng khi ít nhất một điều kiện nối bằng OR đúng. Dùng ngoặc nếu cần gom một nhóm điều kiện.')
  if(/\bBETWEEN\b/.test(sql))add('BETWEEN ... AND ...','Lọc trong một khoảng, có tính cả hai đầu mút.')
  if(/\bIN\s*\(/.test(sql))add('IN (...)','Kiểm tra giá trị có nằm trong danh sách đã cho hay không.')
  if(/\bNOT\b/.test(sql))add('NOT','Đảo ngược điều kiện theo sau nó. Hãy chú ý phạm vi của dấu ngoặc.')
  if(rules.length===1)add("'Paid'",'Giá trị chữ đặt trong dấu nháy đơn; số viết liền, không thêm dấu phân cách hàng nghìn.')
 }
 if(lesson.track==='like-null'){
  if(/\bLIKE\b/.test(sql))add('LIKE','So khớp theo mẫu chữ: % thay cho một chuỗi bất kỳ, _ thay cho đúng một ký tự.')
  if(/\bIS\s+NOT\s+NULL\b/.test(sql))add('IS NOT NULL','Giữ những dòng đã có giá trị ở cột đang kiểm tra.')
  else if(/\bIS\s+NULL\b/.test(sql))add('IS NULL','Tìm dữ liệu bị thiếu. Không dùng = NULL; chuỗi rỗng cũng không phải NULL.')
 }
 if(lesson.track==='order')add('ORDER BY','Sắp xếp sau khi lấy dữ liệu. ASC là tăng dần, DESC là giảm dần. Khi có nhiều cột, ưu tiên cột viết trước; chỉ xét cột tiếp theo khi bằng nhau.')
 if(lesson.track==='order'&&/\bLIMIT\b/.test(sql))add('LIMIT n','Đặt sau ORDER BY để lấy tối đa n dòng từ kết quả đã sắp xếp.')
 if(['strings','numeric-date','case-null','aggregate','group-having'].includes(lesson.track)){
  if(/\bCASE\b/.test(sql))add('CASE ... WHEN ... THEN ... ELSE ... END','Xét từng trường hợp từ trên xuống, lấy kết quả của trường hợp đúng đầu tiên. ELSE là kết quả khi không trường hợp nào đúng.')
  if(lesson.track==='group-having')add('GROUP BY','Gom những dòng có cùng giá trị ở các cột được liệt kê, rồi tính kết quả riêng cho từng nhóm.')
  for(const [name,meaning] of Object.entries(definitions))if(new RegExp('\\b'+name+'\\s*\\(').test(sql))add(name+'(...)',meaning)
  if(/\bHAVING\b/.test(sql))add('HAVING','Lọc nhóm sau khi đã tính tổng, đếm hoặc trung bình. WHERE dùng để lọc từng dòng trước khi tính.')
 }
 if(lesson.track==='join'){
  const type=sql.match(/\b(LEFT|RIGHT|FULL)(?:\s+OUTER)?\s+JOIN\b/)?.[1]
  if(type==='LEFT')add('LEFT JOIN','Giữ tất cả các dòng của bảng trước JOIN. Phần dữ liệu không tìm được ở bảng sau sẽ là NULL.')
  else if(type==='RIGHT')add('RIGHT JOIN','Giữ tất cả các dòng của bảng sau JOIN. Phần dữ liệu không tìm được ở bảng trước sẽ là NULL.')
  else if(type==='FULL')add('FULL JOIN','Giữ các dòng ở cả hai bảng, kể cả khi không tìm thấy dòng tương ứng ở bảng còn lại.')
  else add('INNER JOIN','Chỉ giữ những dòng tìm được dữ liệu tương ứng ở cả hai bảng.')
  add('ON','Viết điều kiện để hai dòng được ghép với nhau, thường là hai cột mã cùng ý nghĩa. Một dòng khớp nhiều dòng thì kết quả sẽ có nhiều dòng.')
  if(/\bIS NULL\b/.test(sql))add('WHERE ... IS NULL','Sau khi nối, dùng cột mã của bảng còn lại để tìm những dòng không có dữ liệu tương ứng.')
  if(/\bGROUP BY\b/.test(sql))add('GROUP BY','Sau khi ghép, gom theo đối tượng cần tính để mỗi đối tượng có một dòng kết quả.')
 }
 if(lesson.track==='subquery'){
  add('Truy vấn con','Là một câu SELECT nằm trong ngoặc. Tính kết quả nhỏ bên trong trước, rồi dùng kết quả đó trong câu SELECT bên ngoài.')
  if(/\bNOT EXISTS\b/.test(sql))add('NOT EXISTS (...)','Giữ dòng bên ngoài khi truy vấn con không tìm được dòng liên quan.')
  else if(/\bEXISTS\b/.test(sql))add('EXISTS (...)','Giữ dòng bên ngoài khi truy vấn con tìm được ít nhất một dòng liên quan.')
  else if(/\bIN\s*\(/.test(sql))add('IN (SELECT ...)','So sánh với danh sách giá trị do truy vấn con trả về. Truy vấn con ở đây chỉ nên trả một cột.')
  else if(/\bFROM\s*\(/.test(sql))add('FROM (SELECT ...)','Dùng kết quả của truy vấn con như một bảng tạm để tiếp tục lọc hoặc tính toán. Đặt bí danh cho bảng kết quả này để tham chiếu cột rõ ràng.')
  else add('(SELECT ...)','Nếu dùng kết quả để so sánh với một giá trị, truy vấn con phải trả đúng một giá trị, chẳng hạn một số trung bình.')
 }
 if(lesson.track==='mixed'){
  // Follow query construction order rather than repeating all earlier lessons.
  if(/\bJOIN\b/.test(sql))add('Ghép bảng','Xác định các bảng và cột mã nối chúng. Nếu đề yêu cầu giữ cả đối tượng chưa có giao dịch, cân nhắc LEFT JOIN.')
  if(/\bWHERE\b/.test(sql))add('Lọc dòng','Dùng WHERE để chọn đúng trạng thái, khoảng thời gian hoặc điều kiện trước khi tính.')
  if(/\bGROUP BY\b/.test(sql))add('Tính theo nhóm','Dùng GROUP BY theo đối tượng đề yêu cầu. Đặt tên cho cột tính toán bằng AS.')
  if(/\bHAVING\b/.test(sql))add('Lọc nhóm','Dùng HAVING cho điều kiện dựa trên tổng, số đếm hoặc trung bình vừa tính.')
  if(/\bORDER BY\b/.test(sql))add('Sắp xếp kết quả','Thêm ORDER BY ở cuối. Nếu đề chỉ lấy một số dòng, thêm LIMIT sau thứ tự sắp xếp đã yêu cầu.')
 }
 const tip=focusedTips[lesson.id]??lesson.hint.split('\n').filter(line=>!/^\s*--/.test(line)).join(' ').trim().replace(/hardcode/gi,'viết sẵn').replace(/Subquery/g,'Truy vấn con').replace(/subquery/g,'truy vấn con').replace(/Khóa phụ/g,'Tiêu chí sắp xếp tiếp theo').replace(/khóa phụ/g,'tiêu chí sắp xếp tiếp theo')
 return {tip,rules}
}
