"""Beginner sequence and teaching notes shared by the content generator and upgrade."""
import re

def upgrade(lessons, tracks):
    lessons=[dict(l) for l in lessons if not l['id'].startswith('sql-basic-intro-')]
    tracks=[dict(t) for t in tracks if t['id']!='intro']
    intro=[
      ('Đọc bảng khách hàng','Một bảng giống một trang tính: mỗi dòng là một khách hàng, mỗi cột là một thông tin. Hãy lấy toàn bộ bảng Customers để quan sát cả dòng và cột.','SELECT * FROM Customers;','SELECT CustomerID FROM Customers;','Customers','Mỗi dòng là một khách hàng; mỗi cột là một thông tin như mã, tên hoặc thành phố. Dấu * sau SELECT lấy tất cả các cột. FROM cho biết tên bảng.','SELECT CustomerID\nFROM Customers;'),
      ('Chỉ xem tên khách hàng','Bạn chỉ cần đọc tên khách hàng. Hãy lấy duy nhất cột CustomerName từ Customers; không lấy mã hay thành phố.','SELECT CustomerName FROM Customers;','SELECT CustomerID FROM Customers;','Customers','SELECT chọn cột muốn xem. Thay CustomerID bằng cột tên; các dòng khách hàng vẫn được giữ.','SELECT City\nFROM Customers;'),
      ('Thêm thành phố vào danh sách','Giữ cột CustomerName và thêm City ngay sau nó. Lấy mọi khách hàng từ Customers, không cần lọc hay sắp xếp.','SELECT CustomerName, City FROM Customers;','SELECT CustomerName FROM Customers;','Customers','Dùng dấu phẩy để ngăn cách các cột. Thứ tự viết sau SELECT cũng là thứ tự cột kết quả.','SELECT CustomerID, City\nFROM Customers;'),
      ('Chuyển sang bảng sản phẩm','Lần này bạn xem sản phẩm. Lấy duy nhất ProductName từ bảng Products. Hãy thay cả tên cột và tên bảng trong mã đang có.','SELECT ProductName FROM Products;','SELECT CustomerName FROM Customers;','Products','Tên cột phải thuộc bảng đang đọc. FROM Customers phải đổi thành FROM Products khi bạn muốn xem sản phẩm.','SELECT CustomerName\nFROM Customers;'),
      ('Xem tên và giá sản phẩm','Tạo danh sách hai cột từ Products: ProductName trước, Price sau. Price là giá bán tính bằng VNĐ.','SELECT ProductName, Price FROM Products;','SELECT ProductName FROM Products;','Products','Viết SELECT và FROM trên hai dòng để dễ đọc. Xuống dòng không làm thay đổi kết quả; câu lệnh kết thúc bằng dấu chấm phẩy.','SELECT ProductName, Category\nFROM Products;'),
      ('Sửa tên cột bị nhầm','Bạn muốn xem mã và tên sản phẩm, nhưng ô SQL đang lấy Category (danh mục). Hãy sửa để kết quả có ProductID rồi ProductName từ Products.','SELECT ProductID, ProductName FROM Products;','SELECT ProductID, Category FROM Products;','Products','Truy vấn chạy được chưa chắc đã đúng yêu cầu. Chạy truy vấn để quan sát, rồi Kiểm tra bài để đối chiếu các cột và dữ liệu.','SELECT ProductID, Category\nFROM Products;'),
      ('Tự viết danh sách thành phố','Không dùng dấu *. Từ Customers, chỉ lấy City. Giữ cả những thành phố xuất hiện nhiều lần; chưa cần DISTINCT.','SELECT City FROM Customers;','-- Tự viết SELECT với cột cần xem, rồi FROM với bảng nguồn.\nSELECT CustomerID FROM Customers;','Customers','Hãy tự trả lời hai câu: cần xem cột nào, lấy từ bảng nào? Chưa cần nhớ bất kỳ lệnh lọc hay sắp xếp nào.','-- Khung câu lệnh:\n-- SELECT ten_cot\n-- FROM ten_bang;'),
      ('Thử sức: danh sách giá bán','Tự lấy hai cột ProductID và Price theo đúng thứ tự từ Products. Đây là bài tự làm cuối phần làm quen; chưa cần tính toán hay lọc dữ liệu.','SELECT ProductID, Price FROM Products;','-- Chọn hai cột, ngăn bằng dấu phẩy; chỉ rõ bảng sau FROM.\nSELECT ProductID FROM Products;','Products','Làm theo ba bước: xác định bảng, viết các cột, chạy và đối chiếu kết quả. Bạn đã sẵn sàng sang phần SELECT & FROM.','-- SELECT cot_thu_nhat, cot_thu_hai\n-- FROM ten_bang;'),
    ]
    warmup=[]
    for i,(title,task,answer,starter,table,explanation,example) in enumerate(intro,1):
      warmup.append(dict(id=f'sql-basic-intro-{i:02}',number='',track='intro',title=title,concept=explanation,instruction=task,hint=f'Đọc bảng {table}, tìm đúng cột được đề nhắc đến. '+explanation,answer=answer,starter=starter,ordered=False,tables=['Customers','Products'] if i==4 else [table],explanation=explanation,example=example))
    # Keep every old exercise and its answer; change only its learning position.
    for l in lessons:
      n=l['id']
      if n in ['sql-basic-select-08','sql-basic-select-09']:l['track']='order'
      if n=='sql-basic-order-06':l['track']='case-null'
      if n=='sql-basic-group-having-03':l['track']='join'
    order=['select','where','like-null','order','strings','numeric-date','case-null','aggregate','group-having','join','subquery','mixed']
    lessons=sorted(lessons,key=lambda l:(order.index(l['track']), 0 if l['id'].startswith('sql-basic-'+l['track']+'-') else 1))
    notes={
      'select':('Chọn dữ liệu cần xem','SELECT chọn cột; FROM chọn bảng. DISTINCT bỏ các dòng trùng trong kết quả. AS chỉ đổi tên cột ở kết quả, không sửa bảng gốc.','SELECT ProductName AS TenSanPham\nFROM Products;','-- Chọn cột theo đề sau SELECT; bảng nguồn sau FROM.'),
      'where':('Lọc từng dòng dữ liệu','WHERE giữ những dòng thỏa điều kiện. Số viết liền, không có dấu phân cách hàng nghìn; giá trị chữ đặt trong nháy đơn. AND cần đúng cả hai điều kiện, OR cần ít nhất một điều kiện.','SELECT ProductName, Price\nFROM Products\nWHERE Price > 900000;','-- Thêm WHERE sau FROM, trước dấu ;.'),
      'like-null':('Tìm chữ và dữ liệu còn thiếu',"LIKE 'A%' tìm chữ bắt đầu bằng A; % thay cho một chuỗi, _ thay cho một ký tự. NULL nghĩa là thiếu dữ liệu: dùng IS NULL, không dùng = NULL. Chuỗi rỗng '' khác NULL.","SELECT CustomerName\nFROM Customers\nWHERE Phone IS NULL;",'-- Chọn LIKE hoặc IS NULL theo yêu cầu, không dùng = NULL.'),
      'order':('Sắp xếp và lấy những dòng đầu','ORDER BY sắp xếp kết quả: ASC tăng dần, DESC giảm dần. Viết tiêu chí ưu tiên trước. Khi bằng nhau, dùng tiêu chí sau. TOP đặt sau SELECT để giới hạn số dòng; cũng có thể viết LIMIT ở cuối.','SELECT TOP 2 ProductName, Price\nFROM Products\nORDER BY Price DESC, ProductID ASC;','-- ORDER BY đứng sau FROM/WHERE; ASC tăng, DESC giảm.'),
      'strings':('Làm việc với dữ liệu chữ','Hàm nhận một giá trị trong ngoặc và trả về giá trị mới cho từng dòng. TRIM bỏ khoảng trắng hai đầu; LOWER/UPPER đổi hoa thường; LEFT/RIGHT lấy ký tự đầu/cuối; SUBSTRING lấy một đoạn; REPLACE thay chữ; CONCAT ghép chữ. Đặt tên kết quả bằng AS.','SELECT ProductID, UPPER(ProductName) AS TenVietHoa\nFROM Products;','-- Giữ cột mã; dùng hàm(cột) AS tên_kết_quả cho cột cần xử lý.'),
      'numeric-date':('Tính toán với số và ngày','ROUND(x, n) làm tròn n chữ số; ABS lấy trị tuyệt đối. YEAR/MONTH lấy năm/tháng. DATEADD(day, n, ngày) cộng n ngày; DATEDIFF(day, ngày_đầu, ngày_cuối) đếm ranh giới ngày. Viết ngày dưới dạng YYYY-MM-DD.','SELECT OrderID, YEAR(OrderDate) AS NamDatHang\nFROM Orders;','-- Dùng hàm cho cột cần tính; đặt tên bằng AS theo đề.'),
      'case-null':('Phân loại và thay giá trị thiếu','CASE WHEN điều_kiện THEN kết_quả ELSE mặc_định END kiểm tra từ trên xuống và lấy nhánh đúng đầu tiên. COALESCE/ISNULL thay NULL; NULLIF(a,b) trả NULL khi a bằng b, hữu ích để tránh chia cho 0.','SELECT ProductID,\n  CASE WHEN Price > 900000 THEN \'Cao\' ELSE \'Khac\' END AS NhomGia\nFROM Products;','-- Viết từng WHEN trên một dòng; nhớ END AS tên_cột.'),
      'aggregate':('Từ nhiều dòng thành một con số','COUNT(*) đếm mọi dòng; COUNT(cột) đếm giá trị không NULL. SUM cộng, AVG tính trung bình, MIN/MAX tìm nhỏ nhất/lớn nhất. Các hàm này bỏ qua giá trị NULL. Lọc bằng WHERE trước nếu chỉ muốn tính một phần dữ liệu.','SELECT COUNT(*) AS SoSanPham, MAX(Price) AS GiaCaoNhat\nFROM Products;','-- Chọn hàm tổng hợp phù hợp rồi đặt tên bằng AS.'),
      'group-having':('Tính riêng cho từng nhóm','GROUP BY gom các dòng có cùng giá trị để tính từng nhóm. Các cột chọn trực tiếp phải có trong GROUP BY. WHERE lọc dòng trước khi gom; HAVING lọc nhóm sau khi tính tổng hoặc đếm.','SELECT Category, COUNT(*) AS SoSanPham\nFROM Products\nGROUP BY Category\nHAVING COUNT(*) > 2;','-- SELECT cột_nhóm, hàm_tổng_hợp; GROUP BY cột_nhóm; HAVING nếu cần.'),
      'join':('Ghép thông tin giữa các bảng','JOIN ghép dòng theo điều kiện ON, thường là hai cột mã cùng ý nghĩa. INNER JOIN giữ dòng khớp; LEFT JOIN giữ mọi dòng bên trái; RIGHT JOIN giữ bên phải; FULL JOIN giữ cả hai. Một mã khớp nhiều dòng sẽ làm kết quả có nhiều dòng.','SELECT c.CustomerName, o.OrderDate\nFROM Customers c\nINNER JOIN Orders o ON o.CustomerID = c.CustomerID;','-- Đặt bí danh bảng, nối bằng ON; dùng bí_danh.tên_cột để rõ nguồn.'),
      'subquery':('Giải câu hỏi nhỏ trước','Truy vấn con là một SELECT nằm trong ngoặc. Dùng kết quả một giá trị để so sánh, IN để kiểm tra thuộc danh sách, EXISTS để kiểm tra có ít nhất một dòng phù hợp. Chạy thử phần truy vấn con trước khi ghép vào câu chính.','SELECT ProductName\nFROM Products\nWHERE Price = (SELECT MIN(Price) FROM Products);','-- Viết câu SELECT nhỏ trước; đặt nó trong ngoặc ở câu SELECT chính.'),
      'mixed':('Ghép các bước đã học','Đọc đề và tách thành: bảng nguồn → nối bảng → lọc dòng → tính theo nhóm → lọc nhóm → sắp xếp. Viết thêm từng phần và chạy thử sau mỗi bước; tránh viết cả câu dài ngay từ đầu.','-- SELECT cột_nhóm, SUM(cột_số) AS Tong\n-- FROM bảng_nguồn\n-- WHERE điều_kiện_dòng\n-- GROUP BY cột_nhóm\n-- HAVING điều_kiện_nhóm\n-- ORDER BY Tong DESC;','-- Làm từng bước, kiểm tra bảng và cột trước khi thêm JOIN hay GROUP BY.'),
    }
    for l in lessons:
      _,explanation,example,scaffold=notes[l['track']]
      l['explanation']=explanation;l['example']=example
      task=l['instruction']
      task=re.sub(r' Trả đúng tên và thứ tự cột như yêu cầu\.| Không yêu cầu thứ tự dòng\.| Giữ đúng thứ tự dòng đã nêu\.','',task)
      # Translate compressed editorial shorthand while retaining exact identifiers.
      task=re.sub(r'^Trả ', 'Hãy tạo bảng kết quả gồm ',task)
      task=task.replace(' AS ', ' và đặt tên cột kết quả là ').replace('SUM Revenue','tổng doanh thu Revenue').replace('SUM(Revenue)','tổng doanh thu SUM(Revenue)')
      l['instruction']=task
      l['hint']=scaffold+'\n'+l['hint']
      table=l['tables'][0]
      column={'Customers':'CustomerID','Orders':'OrderID','Products':'ProductID','OrderItems':'OrderID','Regions':'RegionID'}[table]
      textcol={'Customers':'City','Orders':'Status','Products':'Category','Regions':'RegionName','OrderItems':'ProductID'}[table]
      numcol={'Customers':'CustomerID','Orders':'Revenue','Products':'Price','Regions':'RegionID','OrderItems':'Quantity'}[table]
      examples={
        'select':f'SELECT {column} AS MaBanGhi\nFROM {table};',
        'where':f'SELECT {column}, {textcol}\nFROM {table}\nWHERE {column} IS NOT NULL;',
        'like-null':f'SELECT {column}, {textcol}\nFROM {table}\nWHERE {textcol} IS NOT NULL;',
        'order':f'SELECT {column}, {textcol}\nFROM {table}\nORDER BY {column} DESC;',
        'strings':f'SELECT {column}, UPPER({textcol}) AS ChuHoa\nFROM {table};',
        'numeric-date':f'SELECT {column}, ROUND({numcol}, 1) AS GiaTriLamTron\nFROM {table};',
        'case-null':f"SELECT {column},\n  CASE WHEN {numcol} IS NULL THEN 'Thieu' ELSE 'Co' END AS KiemTra\nFROM {table};",
        'aggregate':f'SELECT COUNT(*) AS SoBanGhi\nFROM {table};',
        'group-having':f'SELECT {textcol}, COUNT(*) AS SoBanGhi\nFROM {table}\nGROUP BY {textcol};',
        'subquery':f'SELECT {column}, {numcol}\nFROM {table}\nWHERE {numcol} = (SELECT MIN({numcol}) FROM {table});',
      }
      if l['track'] in examples:l['example']=examples[l['track']]
      if l['track']=='where':
        l['example']=f'SELECT {column}, {textcol}\nFROM {table}\nWHERE {column} > 2;' if table!='Regions' else example
      if l['track']=='numeric-date' and table=='Orders':l['example']='SELECT OrderID, MONTH(OrderDate) AS Thang\nFROM Orders;'
      if l['track']=='join':
        names=set(l['tables'])
        if {'Customers','Orders'}<=names:l['example']='SELECT c.CustomerName, o.Status\nFROM Customers c\nINNER JOIN Orders o ON o.CustomerID = c.CustomerID;'
        elif {'Products','OrderItems'}<=names:l['example']='SELECT p.Category, i.Quantity\nFROM Products p\nINNER JOIN OrderItems i ON i.ProductID = p.ProductID;'
        else:l['example']='SELECT c.City, r.RegionName\nFROM Customers c\nINNER JOIN Regions r ON r.RegionID = c.Region;'
      # Executable starting point, deliberately not a completed answer.
      l['starter']=scaffold+f'\n-- Đây mới là bước đọc bảng. Hãy thay các cột và thêm các phần theo đề.\nSELECT {column}\nFROM {table};'
    tracks=[dict(id='intro',title='Làm quen từ số 0',description='8 bước nhỏ: đọc bảng, chọn cột, sửa câu SQL và tự viết truy vấn đầu tiên.')]+tracks
    for t in tracks:
      if t['id'] in notes:t['description']=notes[t['id']][1].split('. ')[0]+'.';t['title']=notes[t['id']][0]
    # CASE-based ordering belongs after CASE has been introduced.
    lessons=warmup+lessons
    for i,l in enumerate(lessons,1):l['number']=str(i).zfill(2)
    for l in lessons:
      if l['id']=='sql-basic-select-10':
        l['explanation']+=' Tên ngắn c đặt sau Customers là bí danh bảng: c.Email nghĩa là cột Email thuộc bảng Customers.'
        l['example']='SELECT c.CustomerName\nFROM Customers c;'
    clearer={
      'sql-basic-case-null-01':'Bạn muốn chia đơn hàng theo mức doanh thu. Từ Orders, trả về OrderID và cột mới tên Tier: High nếu Revenue từ 2.000.000 VNĐ trở lên, Medium nếu từ 1.000.000 đến dưới 2.000.000 VNĐ, còn lại Low. Xét mức High trước để các khoảng không chồng nhau.',
      'sql-basic-aggregate-01':'Trong Orders, mỗi dòng là một đơn hàng. Hãy đếm tổng số đơn và trả về một dòng, một cột tên TotalOrders. Nếu bảng rỗng, kết quả phải là 0.',
      'sql-basic-group-having-01':'Bạn muốn biết mỗi khu vực có bao nhiêu khách. Từ Customers, trả về Region và cột CustomerCount là số khách của từng khu vực. Các khách thiếu Region cũng thuộc một nhóm riêng.',
      'sql-basic-group-having-02':'Bạn muốn xem tổng doanh thu của từng trạng thái đơn hàng. Từ Orders, trả về Status và cột Revenue là tổng Revenue trong mỗi nhóm trạng thái. Không lọc riêng trạng thái Paid.',
      'sql-basic-group-having-03':'Bạn muốn biết doanh thu đã thanh toán theo khu vực của khách. Nối Orders với Customers qua CustomerID, chỉ giữ đơn có Status bằng Paid và có khách khớp. Trả về Region và Revenue là tổng doanh thu của từng khu vực.',
      'sql-basic-join-01':'Bảng Orders có mã khách nhưng không có tên. Hãy ghép Orders với Customers qua CustomerID để xem tên người đặt đơn. Chỉ giữ những đơn tìm thấy khách tương ứng. Kết quả gồm OrderID, CustomerName, Revenue theo thứ tự đó.',
      'sql-basic-join-02':'Bạn muốn xem mọi khách hàng, kể cả khách chưa có đơn. Đặt Customers ở bên trái và dùng LEFT JOIN sang Orders qua CustomerID. Trả về CustomerID, CustomerName, OrderID. Một khách có nhiều đơn sẽ xuất hiện nhiều dòng; khách chưa có đơn có OrderID là NULL.',
      'sql-basic-subquery-01':'Bạn muốn tìm các đơn có doanh thu cao hơn mức trung bình của tất cả đơn. Trước hết tính AVG(Revenue) từ Orders trong một truy vấn con, rồi dùng giá trị đó để lọc Orders. Trả về OrderID và Revenue; không lấy đơn bằng mức trung bình.',
    }
    for l in lessons:
      if l['id'] in clearer:l['instruction']=clearer[l['id']]
    return lessons,tracks
