import {test,expect} from '@playwright/test'
async function setup(page:import('@playwright/test').Page){
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'selector',name:'Minh Anh',email:'selector@test.local',role:'student'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 await page.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
 await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{water:4,fertilizer:1,coins:40,seeds:{daisy:3},plots:[null,null,null],pets:[],decorations:[],unlocks:[],harvested:0,history:[],version:1}}}))
}
test.use({launchOptions:{ignoreDefaultArgs:['--hide-scrollbars']}})
for(const width of [1440,390])test(`garden selector stays in place while its dialog opens and closes at ${width}px`,async({page})=>{
 await setup(page);await page.setViewportSize({width,height:800});await page.goto('/garden')
 const selector=page.getByRole('button',{name:'Chọn khu vườn',exact:true})
 await expect(selector).toBeVisible()
 await page.evaluate(()=>window.scrollTo(0,40))
 const measure=()=>page.evaluate(()=>{
  const rect=document.querySelector('.garden-current-world')!.getBoundingClientRect()
  return {x:rect.x,y:rect.y,width:rect.width,height:rect.height,scrollY:window.scrollY,pan:document.querySelector('.garden-world-viewport')!.scrollLeft,canvas:document.querySelector('.garden-world-canvas')!.getBoundingClientRect().width}
 })
 const before=await measure()
 await page.mouse.click(before.x+before.width/2,before.y+before.height/2)
 const dialog=page.getByRole('dialog',{name:'Những khu vườn của bạn'})
 await expect(dialog).toBeVisible()
 expect(await measure()).toEqual(before)
 await dialog.getByRole('button',{name:'Đóng Những khu vườn của bạn'}).click()
 await expect(dialog).toHaveCount(0)
 expect(await measure()).toEqual(before)
})

