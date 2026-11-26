import json,collections,datetime,re
from pathlib import Path
x=json.load(open('/tmp/garden-repricing-source-20261107.json'))
c=json.load(open('src/gardenCatalog.json'));bases=json.load(open('server/garden-return-bases.json'));items={(g,f['id']):f for g in ['flowers','animals'] for f in c[g]}
def variants(key):
 f=items[key];out={f.get('coins',f.get('sellCoins'))}
 for b in bases[key[0]].get(key[1],[]):
  v=b['price']*(129600+b['durationSeconds'])//72000
  out.update([b['yield'],b['yield']*10,v,v*10])
 return out
values={key:variants(key) for key in items};byvalue=collections.defaultdict(set)
for key,vs in values.items():
 for v in vs:byvalue[v].add(key)
frames=sorted(x['frames'],key=lambda f:f['mtime'])
# Keep each physical asset once, regardless of its active-garden mirror.
def assets(s):
 areas={**s.get('gardenPlots',{}),s.get('activeGarden','meadow'):s};out={}
 for world,a in areas.items():
  for i,p in enumerate(a.get('plots',[])):
   if p:out[('plant',world,i,p.get('plantedAt'),p['flower'])]={'key':('flowers',p['flower']),'value':p.get('harvestCoins'),'world':world,'ref':str((i,p.get('plantedAt')))}
  for p in a.get('pets',[]):out[('animal',p['id'])]={'key':('animals',p['species']),'value':p.get('sellCoins'),'world':world,'ref':p['id']}
 return out
losses=collections.defaultdict(list);hist=collections.defaultdict(dict);last={}
for frame in frames:
 for g in frame['gardens']:
  uid,s=g['id'],g['state'];curr=assets(s)
  for h in s.get('history',[]):hist[(uid,h['at'])][h['event']]=h
  if uid in last:
   prev,t=last[uid]
   for aid,item in prev.items():
    if aid not in curr:losses[uid].append({**item,'lo':t,'hi':frame['mtime'],'asset':str(aid),'used':False})
  last[uid]=(curr,frame['mtime'])
lesson=collections.defaultdict(int)
for l in x['lessons']:lesson[(l['user_id'],l['claimed_at'])]+=l['amount']
bonuses=collections.defaultdict(int)
for r in x['rewards']:
 if r['event'].startswith('study:') and r['event'].endswith(':10'):bonuses[(r['user_id'],r['created_at'])]+=5
 if r['event'].startswith('mission:daily:') and r['event'].endswith(':study'):bonuses[(r['user_id'],r['created_at'])]+=10
rows=[];unknown=[];excluded=collections.Counter()
for e in x['events']:
 if e['amount']<=0 or len(e['event'])!=36:continue
 uid,t,paid=e['user_id'],e['created_at'],e['amount'];k=(uid,t)
 if lesson[k] and paid==lesson[k]:excluded['lesson']+=1;continue
 bonus=bonuses[k];bonus=bonus*10 if t<1794008884000 else bonus
 if paid==bonus and bonus:excluded['study']+=1;continue
 # If an old currency-unit reward was credited at the boundary, use its documented unit.
 if bonuses[k] and paid==bonuses[k]:excluded['study']+=1;continue
 assetPaid=paid-bonus
 hs=list(hist[k].values());sales=[h for h in hs if h['event'].startswith(('sell-animal:','sell-all-animals:','bulk:'))]
 candidates=[l for l in losses[uid] if not l['used'] and l['lo']<t<=l['hi']]
 chosen=None;source=None
 singles=[h for h in sales if h['event'].startswith('sell-animal:')]
 if singles:
  h=singles[0];matches=[l for l in candidates if l['ref']==h['event'].split(':',1)[1]]
  keys={key for key,f in items.items() if key[0]=='animals' and ('Bán '+f['name']+' trưởng thành') in h['label']}
  if matches:chosen=[matches[0]];source='sale-history+snapshot'
  elif len(keys)==1:chosen=[{'key':next(iter(keys))}];source='sale-history'
 # Exact single-asset payout with snapshot evidence.
 if chosen is None:
  matches=[l for l in candidates if assetPaid in values.get(l['key'],set())]
  if len(set(l['key'] for l in matches))==1 and matches:chosen=[matches[0]];source='snapshot+exact-payout'
 # Unambiguous price fingerprint only when it is also a catalog asset payout.
 if chosen is None and len(byvalue[assetPaid])==1:
  chosen=[{'key':next(iter(byvalue[assetPaid]))}];source='unique-payout'
 if chosen:
  for l in chosen:l['used']=True
  expected=sum(items[l['key']].get('coins',items[l['key']].get('sellCoins')) for l in chosen)
  rows.append({**e,'assetPaid':assetPaid,'bonus':bonus,'items':[list(l['key']) for l in chosen],'expected':expected,'difference':max(0,expected-assetPaid),'source':source})
 else:unknown.append({**e,'assetPaid':assetPaid,'bonus':bonus,'history':sales,'candidates':candidates})
# Persist the evidence needed to resolve mixed/bulk transactions separately.
plan={'since':x['since'],'until':x['until'],'users':x['users'],'rows':rows,'unknown':unknown,'excluded':dict(excluded)}
Path('/tmp/garden-repricing-plan-20261107.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2))
print('classified',len(rows),'unknown',len(unknown),'excluded',excluded,'deficit',sum(r['difference'] for r in rows)/10)
print('unknown amounts',collections.Counter(u['assetPaid'] for u in unknown))
print('sources',collections.Counter(r['source'] for r in rows))
for u in unknown[:20]:print(u['user_id'],u['assetPaid'],'candidates',collections.Counter(tuple(l['key']) for l in u['candidates']),'history',[(h['event'],h['label']) for h in u['history']])
