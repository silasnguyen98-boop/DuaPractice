import json,csv,collections,datetime,zipfile,html
from pathlib import Path
from decimal import Decimal,ROUND_HALF_UP
p=json.load(open('/tmp/garden-repricing-final-20261107.json'));applied=json.load(open('/tmp/garden-repricing-applied-20261107.json'));assert p['cohortCheck']=='exact' and not applied['dry']
users={u['id']:u for u in p['users']};wallets={u['id']:u for u in applied['users']};rows=[]
for uid,w in wallets.items():
 rs=[r for r in p['rows'] if r['user_id']==uid];paid=sum(r['assetPaid'] for r in rs);expected=sum(r['expected'] for r in rs);credit=sum(r['difference'] for r in rs);assert credit==w['amount'] and expected-paid==credit and w['after']-w['before']==credit
 rows.append({'name':users[uid]['name'],'email':users[uid]['email'],'id':uid,'paid':paid,'expected':expected,'credit':credit,'transactions':len(rs),'assets':sum(len(r['oldItems']) for r in rs),'before':w['before'],'after':w['after']})
rows.sort(key=lambda r:-r['credit']);out=Path('reports/garden-repricing-2026-11-07');out.mkdir(parents=True,exist_ok=True)
def whole(n):return int((Decimal(n)/10).quantize(Decimal('1'),rounding=ROUND_HALF_UP))
def fmt(n):return f'{whole(n):,}'.replace(',','.')
headers=['Học viên','Email','Đã nhận (DUA)','Theo giá mới (DUA)','Đã bù (DUA)','Lượt điều chỉnh','Tài sản giá cũ','Ví trước bù (DUA)','Ví sau bù (DUA)']
def vals(r):return [r['name'],r['email'],*(Decimal(r[k])/10 for k in ['paid','expected','credit']),r['transactions'],r['assets'],Decimal(r['before'])/10,Decimal(r['after'])/10]
with (out/'chenh-lech-hoc-vien.csv').open('w',encoding='utf-8-sig',newline='') as f:
 writer=csv.writer(f);writer.writerow(headers)
 for r in rows:writer.writerow([r['name'],r['email'],*(whole(r[k]) for k in ['paid','expected','credit']),r['transactions'],r['assets'],whole(r['before']),whole(r['after'])])
# A portable Excel workbook: whole-DUA display, exact underlying accounting values.
def column(n):
 s=''
 while n:n,r=divmod(n-1,26);s=chr(65+r)+s
 return s
def sheet(data,widths):
 body=[]
 for i,row in enumerate(data,1):
  cells=[]
  for j,v in enumerate(row,1):
   cell=f'{column(j)}{i}'
   if isinstance(v,(int,Decimal)):cells.append(f'<c r="{cell}" s="2"><v>{v}</v></c>')
   else:cells.append(f'<c r="{cell}" t="inlineStr" s="{1 if i==1 else 0}"><is><t>{html.escape(str(v))}</t></is></c>')
  body.append(f'<row r="{i}">'+''.join(cells)+'</row>')
 cols=''.join(f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>' for i,w in enumerate(widths,1))
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+''.join(body)+f'</sheetData><autoFilter ref="A1:{column(len(data[0]))}{len(data)}"/></worksheet>'
detail=[['Học viên','Email','Thời gian Việt Nam','Mã giao dịch gốc','Đã nhận (DUA)','Theo giá mới (DUA)','Đã bù (DUA)','Tài sản giá cũ']]
for r in p['rows']:
 t=datetime.datetime.fromtimestamp(r['created_at']/1000,datetime.timezone(datetime.timedelta(hours=7))).strftime('%d/%m/%Y %H:%M:%S');detail.append([users[r['user_id']]['name'],users[r['user_id']]['email'],t,r['event'],Decimal(r['assetPaid'])/10,Decimal(r['expected'])/10,Decimal(r['difference'])/10,', '.join(f'{id}: {n}' for (g,id),n in collections.Counter(tuple(k) for k in r['oldItems']).items())])
with zipfile.ZipFile(out/'chenh-lech-hoc-vien.xlsx','w',zipfile.ZIP_DEFLATED) as z:
 z.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
 z.writestr('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
 z.writestr('xl/workbook.xml','<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Tổng hợp" sheetId="1" r:id="rId1"/><sheet name="Giao dịch" sheetId="2" r:id="rId2"/></sheets></workbook>')
 z.writestr('xl/_rels/workbook.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
 z.writestr('xl/styles.xml','<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>')
 z.writestr('xl/worksheets/sheet1.xml',sheet([headers]+[vals(r) for r in rows],[26,36,21,21,21,18,18,24,24]));z.writestr('xl/worksheets/sheet2.xml',sheet(detail,[26,36,24,40,21,21,21,65]))
lines=['# Bù chênh lệch giá cây và động vật — 07/11/2026','',f'Đã bù {fmt(applied["amount"])} DUA cho {len(rows)} tài khoản, từ {len(p["rows"])} giao dịch và {p["historicalAssets"]} tài sản theo giá cũ.','', 'Phạm vi: sau cập nhật giá đầu ngày đến 15:03:49 ngày 07/11/2026, giờ Việt Nam. Chỉ cộng phần thiếu, không thu hồi khoản đã nhận cao hơn. Các cột tiền tương ứng các lượt được điều chỉnh; số ví trước/sau là tại thời điểm bù tiền. Hiển thị DUA nguyên; Excel lưu số kế toán chính xác bên dưới.','','| Học viên | Đã nhận | Theo giá mới | Đã bù |','|---|---:|---:|---:|']
lines += [f'| {r["name"]} | {fmt(r["paid"])} | {fmt(r["expected"])} | {fmt(r["credit"])} |' for r in rows]
(out/'bang-chenh-lech.md').write_text('\n'.join(lines)+'\n')
(out/'ket-qua-doi-soat.json').write_text(json.dumps({'hash':applied['hash'],'since':p['since'],'until':p['until'],'amount':applied['amount'],'rows':rows},ensure_ascii=False,indent=2))
print('\n'.join(lines[:6]));print('Silas',next(r for r in rows if r['email']=='silasnguyen98@gmail.com'))
