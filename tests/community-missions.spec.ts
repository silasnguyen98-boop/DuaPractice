import {test,expect} from '@playwright/test'
for(const width of [1440,390])test(`Threads archive keeps history without accepting new submissions at ${width}px`,async({page})=>{
 let posts=0
 await page.setViewportSize({width,height:900})
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'learner',email:'learner@example.test',name:'Người học',role:'guest'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:[]}})
  if(path==='/api/community-missions'){if(route.request().method()==='POST')posts++;return route.fulfill({json:{status:'ended',endsAt:Date.parse('2026-10-29T22:37:18+07:00'),remaining:10,quantity:100,claim:{status:'pending',postUrl:'https://www.threads.com/@learner/post/abc',requestedAt:1,note:''}}})}
  return route.fulfill({json:{entries:[],items:[],contacts:[],enrollments:[],badges:[],notifications:[]}})
 })
 await page.goto('/community/missions')
 await expect(page.getByText('Sự kiện Threads đã kết thúc.',{exact:true})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Đã gửi · Chờ duyệt',exact:true})).toBeVisible()
 await expect(page.getByRole('link',{name:/Xem bài đã gửi/})).toHaveAttribute('href','https://www.threads.com/@learner/post/abc')
 await expect(page.getByLabel('Link bài đăng Threads')).toHaveCount(0)
 await expect(page.getByRole('link',{name:/Sự kiện feedback mới/})).toHaveAttribute('href','/community/feedback')
 expect(posts).toBe(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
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
 await page.getByRole('button',{name:'Threads · Đã kết thúc',exact:true}).click()
 await expect(page.getByRole('link',{name:'https://www.threads.com/@learner/post/abc',exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:'Yêu cầu bổ sung'})).toBeDisabled()
 await page.getByLabel('Góp ý cho learner@example.test').fill('Bổ sung công khai quà tặng')
 await page.getByRole('button',{name:'Yêu cầu bổ sung'}).click()
 await expect(page.getByRole('status')).toHaveText('Đã gửi góp ý để người dùng bổ sung.')
})

