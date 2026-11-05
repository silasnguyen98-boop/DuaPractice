"""Import the supplied Excel series, preserving headings, lists and embedded figures."""
from pathlib import Path
import json,re,zipfile,xml.etree.ElementTree as E
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'docs/Script series Excel (1).docx'
NS={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
z=zipfile.ZipFile(SOURCE)
rels={x.attrib['Id']:x.attrib['Target'] for x in E.fromstring(z.read('word/_rels/document.xml.rels'))}
root=E.fromstring(z.read('word/document.xml'))
lessons=[];current=None;section=None
for p in root.find('w:body',NS):
 if not p.tag.endswith('}p'):continue
 text=''.join(t.text or '' for t in p.findall('.//w:t',NS)).strip()
 node=p.find('w:pPr/w:pStyle',NS);style=node.get('{'+NS['w']+'}val') if node is not None else ''
 if style=='Heading1':
  index=len(lessons)+1
  category='Nền tảng Excel' if index<=6 else 'Làm sạch và công thức' if index<=14 else 'Pivot Table và báo cáo' if index<=21 else 'Power Query và kết nối dữ liệu'
  current={'id':f'excel-{index:02}','title':text,'category':category,'intro':'','sections':[]};lessons.append(current);section=None
  continue
 if current is None:continue
 if style=='Heading2':
  section={'id':f'section-{len(current["sections"])+1}','title':text,'blocks':[]};current['sections'].append(section);continue
 if text and '[CHÈN ẢNH' not in text:
  if section is None:current['intro']+=' '+text
  else:
   kind='heading' if style=='Heading3' else 'item' if p.find('w:pPr/w:numPr',NS) is not None else 'code' if text.startswith('=') else 'paragraph'
   section['blocks'].append({'kind':kind,'text':text})
 for image in p.findall('.//a:blip',NS):
  target=rels[image.get('{'+NS['r']+'}embed')];name=Path(target).name
  (ROOT/'public/images/excel'/name).write_bytes(z.read('word/'+target))
  if section:section['blocks'].append({'kind':'image','text':section['title'],'src':'/images/excel/'+name})
for lesson in lessons:lesson['intro']=lesson['intro'].strip()
assert len(lessons)==25
# Edits are explicit and reviewed, rather than silently propagating draft placeholders.
patches=json.loads((ROOT/'scripts/excel-series-edits.json').read_text())
for lesson,patch in zip(lessons,patches):
 for key in ['title','intro','sections','exercise','answer','notes','sources','goals']:
  if key in patch:lesson[key]=patch[key]
 for edit in patch.get('sectionEdits',[]):
  section=next(s for s in lesson['sections'] if s['id']==edit['id'])
  # Retain all screenshots supplied with the source document.
  images=[b for b in section['blocks'] if b['kind']=='image']
  section.update({key:edit[key] for key in ['title','blocks'] if key in edit})
  if 'blocks' in edit:section['blocks']+=images
 for visual in patch.get('illustrations',[]):
  section=next(s for s in lesson['sections'] if s['id']==visual['section'])
  section['blocks'].append({'kind':'image','src':visual['src'],'text':visual['text'],**({'url':visual['sourcePage'],'source':visual['source']}if visual.get('sourcePage')else{})})
 for section in lesson['sections']:
  for block in section['blocks']:
   for old,new in patch.get('replace',{}).items():block['text']=block['text'].replace(old,new)
   # Do not retain numerical marketing claims from the draft.
   block['text']=block['text'].replace('Được sử dụng trong 90% các trường hợp. ','')
(ROOT/'src/excelLessons.json').write_text(json.dumps(lessons,ensure_ascii=False,indent=2)+'\n')
print(f'Imported {len(lessons)} lessons from {SOURCE.name}')
