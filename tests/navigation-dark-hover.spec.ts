import {test,expect,type Locator} from '@playwright/test'
async function contrast(label:Locator,surface:Locator){
 const foreground=await label.evaluate(el=>getComputedStyle(el).color)
 const background=await surface.evaluate(el=>getComputedStyle(el).backgroundColor)
 const lum=(s:string)=>s.match(/[\d.]+/g)!.slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
 const a=lum(foreground),b=lum(background);expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toBeGreaterThanOrEqual(4.5)
}
for(const width of [1440,390])test(`navbar dropdown hover/open/focus stays readable at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.route('**/api/**',r=>r.fulfill({json:{configured:false,user:null,courses:[],enrollments:[],progress:[],items:[],contacts:[],total:0}}))
 await page.goto('/theory')
 if(width<700)await page.getByRole('button',{name:'Menu',exact:true}).click()
 const trigger=page.locator('.navigation-explore-trigger'),label=trigger.locator('span')
 await trigger.hover();await contrast(label,trigger)
 await trigger.click();await expect(trigger).toHaveAttribute('aria-expanded','true');await contrast(label,trigger)
 const panel=page.locator('.navigation-explore-panel'),item=panel.locator('a').first()
 await expect(panel).toBeVisible();await item.hover();await contrast(item.locator('strong'),item);await contrast(item.locator('small'),item)
 await page.keyboard.press('Escape');await expect(panel).toHaveCount(0);await expect(trigger).toBeFocused();await contrast(label,trigger)
 await page.goto('/')
 if(width<700)await page.getByRole('button',{name:'Menu',exact:true}).click()
 await trigger.hover();await expect(page.locator('html')).toHaveAttribute('data-theme','light')
 await contrast(label,trigger)
})
for(const width of [1440,390])test(`crown and account controls keep contrasting icons on hover at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/learning/daily-missions')return r.fulfill({json:{day:'2026-11-07',serverTime:Date.now(),endsAt:Date.now()+86400000,eligible:true,missions:[],complete:0,total:4,bundle:{reward:100000,complete:false,claimed:false}}})
  return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:{id:'hover-user',name:'An',role:'student'}}:path==='/api/learning/garden'?{garden:{coins:10000,version:1}}:{courses:[],enrollments:[],progress:[],items:[],contacts:[],total:0,unreadCount:0}})
 })
 await page.goto('/theory')
 for(const selector of ['.navigation-upgrade-link','.navigation-dua-coins','.notification-trigger','.theme-toggle']){
  const control=page.locator(selector)
  if(selector==='.navigation-upgrade-link'&&width<700){await expect(control).toBeHidden();continue}
  await control.hover();await expect(control).toHaveCSS('background-color','rgb(42, 58, 47)')
  await contrast(control.locator('svg').first(),control)
  await control.focus();await contrast(control.locator('svg').first(),control)
 }
 const summary=page.getByLabel('Menu tài khoản',{exact:true})
 await summary.hover();await expect(summary).toHaveCSS('background-color','rgb(42, 58, 47)')
 await summary.click();await expect(page.locator('.auth-account')).toHaveAttribute('open','')
 await expect(summary).toHaveCSS('background-color','rgb(42, 58, 47)')
 await page.goto('/')
 await expect(page.locator('html')).toHaveAttribute('data-theme','light')
 if(width>700){const crown=page.locator('.navigation-upgrade-link');await crown.hover();await expect(crown).toHaveCSS('background-color','rgb(224, 241, 231)');await contrast(crown.locator('svg'),crown)}
})
