import {test,expect} from '@playwright/test'
for(const width of [1280,390])for(const path of ['/theory','/practice'])test(`real activity toast in ${path} at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 const now=Date.now();await page.clock.install({time:new Date(now)})
 let polls=0
 await page.route('**/api/**',r=>{
  const pathname=new URL(r.request().url()).pathname
  if(pathname==='/api/learning/activity'){
   polls++;return r.fulfill({json:{events:new URL(r.request().url()).searchParams.has('after')?[]:[{id:1,kind:'enrolled',name:'Bạn học kiểm thử',image:null,courseTitle:'SQL',href:'/theory/sql',createdAt:now}],cursor:1,serverTime:now}})
  }
  return r.fulfill({json:pathname==='/api/auth/session'?{configured:true,user:null}:{courses:[],enrollments:[],progress:[],items:[],unreadCount:0,total:0}})
 })
 await page.goto(path)
 await expect.poll(()=>polls).toBeGreaterThan(0)
 await page.clock.runFor(7000)
 const toast=page.locator('.learning-activity-toast')
 await expect(toast).toContainText('Bạn học kiểm thử đã ghi danh')
 await expect(toast.getByRole('link',{name:'SQL',exact:true})).toHaveAttribute('href','/theory/sql')
 await expect(toast).toBeInViewport()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await toast.getByRole('button',{name:'Đóng thông báo hoạt động'}).click()
 await expect(toast).toHaveCount(0)
 await page.reload()
 await page.clock.runFor(7000)
 await expect(toast).toHaveCount(0)
})
test('no activity means no toast',async({page})=>{
 await page.clock.install()
 await page.route('**/api/**',r=>r.fulfill({json:new URL(r.request().url()).pathname==='/api/auth/session'?{configured:true,user:null}:{events:[],cursor:0,courses:[],enrollments:[],items:[],progress:[]}}))
 await page.goto('/theory');await page.clock.runFor(15000)
 await expect(page.locator('.learning-activity-toast')).toHaveCount(0)
})
