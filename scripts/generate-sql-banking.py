"""Build the three banking practice courses from the supplied nine-table ERDs."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def dump(path,data): (ROOT/path).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
# field syntax: name:type[:reference]; ? denotes a nullable FK.
I='INT'; S='VARCHAR(40)'; D='DATETIME2'; M='DECIMAL(18,2)'
def table(name,meaning,spec):
 fields=[]
 for i,item in enumerate(spec.split()):
  parts=item.split(':');n=parts[0];nullable=n.endswith('?');n=n.rstrip('?');typ=parts[1] if len(parts)>1 else ('INT' if n.endswith('ID') or n in ['DPD','MinDPD','MaxDPD','RiskScore'] else 'BIT' if n.startswith('Is') else D if any(x in n for x in ['Date','Time','At']) else M if any(x in n for x in ['Amount','Paid','Due']) else S)
  fields.append(dict(name=n,type=typ,key='PK' if i==0 else 'FK?' if nullable else 'FK' if len(parts)>2 else '',**({'references':parts[2]} if len(parts)>2 else {})))
 return dict(name=name,meaning=meaning,fields=fields)
common=table('Customers','Khách hàng mô phỏng','CustomerID FullName:NVARCHAR(100) KYCLevel CreatedAt Status')
schemas={
'banking-fraud':[
 common,table('Accounts','Tài khoản','AccountID CustomerID:INT:Customers.CustomerID AccountType OpenDate Status'),table('Cards','Thẻ ngân hàng','CardID AccountID:INT:Accounts.AccountID CardType IssuedAt Status'),table('Devices','Thiết bị','DeviceID CustomerID:INT:Customers.CustomerID Fingerprint FirstSeenAt IsTrusted'),table('Locations','Địa điểm','LocationID City Country RiskLevel'),table('LoginHistory','Lịch sử đăng nhập','LoginID CustomerID:INT:Customers.CustomerID DeviceID:INT:Devices.DeviceID LocationID:INT:Locations.LocationID LoginTime IsSuccessful'),table('Transactions','Giao dịch','TransactionID AccountID:INT:Accounts.AccountID CardID?:INT:Cards.CardID DeviceID?:INT:Devices.DeviceID LocationID?:INT:Locations.LocationID TransTime Amount Channel Status'),table('FraudCases','Hồ sơ gian lận','CaseID CustomerID:INT:Customers.CustomerID OpenedAt Status Outcome'),table('FraudAlerts','Cảnh báo gian lận','AlertID TransactionID:INT:Transactions.TransactionID CaseID?:INT:FraudCases.CaseID AlertTime RuleCode RiskScore Status')],
'banking-debt-collection':[
 table('Customers','Khách hàng','CustomerID FullName:NVARCHAR(100) CustomerType Region BranchCode'),table('Loans','Khoản vay','LoanID CustomerID:INT:Customers.CustomerID OriginationDate LoanAmount InterestRate:DECIMAL(9,6) MaturityDate LoanStatus'),table('Installments','Kỳ trả nợ','InstallmentID LoanID:INT:Loans.LoanID DueDate PrincipalDue InterestDue PaymentStatus'),table('DebtGroups','Nhóm DPD nội bộ mô phỏng','DebtGroupID GroupCode GroupName MinDPD MaxDPD'),table('Collectors','Nhân viên thu hồi','CollectorID FullName:NVARCHAR(100) BranchCode TeamName Status'),table('OverdueAccounts','Ảnh chụp nợ quá hạn','OverdueID LoanID:INT:Loans.LoanID DebtGroupID:INT:DebtGroups.DebtGroupID SnapshotDate DPD OverdueAmount'),table('Repayments','Khoản thanh toán đã ghi nhận','RepaymentID LoanID:INT:Loans.LoanID InstallmentID?:INT:Installments.InstallmentID PaidAt PrincipalPaid InterestPaid'),table('CollectionActions','Hoạt động thu hồi','ActionID OverdueID:INT:OverdueAccounts.OverdueID CollectorID:INT:Collectors.CollectorID ActionDate ActionType ActionStatus'),table('RecoveryResults','Kết quả thu hồi gán cho hoạt động','RecoveryID ActionID:INT:CollectionActions.ActionID RepaymentID?:INT:Repayments.RepaymentID ReportDate RecoveredAmount ResultStatus')],
'digital-banking':[
 table('UserSegments','Phân khúc người dùng','SegmentID SegmentName SegmentRule CreatedAt'),table('Users','Người dùng','UserID SegmentID:INT:UserSegments.SegmentID FullName:NVARCHAR(100) RegisteredAt UserStatus'),table('Devices','Thiết bị','DeviceID UserID:INT:Users.UserID DeviceType OS IsTrusted'),table('LoginSessions','Phiên đăng nhập','SessionID UserID:INT:Users.UserID DeviceID:INT:Devices.DeviceID StartedAt EndedAt LoginStatus'),table('Features','Tính năng ứng dụng','FeatureID FeatureName Category LaunchedAt'),table('Campaigns','Chiến dịch','CampaignID SegmentID:INT:UserSegments.SegmentID CampaignName StartDate EndDate Channel'),table('Transactions','Giao dịch số','TransactionID UserID:INT:Users.UserID SessionID?:INT:LoginSessions.SessionID TransTime Amount TransType Status'),table('AppEvents','Sự kiện trong ứng dụng','EventID SessionID:INT:LoginSessions.SessionID FeatureID?:INT:Features.FeatureID CampaignID?:INT:Campaigns.CampaignID EventTime EventType EventStatus'),table('SupportTickets','Yêu cầu hỗ trợ','TicketID UserID:INT:Users.UserID FeatureID?:INT:Features.FeatureID OpenedAt Category ResolvedAt Status')]
}
titles={'banking-fraud':'Banking Fraud Analytics','banking-debt-collection':'Banking Debt Collection','digital-banking':'Digital Banking Analytics'}
conventions={
'banking-fraud':"Dữ liệu giả lập, tiền VND, thời gian UTC. Kỳ tháng 03/2026 là [01/03,01/04). SUCCESS mới là giao dịch thành công. Cảnh báo không đồng nghĩa gian lận: chỉ hồ sơ CLOSED, Outcome=CONFIRMED mới xác nhận; FALSE_POSITIVE là kết luận không gian lận, UNKNOWN chưa kết luận. Một giao dịch có nhiều cảnh báo: dùng EXISTS hoặc tổng hợp trước để tránh đếm trùng. CardID, DeviceID, LocationID, CaseID có thể NULL. Thẻ phải cùng tài khoản, thiết bị phải cùng chủ tài khoản; hồ sơ phải cùng khách với giao dịch. RiskScore từ 0 đến 100; HIGH là mức rủi ro địa điểm, không phải nhãn gian lận. IsTrusted là trạng thái trong dữ liệu mô phỏng, không suy ngược lịch sử. Báo cáo hồ sơ dùng trạng thái hiện có, không khẳng định đã biết kết luận tại thời điểm giao dịch.",
'banking-debt-collection':"Dữ liệu giả lập, tiền VND, thời gian UTC. Mốc báo cáo 31/03/2026; cutoff loại trừ 01/04. InterestRate là tỷ lệ/năm. Repayments chỉ chứa tiền đã ghi nhận; tổng thanh toán=PrincipalPaid+InterestPaid. InstallmentID NULL là tiền chưa phân bổ, không tự trừ vào một kỳ. Một kỳ có thể được trả nhiều lần; LoanID phải khớp kỳ. OverdueAccounts là snapshot duy nhất mỗi LoanID+SnapshotDate, không cộng qua nhiều ngày. Nhóm DPD là bucket nội bộ mô phỏng, không phải quy định pháp lý. RecoveryResults là tiền gán cho hoạt động, không cộng thêm vào Repayments; chỉ SUCCESS trước cutoff có hiệu lực. Một repayment có thể được phân bổ cho nhiều hoạt động, tổng gán không vượt tiền đã trả. RepaymentID NULL là kết quả chưa đối soát. Không suy quan hệ nhân quả từ hoạt động và tiền thu. PaymentStatus và LoanStatus là trạng thái hiện có, không dùng tái tính DPD lịch sử.",
'digital-banking':"Dữ liệu giả lập, tiền VND, thời gian UTC. Kỳ tháng 03/2026 là [01/03,01/04). SUCCESS mới là giao dịch thành công; LoginStatus=SUCCESS là phiên thành công. DAU/MAU trong lớp tính người dùng có phiên thành công theo StartedAt, không tính event hay giao dịch ngoài phiên. SessionID NULL là giao dịch ngoài phiên, vẫn thuộc Users. Thiết bị và phiên phải cùng user; giao dịch có phiên phải cùng user của phiên. EndedAt NULL là chưa kết thúc, không thay bằng thời điểm hiện tại. FeatureID và CampaignID NULL là không xác định nguồn. EventStatus=SUCCESS là sự kiện hợp lệ. Funnel đòi hỏi VIEW→START→COMPLETE đúng thứ tự thời gian trong cùng phiên và tính năng. CampaignID là nguồn gán quan sát, không chứng minh tăng trưởng do chiến dịch. Phân khúc là trạng thái hiện có. ResolvedAt NULL là chưa giải quyết; thời gian giải quyết chỉ tính ticket RESOLVED có ngày hợp lệ."
}
# Deterministic fixtures vary identifiers, owners, values and missing relationships.
def fixture(ds,v):
 schema=schemas[ds];data={t['name']:[] for t in schema};offset=v*1000
 def add(t,**kw):
  fields=next(x['fields'] for x in schema if x['name']==t);row={}
  for f in fields:
   n=f['name'];typ=f['type']
   if n in kw:val=kw[n]
   elif f['key']=='PK':val=offset+len(data[t])+1
   elif f.get('references'):val=offset+1+(len(data[t])+v)%len(data[f['references'].split('.')[0]])
   elif typ=='BIT':val=int((len(data[t])+v)%3!=0)
   elif typ=='INT':val=10+(len(data[t])*13+v*7)%90
   elif typ.startswith('DECIMAL'):val=(len(data[t])+1)*(v+1)*125000
   elif typ=='DATETIME2':val=f"2026-03-{1+(len(data[t])*3+v)%28:02}T10:00:00"
   else:val='ACTIVE' if n in ['Status','UserStatus','LoanStatus'] else f'{n}-{1+len(data[t])%3}'
   row[n]=val
  data[t].append(row);return row
 if ds=='banking-fraud':
  for i in range(8):add('Customers',KYCLevel=['BASIC','FULL'][i%2],Status='INACTIVE' if i==7 else 'ACTIVE')
  for i in range(10):add('Accounts',CustomerID=offset+1+i%7,AccountType=['CURRENT','SAVINGS'][i%2])
  for i in range(8):add('Cards',AccountID=offset+1+i,CardType=['DEBIT','CREDIT'][i%2])
  for i in range(10):add('Devices',CustomerID=offset+1+i%7,Fingerprint=f'SIM-{v}-{i}')
  for i in range(4):add('Locations',City=['Hanoi','HCMC','Danang','Foreign'][i],Country='VN' if i<3 else 'XX',RiskLevel='HIGH' if i==3 else 'LOW')
  for i in range(30):
   dev=data['Devices'][i%10];add('LoginHistory',CustomerID=dev['CustomerID'],DeviceID=dev['DeviceID'],LoginTime=f'2026-03-{1+i%26:02}T09:00:00')
  for i in range(48):
   a=data['Accounts'][i%10];devices=[d for d in data['Devices'] if d['CustomerID']==a['CustomerID']];cards=[c for c in data['Cards'] if c['AccountID']==a['AccountID']]
   add('Transactions',AccountID=a['AccountID'],CardID=cards[0]['CardID'] if cards and i%3 else None,DeviceID=devices[0]['DeviceID'] if i%4 else None,LocationID=None if i%5==0 else offset+1+i%4,TransTime=f"2026-{'04' if i==47 else '03'}-{1+i%26:02}T10:{i%60:02}:00",Channel=['MOBILE','ATM','POS'][i%3],Status=['SUCCESS','SUCCESS','FAILED','REVERSED'][i%4])
  for i in range(6):add('FraudCases',CustomerID=offset+i+1,Status='OPEN' if i%3==2 else 'CLOSED',Outcome=['CONFIRMED','FALSE_POSITIVE','UNKNOWN'][i%3])
  for i in range(38):
   tx=data['Transactions'][i%24];owner=next(a['CustomerID'] for a in data['Accounts'] if a['AccountID']==tx['AccountID']);case=next((c['CaseID'] for c in data['FraudCases'] if c['CustomerID']==owner),None)
   add('FraudAlerts',TransactionID=tx['TransactionID'],CaseID=case if i%4 else None,RuleCode=['VELOCITY','NEW_DEVICE','HIGH_AMOUNT'][i%3],Status=['OPEN','REVIEWED'][i%2],AlertTime=tx['TransTime'])
 elif ds=='banking-debt-collection':
  for i in range(8):add('Customers',CustomerType=['RETAIL','SME'][i%2],Region=['NORTH','SOUTH'][i%2],BranchCode=f'B{i%3}')
  for i in range(10):add('Loans',CustomerID=offset+1+i%7,OriginationDate='2025-10-01T00:00:00',InterestRate=.1,MaturityDate='2026-10-01T00:00:00')
  for i in range(30):add('Installments',LoanID=offset+1+i%10,DueDate=f"2026-{'02' if i<10 else '03' if i<20 else '04'}-10T00:00:00",PaymentStatus='UNPAID',PrincipalDue=1000000*(v+1),InterestDue=100000)
  for i,(lo,hi) in enumerate([(0,0),(1,30),(31,60),(61,9999)]):add('DebtGroups',MinDPD=lo,MaxDPD=hi,GroupCode=f'G{i}',GroupName=f'Bucket {lo}-{hi}')
  for i in range(4):add('Collectors',BranchCode=f'B{i%3}',TeamName=f'Team{i%2}')
  for day in [28,31]:
   for i in range(8):
    dpd=[0,5,20,35,60,75,90,120][(i+v)%8];g=next(g for g in data['DebtGroups'] if g['MinDPD']<=dpd<=g['MaxDPD']);add('OverdueAccounts',LoanID=offset+1+i,DebtGroupID=g['DebtGroupID'],SnapshotDate=f'2026-03-{day}T00:00:00',DPD=dpd,OverdueAmount=0 if dpd==0 else (i+1)*(v+1)*150000)
  for i in range(25):
   inst=data['Installments'][i%20];add('Repayments',LoanID=inst['LoanID'],InstallmentID=None if i%6==0 else inst['InstallmentID'],PaidAt=f"2026-{'04' if i==24 else '03'}-{1+i%26:02}T12:00:00",PrincipalPaid=100000*(v+1),InterestPaid=10000)
  for i in range(24):add('CollectionActions',OverdueID=offset+1+i%16,ActionType=['CALL','SMS','VISIT'][i%3],ActionStatus=['COMPLETED','FAILED'][i%2])
  for i in range(20):
   action=data['CollectionActions'][i];snap=next(s for s in data['OverdueAccounts'] if s['OverdueID']==action['OverdueID']);p=next((p for p in data['Repayments'] if p['LoanID']==snap['LoanID']),None)
   add('RecoveryResults',ActionID=action['ActionID'],RepaymentID=p['RepaymentID'] if p and i%4 else None,RecoveredAmount=(1000+v*100) if i%3!=2 else 0,ResultStatus=['SUCCESS','PENDING','FAILED'][i%3],ReportDate='2026-03-31T18:00:00')
 else:
  for i in range(3):add('UserSegments',SegmentName=['MASS','PRIORITY','YOUTH'][i])
  for i in range(10):add('Users',RegisteredAt=f'2026-02-{i+1:02}T00:00:00',UserStatus='INACTIVE' if i==9 else 'ACTIVE')
  for i in range(12):add('Devices',UserID=offset+1+i%9,DeviceType=['PHONE','TABLET'][i%2],OS=['IOS','ANDROID'][i%2])
  for i in range(36):
   d=data['Devices'][i%12];day=1+i%18;add('LoginSessions',UserID=d['UserID'],DeviceID=d['DeviceID'],StartedAt=f'2026-03-{day:02}T09:00:00',EndedAt=None if i%7==0 else f'2026-03-{day:02}T09:30:00',LoginStatus='FAILED' if i%4==0 else 'SUCCESS')
  for i in range(5):add('Features',FeatureName=['TRANSFER','BILL','SAVINGS','QR','CARD'][i],Category=['PAYMENT','DEPOSIT'][i%2],LaunchedAt='2025-12-01T00:00:00')
  for i in range(4):add('Campaigns',CampaignName=f'Campaign {i+1}',StartDate='2026-03-01T00:00:00',EndDate='2026-04-01T00:00:00',Channel=['PUSH','EMAIL'][i%2])
  for i in range(48):
   s=data['LoginSessions'][i%36];add('Transactions',UserID=s['UserID'],SessionID=None if i%5==0 else s['SessionID'],TransTime=s['StartedAt'].replace('09:00','09:25'),TransType=['TRANSFER','BILL','QR'][i%3],Status=['SUCCESS','SUCCESS','FAILED','REVERSED'][i%4])
  for i,s in enumerate(data['LoginSessions']):
   for j,evt in enumerate(['VIEW','START','COMPLETE'][:1+i%3]):add('AppEvents',SessionID=s['SessionID'],FeatureID=None if i%11==0 else offset+1+i%5,CampaignID=None if i%4==0 else offset+1+i%4,EventTime=s['StartedAt'].replace('09:00',f'09:{5+j*5:02}'),EventType=evt,EventStatus='FAILED' if i%7==0 else 'SUCCESS')
  for i in range(15):add('SupportTickets',FeatureID=None if i%4==0 else offset+1+i%5,OpenedAt=f'2026-03-{i+1:02}T10:00:00',ResolvedAt=None if i%3==0 else f'2026-03-{i+2:02}T10:00:00',Status='OPEN' if i%3==0 else 'RESOLVED',Category=['TECHNICAL','PAYMENT'][i%2])
 tables=[]
 for t in schema:
  fs=t['fields'];types=[f['type']+(' NOT NULL PRIMARY KEY' if f['key']=='PK' else ' NULL' if '?' in f['key'] or f['name'] in ['EndedAt','ResolvedAt'] else ' NOT NULL') for f in fs]
  constraints=[f"FOREIGN KEY([{f['name']}]) REFERENCES [{f['references'].split('.')[0]}]([{f['references'].split('.')[1]}])" for f in fs if f.get('references')]
  if t['name']=='OverdueAccounts':constraints+=['UNIQUE(LoanID,SnapshotDate)']
  tables.append(dict(name=t['name'],columns=[f['name'] for f in fs],types=types,constraints=constraints,rows=[[r[f['name']] for f in fs] for r in data[t['name']]]))
 return dict(label=['Dữ liệu mô phỏng','Biến thể mã và số tiền','Biến thể phân khúc và rủi ro'][v],tables=tables)
courses=[]
for ds in schemas:
 courses.append(dict(id='sql-'+ds,datasetId=ds,title='Thực chiến SQL trên bộ dữ liệu ngân hàng - '+titles[ds],subject=titles[ds],description=conventions[ds].split('. ')[0]+'. 40 tình huống trên 9 bảng: '+', '.join(t['name'] for t in schemas[ds])+'.',schema=dict(tables=schemas[ds],relations=[f"{f['references']} (1) → {t['name']}.{f['name']} (N)" for t in schemas[ds] for f in t['fields'] if f.get('references')],conventions=conventions[ds]),tracks=[dict(id=f'level-{i+1}',title=f'Cấp độ {i+1} · '+['Dễ','Trung bình','Khó','Siêu khó'][i],description=d) for i,d in enumerate(['Đọc dữ liệu, lọc trạng thái và tổng hợp chỉ số cơ bản.','Nối bảng, xử lý NULL và tránh đếm trùng.','CTE, window function và phân tích theo thời gian.','Funnel, đối soát và báo cáo điều hành.'])],fixtures=[fixture(ds,v) for v in range(3)],lessons=[]))
def L(ds,title,cols,rules,sql,hint='Xác định mức chi tiết kết quả; tổng hợp nguồn nhiều dòng trước khi nối.'):
 c=next(c for c in courses if c['datasetId']==ds);n=len(c['lessons'])+1;level=(n-1)//10+1
 c['lessons'].append(dict(id=f"{c['id']}-{n:02}",number=f'{n:02}',track=f'level-{level}',title=title,concept=c['tracks'][level-1]['description'],instruction=f'Kết quả cần có các cột: {cols}.\n\nQuy tắc: {rules}',answer=sql,hint=hint,starter='-- Xác định nguồn dữ liệu, mốc thời gian và mức chi tiết trước khi viết SQL.\n',engine='sqlserver',datasetId=ds,tables=[t['name'] for t in schemas[ds]],ordered=False))
# Course-specific queries are explicit so the tasks and answer contracts stay reviewable.
exec((ROOT/'scripts/sql-banking-exercises.py').read_text())
from sql_banking_copy import apply_copy
apply_copy(courses)
for c in courses:
 assert len(c['lessons'])==40,(c['id'],len(c['lessons']))
 dump(f"server/{c['id']}-catalog.json",dict(fixtures=c['fixtures'],lessons=c['lessons'],schema=c['schema']))
dump('src/sqlBankingCourses.json',courses)
import subprocess
subprocess.run(['node',str(ROOT/'scripts/format-sql-banking.mjs')],check=True,cwd=ROOT)
print('Generated 3 courses, 27 tables, 120 lessons, 9 fixtures.')
