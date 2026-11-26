import {test,expect} from '@playwright/test'
for(const width of [1440,390,320])test(`daily ranking movement and asset wording at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000})
 const now=Date.parse('2026-11-09T00:00:00+07:00'),entries=Array.from({length:10},(_,i)=>({memberId:`member${i}`,rank:i+1,name:`Bạn học ${i+1}`,points:10000-i*100,level:4,isCurrentUser:i===2,rankChange:i===0?2:i===1?-1:0,isNew:i===3}))
 const board={entries,currentUser:entries[2],total:10,snapshotAt:now,comparisonAt:now-6*3600000,nextUpdateAt:now+6*3600000}
 await page.clock.install({time:new Date(now+3600000)})
 let requests=0,wealthRequests=0
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'daily-viewer',name:'Bạn học 3',role:'student'}}})
  if(path.endsWith('leaderboard')){requests++;if(path.includes('wealth'))wealthRequests++;return r.fulfill({json:board})}
  return r.fulfill({json:{courses:[],enrollments:[],progress:[],items:[],total:0,unreadCount:0,badges:[],garden:{coins:0,version:0},battle:null,prompt:null}})
 })
 await page.goto('/leaderboard')
 await expect(page.locator('.podium-1').getByLabel('Tăng 2 hạng so với lần chốt trước')).toHaveText('↑ 2')
 await expect(page.locator('.podium-2').getByLabel('Giảm 1 hạng so với lần chốt trước')).toHaveText('↓ 1')
 await expect(page.getByLabel('Mới vào top 10')).toBeVisible()
 await expect(page.getByText(/Bản chốt/)).toContainText(/09[/-]11/)
 await expect(page.getByText(/Bản chốt/)).toContainText('Mỗi 6 giờ')
 await expect(page.getByText(/Bản chốt/)).toContainText(/Còn 4 giờ 59 phút|Còn 5 giờ 0 phút/)
 expect(wealthRequests).toBe(0)
 const before=requests;await page.evaluate(()=>window.dispatchEvent(new Event('datalab-garden-changed')));await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
 expect(requests).toBe(before)
 await page.getByRole('tab',{name:'Top Tài Phiệt',exact:true}).click()
 await expect(page.getByText('Tổng tài sản DUA tại thời điểm chốt: tiền trong ví + tiền gốc pet đang giữ.')).toBeVisible()
 await expect(page.getByRole('group',{name:'Kỳ xếp hạng Tài Phiệt'})).toHaveCount(0)
 await expect(page.getByText('Tổng tài sản',{exact:true})).toHaveCount(3)
 expect(wealthRequests).toBe(1)
 await page.getByRole('tab',{name:'Top chăm học',exact:true}).click()
 await page.getByRole('tab',{name:'Top Tài Phiệt',exact:true}).click()
 expect(wealthRequests).toBe(1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/dua-daily-rankings-${width}.png`,fullPage:true})
})
for(const boundary of [0,6,12,18])test(`an open ranking page refreshes only upon reaching ${boundary}:00 Vietnam time`,async({page})=>{
 const at=Date.parse('2026-11-09T00:00:00+07:00')+boundary*3600000
 await page.clock.install({time:new Date(at-60000)})
 let points=20,requests=0
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'clock-viewer',name:'Clock',role:'student'}}})
  if(path==='/api/learning/leaderboard'){requests++;const entry={rank:1,name:'Clock',points,isCurrentUser:true};return r.fulfill({json:{entries:[entry],currentUser:entry,total:1}})}
  if(path==='/api/learning/wealth-leaderboard')return r.fulfill({json:{entries:[],currentUser:null,total:0}})
  return r.fulfill({json:{courses:[],enrollments:[],progress:[],items:[],total:0,unreadCount:0,badges:[],garden:{coins:0,version:0},battle:null,prompt:null}})
 })
 await page.goto('/leaderboard');const score=page.locator('.leaderboard-position tbody td:last-child');await expect(score).toHaveText('20')
 await page.clock.pauseAt(new Date(at-10000))
 const before=requests;points=40
 await page.clock.runFor(8000)
 await expect(score).toHaveText('20')
 expect(requests).toBe(before)
 await page.clock.runFor(5000)
 await expect(score).toHaveText('40');expect(requests).toBe(before+1)
})

test('admin sees personal ranking sections on the individual leaderboard', async ({page}) => {
 const board={entries:[],currentUser:null,total:0}
 const positions={level:null,wealth:null,goals:null,pets:null,warrior:null}
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'admin-viewer',name:'Admin',role:'admin'}}})
  if(path==='/api/learning/ranking-positions')return route.fulfill({json:positions})
  if(path==='/api/learning/streak-chest')return route.fulfill({json:{streak:0,milestone:7,ready:false,boxes:[]}})
  if(path.endsWith('leaderboard'))return route.fulfill({json:board})
  return route.fulfill({json:{courses:[],enrollments:[],progress:[],items:[],total:0,unreadCount:0,badges:[],battle:null,prompt:null}})
 })
 await page.goto('/leaderboard')
 await expect(page.getByRole('group',{name:'Loại bảng xếp hạng'}).getByText('Hạng của bạn')).toHaveCount(4)
 await expect(page.getByLabel('Vị trí của bạn',{exact:true})).toContainText('Chưa xếp hạng trong kỳ này')
 await page.getByRole('button',{name:/^Tài phiệt/}).click()
 await expect(page.getByRole('region',{name:'BXH Tài phiệt'}).getByText('Vị trí của bạn',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:/^Chuyên cần/}).click()
 await expect(page.getByText('Hạng hiện tại',{exact:true})).toBeVisible()
})
