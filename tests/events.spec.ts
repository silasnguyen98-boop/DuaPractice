import {test,expect} from '@playwright/test'
test.beforeEach(async({page})=>{
 await page.route('**/api/**',r=>r.fulfill({json:{}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{user:null,configured:true}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/community-missions',r=>r.fulfill({json:{remaining:73,quantity:100,status:'active',startsAt:1792602000000,endsAt:1795453200000,claim:null}}))
})
test('events remain accessible from the community menu and link to both active programs',async({page})=>{
 await page.goto('/events')
 await expect(page.getByRole('heading',{name:'Sự kiện',exact:true})).toBeVisible()
 const nav=page.getByRole('navigation',{name:'Điều hướng chính'})
 await nav.getByRole('button',{name:'Cộng đồng',exact:true}).click()
 await expect(page.getByRole('navigation',{name:'Cộng đồng',exact:true}).getByRole('link',{name:'Sự kiện',exact:true})).toHaveAttribute('aria-current','page')
 await page.keyboard.press('Escape')
 await expect(page.locator('.event-card')).toHaveCount(2)
 await expect(page.locator('.event-plus')).toContainText('100 suất mới')
 await expect(page.getByRole('link',{name:'Tham gia góp ý'})).toHaveCount(0)
 await expect(page.getByRole('link',{name:'Chia sẻ trên Threads',exact:true})).toHaveAttribute('href','/missions?tab=events&mission=threads')
 await expect(page.locator('.events-archive')).toContainText('Chia sẻ trải nghiệm')
 await expect(page.getByRole('link',{name:'Vào bảng xếp hạng'})).toHaveAttribute('href','/leaderboard')
 await page.reload()
 await expect(page.getByRole('heading',{name:'Sự kiện',exact:true})).toBeVisible()
 for(const width of [1440,390,320]) {
  await page.setViewportSize({width,height:900})
  if(width<700){await page.getByRole('button',{name:'Menu',exact:true}).click();await expect(nav).toBeVisible();await expect(nav.getByRole('button',{name:'Cộng đồng',exact:true})).toBeVisible();await page.getByRole('button',{name:'Menu',exact:true}).click()}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.screenshot({path:`/tmp/dua-events-${width}.png`,fullPage:true})
 }
})
test('a failed history request never invents previous winners',async({page})=>{
 await page.route('**/api/community-missions',r=>r.fulfill({status:503,json:{error:'Unavailable'}}))
 await page.goto('/events')
 await expect(page.locator('.event-plus')).toBeVisible()
 await expect(page.getByRole('region',{name:'Bạn đã nhận Plus đợt trước'})).toHaveCount(0)
 await expect(page.locator('.event-ranking')).toBeVisible()
})
