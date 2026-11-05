import csv,json,math
from pathlib import Path
from datetime import datetime,timedelta
courses=json.loads(Path('src/thinkingFoundationCourses.json').read_text())
lessons={l['id']:l for c in courses for l in c['lessons']}
def rows(key):return lessons[key]['detail']['table']['rows']
def close(a,b):assert math.isclose(a,b,rel_tol=1e-8,abs_tol=1e-8),(a,b)
for c in courses:
 assert len(c['lessons'])==12 and len(c['chapters'])==4
 for l in c['lessons']:
  t=l['detail']['table'];v=l['visual']
  assert len(l['goals'])>=2 and len(l['sections'])==2
  assert all(len(row)==len(t['columns']) for row in t['rows'])
  selected=v.get('rowIndices',range(len(t['rows'])))
  assert all(isinstance(t['rows'][i][j],(int,float)) and math.isfinite(t['rows'][i][j]) for i in selected for j in v['valueColumns'])
  with open(f"public/datasets/thinking-foundations/{l['id']}.csv",encoding='utf-8-sig',newline='') as f:
   assert list(csv.reader(f))==[[str(x) for x in t['columns']]]+[[str(x) for x in row] for row in t['rows']],l['id']
r=rows('story-01');close(sum(x[1] for x in r),20);close(r[1][1]/20*100,60)
r=rows('story-02');close(sum(x[1] for x in r),200);close(sum(x[2] for x in r),170)
r=rows('story-03');close(sum(x[2] for x in r),50);close(r[0][2]/r[0][1]*100,25)
r=rows('story-04')
for x in r:close(x[2]/x[1]*100,x[3])
close((r[1][3]/r[0][3]-1)*100,-20)
r=rows('story-05');close((r[-1][1]/r[0][1]-1)*100,25);assert r[2][1]<r[1][1]
r=rows('story-06');close(r[1][1]-r[0][1],.6)
r=rows('story-07');close(sum(x[1] for x in r),463);close(sum(x[2] for x in r),403);close(r[2][1]-r[2][2],60)
r=rows('story-08')
for x in r:close(x[2]/x[1]*100,x[3])
close(sum(x[2] for x in r),20)
r=rows('story-09');close(r[0][2]/r[1][2],3)
for x in rows('story-10'):close(x[2]/x[1]*100,x[3])
for x in rows('story-11'):close(x[1]-x[2],x[3])
r=rows('story-12');close(sum(x[2]-x[1] for x in r),-25);close(sum(x[1] for x in r),300)
r=rows('business-01');close(r[1][1]/r[0][1],.1)
for x in rows('business-02'):close(x[1]*x[2]/1000,x[3])
r=rows('business-03');close(sum(x[1]-x[2] for x in r),10)
for x in rows('business-04'):close(x[1]+x[2],x[3])
for x in rows('business-05'):close(x[1]-x[2],x[4]);close(x[4]-x[3],x[5])
for x in rows('business-06'):close(int(x[0].split()[0])*.08,x[1]);close(x[1]-x[2],x[3])
for x in rows('business-07'):close(x[1]-x[2],x[3])
for x in rows('business-08'):close(x[1]*(x[2]-120)/1000,x[3])
assert math.ceil(8000/60)==134
for x in rows('business-09'):close(min(x[1],x[2]),x[3])
for x in rows('business-10'):close(x[1]*x[2]/100-x[3],x[4]);close(-x[3],x[5])
r=rows('business-11');close(sum(x[1] for x in r),16);close(sum(x[2] for x in r),6)
for x in rows('business-12'):close(x[1]*x[2]/1000,x[5]);close(x[1]*(x[2]-x[3])/1000-x[4],x[6])
for x in rows('metrics-01'):close(x[1]/x[2]*100,x[3])
for x in rows('metrics-02'):close(x[2]/x[1]*100,x[3])
r=rows('metrics-02');close(r[1][1]*.98-r[1][2],44)
for x in rows('metrics-03'):close(x[1]*x[2]*x[3]/1000,x[4])
r=rows('metrics-04');close(r[0][1]-r[1][1],1)
for key in ['metrics-05','metrics-06']:
 for x in rows(key):close(x[2]/x[1]*100,x[3])
r=rows('metrics-06');close(sum(x[2] for x in r)/sum(x[1] for x in r)*100,14)
for x in rows('metrics-07'):assert datetime.strptime(x[0],'%d/%m/%Y %H:%M')+timedelta(hours=7)==datetime.strptime(x[1],'%d/%m/%Y %H:%M')
assert [x[1] for x in rows('metrics-08')]==[1,1,2]
r=rows('metrics-09');assert all(x[2]==95 and x[3]==85 for x in r);assert r[1][3]<r[1][1]<r[1][2]
r=rows('metrics-10');close((r[1][1]/r[0][1]-1)*100,-40);close(r[1][2]-r[0][2],-20)
r=rows('metrics-11');close(r[1][1]/r[0][1]-1,.1);close(r[1][2]/r[0][2]-1,.1);close(r[1][2]/r[0][1]-1,-.01)
r=rows('metrics-12');close(sum(x[1] for x in r[:-1]),r[-1][1]);close((r[0][1]+r[2][1]+r[3][1]+r[4][1])/r[0][1],.9);close((r[0][1]+r[3][1]+r[4][1])/r[0][1],.8)
print('Verified 3 courses, 36 lesson datasets/CSV files, chart inputs and worked calculations.')
