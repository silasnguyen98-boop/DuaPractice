import {test,expect} from '@playwright/test'
import {mockEnrolledLearner} from './enrolled-fixture'
test('study rewards run only on lessons, pause idle and show unobtrusive milestone rewards',async({page})=>{
 await mockEnrolledLearner(page)
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
 const garden={water:4,fertilizer:1,coins:0,seeds:{daisy:3,sunflower:0,rose:0,orchid:0},plots:[null,null,null],decorations:[],unlocks:[],harvested:0,history:[],version:1}
 await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden}}))
 const beats:{active:boolean;course:string;session?:string}[]=[]
 await page.route('**/api/learning/garden/study',r=>{
  const body=r.request().postDataJSON();beats.push(body)
  return r.fulfill({json:{session:'study-token',garden:{coins:5,version:beats.length},rewards:beats.length===2?[{label:'Học 10 phút · +5 DUA Coins'}]:[]}})
 })
 await page.clock.install()
 await page.goto('/theory/da101?intro=1')
 await expect.poll(()=>beats.length).toBeGreaterThan(0)
 await page.clock.runFor(15000)
 await expect(page.getByRole('status').filter({hasText:'Món quà từ giờ học của bạn'})).toBeVisible()
 expect(beats[0].course).toBe('theory/da101')
 await page.clock.runFor(90000)
 await expect.poll(()=>beats.at(-1)?.active).toBe(false)
 await page.keyboard.press('ArrowDown')
 await page.clock.runFor(15000)
 await expect.poll(()=>beats.at(-1)?.active).toBe(true)
 await page.goto('/garden')
 const count=beats.length
 await page.clock.runFor(30000)
 expect(beats.length).toBe(count)
})

test('study time does not start on an enrollment gate',async({page})=>{
 await mockEnrolledLearner(page)
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
 await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:0,version:1}}}))
 let requests=0
 await page.route('**/api/learning/garden/study',r=>{requests++;return r.fulfill({status:403,json:{error:'Chưa ghi danh'}})})
 await page.clock.install()
 await page.goto('/theory/da101')
 await expect(page.getByRole('heading',{name:'Ghi danh để bắt đầu học'})).toBeVisible()
 await page.clock.runFor(45000)
 expect(requests).toBe(0)
})
