"""Build lesson-specific logical animations from fixtures and verified SQL Server results."""
import json
import re
import hashlib
from pathlib import Path
from collections import defaultdict

topics=json.loads(Path('src/sqlAnalystAdvancedTopics.json').read_text())
fixtures=json.loads(Path('src/sqlAdvancedData.json').read_text())[0]['tables']
results=json.loads(Path('src/sqlAdvancedExampleResults.json').read_text())
source={t['name']:t for t in fixtures}
def records(name):
 t=source[name]
 return [dict(zip(t['columns'],row)) for row in t['rows']]
def table(name,columns,rows,styles=None):
 return dict(name=name,columns=columns,rows=rows,**({'styles':styles} if styles else {}))
def project(name,columns=None,rows=None,styles=None):
 cols=columns or source[name]['columns']
 data=records(name) if rows is None else rows
 return table(name,cols,[[r.get(c) for c in cols] for r in data],styles)
def stage(title,description,tables,code='',operators=None):
 return dict(title=title,description=description,tables=tables,code=code,**({'operators':operators} if operators else {}))
def output(t):
 r=results[t['id']]['result']
 return table('Kết quả SQL Server',r['columns'],r['values'])
def inputs(t):
 arr=[]
 for name in t['sqlServerTables']:
  cols=[c for c in source[name]['columns'] if re.search(r'\b'+c+r'\b',t['example'])]
  key=source[name]['columns'][0]
  cols=list(dict.fromkeys([key]+cols))[:7]
  arr.append(project(name,cols))
 return arr[:2]
def finish(t,description='Đối chiếu bảng kết quả với code chạy thử bên dưới. Các giá trị này được lấy từ SQL Server trên cùng dữ liệu mẫu.'):
 return stage('Kết quả',description,[output(t)])
orders=records('Orders');customers=records('Customers');monthly=records('MonthlySales')
paid=[r for r in orders if r['Status']=='Paid']
O=['OrderID','CustomerID','OrderDate','Revenue','Status']
M=['CustomerID','MonthStart','Revenue']
visuals={}
for t in topics:
 assert results[t['id']]['sqlHash']==hashlib.sha256(t['example'].encode()).hexdigest(), 'Refresh SQL Server snapshot: '+t['id']
 key=t['id'];ch=int(key.split('-')[-2]);li=int(key.split('-')[-1])
 steps=[stage('Dữ liệu đầu vào','Đọc tên cột và từng dòng trước khi áp dụng câu lệnh. Đây là dữ liệu mẫu dùng trong bài.',inputs(t))]
 if ch==1:
  if li in [1,3]:
   steps.append(stage('Giữ đơn Paid','WHERE loại các đơn chưa thanh toán trước khi tính window.',[project('Orders',O,orders,['included' if r['Status']=='Paid' else 'excluded' for r in orders])],"WHERE Status='Paid'"))
  result=output(t);cols=result['columns'];rows=result['rows']
  for i,row in enumerate(rows):
   customer=row[cols.index('CustomerID')] if 'CustomerID' in cols else None
   customer_label=customer if customer is not None else 'NULL'
   if li in [1,2,3]:
    base=sorted(paid if li in [1,3] else orders,key=(lambda r:(-r['Revenue'],r['OrderID'])) if li==3 else (lambda r:(r['CustomerID'] or -1,r['OrderDate'],r['OrderID'])))
    current=next((r for r in base if r['OrderID']==row[cols.index('OrderID')]),None)
    group=[r for r in base if r['CustomerID']==customer] if li!=3 else [r for r in base if r['Revenue']==row[cols.index('Revenue')]]
    styles=['active' if r is current else 'included' if r in group else 'default' for r in base]
    message=(f"Đơn {current['OrderID']}: cộng các đơn Paid của khách {customer_label}; giữ nguyên một dòng cho mỗi đơn." if li==1 else f"Đơn {current['OrderID']}: thứ tự bắt đầu lại trong khách {customer_label}." if li==2 else f"Doanh thu {current['Revenue']}: các đơn đồng doanh thu cùng RANK/DENSE_RANK, còn ROW_NUMBER phân định bằng OrderID.")
    boards=[project('Orders',O,base,styles),table('Kết quả SQL Server',cols,rows[:i+1],['default']*i+['active'])]
   else:
    base=sorted(monthly,key=lambda r:(r['CustomerID'],r['MonthStart']))
    group=[r for r in base if r['CustomerID']==customer]
    month=row[cols.index('MonthStart')];pos=next(j for j,r in enumerate(group) if r['MonthStart']==month)
    selected=group[max(0,pos-1):pos+2] if li==4 else group if li==5 else group[:pos+1] if li==6 else group[max(0,pos-2):pos+1]
    current=group[pos]
    styles=['active' if r is current else 'included' if r in selected else 'default' for r in base]
    message=(f"Khách {customer_label}, tháng {month}: nhìn một dòng trước và một dòng sau trong cùng khách." if li==4 else f"Khách {customer_label}: khung phủ toàn nhóm; đọc giá trị ở hai đầu theo MonthStart." if li==5 else f"Khách {customer_label}, tháng {month}: cộng {len(selected)} dòng từ đầu nhóm đến dòng hiện tại." if li==6 else f"Khách {customer_label}, tháng {month}: AVG dùng {len(selected)} dòng trong khung tối đa ba dòng.")
    boards=[project('MonthlySales',M,base,styles),table('Kết quả SQL Server',cols,rows[:i+1],['default']*i+['active'])]
   steps.append(stage(f'Dòng {i+1} / {len(rows)}',message,boards))
  steps.append(finish(t,'Mỗi dòng đầu vào giữ được vị trí của nó; các cột window được bổ sung theo partition, thứ tự và khung đã chọn.'))
 elif ch==2:
  if li==1:
   steps.append(stage('Đánh dấu điều kiện','CASE xác định dòng góp vào KPI Paid, Cancelled hay không góp vào hai nhóm đó.',[project('Orders',['OrderID','Revenue','Status'],orders,['included' if r['Status']=='Paid' else 'active' if r['Status']=='Cancelled' else 'excluded' for r in orders])],"CASE WHEN Status='Paid' THEN Revenue ELSE 0 END"))
  elif li==2:
   sample=table('sample',['Revenue','OrderCount'],[[120,2],[0,0],[None,0]])
   steps[0]['tables']=[sample]
   steps.append(stage('Bảo vệ mẫu số','NULLIF biến OrderCount bằng 0 thành NULL. NULL doanh thu và số 0 vẫn là hai trạng thái khác nhau.',[table('sample',['Revenue','OrderCount','SafeDenominator'],[[120,2,2],[0,0,None],[None,0,None]])],'NULLIF(OrderCount,0)'))
  elif li==3:
   data=records('Customers')
   steps.append(stage('Chuẩn hóa email','TRIM bỏ khoảng trắng hai đầu, LOWER thống nhất chữ thường; giữ cột gốc để đối chiếu.',[table('Email sau chuẩn hóa',['CustomerID','Email gốc','CleanEmail'],[[r['CustomerID'],r['Email'],r['Email'].strip().lower() if r['Email'] else None] for r in data])],'LOWER(TRIM(Email))'))
   steps.append(stage('Tìm dấu @','Chỉ tách miền khi CHARINDEX tìm thấy dấu @. Email NULL hoặc thiếu @ không được tự coi là hợp lệ.',[table('Vị trí tách',['CustomerID','Email','Vị trí @'],[[r['CustomerID'],r['Email'],None if r['Email'] is None else r['Email'].find('@')+1] for r in data])],"CHARINDEX('@',Email)"))
  elif li==4:
   steps.append(stage('Chọn tháng 1/2026','Giữ ngày từ 01/01 đến trước 01/02. Các dòng ngoài khoảng mờ đi và không vào kết quả.',[project('Orders',O,orders,['included' if '2026-01-01'<=r['OrderDate']<'2026-02-01' else 'excluded' for r in orders])],"OrderDate>='2026-01-01' AND OrderDate<'2026-02-01'"))
  elif li==5:
   steps[0]['tables']=[table('sample',['RawValue'],[['120.50'],['abc'],[None]])]
   steps.append(stage('Thử chuyển kiểu','120.50 chuyển thành số. abc chuyển thất bại thành NULL; NULL từ nguồn vẫn giữ NULL.',[table('Chuyển kiểu',['RawValue','ParsedAmount'],[['120.50',120.5],['abc',None],[None,None]],['included','excluded','default'])],'TRY_CAST(RawValue AS decimal(12,2))'))
  elif li==6:
   steps[0]['tables']=[project('Orders',['CustomerID','Status','Revenue'])]
   grouped=defaultdict(lambda:{'Paid':None,'Cancelled':None})
   for r in orders:
    grouped[r['CustomerID']]
    if r['Status'] in ['Paid','Cancelled']:grouped[r['CustomerID']][r['Status']]=(grouped[r['CustomerID']][r['Status']] or 0)+r['Revenue']
   steps.append(stage('PIVOT theo trạng thái','Gom theo CustomerID và đưa Paid/Cancelled thành cột; ô chưa có trạng thái tương ứng giữ NULL.',[table('PIVOT',['CustomerID','Paid','Cancelled'],[[k,v['Paid'],v['Cancelled']] for k,v in sorted(grouped.items(),key=lambda p:p[0] or -1)])],"PIVOT(SUM(Revenue) FOR Status IN ([Paid],[Cancelled]))"))
   steps.append(stage('Đổi sang bảng quý','Truy vấn thứ hai bắt đầu từ ProductQuarter, không dùng kết quả PIVOT trước đó.',[project('ProductQuarter')]))
  steps.append(finish(t))
 elif ch==3:
  if li==1:
   averages={c:sum(r['Revenue'] for r in orders if r['CustomerID']==c)/len([r for r in orders if r['CustomerID']==c]) for c in set(r['CustomerID'] for r in orders) if c is not None}
   steps.append(stage('Trung bình của từng khách','Mỗi đơn dùng mốc trung bình của chính CustomerID đó, không dùng trung bình toàn bảng.',[table('Mốc so sánh',['OrderID','CustomerID','Revenue','CustomerAverage'],[[r['OrderID'],r['CustomerID'],r['Revenue'],averages.get(r['CustomerID'])] for r in orders])],'WHERE x.CustomerID=o.CustomerID'))
   steps.append(stage('So sánh từng đơn','Chỉ giữ Revenue lớn hơn trung bình; CustomerID NULL không khớp phép so sánh bằng.',[project('Orders',O,orders,['included' if r['CustomerID'] is not None and r['Revenue']>averages[r['CustomerID']] else 'excluded' for r in orders])],'o.Revenue > (SELECT AVG(x.Revenue) ...)'))
  elif li==2:
   employees=records('Employees');known=[r for r in employees if r['ManagerID'] is None];seen={r['EmployeeID'] for r in known};level=0
   steps.append(stage('Phần neo','Bắt đầu từ nhân viên không có quản lý.',[project('Employees',['EmployeeID','EmployeeName','ManagerID'],employees,['active' if r in known else 'default' for r in employees])],'WHERE ManagerID IS NULL'))
   while True:
    children=[r for r in employees if r['ManagerID'] in seen and r['EmployeeID'] not in seen]
    if not children:break
    seen.update(r['EmployeeID'] for r in children);level+=1
    steps.append(stage(f'Mở rộng cây · lượt {level}','Dùng các quản lý đã tìm thấy để lấy thêm cấp dưới; dừng khi không còn nhân viên mới.',[project('Employees',['EmployeeID','EmployeeName','ManagerID'],employees,['active' if r in children else 'included' if r['EmployeeID'] in seen else 'default' for r in employees])]))
  elif li==3:
   sums=defaultdict(float);counts=defaultdict(int)
   for r in orders:
    counts[r['CustomerID']]+=1
    if r['Status']=='Paid':sums[r['CustomerID']]+=r['Revenue']
   steps.append(stage('CTE doanh thu','Chỉ cộng Revenue của đơn Paid, một dòng mỗi CustomerID.',[table('rev',['CustomerID','Revenue'],[[k,v] for k,v in sums.items()])],"WHERE Status='Paid' GROUP BY CustomerID"))
   steps.append(stage('CTE số đơn','CTE cnt đếm mọi trạng thái. Chú ý phạm vi khác CTE doanh thu Paid.',[table('cnt',['CustomerID','N'],[[k,v] for k,v in counts.items()])],'COUNT(*) GROUP BY CustomerID'))
  elif li==4:
   for c in customers:
    matched=sorted([r for r in orders if r['CustomerID']==c['CustomerID']],key=lambda r:(r['OrderDate'],r['OrderID']),reverse=True)
    steps.append(stage(f"Khách {c['CustomerID']}",'OUTER APPLY lấy đơn mới nhất; nếu không có đơn vẫn giữ khách với giá trị NULL.',[project('Customers',['CustomerID','CustomerName'],customers,['active' if r is c else 'default' for r in customers]),project('Orders',O,matched[:1])],'OUTER APPLY (SELECT TOP(1) ... ORDER BY OrderDate DESC,OrderID DESC)'))
  elif li==5:
   ranked=[]
   for cid in sorted(set(r['CustomerID'] for r in orders),key=lambda x:x or -1):
    group=sorted([r for r in orders if r['CustomerID']==cid],key=lambda r:(r['OrderDate'],r['OrderID']))
    ranked.extend([dict(r,rn=i+1) for i,r in enumerate(group)])
   steps.append(stage('Xếp thứ tự trong nhóm','ROW_NUMBER bắt đầu lại cho mỗi khách, theo ngày mua tăng dần.',[table('ranked',['OrderID','CustomerID','OrderDate','rn'],[[r['OrderID'],r['CustomerID'],r['OrderDate'],r['rn']] for r in ranked])]))
   steps.append(stage('Lọc ở truy vấn ngoài','Giữ tối đa hai đơn đầu mỗi khách, không phải hai đơn doanh thu cao nhất.',[table('ranked',['OrderID','CustomerID','OrderDate','rn'],[[r['OrderID'],r['CustomerID'],r['OrderDate'],r['rn']] for r in ranked],['included' if r['rn']<=2 else 'excluded' for r in ranked])],'WHERE rn<=2'))
  steps.append(finish(t))
 elif ch==4:
  if li in [1,6]:
   if li==6:
    steps.append(stage('Chuỗi lệnh và giá trị tách riêng','@sql giữ cấu trúc truy vấn, @Min nhận giá trị có kiểu; không nối số trực tiếp vào SQL.',[table('Tham số',['Tên','Kiểu','Giá trị'],[['@Min','decimal(18,2)',1000000]])],"EXEC sp_executesql @sql,N'@Min DECIMAL(18,2)',@Min=1000000"))
   else:
    steps.append(stage('Khai báo biến','@MinRevenue nhận giá trị 1.000.000 trước khi WHERE sử dụng.',[table('Biến',['Tên','Kiểu','Giá trị'],[['@MinRevenue','decimal(18,2)',1000000]])],'DECLARE @MinRevenue DECIMAL(18,2)=1000000'))
   steps.append(stage('Lọc bằng giá trị tham số','Revenue phải lớn hơn 1.000.000; đơn bằng ngưỡng bị loại vì dùng >, không phải >=.',[project('Orders',['OrderID','Revenue'],orders,['included' if r['Revenue']>1000000 else 'excluded' for r in orders])],'WHERE Revenue>'+('@MinRevenue' if li==1 else '@Min')))
  elif li==2:
   steps.append(stage('Tạo procedure','Định nghĩa GetPaidTotal được lưu trong sandbox. Chưa gọi EXEC thì chưa trả bảng doanh thu.',[table('Routine',['Tên','Loại','Trạng thái'],[['dbo.GetPaidTotal','Procedure','Đã tạo, chưa gọi']])],'CREATE OR ALTER PROCEDURE dbo.GetPaidTotal ...'))
   steps.append(stage('EXEC và chọn đơn Paid','Khi gọi procedure, WHERE giữ Paid rồi SUM cộng Revenue của các dòng đó.',[project('Orders',['OrderID','Revenue','Status'],orders,['included' if r['Status']=='Paid' else 'excluded' for r in orders])],'EXEC dbo.GetPaidTotal'))
  elif li in [3,4]:
   start='2026-01-01' if li==3 else '2026-02-01';end='2026-03-01' if li==3 else None
   params=[['@StartDate',start]]+([['@EndDate',end]] if end else [])
   steps.append(stage('Truyền tham số','Ngày được truyền như giá trị có kiểu, không phải ghép vào tên cột.',[table('Tham số',['Tên','Giá trị'],params)],'EXEC dbo.GetOrdersByDate ...' if li==3 else "SELECT * FROM dbo.OrdersSince('2026-02-01')"))
   steps.append(stage('Áp dụng khoảng ngày','Giữ đầu kỳ và loại mốc cuối kỳ.' if end else 'Hàm nhận một mốc bắt đầu; giữ mọi đơn từ mốc đó trở đi.',[project('Orders',O,orders,['included' if r['OrderDate']>=start and (not end or r['OrderDate']<end) else 'excluded' for r in orders])],'WHERE OrderDate>=@StartDate'+(' AND OrderDate<@EndDate' if end else '')))
  elif li==5:
   steps[0]['tables']=[table('Biến',['@i','Điều kiện @i<=5'],[[1,'Đúng']]),table('@Numbers',['n'],[])]
   for n in range(1,6):
    steps.append(stage(f'WHILE · lượt {n}',f'Chèn {n} vào bảng biến rồi tăng @i thành {n+1}. '+('Điều kiện ở lượt kế tiếp sai, vòng lặp dừng.' if n==5 else 'Quay lại kiểm tra điều kiện.'),[table('Biến',['@i sau SET','Điều kiện lượt sau'],[[n+1,'Đúng' if n<5 else 'Sai']]),table('@Numbers',['n'],[[j] for j in range(1,n+1)],['default']*(n-1)+['active'])],'INSERT INTO @Numbers VALUES(@i); SET @i=@i+1;'))
  steps.append(finish(t))
 elif ch==5:
  if li==1:
   steps.append(stage('Lọc nguồn','SELECT chỉ giữ OrderID và Revenue của đơn Paid.',[project('Orders',['OrderID','Revenue','Status'],orders,['included' if r['Status']=='Paid' else 'excluded' for r in orders])],"WHERE Status='Paid'"))
   steps.append(stage('Ghi vào bảng tạm','SELECT INTO tạo #Paid và lưu tập dòng trung gian trong cùng phiên.',[table('#Paid',['OrderID','Revenue'],[[r['OrderID'],r['Revenue']] for r in paid])],'SELECT OrderID,Revenue INTO #Paid FROM Orders ...'))
  elif li==2:
   data=records('Customers');selected=[r for r in data if r['Region']=='North']
   steps.append(stage('Chọn khách North','INSERT SELECT lấy CustomerID của khách thuộc Region North.',[project('Customers',['CustomerID','CustomerName','Region'],data,['included' if r['Region']=='North' else 'excluded' for r in data])],"WHERE Region='North'"))
   steps.append(stage('Ghi vào bảng biến','@Ids lưu các ID trong phạm vi batch này; SELECT cuối đọc chính bảng biến.',[table('@Ids',['CustomerID'],[[r['CustomerID']] for r in selected])],'INSERT INTO @Ids SELECT CustomerID FROM Customers ...'))
  else:
   accounts=records('Accounts');debit=[dict(r,Balance=r['Balance']-(100 if r['AccountID']==1 else 0)) for r in accounts]
   steps.append(stage('BEGIN TRANSACTION','Mở giao dịch. Dữ liệu chưa thay đổi; các bước tiếp theo chưa được xác nhận.',[project('Accounts',rows=accounts)],'BEGIN TRANSACTION'))
   steps.append(stage('Trừ tài khoản 1','Số dư 1.000 → 900 trong giao dịch đang mở. Chưa commit.',[project('Accounts',rows=debit,styles=['active','default','default'])],'UPDATE Accounts SET Balance=Balance-100 WHERE AccountID=1'))
   if li==3:
    credit=[dict(r,Balance=r['Balance']+(100 if r['AccountID']==2 else 0)) for r in debit]
    steps.append(stage('Cộng tài khoản 2','Số dư tài khoản 2: 500 → 600. Tổng số dư vẫn là 1.500.',[project('Accounts',rows=credit,styles=['default','active','default'])],'UPDATE Accounts SET Balance=Balance+100 WHERE AccountID=2'))
    steps.append(stage('COMMIT','Xác nhận cả hai thay đổi: số dư cuối là 900, 600 và 0.',[project('Accounts',rows=credit)],'COMMIT TRANSACTION'))
   else:
    if li==4:steps.append(stage('Lỗi chuyển sang CATCH','THROW tạo lỗi nghiệp vụ sau khi đã trừ 100; nhánh COMMIT bị bỏ qua.',[project('Accounts',rows=debit,styles=['active','default','default'])],"THROW 50001,'Demo business error',1"))
    steps.append(stage('ROLLBACK','Hủy thay đổi chưa commit: tài khoản 1 trở về 1.000, tài khoản 2 vẫn là 500.',[project('Accounts',rows=accounts,styles=['active','default','default'])],'ROLLBACK TRANSACTION'))
  steps.append(finish(t))
 elif ch==6:
  if li in [1,3]:
   steps.append(stage('WHERE chọn tập kết quả','Đơn Paid được giữ trong kết quả. Đây là mô phỏng điều kiện logic, không mô tả thứ tự thực thi vật lý.',[project('Orders',O,orders,['included' if r['Status']=='Paid' else 'excluded' for r in orders])],"WHERE Status='Paid'"))
   steps.append(stage('Plan do SQL Server trả về','Các toán tử dưới đây được đọc từ actual plan của chính ví dụ. Bảng nhỏ có thể được quét dù đã có index.',[output(t)],'SET STATISTICS XML ON',results[key]['operators']))
  elif li==2:
   indexed=sorted(orders,key=lambda r:(r['OrderDate'],r['OrderID']))
   steps.append(stage('Cấu trúc truy cập theo ngày','Sắp khóa OrderDate cùng các cột được bao phủ để hiểu index hỗ trợ bộ lọc. Đây là bảng khóa minh họa, không phải nội dung trang lưu trữ thực.',[project('Orders',['OrderDate','OrderID','CustomerID','Revenue'],indexed)],'CREATE NONCLUSTERED INDEX ... ON Orders(OrderDate) INCLUDE(CustomerID,Revenue)'))
   steps.append(stage('Khoảng cần đọc','Giữ ngày từ 01/01 đến trước 01/03; index cung cấp một lựa chọn truy cập, engine vẫn tự chọn plan.',[project('Orders',['OrderDate','OrderID','CustomerID','Revenue'],indexed,['included' if '2026-01-01'<=r['OrderDate']<'2026-03-01' else 'excluded' for r in indexed])]))
  elif li==4:
   selected=[r for r in paid if '2026-01-01'<=r['OrderDate']<'2026-04-01'];sums=defaultdict(float)
   for r in selected:sums[r['CustomerID']]+=r['Revenue']
   steps.append(stage('Lọc Paid trong quý I','Loại đơn ngoài kỳ và đơn chưa thanh toán trước khi tổng hợp.',[project('Orders',O,orders,['included' if r in selected else 'excluded' for r in orders])]))
   steps.append(stage('Tổng hợp trước JOIN','Một dòng mỗi khách. INNER JOIN sau đó chỉ giữ khách có bản ghi master khớp.',[table('paid',['CustomerID','PaidRevenue'],[[k,v] for k,v in sums.items()]),project('Customers',['CustomerID','CustomerName'])],'GROUP BY CustomerID'))
  elif li==5:
   steps.append(stage('Tách dữ liệu vào và ra','Từ các dòng Orders, lọc Paid rồi tổng hợp về một dòng mỗi khách. Số dòng đầu ra không phải số trang đã đọc.',[project('Orders',['CustomerID','Revenue','Status']),output(t)],"WHERE Status='Paid' GROUP BY CustomerID"))
   steps.append(stage('Đo công việc thực thi','IO/TIME cần đọc từ Thông tin thực thi khi chạy code. Animation không tự gán số mili giây hoặc giả định bản nào nhanh hơn.',[output(t)],'SET STATISTICS IO ON; SET STATISTICS TIME ON;'))
  else:
   steps.append(stage('Lọc trực tiếp trên OrderDate','Khoảng nửa mở giữ đầu tháng 1 và loại đầu tháng 2, kể cả khi cột có thêm phần giờ.',[project('Orders',['OrderID','OrderDate'],orders,['included' if '2026-01-01'<=r['OrderDate']<'2026-02-01' else 'excluded' for r in orders])],"OrderDate>='2026-01-01' AND OrderDate<'2026-02-01'"))
   steps.append(stage('Kiểm tra tính đúng trước tốc độ','Hai cách lọc chỉ tương đương khi dùng đúng cùng kỳ. Index là lựa chọn truy cập, không thay đổi tập dòng mong muốn.',[output(t)]))
  steps.append(finish(t))
 elif ch==7:
  if li in [1,2]:
   selected=[r for r in paid if r['OrderDate']<'2026-04-01' and (li==2 or r['OrderDate']>='2026-01-01')]
   steps.append(stage('Chọn phạm vi giao dịch','Chỉ giữ Paid trong kỳ trước khi tạo chỉ số; khách chưa mua sẽ được giữ ở bước LEFT JOIN.',[project('Orders',O,orders,['included' if r in selected else 'excluded' for r in orders])]))
   grouped=defaultdict(list)
   for r in selected:grouped[r['CustomerID']].append(r)
   if li==1:
    steps.append(stage('Tổng chi tiêu theo khách','Một dòng mỗi CustomerID. Sau đó LEFT JOIN Customers và CASE gán No paid orders, High hoặc Standard.',[table('spend',['CustomerID','PaidRevenue'],[[cid,sum(r['Revenue'] for r in group)] for cid,group in grouped.items()])],'SUM(Revenue) GROUP BY CustomerID'))
   else:
    steps.append(stage('Ba chiều RFM','Lấy ngày Paid gần nhất, số đơn và tổng tiền của từng khách trước ngày chốt 01/04/2026.',[table('Trước tính Recency',['CustomerID','LastPaidDate','Frequency','Monetary'],[[cid,max(r['OrderDate'] for r in group),len(group),sum(r['Revenue'] for r in group)] for cid,group in grouped.items()])],'MAX(OrderDate), COUNT(OrderID), SUM(Revenue)'))
  elif li in [3,4]:
   activity=sorted({(r['CustomerID'],r['OrderDate'][:7]+'-01') for r in paid if r['CustomerID'] is not None})
   steps.append(stage('Một dòng mỗi khách-tháng','DISTINCT loại việc một khách có nhiều đơn trong cùng tháng; đơn vị đếm là khách hoạt động.',[table('activity',['CustomerID','MonthStart'],[list(r) for r in activity])],'SELECT DISTINCT CustomerID,MonthStart'))
   if li==3:
    firsts={cid:min(m for c,m in activity if c==cid) for cid,_ in activity}
    steps.append(stage('Xác định cohort','Tháng Paid đầu tiên quan sát được là cohort của khách.',[table('firsts',['CustomerID','CohortMonth'],[[cid,m] for cid,m in firsts.items()])],'MIN(MonthStart) GROUP BY CustomerID'))
    def months(a,b):return (int(b[:4])-int(a[:4]))*12+int(b[5:7])-int(a[5:7])
    steps.append(stage('Tuổi của cohort','MonthNumber đếm số tháng kể từ cohort; khách có nhiều đơn một tháng vẫn chỉ được tính một lần.',[table('Tuổi hoạt động',['CustomerID','CohortMonth','ActivityMonth','MonthNumber'],[[cid,firsts[cid],m,months(firsts[cid],m)] for cid,m in activity])],'DATEDIFF(month,CohortMonth,MonthStart)'))
   else:
    def nextmonth(m):
     y=int(m[:4]);n=int(m[5:7]);return f'{y+(n==12):04}-{n%12+1:02}-01'
    eligible=[(cid,m) for cid,m in activity if m<'2026-03-01']
    steps.append(stage('Kiểm tra tháng kế tiếp','Ghép đúng cùng khách và tháng kế tiếp, không lấy tùy ý kỳ quan sát tiếp theo.',[table('Ghép hoạt động',['CustomerID','MonthStart','Tháng kế tiếp','Có mua lại'],[[cid,m,nextmonth(m),'Có' if (cid,nextmonth(m)) in activity else 'Không'] for cid,m in eligible])],'b.MonthStart=DATEADD(month,1,a.MonthStart)'))
  elif li==5:
   events=[[1,'view',1],[1,'cart',2],[1,'purchase',3],[2,'view',1],[2,'cart',2],[3,'view',1],[4,'purchase',1]]
   steps[0]['tables']=[table('events',['UserID','Stage','EventTime'],events)]
   for upto,title,desc in [(1,'Bắt đầu từ view','Chỉ người 1, 2 và 3 vào funnel; người 4 chỉ purchase nên không có bước đầu.'),(2,'Cart sau view','Người 1 và 2 có cart đúng thứ tự; người 3 dừng ở view.'),(3,'Purchase sau cart','Chỉ người 1 hoàn thành cả chuỗi. Mẫu số view-to-purchase là 3, không phải mọi người dùng trong events.')]:
    vals=[[1,'Có','Có' if upto>=2 else None,'Có' if upto>=3 else None],[2,'Có','Có' if upto>=2 else None,'Không' if upto>=3 else None],[3,'Có','Không' if upto>=2 else None,'Không' if upto>=3 else None]]
    steps.append(stage(title,desc,[table('Người dùng đi qua các bước',['UserID','view','cart sau view','purchase sau cart'],vals)],['','e.EventTime>v.ViewedAt','e.EventTime>c.CartAt'][upto-1]))
  elif li==6:
   sums=defaultdict(float)
   for r in paid:sums[r['OrderDate'][:7]+'-01']+=r['Revenue']
   seq=sorted(sums.items())
   steps.append(stage('Tổng hợp theo tháng','Một dòng mỗi tháng trước khi LAG; không so sánh trực tiếp hai đơn khác nhau.',[table('m',['MonthStart','Revenue'],[[m,v] for m,v in seq])],'SUM(Revenue) GROUP BY MonthStart'))
   steps.append(stage('Đặt kỳ trước cạnh kỳ này','Tháng đầu không có kỳ trước trong dữ liệu. Chênh lệch tiền và tỷ lệ tăng trưởng là hai cột khác nhau.',[table('p',['MonthStart','Revenue','PreviousRevenue'],[[m,v,seq[i-1][1] if i else None] for i,(m,v) in enumerate(seq)])],'LAG(Revenue) OVER(ORDER BY MonthStart)'))
  steps.append(finish(t))
 elif ch==8:
  if li==1:
   selected=[r for r in paid if '2026-01-01'<=r['OrderDate']<'2026-04-01'];regions={c['CustomerID']:c['Region'] for c in customers}
   steps.append(stage('Giữ đơn Paid trong quý','Không dùng dòng chi tiết OrderItems để cộng Revenue đầu đơn.',[project('Orders',O,orders,['included' if r in selected else 'excluded' for r in orders])]))
   steps.append(stage('Bổ sung vùng khách','LEFT JOIN giữ đơn không khớp khách trong nhóm Unknown, tránh mất doanh thu.',[table('Đơn sau JOIN',['OrderID','CustomerID','Region','Revenue'],[[r['OrderID'],r['CustomerID'],regions.get(r['CustomerID']) or 'Unknown',r['Revenue']] for r in selected])],'COALESCE(c.Region,\'Unknown\')'))
  elif li==2:
   selected=sorted([r for r in paid if r['CustomerID'] is not None],key=lambda r:(r['CustomerID'],r['OrderDate'],r['OrderID']))
   steps.append(stage('Sắp chuỗi mua của từng khách','Loại CustomerID NULL và chia riêng từng khách, sắp ngày mua cùng OrderID.',[project('Orders',O,selected)],'PARTITION BY CustomerID ORDER BY OrderDate,OrderID'))
   prev={};out=[]
   for r in selected:
    out.append([r['CustomerID'],r['OrderID'],r['OrderDate'],prev.get(r['CustomerID'])]);prev[r['CustomerID']]=r['OrderDate']
   steps.append(stage('Lấy lần mua trước','Dòng đầu của mỗi khách không có PreviousOrderDate; không đổi NULL thành khoảng cách 0 ngày.',[table('purchases',['CustomerID','OrderID','OrderDate','PreviousOrderDate'],out)],'LAG(OrderDate)'))
  elif li==3:
   items=records('OrderItems');product={p['ProductID']:p for p in records('Products')};order={r['OrderID']:r for r in orders}
   joined=[[r['OrderID'],r['ProductID'],r['Quantity'],r['UnitPrice'],r['Quantity']*r['UnitPrice'],order[r['OrderID']]['Status']] for r in items if r['OrderID'] in order and r['ProductID'] in product]
   steps.append(stage('Tính ở cấp dòng hàng','Quantity × UnitPrice tạo doanh thu từng dòng; không cộng lặp lại Revenue đầu đơn sau JOIN.',[table('Dòng hàng',['OrderID','ProductID','Quantity','UnitPrice','ItemRevenue','Status'],joined,['included' if row[-1]=='Paid' else 'excluded' for row in joined])],'SUM(i.Quantity*i.UnitPrice)'))
   steps.append(stage('Gom theo sản phẩm','Chỉ dòng thuộc đơn Paid góp vào tổng sản phẩm. Cost hiện tại tạo lợi nhuận ước tính, chưa phải giá vốn lịch sử.',[table('Chi tiết Paid',['OrderID','ProductID','ItemRevenue','EstimatedGrossProfit'],[[r['OrderID'],r['ProductID'],r['Quantity']*r['UnitPrice'],r['Quantity']*(r['UnitPrice']-product[r['ProductID']]['Cost'])] for r in items if r['OrderID'] in order and order[r['OrderID']]['Status']=='Paid' and r['ProductID'] in product])],'GROUP BY p.ProductID,p.ProductName'))
  elif li==4:
   counts=defaultdict(int)
   for r in paid:
    if r['CustomerID'] is not None and '2026-01-01'<=r['OrderDate']<'2026-04-01':counts[r['CustomerID']]+=1
   steps.append(stage('Đếm đơn Paid mỗi khách trong quý','Mỗi CustomerID là một dòng; khách mua nhiều đơn vẫn chỉ là một buyer.',[table('buyers',['CustomerID','PaidOrders'],[[k,v] for k,v in counts.items()])],'COUNT(*) GROUP BY CustomerID'))
   steps.append(stage('Đánh dấu người mua lại','Repeat buyer có ít nhất hai đơn Paid trong chính quý. Đây không phải định nghĩa khách cũ theo lịch sử.',[table('buyers',['CustomerID','PaidOrders','RepeatBuyer'],[[k,v,'Có' if v>=2 else 'Không'] for k,v in counts.items()])],'CASE WHEN PaidOrders>=2 THEN 1 ELSE 0 END'))
  else:
   months=['2026-01-01','2026-02-01','2026-03-01']
   steps.append(stage('Tạo lịch ba tháng','Calendar giữ đủ ba dòng tháng kể cả tháng không có đơn Paid.',[table('calendar',['MonthStart'],[[m] for m in months])]))
   out=[]
   for m in months:
    selected=[r for r in paid if r['OrderDate'][:7]==m[:7]]
    out.append([m,len(selected),len({r['CustomerID'] for r in selected if r['CustomerID'] is not None}),sum(r['Revenue'] for r in selected)])
   steps.append(stage('LEFT JOIN và tổng hợp','Điều kiện Paid nằm trong JOIN; COUNT(OrderID) không đếm nhầm dòng tháng rỗng.',[table('monthly',['MonthStart','PaidOrders','Buyers','Revenue'],out)],"o.Status='Paid' GROUP BY c.MonthStart"))
   steps.append(stage('LAG sau tổng hợp','Đặt Revenue kỳ trước cạnh kỳ này để tính chênh lệch và GrowthRate. Tháng đầu trong lịch chưa có kỳ trước.',[table('compared',['MonthStart','Revenue','PreviousRevenue'],[[r[0],r[3],out[i-1][3] if i else None] for i,r in enumerate(out)])],'LAG(Revenue) OVER(ORDER BY MonthStart)'))
  steps.append(finish(t))
 else:raise ValueError(key)
 assert len(steps)>=3,key
 for s in steps:
  assert s['tables'],(key,s['title'])
  for board in s['tables']:
   assert all(len(row)==len(board['columns']) for row in board['rows']),(key,board['name'])
   assert 'styles' not in board or len(board['styles'])==len(board['rows']),(key,board['name'])
 visuals[key]=dict(title=t['title'],steps=steps)
assert len(visuals)==46
Path('src/sqlAdvancedVisuals.json').write_text(json.dumps(visuals,ensure_ascii=False,indent=2)+'\n')
print('Generated',len(visuals),'animations with',sum(len(v['steps']) for v in visuals.values()),'states')
