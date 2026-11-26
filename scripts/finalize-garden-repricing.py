import json,collections
from pathlib import Path
p=json.load(open('/tmp/garden-repricing-plan-20261107.json'));c=json.load(open('src/gardenCatalog.json'));prices={(g,f['id']):f.get('coins',f.get('sellCoins')) for g in ['flowers','animals'] for f in c[g]}
allrows={r['event']:r for r in p['rows']+p['unknown']};overrides=[]
def setrow(uid,paid,old,current=()):
 matches=[r for r in allrows.values() if r['user_id']==uid and r['assetPaid']==paid]
 assert matches,(uid,paid)
 for r in matches:
  olditems=[list(k) for k,n in old for _ in range(n)];newitems=[list(k) for k,n in current for _ in range(n)];expected=sum(prices[tuple(k)] for k in olditems+newitems)
  r.update(items=olditems+newitems,oldItems=olditems,expected=expected,difference=max(0,expected-paid),source='snapshot-inventory+exact-composition');overrides.append(r['event'])
setrow('0de71875-1076-4130-b01c-8367aa464301',280,[(('flowers','sunflower'),1)])
setrow('11d4f23f-26c3-42a3-96f8-b7d08b51e288',280,[(('flowers','sunflower'),1)])
setrow('e55fad8b-52d4-4b99-8187-bbe0217b09df',220000,[(('flowers','lotus'),40)])
setrow('e55fad8b-52d4-4b99-8187-bbe0217b09df',193471,[(('flowers','orchid'),23),(('flowers','sunflower'),6)],[(('flowers','lavender'),10),(('flowers','sunflower'),1)])
setrow('990bb90e-f2cb-4b96-9465-7b8ae15b32d6',30768,[(('flowers','daisy'),4),(('flowers','sunflower'),1)],[(('flowers','daisy'),34)])
setrow('2995eeb3-2b58-433a-b8e0-ce793b893601',23040,[(('flowers','lotus'),40)])
setrow('2995eeb3-2b58-433a-b8e0-ce793b893601',410970,[(('flowers','tulip'),3)],[(('flowers','tulip'),37)])
setrow('293fa07e-8991-4a5d-9995-ae148a920c24',41688,[(('flowers','rubyRose'),21),(('flowers','magnolia'),10)])
setrow('293fa07e-8991-4a5d-9995-ae148a920c24',14400,[(('flowers','peony'),40)])
setrow('51dcc159-c313-4aad-86dc-2d4d26f8c4cf',42138,[(('flowers','pineapple'),39),(('flowers','daisy'),1)])
# 37,000 is two current-price ducks, not a historical owl. No old owl existed in this inventory.
for r in allrows.values():
 if r['user_id']=='194b668b-cc34-45b0-b7f0-53924480d1af' and r['assetPaid']==37000:r.update(items=[['animals','duck']]*2,oldItems=[],expected=37000,difference=0,source='current-animal-batch+inventory')
rows=[{k:v for k,v in r.items() if k not in ['candidates','history','solutions']} for r in allrows.values() if r.get('difference',0)>0]
co=json.load(open('/tmp/garden-cohorts.json'))['cohorts'];covered=collections.defaultdict(collections.Counter)
for r in rows:
 r.setdefault('oldItems',r['items'])
 for k in r['oldItems']:covered[r['user_id']]['|'.join(k)]+=1
assert {u:dict(v) for u,v in covered.items()}==co,'Old inventories and refunds must reconcile exactly'
# Every missing historical crop/pet is accounted for; remaining transactions use fully paid current assets.
result={'id':'garden-current-price-20261107','since':p['since'],'until':p['until'],'users':p['users'],'rows':sorted(rows,key=lambda r:(r['created_at'],r['event'])),'excluded':p['excluded'],'overrides':overrides,'cohortCheck':'exact','historicalAssets':sum(sum(v.values()) for v in covered.values()),'unaffectedRemainingTransactions':sum(1 for r in allrows.values() if not r.get('difference',0))}
Path('/tmp/garden-repricing-final-20261107.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('Refund users',len(covered),'transactions',len(rows),'historical assets',result['historicalAssets'],'raw credit',sum(r['difference'] for r in rows),'DUA',sum(r['difference'] for r in rows)/10)
for u in result['users']:
 rs=[r for r in rows if r['user_id']==u['id']]
 if rs:print(u['name'],sum(r['difference'] for r in rs)/10)
