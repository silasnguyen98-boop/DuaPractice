import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createStore} from './store.mjs'
const catalog=JSON.parse(readFileSync(new URL('./ranking-catalog.json',import.meta.url)))
test('badges persist once per user, generate private notifications and preserve celebration acknowledgements',()=>{
 const store=createStore(':memory:')
 try {
  const {user}=store.signIn({sub:'badges',email:'badges@test.local',email_verified:true},60000)
  const other=store.signIn({sub:'other-badges',email:'other@test.local',email_verified:true},60000).user
  for(const day of ['2026-10-01','2026-10-02','2026-10-03'])store.attendance(user.id,Date.parse(day+'T03:00:00Z'))
  assert.deepEqual(store.pendingBadges(user.id).map(b=>b.id),['first-day','streak-3'])
  store.celebrateBadge(other.id,'first-day')
  assert.equal(store.pendingBadges(user.id).length,2)
  store.celebrateBadge(user.id,'first-day')
  store.attendance(user.id,Date.parse('2026-10-03T04:00:00Z'))
  assert.deepEqual(store.pendingBadges(user.id).map(b=>b.id),['streak-3'])
  const course=Object.keys(catalog)[0],lesson=catalog[course][0]
  store.saveProgress(user.id,{course,lesson,completed:true})
  store.saveProgress(user.id,{course,lesson,completed:true})
  assert.equal(store.pendingBadges(user.id).filter(b=>b.id==='lesson-1').length,1)
  const feed=store.listNotifications({userId:user.id})
  assert.equal(feed.items.filter(n=>n.title==='Huy hiệu mới: Bước tiến đầu tiên').length,1)
  assert.equal(store.listNotifications({userId:other.id}).items.length,0)
  assert.equal(store.listNotifications().items.length,0)
 }finally{store.close()}
})
