import {test,expect} from '@playwright/test'
for(const width of [1440,390])test(`community mission submission and status at ${width}px`,async({page})=>{
 const submittedUrl=width===390?'https://www.threads.com/share/BAQ8M_mobile':'https://www.threads.com/@learner/post/abc'
 let claim:unknown=null
 await page.setViewportSize({width,height:950})
 await page.route('**/api/**',r=>{
 const path=new URL(r.request().url()).pathname
 let json:unknown={items:[],entries:[],unreadCount:0,total:0}
 if(path==='/api/auth/session')json={configured:true,user:{id:'learner',email:'learner@example.test',name:'Người học',role:'guest',image:null}}
 if(path==='/api/learning/enrollments')json={enrollments:[]}
 if(path==='/api/learning/courses')json={courses:[]}
 if(path==='/api/learning/progress')json={progress:[]}
 if(path==='/api/community-missions'){
 if(r.request().method()==='POST'){
 expect(r.request().postDataJSON()).toEqual({postUrl:submittedUrl,accepted:true})
 claim={userId:'learner',postUrl:submittedUrl,status:'pending',requestedAt:1,note:'',expiresAt:null};json={claim}
 }else json={remaining:claim?99:100,quantity:100,claim,recipientCount:1,recipients:[{name:'Bạn đã nhận Plus',image:null,receivedAt:Date.now()}]}
 }
 return r.fulfill({json})
 })
 await page.goto('/')
 await page.getByRole('link',{name:/Chia sẻ trên Threads, nhận 1 tháng Plus/}).click()
 await expect(page).toHaveURL(/\/community\/missions$/)
 await expect(page.getByRole('heading',{name:'Gửi bài nhận Plus'})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Các bạn đã nhận Plus 🎉'})).toBeVisible()
 await expect(page.getByText('Bạn đã nhận Plus',{exact:true})).toBeVisible()
 await page.getByLabel('Link bài đăng Threads').fill(submittedUrl)
 await expect(page.getByRole('button',{name:'Gửi bài để được duyệt'})).toBeDisabled()
 await page.getByRole('checkbox').check()
 await page.getByRole('button',{name:'Gửi bài để được duyệt'}).click()
 await expect(page.getByRole('heading',{name:'Đã gửi · Chờ duyệt'})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('heading',{name:'Đã gửi · Chờ duyệt'})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/community-missions-${width}.png`,fullPage:true})
 await page.goto('/upgrade')
 await expect(page.getByRole('heading',{name:'Nhận miễn phí 30 ngày EduLab Plus'})).toBeVisible()
 await expect(page.getByRole('link',{name:'Nhận Plus miễn phí',exact:true})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/upgrade-plus-${width}.png`,fullPage:true})
})
test('admin reviews Threads submissions with required feedback',async({page})=>{
 let status='pending'
 await page.route('**/api/**',r=>{
 const path=new URL(r.request().url()).pathname
 let json:unknown={items:[],entries:[],unreadCount:0,total:0}
 if(path==='/api/auth/session')json={configured:true,user:{id:'admin',email:'admin@example.test',name:'Admin',role:'admin',image:null}}
 if(path==='/api/admin/overview')json={counts:{admin:1},summary:{}}
 if(path==='/api/admin/community-missions')json={claims:status==='pending'?[{userId:'learner',name:'Người học',email:'learner@example.test',postUrl:'https://www.threads.com/@learner/post/abc',status,requestedAt:1,note:'',disabled:0}]:[],total:status==='pending'?1:0,pageSize:50}
 if(path==='/api/admin/community-missions/learner'){expect(r.request().postDataJSON()).toEqual({status:'rejected',requestedAt:1,note:'Bổ sung công khai quà tặng'});status='rejected';json={claim:{status}}}
 return r.fulfill({json})
 })
 await page.goto('/admin?tab=community-missions')
 await expect(page.getByRole('link',{name:'https://www.threads.com/@learner/post/abc',exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:'Yêu cầu bổ sung'})).toBeDisabled()
 await page.getByLabel('Góp ý cho learner@example.test').fill('Bổ sung công khai quà tặng')
 await page.getByRole('button',{name:'Yêu cầu bổ sung'}).click()
 await expect(page.getByRole('status')).toHaveText('Đã gửi góp ý để người dùng bổ sung.')
})

test('upcoming campaign shows dates, 100 slots and Dứa without accepting submissions',async({page})=>{
 await page.setViewportSize({width:390,height:950})
 await page.route('**/api/**',r=>{const path=new URL(r.request().url()).pathname;return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:null}:path==='/api/community-missions'?{remaining:100,quantity:100,status:'upcoming',claim:null,recipients:[],recipientCount:0}:{items:[],courses:[],enrollments:[],unreadCount:0}})})
 await page.goto('/community/missions')
 await expect(page.getByRole('heading',{name:'Dứa sắp mở nhiệm vụ!'})).toBeVisible()
 await expect(page.getByText('Giới hạn 100 bạn',{exact:true})).toBeVisible()
 await expect(page.getByText('22/10–23/11/2026',{exact:true})).toBeVisible()
 await expect(page.getByAltText('Nhân vật Dứa vẫy tay mời bạn tham gia nhiệm vụ')).toBeVisible()
 await expect(page.getByLabel('Link bài đăng Threads')).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/mission-game-upcoming-390.png',fullPage:true})
})
