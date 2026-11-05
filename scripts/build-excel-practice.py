"""Build the Excel series practice workbook and matching SQLite source, without dependencies."""
from pathlib import Path
from datetime import date
from xml.sax.saxutils import escape
import zipfile,sqlite3
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/downloads';OUT.mkdir(parents=True,exist_ok=True)
orders=[['O01','2026-01-05','C01','P01','Bắc',2,100,'Paid',200],['O02','2026-01-12','C02','P02','Nam',1,300,'Paid',300],['O03','2026-01-20','C01','P01','Bắc',1,100,'Paid',100],['O04','2026-02-03','C03','P01','Bắc',3,100,'Paid',300],['O05','2026-02-14','C02','P02','Nam',1,300,'Paid',300],['O06','2026-02-20','C04','P03','Nam',1,450,'Paid',450]]
sheets=[('Readme',[
 ['Excel for Data Analyst','Hướng dẫn thực hành'],['Sales','Bảng Sales gồm 6 đơn, doanh thu Bắc 600; Nam 1050; tổng 1650 VND.'],['Products','Danh mục có 3 ProductID duy nhất; dùng để Merge và tra cứu.'],['Monthly','Dữ liệu doanh thu 3 tháng; tạo danh sách chọn F2 và công thức tra cứu G2:I2.'],['Fractions','A2/B2 là 3/4 và 1/2; A3/B3 là 2 1/2 và 1 1/4. Đối chiếu kết quả cột C:F.'],['Lưu ý','Các bài cơ bản có ví dụ nhỏ riêng: nhập vào một sheet trống. Luôn giữ bản sao dữ liệu gốc.'],['Power Query','Merge Sales với Products theo ProductID: left outer join, giữ đúng 6 dòng.'],['SQLite','File SQLite đi kèm dùng cùng 6 đơn, bảng sales có tên cột snake_case.'],['Power BI','Sales: Sum of Revenue theo Region. Nguồn local cần cấu hình refresh thích hợp.'],['Kiểu ngày','OrderDate chứa ngày Excel thực, hiển thị yyyy-mm-dd.'],['Công thức','Bản workbook có công thức mẫu; Excel tự tính lại khi mở. Dấu phân cách nhập công thức phụ thuộc thiết lập vùng.']],False),
 ('Sales',[['OrderID','OrderDate','CustomerID','ProductID','Region','Quantity','UnitPrice','Status','Revenue']]+orders,True),
 ('Products',[['ProductID','ProductName','Category'],['P01','Sổ tay','Văn phòng phẩm'],['P02','Bút máy','Văn phòng phẩm'],['P03','Đèn bàn','Gia dụng']],True),
 ('Monthly',[['ProductID','Tháng 1','Tháng 2','Tháng 3'],['P01',100,150,120],['P02',200,180,240],['P03',300,250,350]],True),
 ('Fractions',[['A','B','Tổng','Hiệu','Tích','Thương'],[.75,.5,('A2+B2',1.25),('A2-B2',.25),('A2*B2',.375),('A2/B2',1.5)],[2.5,1.25,('A3+B3',3.75),('A3-B3',1.25),('A3*B3',3.125),('A3/B3',2)]],False)]
NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
def col(i):
 result=''
 while i: i,r=divmod(i-1,26);result=chr(65+r)+result
 return result
with zipfile.ZipFile(OUT/'excel-data-analyst-practice.xlsx','w',zipfile.ZIP_DEFLATED) as z:
 types=['<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>','<Default Extension="xml" ContentType="application/xml"/>','<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>','<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>']
 z.writestr('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
 z.writestr('xl/workbook.xml',f'<workbook xmlns="{NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+''.join(f'<sheet name="{name}" sheetId="{i}" r:id="rId{i}"/>' for i,(name,_,_) in enumerate(sheets,1))+'</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>')
 z.writestr('xl/_rels/workbook.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+''.join(f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in range(1,len(sheets)+1))+f'<Relationship Id="rId{len(sheets)+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
 z.writestr('xl/styles.xml',f'<styleSheet xmlns="{NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="13" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>')
 for i,(name,rows,table) in enumerate(sheets,1):
  types.append(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>')
  parts=[]
  for r,row in enumerate(rows,1):
   cells=[]
   for c,value in enumerate(row,1):
    style=1 if r==1 else 3 if name=='Fractions' else 2 if name=='Sales' and c==2 else 0
    attrs=f'r="{col(c)}{r}" s="{style}"'
    if name=='Sales' and c==2 and r>1:value=(date.fromisoformat(value)-date(1899,12,30)).days
    if isinstance(value,tuple):body=f'<f>{escape(value[0])}</f><v>{value[1]}</v>';kind=''
    elif isinstance(value,(int,float)):body=f'<v>{value}</v>';kind=''
    else:body='<is><t>'+escape(value)+'</t></is>';kind=' t="inlineStr"'
    cells.append(f'<c {attrs}{kind}>{body}</c>')
   parts.append(f'<row r="{r}">'+''.join(cells)+'</row>')
  tablepart=''
  if table:
   ref=f'A1:{col(len(rows[0]))}{len(rows)}'
   tablepart='<tableParts count="1"><tablePart r:id="rId1"/></tableParts>'
   z.writestr(f'xl/worksheets/_rels/sheet{i}.xml.rels',f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table{i}.xml"/></Relationships>')
   z.writestr(f'xl/tables/table{i}.xml',f'<table xmlns="{NS}" id="{i}" name="{name}" displayName="{name}" ref="{ref}" totalsRowShown="0"><autoFilter ref="{ref}"/><tableColumns count="{len(rows[0])}">'+''.join(f'<tableColumn id="{c}" name="{escape(h)}"/>' for c,h in enumerate(rows[0],1))+'</tableColumns><tableStyleInfo name="TableStyleMedium4" showFirstColumn="0" showLastColumn="0" showRowStripes="1" showColumnStripes="0"/></table>')
   types.append(f'<Override PartName="/xl/tables/table{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>')
  z.writestr(f'xl/worksheets/sheet{i}.xml',f'<worksheet xmlns="{NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><dimension ref="A1:{col(len(rows[0]))}{len(rows)}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="{len(rows[0])}" width="{75 if name=="Readme" else 18}" customWidth="1"/></cols><sheetData>'+''.join(parts)+'</sheetData>'+tablepart+'</worksheet>')
 z.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+''.join(types)+'</Types>')
path=OUT/'excel-data-analyst.db'
if path.exists():path.unlink()
db=sqlite3.connect(path)
db.execute('CREATE TABLE sales(order_id TEXT PRIMARY KEY,order_date TEXT,customer_id TEXT,product_id TEXT,region TEXT,quantity REAL,unit_price REAL,status TEXT,revenue REAL)')
db.executemany('INSERT INTO sales VALUES(?,?,?,?,?,?,?,?,?)',orders)
db.execute('CREATE TABLE products(product_id TEXT PRIMARY KEY,product_name TEXT,category TEXT)')
db.executemany('INSERT INTO products VALUES(?,?,?)',sheets[2][1][1:])
db.commit();assert db.execute('SELECT COUNT(*),SUM(revenue) FROM sales').fetchone()==(6,1650)
db.close()
print('Built Excel workbook (5 sheets, 3 tables) and SQLite practice database')
