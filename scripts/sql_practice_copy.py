"""Apply authored Retail Banking, Credit, Product and Marketing briefs by stable ID."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SOURCES={'sql-retail-banking':'sqlRetailBankingLessons','sql-credit':'sqlCreditLessons','sql-product':'sqlProductLessons','sql-marketing':'sqlMarketingLessons'}
def apply_practice_copy(lessons):
 editorial=json.loads((ROOT/'scripts/sql-practice-copy.json').read_text())
 assert len(lessons)==40
 for lesson in lessons:
  entry=editorial[lesson['id']];brief=entry['brief']
  columns=[x.strip() for x in re.search(r'Kết quả cần có các cột: ([^.]+)\.',lesson['instruction'])[1].split(',')]
  assert columns==[x['name'] for x in brief['outputs']],lesson['id']
  used={x.casefold() for x in re.findall(r'\b(?:FROM|JOIN)\s+\[?(\w+)',lesson['answer'],re.I)}
  brief['sources']=[t for t in lesson['tables'] if t.casefold() in used]
  assert brief['sources'],lesson['id']
  assert all(x['description'] for x in brief['outputs']),lesson['id']
  lesson.update(title=entry['title'],brief=brief,hint=entry['hint'],concept=brief['task'])
  lesson['instruction']=brief['scenario']+'\n\nYêu cầu: '+brief['task']+'\n\nKết quả cần có các cột: '+', '.join(columns)+'.\n\nQuy tắc:\n'+'\n'.join(brief['rules'])
 return lessons
if __name__=='__main__':
 for prefix,source in SOURCES.items():
  path=ROOT/f'src/{source}.json';lessons=apply_practice_copy(json.loads(path.read_text()))
  path.write_text(json.dumps(lessons,ensure_ascii=False,indent=2)+'\n')
  path=ROOT/f'server/{prefix}-catalog.json';catalog=json.loads(path.read_text());catalog['lessons']=lessons;path.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
  print(prefix+': 40 authored briefs applied; queries, fixtures and lesson IDs unchanged.')
