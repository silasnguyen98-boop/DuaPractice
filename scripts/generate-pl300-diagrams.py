from pathlib import Path
from html import escape
import csv,json
root=Path(__file__).resolve().parent.parent
out=root/'public/images/pl300'
out.mkdir(parents=True,exist_ok=True)
green='#19765c';ink='#193c31';muted='#587065'
def text(x,y,value,size=22,color=ink,weight=400):return f'<text x="{x}" y="{y}" fill="{color}" font-size="{size}" font-weight="{weight}">{escape(str(value))}</text>'
def rect(x,y,w,h,fill='#ffffff',stroke='#c7dfd2',radius=14):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" stroke="{stroke}"/>'
def line(x1,y1,x2,y2,dashed=False):return f'<path d="M{x1},{y1} L{x2},{y2}" fill="none" stroke="{green}" stroke-width="3" marker-end="url(#arrow)"'+(' stroke-dasharray="8 6"' if dashed else '')+'/>'
def save(name,height,title,parts):
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="{height}" viewBox="0 0 1100 {height}" role="img" aria-labelledby="title"><title id="title">{escape(title)}</title><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="{green}"/></marker></defs><rect width="1100" height="{height}" fill="#f5f9f6"/><g font-family="Arial, sans-serif">'+text(36,48,'DUA DATALAB · PL-300',16,green,700)+text(36,88,title,28,ink,700)+''.join(parts)+'</g></svg>'
 (out/(name+'.svg')).write_text(svg)
parts=[]
for i,(title,weight,items) in enumerate([
 ('Chuẩn bị dữ liệu','25–30%',['Nguồn → Power Query','Kiểu dữ liệu · lọc · ghép bảng']),
 ('Mô hình & DAX','25–30%',['Quan hệ → phép tính','Star schema · filter context']),
 ('Báo cáo & phân tích','25–30%',['Visual → insight','Slicer · drillthrough · Copilot']),
 ('Quản lý & bảo mật','15–20%',['Service → người xem','Workspace · refresh · RLS'])]):
 x=36+i*267;parts+=[rect(x,125,245,225),text(x+18,166,str(i+1),30,green,700),text(x+18,204,title,19,ink,700),text(x+18,242,weight,25,green,700),text(x+18,285,items[0],17),text(x+18,320,items[1],16,muted)]
parts+=[text(36,394,'Đi theo quy trình: dữ liệu → model → report → phân phối có kiểm soát.',22)]
save('exam-skills',430,'Bốn nhóm kỹ năng PL-300',parts)
parts=[]
for x,y,w,h,title,rows in [
 (36,140,245,185,'Products',['ProductID · khóa duy nhất','ProductName','Category · UnitCost']),
 (36,395,245,140,'Regions',['Region · khóa duy nhất']),
 (420,160,280,350,'Sales',['OrderID · ProductID','Region','OrderDate · ShipDate','Quantity · UnitPrice','DiscountRate']),
 (795,140,270,230,'Date',['Date · khóa duy nhất','Year · YearMonth','MonthNo · YearMonthSort'])]:
 parts+=[rect(x,y,w,h),rect(x,y,w,48,'#e4f1e9'),text(x+16,y+32,title,22,green,700)]
 for i,row in enumerate(rows):parts.append(text(x+16,y+84+i*40,row,17))
parts+=[line(281,225,420,250),text(292,214,'1',20,green,700),text(393,235,'*',24,green,700),line(281,445,420,405),text(292,433,'1',20,green,700),text(393,399,'*',24,green,700),line(795,200,700,270),text(755,192,'1',20,green,700),text(717,250,'*',24,green,700),line(795,310,700,345,True),text(768,337,'1',20,green,700),text(715,345,'*',24,green,700),text(760,420,'Nét liền: OrderDate active',18),text(760,454,'Nét đứt: ShipDate inactive',18),text(36,590,'Single: dimension lọc Sales. Quan hệ ngày giao dùng USERELATIONSHIP.',21)]
save('sales-star-schema',630,'Mô hình của bộ dữ liệu bán hàng',parts)
parts=[rect(36,130,1028,270),text(64,172,'Tháng 2025',21,green,700),text(305,172,'Revenue',21,green,700),text(525,172,'Revenue YTD',21,green,700),text(785,172,'Theo ngày giao',21,green,700)]
for i,(month,revenue,ytd,shipped) in enumerate([('01',380,380,200),('02',600,980,780),('03',450,1430,450)]):
 y=230+i*64
 parts+=[text(64,y,month,24),text(305,y,f'{revenue:,}'.replace(',','.'),25),text(525,y,f'{ytd:,}'.replace(',','.'),25,green,700),text(785,y,f'{shipped:,}'.replace(',','.'),25)]
parts+=[text(36,452,'YTD tháng 2 = 380 + 600 = 980',25,green,700),text(36,498,'Đơn 2: đặt 10/01 → giao 01/02 → 180 chuyển sang tháng 2 khi dùng ShipDate.',20),text(36,544,'Đơn vị: nghìn đồng · Bỏ filter vùng/sản phẩm khi kiểm tra các tổng này.',18,muted)]
save('revenue-time-checkpoints',580,'Đối chiếu ngày đặt, ngày giao và lũy kế',parts)
with (root/'public/datasets/pl300/Sales.csv').open() as f:sales=list(csv.DictReader(f))
def revenue(rows):return round(sum(float(r['Quantity'])*float(r['UnitPrice'])*(1-float(r['DiscountRate'])) for r in rows))
parts=[text(36,128,'Region: Tất cả     |     Thời gian: Quý I/2025     |     Đơn vị: nghìn đồng',18,muted)]
for i,(label,value) in enumerate([('Revenue',revenue(sales)),('Orders',len(sales)),('Quantity',sum(int(r['Quantity']) for r in sales))]):
 x=36+i*350;parts+=[rect(x,155,328,125),text(x+22,192,label,20,muted),text(x+22,250,str(value).replace('1430','1.430'),40,green,700)]
parts+=[rect(36,310,510,275),text(58,352,'Doanh thu theo sản phẩm',22,ink,700),rect(570,310,494,275),text(592,352,'Doanh thu theo tháng',22,ink,700)]
for i,product in enumerate(['P01','P02','P03']):
 y=395+i*62;value=revenue([r for r in sales if r['ProductID']==product]);parts+=[text(58,y+12,product,18),rect(120,y-10,value/500*300,30,green,green,4),text(442,y+12,value,19)]
for i,month in enumerate(['2025-01','2025-02','2025-03']):
 y=395+i*62;value=revenue([r for r in sales if r['OrderDate'].startswith(month)]);parts+=[text(592,y+12,month[5:],18),rect(650,y-10,value/600*300,30,green,green,4),text(979,y+12,value,19)]
parts+=[rect(36,610,1028,75,'#e4f1e9'),text(58,657,'Kiểm tra NorthOnly: 3 đơn · Revenue = '+str(revenue([r for r in sales if r['Region']=='North'])),24,green,700)]
save('report-layout',720,'Bố cục report và số liệu cần đạt',parts)
parts=[]
for i,(title,rows) in enumerate([
 ('Ôn kỹ năng',['Làm lại case','Đối chiếu kết quả','Practice Assessment']),
 ('Đặt lịch',['Trang chứng chỉ','Tên pháp lý khớp ID','Phí · ngôn ngữ · giờ thi']),
 ('Chuẩn bị thi',['Exam sandbox','Đọc xác nhận lịch thi','Thực hiện chỉ dẫn thi']),
 ('Sau kỳ thi',['Đọc score report','Ôn lại nhóm còn yếu','Theo dõi gia hạn'])]):
 x=36+i*267;parts+=[rect(x,145,245,230),text(x+18,186,str(i+1),28,green,700),text(x+18,228,title,22,ink,700)]
 for j,row in enumerate(rows):parts.append(text(x+18,274+j*35,row,16,muted))
parts+=[text(36,425,'Đăng ký và xem chính sách hiện hành trên Microsoft Learn / Pearson VUE.',21)]
save('exam-workflow',465,'Từ ôn tập đến ngày thi',parts)
print('5 PL-300 SVG diagrams generated')
