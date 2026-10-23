import {test} from 'node:test'
import assert from 'node:assert/strict'
import {userGrowth} from './user-growth.mjs'
test('growth groups Vietnam calendar boundaries, Monday weeks and empty periods',()=>{
 const now=Date.parse('2026-01-05T05:00:00Z')
 const result=userGrowth([
  {role:'guest',createdAt:Date.parse('2026-01-04T16:59:59Z')},
  {role:'student',createdAt:Date.parse('2026-01-04T17:00:00Z')},
  {role:'guest',createdAt:Date.parse('2025-12-31T17:00:00Z')},
  {role:'student',createdAt:now+1},
 ],now)
 assert.equal(result.day.length,30)
 assert.deepEqual(result.day.at(-1),{date:'2026-01-05',free:0,plus:0,pro:1})
 assert.deepEqual(result.day.at(-2),{date:'2026-01-04',free:1,plus:0,pro:0})
 assert.deepEqual(result.week.at(-1),{date:'2026-01-05',free:0,plus:0,pro:1})
 assert.deepEqual(result.week.at(-2),{date:'2025-12-29',free:2,plus:0,pro:0})
 assert.deepEqual(result.month.at(-1),{date:'2026-01-01',free:2,plus:0,pro:1})
 assert.equal(result.month.length,12)
 assert.ok(userGrowth([],now).day.every(p=>p.free===0&&p.pro===0))
})

test('Plus is counted separately from Free and Pro',()=>{const now=Date.now();const last=userGrowth([{role:'plus',createdAt:now}],now).day.at(-1);assert.equal(last.plus,1);assert.equal(last.free,0);assert.equal(last.pro,0)})
