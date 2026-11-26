import {DatabaseSync} from 'node:sqlite'
import {readdirSync,statSync} from 'node:fs'
const since=Date.parse('2026-11-06T17:57:07.476Z'),db=new DatabaseSync('/data/auth.sqlite',{readOnly:true})
const until=statSync('/data/backups/before-garden-current-price-20261107.sqlite').mtimeMs
const events=db.prepare('SELECT user_id,event,amount,created_at FROM garden_coin_events WHERE created_at>=? AND created_at<=? ORDER BY created_at').all(since,until)
const ids=[...new Set(events.filter(e=>e.amount>0&&e.event.length===36).map(e=>e.user_id))]
const frames=[]
for(const name of readdirSync('/data/backups').filter(n=>n.endsWith('.sqlite')&&n.includes('20261107')&&statSync('/data/backups/'+n).mtimeMs<=until&&statSync('/data/backups/'+n).size>0).sort()){
 const b=new DatabaseSync('/data/backups/'+name,{readOnly:true})
 const cutoff=b.prepare('SELECT MAX(created_at) t FROM garden_coin_events').get().t
 const gardens=ids.flatMap(id=>{const row=b.prepare('SELECT state FROM gardens WHERE user_id=?').get(id);return row?[{id,state:JSON.parse(row.state)}]:[]})
 frames.push({name,cutoff,mtime:statSync('/data/backups/'+name).mtimeMs,gardens});b.close()
}
const end=new DatabaseSync('/data/backups/before-garden-current-price-20261107.sqlite',{readOnly:true});frames.push({name:'live',cutoff:until,mtime:until+1,gardens:ids.flatMap(id=>{const row=end.prepare('SELECT state FROM gardens WHERE user_id=?').get(id);return row?[{id,state:JSON.parse(row.state)}]:[]})});end.close()
const users=ids.map(id=>db.prepare('SELECT id,name,email,role FROM users WHERE id=?').get(id))
const rewards=db.prepare('SELECT user_id,event,created_at FROM garden_rewards WHERE created_at>=?').all(since)
const lessons=db.prepare('SELECT user_id,amount,claimed_at FROM lesson_dua_claims WHERE claimed_at>=?').all(since)
console.log(JSON.stringify({since,until,users,events,rewards,lessons,frames}))
