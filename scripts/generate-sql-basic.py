"""Generate the replacement SQL Basic curriculum and deterministic fixtures."""
import copy,json,re
from pathlib import Path
tracks=[];lessons=[]
def format_sql(sql):
 # Protect SQL string literals while placing major clauses on their own lines.
 parts=re.split(r"('(?:''|[^'])*')",sql)
 for i in range(0,len(parts),2):
  parts[i]=re.sub(r'\b(GROUP BY|ORDER BY|FULL OUTER JOIN|LEFT OUTER JOIN|RIGHT OUTER JOIN|INNER JOIN|LEFT JOIN|RIGHT JOIN|FULL JOIN|JOIN|FROM|WHERE|HAVING)\b',r'\n\1',parts[i])
  parts[i]=re.sub(r'\b(WHEN|ELSE)\b',r'\n    \1',parts[i])
 sql=''.join(parts)
 out=[];depth=0;quoted=False;i=0
 while i<len(sql):
  c=sql[i];out.append(c)
  if c=="'":
   if quoted and i+1<len(sql) and sql[i+1]=="'": out.append(sql[i+1]);i+=1
   else: quoted=not quoted
  elif not quoted:
   if c=='(':depth+=1
   elif c==')':depth-=1
   elif c==',' and depth==0:out.append('\n       ')
  i+=1
 return ''.join(out).strip()

def group(id,title,desc): tracks.append(dict(id=id,title=title,description=desc))
def add(title,task,answer,hint,tables=None,ordered=False):
 t=tracks[-1]; n=1+sum(l['track']==t['id'] for l in lessons)
 lessons.append(dict(id=f"sql-basic-{t['id']}-{n:02}",number=str(len(lessons)+1).zfill(2),track=t['id'],title=title,concept=t['description'],instruction=task+' Trả đúng tên và thứ tự cột như yêu cầu.'+(' Giữ đúng thứ tự dòng đã nêu.' if ordered else ' Không yêu cầu thứ tự dòng.'),hint=hint,answer=format_sql(answer.rstrip(';'))+';',starter='-- '+title+'\n-- Viết truy vấn của bạn bên dưới\nSELECT 1;',ordered=ordered,tables=tables or ['Orders']))

group('select','SELECT & FROM','Chọn cột, DISTINCT, TOP và alias. TOP lấy số dòng đầu sau ORDER BY; thêm khóa phụ khi có đồng hạng.')
add('Danh sách khách hàng','Lấy toàn bộ cột từ Customers theo thứ tự của bảng.', 'SELECT * FROM Customers','SELECT * lấy mọi cột.',['Customers'])
add('Tên và thành phố','Lấy CustomerName, City từ Customers.','SELECT CustomerName, City FROM Customers','Liệt kê các cột sau SELECT.',['Customers'])
add('Danh sách đơn hàng','Lấy OrderID, CustomerID, Revenue từ Orders.','SELECT OrderID, CustomerID, Revenue FROM Orders','FROM chỉ rõ bảng dữ liệu.')
add('Các khu vực khác nhau','Lấy các giá trị Region phân biệt từ Customers, kể cả NULL.','SELECT DISTINCT Region FROM Customers','DISTINCT loại các dòng trùng trong kết quả.',['Customers'])
add('Các loại sản phẩm','Lấy Category phân biệt từ Products, kể cả NULL.','SELECT DISTINCT Category FROM Products','Chọn đúng một cột trước DISTINCT.',['Products'])
add('Đổi tên cột khách hàng','Lấy CustomerID AS id, CustomerName AS name.','SELECT CustomerID AS id, CustomerName AS name FROM Customers','AS đặt alias cho cột kết quả.',['Customers'])
add('Giá sản phẩm sau tăng','Lấy ProductID và Price*1.1 AS NewPrice từ Products.','SELECT ProductID, Price*1.1 AS NewPrice FROM Products','Biểu thức số học có thể nằm trong SELECT.',['Products'])
add('Năm sản phẩm đắt nhất','Lấy ProductID, ProductName, Price của tối đa 5 sản phẩm; Price giảm rồi ProductID tăng.','SELECT TOP 5 ProductID, ProductName, Price FROM Products ORDER BY Price DESC, ProductID ASC','Dùng TOP 5, ORDER BY Price DESC và khóa phụ ProductID.',['Products'],True)
add('Ba đơn hàng mới nhất','Lấy tối đa 3 dòng OrderID, OrderDate, Revenue; OrderDate giảm, OrderID giảm khi cùng ngày.','SELECT TOP (3) OrderID, OrderDate, Revenue FROM Orders ORDER BY OrderDate DESC, OrderID DESC','TOP (3) cũng được hỗ trợ.',ordered=True)
add('Alias cho bảng','Dùng alias c để lấy CustomerID AS id, Email AS email từ Customers.','SELECT c.CustomerID AS id, c.Email AS email FROM Customers c','Alias bảng giúp phân biệt tên cột khi JOIN.',['Customers'])

group('where','WHERE & Operators','So sánh, AND, OR, NOT, IN và BETWEEN. BETWEEN bao gồm hai đầu; NULL không so sánh bằng toán tử =.')
add('Đơn trên một triệu','Lấy OrderID, Revenue với Revenue > 1000000.','SELECT OrderID, Revenue FROM Orders WHERE Revenue > 1000000','Ngưỡng là VND, không phải triệu VND.')
add('Đơn đã thanh toán','Lấy OrderID, Status của đơn Status = Paid.','SELECT OrderID, Status FROM Orders WHERE Status = \'Paid\'','Giá trị chuỗi đặt trong nháy đơn.')
add('Đơn Paid có giá trị cao','Lấy OrderID, Revenue của đơn Paid và Revenue >= 2000000.','SELECT OrderID, Revenue FROM Orders WHERE Status=\'Paid\' AND Revenue>=2000000','AND yêu cầu cả hai điều kiện.')
add('Khách ở hai thành phố','Lấy CustomerID, City ở Ha Noi hoặc Ho Chi Minh.','SELECT CustomerID, City FROM Customers WHERE City=\'Ha Noi\' OR City=\'Ho Chi Minh\'','Dùng OR giữa hai so sánh.',['Customers'])
add('Loại đơn đã hủy','Lấy OrderID, Status có Status khác Cancelled, không lấy NULL.','SELECT OrderID, Status FROM Orders WHERE Status <> \'Cancelled\'','<> không khớp với NULL.')
add('Lọc khu vực bằng IN','Lấy CustomerID, Region thuộc North hoặc South.','SELECT CustomerID, Region FROM Customers WHERE Region IN (\'North\',\'South\')','IN rút gọn các điều kiện OR.',['Customers'])
add('Loại danh mục phụ kiện','Lấy ProductID, Category có Category khác Accessories; bỏ NULL.','SELECT ProductID, Category FROM Products WHERE Category NOT IN (\'Accessories\')','NOT IN không bao gồm Category NULL.',['Products'])
add('Khoảng giá sản phẩm','Lấy ProductID, Price từ 500000 đến 1500000, gồm hai đầu.','SELECT ProductID, Price FROM Products WHERE Price BETWEEN 500000 AND 1500000','BETWEEN tương đương >= và <=.',['Products'])
add('Đơn trong tháng một','Lấy OrderID, OrderDate từ 2026-01-01 đến trước 2026-02-01.','SELECT OrderID, OrderDate FROM Orders WHERE OrderDate>=\'2026-01-01\' AND OrderDate<\'2026-02-01\'','Khoảng nửa mở dễ mở rộng cho datetime.')
add('Ưu tiên điều kiện bằng ngoặc','Lấy OrderID, Revenue của đơn Paid hoặc Pending, đồng thời Revenue >=1000000.','SELECT OrderID, Revenue FROM Orders WHERE (Status=\'Paid\' OR Status=\'Pending\') AND Revenue>=1000000','Đặt ngoặc cho nhóm OR.')
add('Lợi nhuận đơn vị âm','Lấy ProductID, Price, Cost khi Price < Cost.','SELECT ProductID, Price, Cost FROM Products WHERE Price<Cost','Có thể so sánh hai cột cùng dòng.',['Products'])
add('Phủ định hai điều kiện','Lấy OrderID, Status, Revenue khi không phải (Status=Cancelled hoặc Revenue=0); các biểu thức NULL vẫn theo logic ba giá trị SQL.','SELECT OrderID, Status, Revenue FROM Orders WHERE NOT (Status=\'Cancelled\' OR Revenue=0)','NOT phủ định cả nhóm trong ngoặc.')

group('like-null','LIKE & NULL','LIKE với % và _, IS NULL và IS NOT NULL. Chuỗi rỗng khác NULL; LIKE theo quy tắc ASCII mặc định của engine.')
add('Tên bắt đầu bằng A','Lấy CustomerID, CustomerName khi tên bắt đầu A.','SELECT CustomerID, CustomerName FROM Customers WHERE CustomerName LIKE \'A%\'','% khớp không hoặc nhiều ký tự.',['Customers'])
add('Tên sản phẩm chứa Pro','Lấy ProductID, ProductName có chứa Pro.','SELECT ProductID, ProductName FROM Products WHERE ProductName LIKE \'%Pro%\'','Đặt % ở cả hai phía.',['Products'])
add('Email tên miền example.com','Lấy CustomerID, Email kết thúc @example.com.','SELECT CustomerID, Email FROM Customers WHERE Email LIKE \'%@example.com\'','Không thêm % sau tên miền khi muốn khớp cuối chuỗi.',['Customers'])
add('Ký tự thứ hai là a','Lấy CustomerID, CustomerName khi ký tự thứ hai là a.','SELECT CustomerID, CustomerName FROM Customers WHERE CustomerName LIKE \'_a%\'','_ khớp đúng một ký tự.',['Customers'])
add('Email bị thiếu','Lấy CustomerID, Email có Email IS NULL.','SELECT CustomerID, Email FROM Customers WHERE Email IS NULL','Không dùng Email = NULL.',['Customers'])
add('Email có giá trị','Lấy CustomerID, Email có Email IS NOT NULL, kể cả chuỗi rỗng.','SELECT CustomerID, Email FROM Customers WHERE Email IS NOT NULL','IS NOT NULL không loại chuỗi rỗng.',['Customers'])
add('Điện thoại chưa nhập','Lấy CustomerID, Phone khi Phone NULL hoặc chuỗi rỗng.','SELECT CustomerID, Phone FROM Customers WHERE Phone IS NULL OR Phone=\'\'','NULL và chuỗi rỗng cần hai điều kiện.',['Customers'])
add('Đơn chưa giao','Lấy OrderID, ShippedDate khi ShippedDate IS NULL.','SELECT OrderID, ShippedDate FROM Orders WHERE ShippedDate IS NULL','Ngày chưa biết được biểu diễn bằng NULL.')

group('order','ORDER BY','Sắp tăng, giảm và nhiều cột. Luôn chỉ rõ khóa phụ khi giới hạn số dòng hoặc cần thứ tự xác định.')
add('Sản phẩm theo giá tăng','Lấy ProductID, Price, xếp Price tăng rồi ProductID tăng.','SELECT ProductID, Price FROM Products ORDER BY Price ASC, ProductID ASC','ASC là tăng dần.',['Products'],True)
add('Doanh thu giảm dần','Lấy OrderID, Revenue, xếp Revenue giảm rồi OrderID tăng.','SELECT OrderID, Revenue FROM Orders ORDER BY Revenue DESC, OrderID ASC','Khóa phụ giúp xử lý doanh thu bằng nhau.',ordered=True)
add('Khách theo thành phố','Lấy CustomerID, City, CustomerName; City tăng, CustomerName tăng, CustomerID tăng.','SELECT CustomerID, City, CustomerName FROM Customers ORDER BY City, CustomerName, CustomerID','ORDER BY chấp nhận danh sách nhiều cột.',['Customers'],True)
add('Đơn theo ngày và doanh thu','Lấy OrderID, OrderDate, Revenue; OrderDate tăng, Revenue giảm, OrderID tăng.','SELECT OrderID, OrderDate, Revenue FROM Orders ORDER BY OrderDate ASC, Revenue DESC, OrderID ASC','Mỗi cột có hướng sắp xếp riêng.',ordered=True)
add('Sắp theo lợi nhuận đơn vị','Lấy ProductID, Price-Cost AS Profit; Profit giảm, ProductID tăng.','SELECT ProductID, Price-Cost AS Profit FROM Products ORDER BY Profit DESC, ProductID','Có thể dùng alias trong ORDER BY.',['Products'],True)
add('Giảm giá NULL ở cuối','Lấy OrderID, Discount; giá trị Discount khác NULL trước, sắp Discount giảm, cuối cùng OrderID tăng.','SELECT OrderID, Discount FROM Orders ORDER BY CASE WHEN Discount IS NULL THEN 1 ELSE 0 END, Discount DESC, OrderID','Dùng CASE để kiểm soát vị trí NULL nhất quán.',ordered=True)
add('Hai sản phẩm rẻ nhất','Lấy tối đa 2 ProductID, ProductName, Price; Price tăng rồi ProductID tăng.','SELECT TOP 2 ProductID, ProductName, Price FROM Products ORDER BY Price, ProductID','TOP đi cùng ORDER BY mới xác định được rẻ nhất.',['Products'],True)
add('Ba đơn Paid lớn nhất','Lấy tối đa 3 OrderID, Revenue của đơn Paid; Revenue giảm rồi OrderID tăng.','SELECT TOP 3 OrderID, Revenue FROM Orders WHERE Status=\'Paid\' ORDER BY Revenue DESC, OrderID','WHERE lọc trước ORDER BY và TOP.',ordered=True)

group('strings','String Functions','CONCAT, LEFT, RIGHT, SUBSTRING, TRIM và REPLACE. Vị trí SUBSTRING bắt đầu từ 1; CONCAT xem NULL như chuỗi rỗng.')
add('Ghép tên và thành phố','Lấy CustomerID và CONCAT(CustomerName, \' - \', City) AS Label.','SELECT CustomerID, CONCAT(CustomerName, \' - \', City) AS Label FROM Customers','CONCAT ghép nhiều phần.',['Customers'])
add('Ba ký tự đầu sản phẩm','Lấy ProductID và ba ký tự đầu ProductName AS Prefix.','SELECT ProductID, LEFT(ProductName,3) AS Prefix FROM Products','LEFT(chuỗi, số_ký_tự).',['Products'])
add('Bốn số cuối điện thoại','Lấy CustomerID và bốn ký tự cuối Phone AS Last4, giữ NULL nếu thiếu.','SELECT CustomerID, RIGHT(Phone,4) AS Last4 FROM Customers','RIGHT không biến NULL thành chuỗi rỗng.',['Customers'])
add('Trích ký tự giữa tên','Lấy CustomerID và SUBSTRING(CustomerName,2,3) AS Middle.','SELECT CustomerID, SUBSTRING(CustomerName,2,3) AS Middle FROM Customers','Vị trí đầu tiên là 1.',['Customers'])
add('Bỏ khoảng trắng đầu cuối','Lấy CustomerID và TRIM(CustomerName) AS CleanName.','SELECT CustomerID, TRIM(CustomerName) AS CleanName FROM Customers','TRIM loại dấu cách ở hai đầu, không đổi dấu cách giữa chuỗi.',['Customers'])
add('Đổi dấu nối trong tên','Lấy CustomerID và REPLACE(CustomerName,\'-\',\' \') AS CleanName.','SELECT CustomerID, REPLACE(CustomerName,\'-\',\' \') AS CleanName FROM Customers','REPLACE thay tất cả chuỗi con khớp.',['Customers'])
add('Email chữ thường','Lấy CustomerID và LOWER(Email) AS EmailLower.','SELECT CustomerID, LOWER(Email) AS EmailLower FROM Customers','LOWER chuẩn hóa chữ ASCII trong email.',['Customers'])
add('Danh mục chữ hoa','Lấy ProductID và UPPER(Category) AS CategoryUpper.','SELECT ProductID, UPPER(Category) AS CategoryUpper FROM Products','UPPER giữ nguyên NULL.',['Products'])
add('Độ dài tên đã chuẩn hóa','Lấy CustomerID, LENGTH(TRIM(CustomerName)) AS NameLength.','SELECT CustomerID, LENGTH(TRIM(CustomerName)) AS NameLength FROM Customers','Tính độ dài sau khi bỏ khoảng trắng. LENGTH là hàm có sẵn trong lab.',['Customers'])
add('Mã đơn hiển thị','Lấy OrderID và CONCAT(\'ORD-\',OrderID) AS OrderCode.','SELECT OrderID, CONCAT(\'ORD-\',OrderID) AS OrderCode FROM Orders','CONCAT chuyển số thành chuỗi trước khi ghép.')

group('numeric-date','Numeric & Date Functions','ROUND, ABS, YEAR, MONTH, DATEADD và DATEDIFF trên ngày ISO YYYY-MM-DD. DATEADD kẹp ngày cuối tháng; DATEDIFF đếm ranh giới lịch, không phải số tháng tròn.')
add('Làm tròn giá theo triệu','Lấy ProductID, ROUND(Price/1000000.0,2) AS PriceMillion.','SELECT ProductID, ROUND(Price/1000000.0,2) AS PriceMillion FROM Products','Dùng số thực để giữ phần thập phân.',['Products'])
add('Độ lệch giá và chi phí','Lấy ProductID, ABS(Price-Cost) AS Gap.','SELECT ProductID, ABS(Price-Cost) AS Gap FROM Products','ABS trả trị tuyệt đối.',['Products'])
add('Năm đặt hàng','Lấy OrderID, YEAR(OrderDate) AS OrderYear.','SELECT OrderID, YEAR(OrderDate) AS OrderYear FROM Orders','YEAR trả năm dạng số nguyên.')
add('Tháng đặt hàng','Lấy OrderID, MONTH(OrderDate) AS OrderMonth.','SELECT OrderID, MONTH(OrderDate) AS OrderMonth FROM Orders','MONTH trả số 1 đến 12.')
add('Hạn thanh toán sau bảy ngày','Lấy OrderID, DATEADD(day,7,OrderDate) AS DueDate.','SELECT OrderID, DATEADD(day,7,OrderDate) AS DueDate FROM Orders','DATEADD nhận phần ngày, số tăng và ngày gốc.')
add('Ngày sau một tháng','Lấy OrderID, DATEADD(month,1,OrderDate) AS NextMonth.','SELECT OrderID, DATEADD(month,1,OrderDate) AS NextMonth FROM Orders','Nếu tháng sau không có ngày tương ứng, dùng ngày cuối tháng.')
add('Kỷ niệm đăng ký một năm','Lấy CustomerID, DATEADD(year,1,SignupDate) AS Anniversary.','SELECT CustomerID, DATEADD(year,1,SignupDate) AS Anniversary FROM Customers','Ngày 29/2 của năm nhuận chuyển về 28/2 nếu cần.',['Customers'])
add('Số ngày giao hàng','Lấy OrderID, DATEDIFF(day,OrderDate,ShippedDate) AS DeliveryDays; ngày giao NULL cho kết quả NULL.','SELECT OrderID, DATEDIFF(day,OrderDate,ShippedDate) AS DeliveryDays FROM Orders','DATEDIFF(day,start,end) đếm số ranh giới ngày.')
add('Số ranh giới tháng đến mốc','Lấy OrderID, DATEDIFF(month,OrderDate,\'2026-04-01\') AS MonthsToApril.','SELECT OrderID, DATEDIFF(month,OrderDate,\'2026-04-01\') AS MonthsToApril FROM Orders','31/1 đến 1/2 đi qua một ranh giới tháng dù chỉ cách một ngày.')
add('Đơn giao chậm hơn ba ngày','Lấy OrderID, DeliveryDays cho đơn có DATEDIFF(day,OrderDate,ShippedDate)>3.','SELECT OrderID, DATEDIFF(day,OrderDate,ShippedDate) AS DeliveryDays FROM Orders WHERE DATEDIFF(day,OrderDate,ShippedDate)>3','Dùng cùng biểu thức trong SELECT và WHERE.')

group('case-null','CASE WHEN & NULL Handling','CASE phân nhánh; ISNULL và COALESCE thay giá trị thiếu; NULLIF tránh mẫu số 0. COALESCE không tự coi chuỗi rỗng là NULL.')
add('Phân loại đơn hàng','Lấy OrderID, CASE Revenue>=2000000 là High, Revenue>=1000000 là Medium, còn lại Low AS Tier.','SELECT OrderID, CASE WHEN Revenue>=2000000 THEN \'High\' WHEN Revenue>=1000000 THEN \'Medium\' ELSE \'Low\' END AS Tier FROM Orders','Xét ngưỡng lớn trước.')
add('Tên trạng thái tiếng Việt','Lấy OrderID, StatusLabel: Paid → Đã thanh toán, Cancelled → Đã hủy, còn lại → Khác.','SELECT OrderID, CASE Status WHEN \'Paid\' THEN \'Đã thanh toán\' WHEN \'Cancelled\' THEN \'Đã hủy\' ELSE \'Khác\' END AS StatusLabel FROM Orders','CASE có thể so sánh một biểu thức với nhiều giá trị.')
add('Giảm giá mặc định 0','Lấy OrderID, ISNULL(Discount,0) AS DiscountRate.','SELECT OrderID, ISNULL(Discount,0) AS DiscountRate FROM Orders','ISNULL nhận đúng hai đối số.')
add('Khu vực chưa xác định','Lấy CustomerID, COALESCE(Region,\'Unknown\') AS RegionName.','SELECT CustomerID, COALESCE(Region,\'Unknown\') AS RegionName FROM Customers','COALESCE trả đối số khác NULL đầu tiên.',['Customers'])
add('Kênh liên hệ ưu tiên','Lấy CustomerID, Contact: ưu tiên Email khác chuỗi rỗng, rồi Phone khác chuỗi rỗng, cuối cùng N/A.','SELECT CustomerID, COALESCE(NULLIF(Email,\'\'), NULLIF(Phone,\'\'), \'N/A\') AS Contact FROM Customers','NULLIF biến chuỗi rỗng thành NULL trước COALESCE.',['Customers'])
add('Tỷ lệ lợi nhuận an toàn','Lấy ProductID, ROUND((Price-Cost)*100.0/NULLIF(Price,0),2) AS MarginPct.','SELECT ProductID, ROUND((Price-Cost)*100.0/NULLIF(Price,0),2) AS MarginPct FROM Products','NULLIF tránh mẫu số 0.',['Products'])
add('Doanh thu Paid theo từng dòng','Lấy OrderID, PaidRevenue bằng Revenue nếu Paid, còn lại 0; Revenue NULL của Paid vẫn giữ NULL.','SELECT OrderID, CASE WHEN Status=\'Paid\' THEN Revenue ELSE 0 END AS PaidRevenue FROM Orders','CASE ELSE 0 khác với lọc bỏ dòng.')
add('Trạng thái giao hàng','Lấy OrderID, DeliveryStatus: ShippedDate NULL → Not shipped, còn lại Shipped.','SELECT OrderID, CASE WHEN ShippedDate IS NULL THEN \'Not shipped\' ELSE \'Shipped\' END AS DeliveryStatus FROM Orders','Dùng IS NULL trong WHEN.')
add('Phân loại giá sản phẩm','Lấy ProductID, PriceTier: Price>=1500000 là Premium, Price>=500000 là Standard, còn lại Budget.','SELECT ProductID, CASE WHEN Price>=1500000 THEN \'Premium\' WHEN Price>=500000 THEN \'Standard\' ELSE \'Budget\' END AS PriceTier FROM Products','Thứ tự WHEN quyết định nhánh được chọn.',['Products'])
add('Ngày giao hoặc chuỗi mô tả','Lấy OrderID, COALESCE(ShippedDate,\'Pending\') AS ShippedOrPending.','SELECT OrderID, COALESCE(ShippedDate,\'Pending\') AS ShippedOrPending FROM Orders','Giữ nguyên ngày đã biết, chỉ thay NULL.')

group('aggregate','Aggregate Functions','SUM, COUNT, AVG, MIN, MAX. COUNT(*) đếm dòng; COUNT(cột) bỏ NULL; SUM và AVG bỏ NULL và trả NULL khi không có quan sát.')
add('Đếm tất cả đơn hàng','Trả một dòng TotalOrders là số dòng Orders.','SELECT COUNT(*) AS TotalOrders FROM Orders','COUNT(*) bằng 0 khi bảng rỗng.')
add('Tổng doanh thu Paid','Trả một dòng Revenue là tổng Revenue của đơn Paid; không có giá trị thì 0.','SELECT COALESCE(SUM(Revenue),0) AS Revenue FROM Orders WHERE Status=\'Paid\'','COALESCE bảo đảm kết quả 0 thay NULL.')
add('Doanh thu trung bình Paid','Trả AvgRevenue là AVG Revenue của đơn Paid làm tròn 2 chữ số; không có dữ liệu trả NULL.','SELECT ROUND(AVG(Revenue),2) AS AvgRevenue FROM Orders WHERE Status=\'Paid\'','AVG bỏ qua NULL, không tự thay bằng 0.')
add('Giá nhỏ nhất và lớn nhất','Trả MinPrice, MaxPrice từ Products, giữ NULL nếu rỗng.','SELECT MIN(Price) AS MinPrice, MAX(Price) AS MaxPrice FROM Products','MIN và MAX không yêu cầu ORDER BY.',['Products'])
add('Số khách từng có đơn','Trả UniqueCustomers là COUNT DISTINCT CustomerID trong Orders, bỏ NULL.','SELECT COUNT(DISTINCT CustomerID) AS UniqueCustomers FROM Orders','Khách không tồn tại trong Customers vẫn được đếm nếu ID có trong Orders.')
add('Đếm đơn có giảm giá','Trả TotalOrders=COUNT(*), KnownDiscounts=COUNT(Discount).','SELECT COUNT(*) AS TotalOrders, COUNT(Discount) AS KnownDiscounts FROM Orders','Giảm giá 0 là giá trị đã biết, vẫn được đếm.')
add('Số khách có email','Trả KnownEmails=COUNT(Email), không loại chuỗi rỗng.','SELECT COUNT(Email) AS KnownEmails FROM Customers','COUNT(cột) chỉ bỏ NULL.',['Customers'])
add('Tổng số lượng sản phẩm bán','Trả TotalQuantity là COALESCE SUM Quantity trong OrderItems về 0; chưa lọc trạng thái đơn.','SELECT COALESCE(SUM(Quantity),0) AS TotalQuantity FROM OrderItems','Bài này đếm toàn bộ dòng chi tiết, không lọc Paid.',['OrderItems'])
add('Khoảng ngày đơn hàng','Trả FirstOrder=MIN(OrderDate), LastOrder=MAX(OrderDate).','SELECT MIN(OrderDate) AS FirstOrder, MAX(OrderDate) AS LastOrder FROM Orders','Chuỗi ngày ISO có thứ tự từ điển giống thứ tự ngày.')
add('Đếm đơn theo điều kiện','Trả PaidOrders và CancelledOrders bằng SUM CASE, khi bảng rỗng trả cả hai 0.','SELECT COALESCE(SUM(CASE WHEN Status=\'Paid\' THEN 1 ELSE 0 END),0) AS PaidOrders, COALESCE(SUM(CASE WHEN Status=\'Cancelled\' THEN 1 ELSE 0 END),0) AS CancelledOrders FROM Orders','Tổng hợp có điều kiện giữ nhiều KPI trong cùng truy vấn.')

group('group-having','GROUP BY & HAVING','Tổng hợp theo nhóm. WHERE lọc trước GROUP BY; HAVING lọc nhóm sau khi tổng hợp. Nhóm NULL vẫn là một nhóm riêng.')
add('Số khách theo khu vực','Trả Region, CustomerCount là số khách từng Region, giữ nhóm NULL.','SELECT Region, COUNT(*) AS CustomerCount FROM Customers GROUP BY Region','GROUP BY gom các giá trị Region giống nhau.',['Customers'])
add('Doanh thu theo trạng thái','Trả Status, Revenue là SUM Revenue cho từng Status.','SELECT Status, SUM(Revenue) AS Revenue FROM Orders GROUP BY Status','NULL doanh thu được SUM bỏ qua.')
add('Doanh thu theo từng khu vực','Chỉ lấy đơn Paid nối được Customers; trả Region và SUM Revenue AS Revenue.','SELECT c.Region, SUM(o.Revenue) AS Revenue FROM Orders o JOIN Customers c ON c.CustomerID=o.CustomerID WHERE o.Status=\'Paid\' GROUP BY c.Region','JOIN xác định khu vực của từng đơn.',['Customers','Orders'])
add('Tổng doanh thu theo tháng','Chỉ lấy đơn Paid; trả OrderYear=YEAR(OrderDate), OrderMonth=MONTH(OrderDate), Revenue=SUM Revenue; xếp năm rồi tháng tăng.','SELECT YEAR(OrderDate) AS OrderYear, MONTH(OrderDate) AS OrderMonth, SUM(Revenue) AS Revenue FROM Orders WHERE Status=\'Paid\' GROUP BY YEAR(OrderDate), MONTH(OrderDate) ORDER BY OrderYear, OrderMonth','Nhóm cả năm và tháng để tránh gộp tháng của hai năm.',ordered=True)
add('Doanh thu theo khách hàng ID','Trả CustomerID, SUM Revenue AS Revenue của đơn Paid, giữ nhóm CustomerID NULL và ID không khớp Customers.','SELECT CustomerID, SUM(Revenue) AS Revenue FROM Orders WHERE Status=\'Paid\' GROUP BY CustomerID','Chỉ cần bảng Orders cho bài này.')
add('Danh mục có ít nhất hai sản phẩm','Trả Category, ProductCount, chỉ nhóm COUNT(*)>=2.','SELECT Category, COUNT(*) AS ProductCount FROM Products GROUP BY Category HAVING COUNT(*)>=2','HAVING lọc số lượng sau khi nhóm.',['Products'])
add('Khách có doanh thu trên hai triệu','Trả CustomerID, Revenue=SUM Revenue Paid, chỉ nhóm có tổng >2000000.','SELECT CustomerID, SUM(Revenue) AS Revenue FROM Orders WHERE Status=\'Paid\' GROUP BY CustomerID HAVING SUM(Revenue)>2000000','WHERE lọc Paid trước, HAVING lọc tổng sau.')
add('Giá trung bình theo danh mục','Trả Category, ROUND AVG Price 2 chữ số AS AvgPrice.','SELECT Category, ROUND(AVG(Price),2) AS AvgPrice FROM Products GROUP BY Category','Giữ nhóm Category NULL.',['Products'])
add('Số đơn theo ngày','Trả OrderDate, OrderCount=COUNT(*); xếp ngày tăng.','SELECT OrderDate, COUNT(*) AS OrderCount FROM Orders GROUP BY OrderDate ORDER BY OrderDate','Mỗi ngày có một dòng kết quả.',ordered=True)
add('Nhóm trạng thái và tháng','Trả OrderYear, OrderMonth, Status, OrderCount cho mỗi tổ hợp năm-tháng-trạng thái.','SELECT YEAR(OrderDate) AS OrderYear, MONTH(OrderDate) AS OrderMonth, Status, COUNT(*) AS OrderCount FROM Orders GROUP BY YEAR(OrderDate), MONTH(OrderDate), Status','Các cột không tổng hợp cần nằm trong GROUP BY.')
add('Khu vực có hơn một khách','Trả Region, CustomerCount khi COUNT(*)>1.','SELECT Region, COUNT(*) AS CustomerCount FROM Customers GROUP BY Region HAVING COUNT(*)>1','HAVING khác với WHERE ở thời điểm áp dụng.',['Customers'])
add('Danh mục có giá trung bình cao','Trả Category, AvgPrice=AVG Price làm tròn 2 số; chỉ nhóm AVG Price>=1000000.','SELECT Category, ROUND(AVG(Price),2) AS AvgPrice FROM Products GROUP BY Category HAVING AVG(Price)>=1000000','Lọc bằng AVG gốc trước khi làm tròn hiển thị.',['Products'])

group('join','JOIN Fundamentals','INNER, LEFT, RIGHT và FULL JOIN; khóa nối, số dòng bị nhân, điều kiện ON và WHERE. Các bộ dữ liệu có ID không khớp để luyện đối soát.')
add('Đơn hàng cùng tên khách','INNER JOIN Orders với Customers; trả OrderID, CustomerName, Revenue.','SELECT o.OrderID, c.CustomerName, o.Revenue FROM Orders o INNER JOIN Customers c ON c.CustomerID=o.CustomerID','INNER JOIN chỉ giữ dòng khớp khóa.',['Customers','Orders'])
add('Giữ mọi khách hàng','LEFT JOIN Customers sang Orders; trả CustomerID, CustomerName, OrderID; khách không có đơn vẫn có một dòng NULL OrderID.','SELECT c.CustomerID, c.CustomerName, o.OrderID FROM Customers c LEFT JOIN Orders o ON o.CustomerID=c.CustomerID','Bảng trái được giữ nguyên về phạm vi khóa.',['Customers','Orders'])
add('Khách hàng chưa từng mua hàng','Lấy CustomerID, CustomerName của khách không có bất kỳ dòng Orders nào, kể cả đơn Cancelled hoặc Pending cũng tính là đã có đơn.','SELECT c.CustomerID, c.CustomerName FROM Customers c LEFT JOIN Orders o ON o.CustomerID=c.CustomerID WHERE o.OrderID IS NULL','LEFT JOIN rồi lọc khóa bảng phải IS NULL.',['Customers','Orders'])
add('RIGHT JOIN giữ mọi đơn','Dùng Customers RIGHT JOIN Orders; trả OrderID, CustomerName. Giữ cả đơn có CustomerID NULL hoặc không khớp.','SELECT o.OrderID, c.CustomerName FROM Customers c RIGHT JOIN Orders o ON c.CustomerID=o.CustomerID','RIGHT JOIN giữ bảng bên phải.',['Customers','Orders'])
add('FULL JOIN đối soát','FULL OUTER JOIN Customers và Orders; trả c.CustomerID AS CustomerID, c.CustomerName, o.OrderID. Giữ cả khách không có đơn và đơn không khớp khách.','SELECT c.CustomerID AS CustomerID, c.CustomerName, o.OrderID FROM Customers c FULL OUTER JOIN Orders o ON c.CustomerID=o.CustomerID','FULL JOIN kết hợp các dòng khớp và các dòng không khớp hai phía.',['Customers','Orders'])
add('Chi tiết đơn cùng sản phẩm','INNER JOIN OrderItems với Products; trả OrderID, ProductName, Quantity, UnitPrice.','SELECT i.OrderID, p.ProductName, i.Quantity, i.UnitPrice FROM OrderItems i JOIN Products p ON p.ProductID=i.ProductID','Một đơn có thể có nhiều dòng chi tiết.',['OrderItems','Products'])
add('Doanh thu chi tiết theo sản phẩm Paid','Nối OrderItems, Products, Orders, chỉ Paid. Trả ProductID, ProductName, SUM(Quantity*UnitPrice) AS Revenue.','SELECT p.ProductID, p.ProductName, SUM(i.Quantity*i.UnitPrice) AS Revenue FROM Products p JOIN OrderItems i ON i.ProductID=p.ProductID JOIN Orders o ON o.OrderID=i.OrderID WHERE o.Status=\'Paid\' GROUP BY p.ProductID,p.ProductName','Cộng doanh thu ở mức dòng chi tiết, không SUM doanh thu đầu đơn sau JOIN.',['Products','OrderItems','Orders'])
add('Sản phẩm chưa có chi tiết bán','Lấy ProductID, ProductName của sản phẩm không có dòng OrderItems nào, không xét trạng thái đơn.','SELECT p.ProductID, p.ProductName FROM Products p LEFT JOIN OrderItems i ON i.ProductID=p.ProductID WHERE i.ProductID IS NULL','Tìm dòng bảng trái không khớp bằng khóa bảng phải.',['Products','OrderItems'])
add('Mọi khách và số đơn Paid','Trả CustomerID, PaidOrders=COUNT khóa đơn Paid. Giữ mọi khách và trả 0 khi không có.','SELECT c.CustomerID, COUNT(o.OrderID) AS PaidOrders FROM Customers c LEFT JOIN Orders o ON o.CustomerID=c.CustomerID AND o.Status=\'Paid\' GROUP BY c.CustomerID','Đặt điều kiện Paid trong ON để giữ khách chưa mua.',['Customers','Orders'])
add('Khách và tên khu vực','LEFT JOIN Customers sang Regions theo Region=RegionID; trả CustomerID, CustomerName, RegionName.','SELECT c.CustomerID, c.CustomerName, r.RegionName FROM Customers c LEFT JOIN Regions r ON r.RegionID=c.Region','Vùng chưa xác định vẫn giữ khách.',['Customers','Regions'])
add('Tất cả khu vực và số khách','LEFT JOIN Regions sang Customers; trả RegionID, CustomerCount, giữ khu vực không có khách.','SELECT r.RegionID, COUNT(c.CustomerID) AS CustomerCount FROM Regions r LEFT JOIN Customers c ON c.Region=r.RegionID GROUP BY r.RegionID','COUNT khóa bảng phải tránh đếm dòng NULL thành một khách.',['Regions','Customers'])
add('Đơn không tìm thấy khách','Lấy OrderID, o.CustomerID AS CustomerID của Orders LEFT JOIN Customers không khớp; gồm cả CustomerID NULL.','SELECT o.OrderID, o.CustomerID AS CustomerID FROM Orders o LEFT JOIN Customers c ON c.CustomerID=o.CustomerID WHERE c.CustomerID IS NULL','Đối soát cả khóa thiếu và khóa sai.',['Orders','Customers'])

group('subquery','Subquery Basics','Subquery trong WHERE, SELECT và FROM. EXISTS kiểm tra sự tồn tại; NOT EXISTS tránh bẫy NULL của NOT IN.')
add('Đơn lớn hơn trung bình','Lấy OrderID, Revenue của đơn có Revenue lớn hơn AVG Revenue toàn Orders.','SELECT OrderID, Revenue FROM Orders WHERE Revenue>(SELECT AVG(Revenue) FROM Orders)','Subquery trả một giá trị dùng trong so sánh.')
add('Sản phẩm đắt hơn trung bình','Lấy ProductID, Price khi Price>AVG Price của Products.','SELECT ProductID, Price FROM Products WHERE Price>(SELECT AVG(Price) FROM Products)','Không cần hardcode giá trung bình.',['Products'])
add('Khách từng đặt đơn Paid','Lấy CustomerID, CustomerName khi ID nằm trong các CustomerID của đơn Paid.','SELECT CustomerID, CustomerName FROM Customers WHERE CustomerID IN (SELECT CustomerID FROM Orders WHERE Status=\'Paid\')','IN nhận tập kết quả của subquery.',['Customers','Orders'])
add('Khách chưa có đơn bằng NOT EXISTS','Lấy CustomerID, CustomerName nếu không tồn tại bất kỳ Orders nào khớp khách.','SELECT c.CustomerID, c.CustomerName FROM Customers c WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerID=c.CustomerID)','NOT EXISTS không bị NULL CustomerID ở các đơn khác làm sai kết quả.',['Customers','Orders'])
add('Số đơn theo khách bằng subquery','Lấy CustomerID, OrderCount bằng scalar subquery đếm Orders khớp từng khách; giữ mọi khách.','SELECT c.CustomerID, (SELECT COUNT(*) FROM Orders o WHERE o.CustomerID=c.CustomerID) AS OrderCount FROM Customers c','Subquery tương quan tham chiếu dòng hiện tại của c.',['Customers','Orders'])
add('Tổng nhóm từ bảng dẫn xuất','Dùng subquery FROM tổng hợp Paid Revenue theo CustomerID; trả CustomerID, Revenue có Revenue>=2000000.','SELECT t.CustomerID,t.Revenue FROM (SELECT CustomerID,SUM(Revenue) AS Revenue FROM Orders WHERE Status=\'Paid\' GROUP BY CustomerID) t WHERE t.Revenue>=2000000','Alias t đặt tên cho bảng dẫn xuất.')
add('Sản phẩm giá cao nhất','Lấy ProductID, ProductName, Price của mọi sản phẩm có Price bằng MAX Price; giữ tất cả đồng hạng.','SELECT ProductID,ProductName,Price FROM Products WHERE Price=(SELECT MAX(Price) FROM Products)','MAX khác TOP 1 khi có đồng hạng.',['Products'])
add('Khách có đơn trên hai triệu','Lấy CustomerID, CustomerName khi EXISTS đơn khớp khách với Revenue>2000000, không lọc trạng thái.','SELECT c.CustomerID,c.CustomerName FROM Customers c WHERE EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerID=c.CustomerID AND o.Revenue>2000000)','EXISTS không nhân dòng khách khi có nhiều đơn khớp.',['Customers','Orders'])

group('mixed','Mixed SQL Practice','Kết hợp lọc, tổng hợp, JOIN, CASE và subquery trong các tình huống kinh doanh cơ bản.')
add('Top ba khách theo doanh thu Paid','Chỉ khách có ít nhất một đơn Paid khớp; trả tối đa 3 CustomerID, CustomerName, Revenue=SUM Revenue. Xếp Revenue giảm, CustomerID tăng.','SELECT TOP 3 c.CustomerID,c.CustomerName,SUM(o.Revenue) AS Revenue FROM Customers c JOIN Orders o ON o.CustomerID=c.CustomerID WHERE o.Status=\'Paid\' GROUP BY c.CustomerID,c.CustomerName ORDER BY Revenue DESC,c.CustomerID','JOIN, lọc, nhóm rồi giới hạn top.',['Customers','Orders'],True)
add('Doanh thu tháng theo khu vực','Chỉ Paid và đơn khớp khách; trả OrderYear, OrderMonth, Region, Revenue; xếp năm, tháng, Region tăng.','SELECT YEAR(o.OrderDate) AS OrderYear,MONTH(o.OrderDate) AS OrderMonth,c.Region,SUM(o.Revenue) AS Revenue FROM Orders o JOIN Customers c ON c.CustomerID=o.CustomerID WHERE o.Status=\'Paid\' GROUP BY YEAR(o.OrderDate),MONTH(o.OrderDate),c.Region ORDER BY OrderYear,OrderMonth,c.Region','Không bỏ năm khỏi khóa nhóm.',['Orders','Customers'],True)
add('Phân hạng khách theo tổng chi tiêu','Giữ mọi khách. Trả CustomerID, PaidRevenue tổng Paid mặc định 0, Tier: tổng>=3000000 là VIP, tổng>0 là Buyer, còn lại New.','SELECT c.CustomerID,COALESCE(SUM(o.Revenue),0) AS PaidRevenue,CASE WHEN COALESCE(SUM(o.Revenue),0)>=3000000 THEN \'VIP\' WHEN COALESCE(SUM(o.Revenue),0)>0 THEN \'Buyer\' ELSE \'New\' END AS Tier FROM Customers c LEFT JOIN Orders o ON o.CustomerID=c.CustomerID AND o.Status=\'Paid\' GROUP BY c.CustomerID','Giữ khách chưa có đơn trước khi CASE theo tổng.',['Customers','Orders'])
add('Tỷ lệ hủy theo tháng','Trả OrderYear, OrderMonth, TotalOrders, CancelledOrders và CancelRate=phần trăm đơn Cancelled làm tròn 2 số; nhóm theo năm và tháng.','SELECT YEAR(OrderDate) AS OrderYear,MONTH(OrderDate) AS OrderMonth,COUNT(*) AS TotalOrders,SUM(CASE WHEN Status=\'Cancelled\' THEN 1 ELSE 0 END) AS CancelledOrders,ROUND(100.0*SUM(CASE WHEN Status=\'Cancelled\' THEN 1 ELSE 0 END)/COUNT(*),2) AS CancelRate FROM Orders GROUP BY YEAR(OrderDate),MONTH(OrderDate)','Mẫu số là mọi đơn trong tháng, kể cả Pending.')
add('Danh mục có lợi nhuận Paid cao','Tính lợi nhuận chi tiết Paid bằng Quantity*(UnitPrice-Cost); trả Category, Profit khi tổng>1000000.','SELECT p.Category,SUM(i.Quantity*(i.UnitPrice-p.Cost)) AS Profit FROM OrderItems i JOIN Products p ON p.ProductID=i.ProductID JOIN Orders o ON o.OrderID=i.OrderID WHERE o.Status=\'Paid\' GROUP BY p.Category HAVING SUM(i.Quantity*(i.UnitPrice-p.Cost))>1000000','Giá bán thực tế là UnitPrice, không phải Price hiện tại.',['OrderItems','Products','Orders'])
add('Khách có email nhưng chưa từng đặt đơn','Trả CustomerID, Email đã LOWER và TRIM AS Email; chỉ email không NULL/rỗng sau TRIM và không có bất kỳ đơn nào.','SELECT c.CustomerID,LOWER(TRIM(c.Email)) AS Email FROM Customers c WHERE NULLIF(TRIM(c.Email),\'\') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerID=c.CustomerID)','Kết hợp chuẩn hóa chuỗi và NOT EXISTS.',['Customers','Orders'])
add('Đối soát doanh thu đầu đơn và chi tiết','Giữ mọi Orders; trả OrderID, HeaderRevenue=Revenue, ItemRevenue=tổng Quantity*UnitPrice mặc định 0, Gap=HeaderRevenue-ItemRevenue; HeaderRevenue NULL thì Gap NULL.','SELECT o.OrderID,o.Revenue AS HeaderRevenue,COALESCE(i.ItemRevenue,0) AS ItemRevenue,o.Revenue-COALESCE(i.ItemRevenue,0) AS Gap FROM Orders o LEFT JOIN (SELECT OrderID,SUM(Quantity*UnitPrice) AS ItemRevenue FROM OrderItems GROUP BY OrderID) i ON i.OrderID=o.OrderID','Tổng hợp chi tiết trước khi nối về đầu đơn.',['Orders','OrderItems'])
add('Đơn Paid chưa giao và quá hạn','Lấy OrderID, DueDate=OrderDate+7 ngày; chỉ Paid, ShippedDate NULL và DueDate trước 2026-04-01.','SELECT OrderID,DATEADD(day,7,OrderDate) AS DueDate FROM Orders WHERE Status=\'Paid\' AND ShippedDate IS NULL AND DATEADD(day,7,OrderDate)<\'2026-04-01\'','Dùng mốc cố định để kiểm thử tái lập được.')
add('Mọi khu vực và doanh thu Paid','Giữ mọi Regions; trả RegionID, Revenue tổng Paid của khách khớp Region, thiếu trả 0. Không đếm đơn không tìm thấy khách/khu vực.','SELECT r.RegionID,COALESCE(SUM(o.Revenue),0) AS Revenue FROM Regions r LEFT JOIN Customers c ON c.Region=r.RegionID LEFT JOIN Orders o ON o.CustomerID=c.CustomerID AND o.Status=\'Paid\' GROUP BY r.RegionID','Giữ Regions ở bên trái và điều kiện Paid trong ON.',['Regions','Customers','Orders'])
add('Sản phẩm Paid bán ít nhất ba đơn vị','Trả ProductID, ProductName, Units và Revenue từ chi tiết Paid; chỉ tổng Quantity>=3; Units giảm rồi ProductID tăng.','SELECT p.ProductID,p.ProductName,SUM(i.Quantity) AS Units,SUM(i.Quantity*i.UnitPrice) AS Revenue FROM Products p JOIN OrderItems i ON i.ProductID=p.ProductID JOIN Orders o ON o.OrderID=i.OrderID WHERE o.Status=\'Paid\' GROUP BY p.ProductID,p.ProductName HAVING SUM(i.Quantity)>=3 ORDER BY Units DESC,p.ProductID','HAVING lọc tổng số lượng, không lọc từng dòng Quantity.',['Products','OrderItems','Orders'],True)
assert len(lessons)==120
assert [sum(l['track']==t['id'] for l in lessons) for t in tracks]==[10,12,8,8,10,10,10,10,12,12,8,10]
tables=[
 dict(name='Customers',columns=['CustomerID','CustomerName','City','Region','Email','Phone','SignupDate'],rows=[[1,'An','Ha Noi','North','An@example.com','0901234567','2025-01-10'],[2,'Binh','Ho Chi Minh','South','binh@example.com','0912345678','2025-02-20'],[3,'Chi','Da Nang','Central',None,'','2025-03-15'],[4,' Dung ','Hue','Central','dung@work.vn','0934567890','2025-06-01'],[5,'Ha','Ha Noi','North','',None,'2024-02-29'],[6,'Linh-Ngoc','Can Tho',None,' LINH@EXAMPLE.COM ',None,'2026-01-01']]),
 dict(name='Products',columns=['ProductID','ProductName','Category','Price','Cost'],rows=[[1,'Laptop Pro','Electronics',1500000,1100000],[2,'Mouse','Accessories',500000,300000],[3,'Monitor Pro','Electronics',800000,600000],[4,'Tablet','Electronics',3000000,2200000],[5,'Keyboard','Accessories',750000,450000],[6,'Phone','Electronics',2000000,1400000],[7,'Cable',None,200000,250000],[8,'Stand','Accessories',500000,200000]]),
 dict(name='Orders',columns=['OrderID','CustomerID','OrderDate','Revenue','Status','Discount','ShippedDate'],rows=[[101,1,'2026-01-15',1500000,'Paid',0.1,'2026-01-17'],[102,2,'2026-01-31',1000000,'Paid',None,'2026-02-02'],[103,1,'2026-02-01',2400000,'Paid',0,'2026-02-03'],[104,3,'2026-02-20',500000,'Cancelled',0,None],[105,4,'2026-03-01',0,'Pending',None,None],[106,2,'2026-03-05',3000000,'Paid',0.2,'2026-03-10'],[107,None,'2025-12-31',750000,'Paid',0,None],[108,999,'2026-03-31',2000000,'Paid',0.05,'2026-04-02']]),
 dict(name='OrderItems',columns=['OrderID','ProductID','Quantity','UnitPrice'],rows=[[101,1,1,1500000],[102,2,2,500000],[103,3,3,800000],[104,2,1,500000],[106,4,1,3000000],[107,5,1,750000],[108,6,1,2000000]]),
 dict(name='Regions',columns=['RegionID','RegionName'],rows=[['North','Mien Bac'],['Central','Mien Trung'],['South','Mien Nam'],['West','Mien Tay']])]
changed=copy.deepcopy(tables)
for t in changed:
 for row in t['rows']:
  for i,c in enumerate(t['columns']):
   if row[i] is None: continue
   if c in ('CustomerID','ProductID','OrderID') and row[i]!=999: row[i]+=20
   if c in ('Revenue','Price','Cost','UnitPrice') and row[i]!=0: row[i]=row[i]*0.8+100000
changed[0]['rows'].append([40,'Bao','Ha Noi','North',None,None,'2024-02-29'])
changed[1]['rows'].append([40,'Zero price','Accessories',0,10000])
changed[1]['rows'].append([41,'Top tie','Electronics',2500000,1500000])
changed[2]['rows'].extend([[140,21,'2026-02-28',None,'Pending',None,None],[141,22,'2026-01-31',1000000,'Paid',0,'2026-02-05']])
changed[3]['rows'].extend([[121,22,1,200000],[141,22,2,500000]])
empty=copy.deepcopy(tables)
for t in empty:
 if t['name'] in ('Orders','OrderItems'): t['rows']=[]
all_empty=[dict(t,rows=[]) for t in tables]
fixtures=[dict(label='Dữ liệu mẫu',tables=tables),dict(label='Dữ liệu khác, đồng hạng, NULL và nhiều chi tiết',tables=changed),dict(label='Khách chưa đặt đơn',tables=empty),dict(label='Tất cả bảng rỗng',tables=all_empty)]
import runpy
lessons,tracks=runpy.run_path(str(Path(__file__).with_name('sql-basic-beginner-content.py')))['upgrade'](lessons,tracks)
Path('src/sqlBasicLessons.json').write_text(json.dumps(lessons,ensure_ascii=False,indent=2)+'\n')
Path('src/sqlBasicData.json').write_text(json.dumps(fixtures,ensure_ascii=False,indent=2)+'\n')
Path('src/sqlLessons.ts').write_text("import data from './sqlBasicLessons.json' with { type: 'json' }\nimport fixtures from './sqlBasicData.json' with { type: 'json' }\nexport type SqlTable = { name: string; columns: string[]; rows: (string | number | null)[][] }\nexport type SqlLesson = { id: string; number: string; track: string; title: string; concept: string; explanation?: string; example?: string; instruction: string; hint: string; answer: string; starter: string; ordered?: boolean; datasetId?: string; tables?: string[]; engine?: string; checks?: unknown[] }\nexport const sqlTracks = "+json.dumps(tracks,ensure_ascii=False,indent=2)+"\nexport const sqlLessons: SqlLesson[] = data\nexport const sqlFixtures: { label: string; tables: SqlTable[] }[] = fixtures\nexport const sqlTables = sqlFixtures[0].tables\nexport const sqlSchema = Object.fromEntries(sqlTables.map(table => [table.name, table.columns]))\n")
print(f'Created {len(lessons)} SQL Basic exercises and 4 independent fixtures.')
