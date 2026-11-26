import json,collections
exec(open('scripts/plan-garden-repricing.py').read().split('losses=')[0])
p=json.load(open('/tmp/garden-repricing-plan-20261107.json'));legacy=json.load(open('server/garden-legacy-prices.json'))
first=next(f for f in frames if 'before-dua-value' in f['name']);end=next(f for f in frames if f['name']=='live');starts={g['id']:g['state'] for g in first['gardens']};ends={g['id']:g['state'] for g in end['gardens']};cohorts={}
def oldvalues(key):
 vals={legacy[key[0]].get(key[1])}
 for b in bases[key[0]].get(key[1],[]):
  if b['yield'] in vals:vals.add(b['price']*(129600+b['durationSeconds'])//72000)
 return vals
for uid,s in starts.items():
 e=ends.get(uid)
 if not e or e.get('economyVersion')!=2:continue
 begin=collections.Counter(a['key'] for a in assets(s).values());remain=collections.Counter(a['key'] for a in assets(e).values() if a['value'] in oldvalues(a['key']) or a['value'] is None)
 for key in items:
  if key[0]=='flowers':begin[key]+=s.get('seeds',{}).get(key[1],0)-e.get('legacySeeds',{}).get(key[1],0)
 total={key:n-remain[key] for key,n in begin.items() if n-remain[key]>0}
 if total:cohorts[uid]=total
covered=collections.defaultdict(collections.Counter)
for r in p['rows']:
 if r['difference']>0:
  for key in r['items']:covered[r['user_id']][tuple(key)]+=1
users={u['id']:u for u in p['users']}
for uid,total in cohorts.items():
 diff={key:n-covered[uid][key] for key,n in total.items() if n!=covered[uid][key]}
 extra={key:n-total.get(key,0) for key,n in covered[uid].items() if n>total.get(key,0)}
 if diff or extra:print(users[uid]['name'],uid,'remaining',diff,'over',extra)
json.dump({'cohorts':{uid:{'|'.join(k):v for k,v in cs.items()} for uid,cs in cohorts.items()},'covered':{uid:{'|'.join(k):v for k,v in cs.items()} for uid,cs in covered.items()}},open('/tmp/garden-cohorts.json','w'))
