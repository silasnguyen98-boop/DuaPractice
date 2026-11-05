import {test,expect} from '@playwright/test'
for(const width of [320,390,430])test(`mobile destinations and actions fit the actual device viewport at ${width}px`,async({browser})=>{
 const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true})
 const page=await context.newPage()
 await page.route('**/api/**',r=>r.fulfill({json:{items:[],unreadCount:0,courses:[],enrollments:[],progress:[],entries:[],currentUser:null,total:0}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'mobile',name:'Nguyễn Thị Minh Anh',email:'mobile@example.test',role:'admin'}}}))
 await page.route('**/api/community-missions',r=>r.fulfill({json:{status:'active',remaining:50,quantity:100,claim:null}}))
 await page.route('**/api/learning/garden',r=>r.fulfill({json:{garden:{coins:1250000,plots:[],seeds:{},history:[],version:1}}}))
 const entries=Array.from({length:10},(_,i)=>({rank:i+1,name:'Nguyễn Thị Minh Anh Với Tên Dài',points:1200000-i*100,level:20,isCurrentUser:false}))
 await page.route('**/api/learning/leaderboard?*',r=>r.fulfill({json:{entries,currentUser:null,total:100}}))
 await page.route('**/api/learning/wealth-leaderboard?*',r=>r.fulfill({json:{entries,currentUser:null,total:100}}))
 for(const [path,heading] of [['/','Học SQL, Python'],['/theory','Khám phá lộ trình học Data'],['/practice','Chọn bài thực hành Data'],['/events','Sự kiện'],['/leaderboard','Bảng xếp hạng']] as const){
  await page.goto(path)
  await expect(page.getByRole('heading',{name:new RegExp(heading)}).first()).toBeVisible()
  expect(await page.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}))).toEqual({inner:width,scroll:width})
  const header=page.locator('.app-navigation')
  expect((await header.boundingBox())!.height).toBeLessThanOrEqual(76)
  await header.getByRole('button',{name:'Menu',exact:true}).click()
  for(const name of ['Tự học','Thực hành','Lộ trình','Sự kiện','BXH','Vườn DUA','Đố vui'])await expect(header.getByRole('link',{name,exact:true})).toBeInViewport()
  const study=await header.locator('.navigation-study-group').boundingBox(),play=await header.locator('.navigation-play-group').boundingBox()
  expect(study!.height).toBeLessThan(58);expect(play!.height).toBeLessThan(62)
  await header.getByRole('button',{name:'Menu',exact:true}).click()
  const chat=page.getByRole('button',{name:'Mở chat Thế giới',exact:true})
  await expect(chat).toBeVisible();expect((await chat.boundingBox())!.width).toBeLessThanOrEqual(48)
  if(path==='/theory'){
   const footer=page.locator('.theory-course-footer').filter({has:page.locator('.course-share')}).first()
   await footer.scrollIntoViewIfNeeded()
   for(const action of await footer.getByRole('button').all()){
    const rect=await action.boundingBox();expect(rect!.x).toBeGreaterThanOrEqual(0);expect(rect!.x+rect!.width).toBeLessThanOrEqual(width)
   }
  }
  if(path==='/leaderboard'){
   await page.getByRole('tab',{name:'Top Tài Phiệt',exact:true}).click()
   await expect(page.locator('.wealth-honor-title')).toBeVisible()
   expect(await page.evaluate(()=>innerWidth)).toBe(width)
  }
  await page.screenshot({path:`/tmp/mobile-fixed-${width}-${path.replaceAll('/','')||'home'}.png`,fullPage:false})
 }
 await context.close()
})
