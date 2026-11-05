"""Apply the authored brief for each stable banking lesson ID without changing grading."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DESCRIPTIONS={
 'banking-fraud':'Luyện SQL qua việc rà soát đăng nhập, giao dịch, cảnh báo và hồ sơ điều tra gian lận. 40 bài, từ đọc dữ liệu đến lập báo cáo theo kênh và danh sách cần xem xét.',
 'banking-debt-collection':'Luyện SQL với lịch trả nợ, tiền khách đã trả và hoạt động thu hồi. 40 bài để đọc tình trạng quá hạn, đối chiếu tiền thu và tổng hợp báo cáo cho đội thu hồi.',
 'digital-banking':'Luyện SQL từ dữ liệu sử dụng ứng dụng ngân hàng: đăng nhập, giao dịch, hành trình tính năng và hỗ trợ khách hàng. 40 bài về hoạt động người dùng và trải nghiệm sản phẩm.'}
EXAMPLES={
 'sql-banking-fraud-31':'Có 100 giao dịch, trong đó 12 giao dịch có cảnh báo: tỷ lệ là 12%. Một giao dịch có 3 cảnh báo vẫn chỉ đóng góp 1 vào số giao dịch được cảnh báo.',
 'sql-banking-fraud-33':'Có 20 hồ sơ đã đóng và có kết luận, 5 hồ sơ được kết luận không gian lận: tỷ lệ là 25%. Hồ sơ chưa có kết luận không nằm trong 20 hồ sơ này.',
 'sql-banking-fraud-34':'Khách có 2 tài khoản và 3 thiết bị phải có kết quả Accounts = 2, Devices = 3. Nối hai danh sách con trực tiếp có thể tạo 6 dòng và làm sai cả hai số đếm.',
 'sql-banking-debt-collection-31':'Một kỳ phải trả 1.100.000 VND. Khách đã trả 400.000 VND và 300.000 VND được phân bổ đúng kỳ trước tháng 4: PaidVND = 700.000, RemainingVND = 400.000.',
 'sql-banking-debt-collection-32':'Kỳ đến hạn 10/03/2026 còn thiếu tiền tại ngày báo cáo 31/03/2026: số ngày quá hạn là 21. Nếu đã trả đủ mọi kỳ cần xét thì kết quả là 0.',
 'sql-banking-debt-collection-36':'Khách trả 1.000.000 VND; hai kết quả thu hồi thành công gán lần lượt 300.000 và 200.000 VND cho khoản trả này. AttributedVND = 500.000, UnattributedVND = 500.000.',
 'sql-digital-banking-32':'Nếu chỉ có 2 ngày có người đăng nhập, với DAU lần lượt là 10 và 21, tổng DAU là 31. Bình quân tháng 3 vẫn là 31 / 31 = 1 người/ngày, không phải 31 / 2.',
 'sql-digital-banking-35':'Trong cùng phiên và tính năng, VIEW lúc 09:00, START lúc 09:02, COMPLETE lúc 09:05 là một lượt hoàn tất. Nếu COMPLETE xảy ra trước START thì chuỗi đó không được tính.',
 'sql-digital-banking-40':'Một người đăng nhập thành công lần đầu trong tháng vào 10/03, rồi có phiên thành công vào 11/03 thì được tính là quay lại ngày kế tiếp. Chỉ quay lại vào 12/03 thì không được tính.'}
def apply_copy(courses):
 editorial=json.loads((ROOT/'scripts/sql-banking-copy.json').read_text())
 assert set(editorial)=={l['id'] for c in courses for l in c['lessons']}
 for c in courses:
  c['description']=DESCRIPTIONS[c['datasetId']]
  for l in c['lessons']:
   copy=editorial[l['id']];brief=copy['brief']
   old_cols=re.search(r'Kết quả cần có các cột: ([^.]+)\.',l['instruction'])[1].split(', ')
   assert old_cols==[o['name'] for o in brief['outputs']],l['id']
   sources=set(re.findall(r'\b(?:FROM|JOIN)\s+\[?(\w+)',l['answer'],re.I))
   brief['sources']=[t['name'] for t in c['schema']['tables'] if t['name'] in sources]
   assert brief['sources'],l['id']
   if l['id'] in EXAMPLES:brief['example']=EXAMPLES[l['id']]
   l.update(title=copy['title'],brief=brief,hint=copy['hint'],concept=brief['task'])
   l['instruction']=brief['scenario']+'\n\nYêu cầu: '+brief['task']+'\n\nKết quả cần có các cột: '+', '.join(old_cols)+'.\n\nQuy tắc:\n'+'\n'.join(brief['rules'])
 return courses
if __name__=='__main__':
 path=ROOT/'src/sqlBankingCourses.json';courses=apply_copy(json.loads(path.read_text()))
 path.write_text(json.dumps(courses,ensure_ascii=False,indent=2)+'\n')
 for c in courses:
  p=ROOT/f"server/{c['id']}-catalog.json";catalog=json.loads(p.read_text());catalog['lessons']=c['lessons'];p.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
 print('Applied 120 authored briefs. Queries, fixtures and grading remain unchanged.')
