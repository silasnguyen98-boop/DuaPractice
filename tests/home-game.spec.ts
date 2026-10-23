import {test,expect} from '@playwright/test'
for(const width of [1440,390,320])test(`home adventure remains readable and navigable at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:950})
 await page.route('**/api/**',r=>{
 const path=new URL(r.request().url()).pathname
 const json=path==='/api/auth/session'?{configured:true,user:null}:path==='/api/community-missions'?{quantity:100,remaining:100,status:'upcoming',claim:null}:path==='/api/learning/enrollments'?{enrollments:[]}:path==='/api/learning/courses'?{courses:[]}:{items:[],unreadCount:0,total:0}
 return r.fulfill({json})
 })
 await page.goto('/')
 await expect(page.getByRole('heading',{level:1})).toContainText('Một cột mốc mới.')
 await expect(page.locator('.mission-featured')).toBeInViewport()
 const event=(await page.locator('.mission-featured').boundingBox())!,hero=(await page.locator('.home-hero').boundingBox())!
 expect(event.y+event.height).toBeLessThanOrEqual(hero.y)
 const mascot=page.getByAltText('Nhân vật Dứa vẫy tay chào bạn')
 await expect(mascot).toBeVisible()
 await expect.poll(()=>mascot.evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
 for(const [name,href] of [['Bắt đầu hành trình','/theory'],['Thử sức ngay','/practice'],['Mở bản đồ','/roadmap']])await expect(page.getByRole('link',{name:new RegExp(name)})).toHaveAttribute('href',href)
 await expect(page.locator('.home-cards>a')).toHaveCount(3)
 await expect(page.getByRole('link',{name:/Chia sẻ trên Threads, nhận 1 tháng Plus/})).toHaveAttribute('href','/community/missions')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 for(const link of await page.locator('.home-actions a,.home-world a,.home-cards>a,.home-roadmap>a,.home-sidequests>a').all()){
 const box=(await link.boundingBox())!
 expect(box.x).toBeGreaterThanOrEqual(0)
 expect(box.x+box.width).toBeLessThanOrEqual(width)
 }
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.screenshot({path:`/tmp/home-game-${width}.png`,fullPage:true})
 await page.getByRole('link',{name:/Chia sẻ trên Threads, nhận 1 tháng Plus/}).click()
 await expect(page).toHaveURL(/\/community\/missions$/)
})
