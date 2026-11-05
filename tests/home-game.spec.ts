import {test,expect} from '@playwright/test'
for(const width of [1440,390,320])test(`home features compact feedback banner and learning at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:950})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:null}:path==='/api/learning/courses'?{courses:[]}:path==='/api/learning/enrollments'?{enrollments:[]}:{items:[],unreadCount:0,total:0}})
 })
 await page.goto('/')
 const events=page.getByRole('complementary',{name:'Góp ý nhận Plus',exact:true})
 await expect(events).toBeVisible()
 await expect(events.getByRole('link',{name:'Gửi feedback'})).toHaveAttribute('href','/community/feedback')
 await expect(events).toContainText('Góp ý trải nghiệm, nhận Plus')
 await expect(page.locator('.home-events')).toHaveCount(0)
 const section=(await events.boundingBox())!,hero=(await page.locator('.home-hero').boundingBox())!
 expect(section.y+section.height).toBeLessThanOrEqual(hero.y)
 expect(section.height).toBeLessThan(150)
 await expect(page.locator('.mission-featured')).toHaveCount(0)
 await expect(page.getByRole('heading',{level:1})).toContainText('Học SQL, Python')
 await expect(page.locator('.home-cards>a')).toHaveCount(3)
 await expect(page.getByRole('link',{name:'Làm bài tập',exact:true})).toHaveAttribute('href','/practice')
 const map=page.getByAltText('Bản đồ DUA: các khu tự học, thực hành, Vườn DUA và đấu trường')
 await expect(map).toHaveAttribute('src','/images/world/map-home-preview.png')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 for(const link of await events.getByRole('link').all()){
  const box=(await link.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x+box.width).toBeLessThanOrEqual(width)
 }
 await page.screenshot({path:`/tmp/dua-home-events-${width}.png`,fullPage:true})
})
