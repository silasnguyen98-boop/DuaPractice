exec(open('scripts/plan-garden-repricing.py').read().split("# Persist the evidence")[0])
legacy=json.load(open('server/garden-legacy-prices.json'));currency=1794008884000
remaining=[]
for u in unknown:
 uid,t,paid=u['user_id'],u['created_at'],u['assetPaid'];cs=[l for l in u['candidates'] if not l['used']]
 # Explicit bulk-animal history gives the kind and exact sold count.
 animalCount=next((int(re.search(r'Bán (\d+)',h['label'])[1]) for h in u['history'] if h['event'].startswith('sell-all-animals:')),None)
 groups=collections.defaultdict(list)
 for l in cs:
  if animalCount is not None and l['key'][0]!='animals':continue
  groups[l['key']].append(l)
 choices=[]
 for key,ls in groups.items():
  vals=set()
  for l in ls:
   old=l['value'] if l['value'] is not None else legacy[key[0]].get(key[1])
   if old is None:continue
   if t<currency:vals.add(old*10)
   else:
    vals.add(old)
    for b in bases[key[0]].get(key[1],[]):
     if b['yield']==old:vals.add(max(old,b['price']*(129600+b['durationSeconds'])//72000))
  for v in vals:
   if v>0 and v<=paid:choices.append((key,v,min(len(ls),animalCount or 40)))
 # Enumerate grouped bounded sums; require unique asset composition (price variants may differ).
 answers={}
 def walk(i,left,count,parts):
  if len(answers)>12:return
  if left==0:
   if animalCount is None or count==animalCount:
    comp=tuple(sorted(parts));answers[comp]=parts[:]
   return
  if i==len(choices) or count>40:return
  key,v,cap=choices[i]
  for n in range(min(cap,left//v,40-count)+1):
   if n and any(k==key for k,q in parts):continue
   walk(i+1,left-v*n,count+n,parts+([(key,n)] if n else []))
 walk(0,paid,0,[])
 if len(answers)==1:
  comp=next(iter(answers));expected=sum(items[key].get('coins',items[key].get('sellCoins'))*n for key,n in comp)
  row={k:v for k,v in u.items() if k not in ['history','candidates']};row.update(items=[list(key) for key,n in comp for _ in range(n)],expected=expected,difference=max(0,expected-paid),source='snapshot+unique-bulk-sum');rows.append(row)
  for key,n in comp:
   for l in groups[key][:n]:l['used']=True
  continue
 # A single current-price crop batch is already fully paid and needs no adjustment.
 seen=set(l['key'] for l in u['candidates'])
 zero=[(key,paid//items[key]['coins']) for key in seen if key[0]=='flowers' and paid%items[key]['coins']==0 and 1<=paid//items[key]['coins']<=40]
 if len(zero)==1:
  key,n=zero[0];row={k:v for k,v in u.items() if k not in ['history','candidates']};row.update(items=[list(key)]*n,expected=paid,difference=0,source='current-price-bulk-no-deficit');rows.append(row);continue
 remaining.append({**u,'solutions':[[[list(k),n] for k,n in a] for a in answers]})
plan={'since':x['since'],'until':x['until'],'users':x['users'],'rows':rows,'unknown':remaining,'excluded':dict(excluded)}
Path('/tmp/garden-repricing-plan-20261107.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2))
print('classified',len(rows),'unknown',len(remaining),'deficit',sum(r['difference'] for r in rows)/10)
for u in remaining:print(u['user_id'],u['assetPaid'],datetime.datetime.fromtimestamp(u['created_at']/1000).isoformat(),collections.Counter(tuple(l['key']) for l in u['candidates']), 'solutions',len(u['solutions']),'history',[(h['event'],h['label']) for h in u['history']])
