import {test,expect} from '@playwright/test'
for(const role of ['guest','admin'])test(`inbox ${role} sends private messages on mobile`,async({page})=>{
 await page.setViewportSize({width:390,height:844})
 const messages=[{id:1,text:'Chào bạn <script>alert(1)</script>',fromAdmin:1,at:Date.now()}]
 let sent=false,read=false
 await page.route('**/api/**',route=>{
  const req=route.request(),url=new URL(req.url()),path=url.pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:role==='admin'?'admin':'learner',role,name:'Bạn học',email:'test@example.test',image:null}}})
  if(path==='/api/inbox')return route.fulfill({json:{unread:1,contacts:[{id:'learner',name:role==='admin'?'Bạn học':'DUA Edu',unread:1}]}})
  if(path==='/api/inbox/learner/read'){read=true;return route.fulfill({json:{ok:true}})}
  if(path==='/api/inbox/learner/messages'){
   if(req.method()==='POST'){expect(req.postDataJSON()).toEqual({text:'Cần hỗ trợ'});sent=true;const message={id:2,text:'Cần hỗ trợ',fromAdmin:role==='admin'?1:0,at:Date.now()};messages.push(message);return route.fulfill({status:201,json:{message}})}
   return route.fulfill({json:{messages,hasMore:false}})
  }
  return route.fulfill({json:{products:[],orders:[],coins:0,notifications:[],badges:[],enrollments:[],courses:[]}})
 })
 await page.goto(role==='admin'?'/admin':'/shop')
 await page.getByRole('button',{name:'Mở chat Thế giới'}).click()
 await expect(page.getByRole('button',{name:/^Inbox/})).toHaveCount(0)
 expect(read).toBe(false)
 await page.getByRole('tab',{name:/Tin nhắn riêng/}).click()
 if(role==='admin'){
  await expect(page.getByRole('textbox',{name:'Tìm user'})).toBeVisible()
  await page.getByRole('button',{name:/Bạn học/}).click()
 }
 const panel=page.getByRole('region',{name:'Inbox riêng với admin'})
 await expect(panel).toContainText('Chào bạn <script>alert(1)</script>')
 await expect.poll(()=>read).toBe(true)
 await panel.getByRole('textbox',{name:'Nội dung tin nhắn'}).fill('Cần hỗ trợ')
 await panel.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 await expect(panel).toContainText('Cần hỗ trợ')
 await expect(panel.getByRole('textbox',{name:'Nội dung tin nhắn'})).toHaveValue('')
 expect(sent).toBe(true)
 await page.evaluate(()=>{
  Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>350})
  Object.defineProperty(window.visualViewport,'offsetTop',{configurable:true,get:()=>90})
  window.visualViewport!.dispatchEvent(new Event('resize'))
 })
 const field=await panel.getByRole('textbox',{name:'Nội dung tin nhắn'}).boundingBox()
 expect(field!.y).toBeGreaterThanOrEqual(90);expect(field!.y+field!.height).toBeLessThanOrEqual(440)
 const bounds=await panel.boundingBox();expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(390)
 await page.getByRole('tab',{name:'Thế giới',exact:true}).click()
 await expect(panel).toBeHidden()
 await page.getByRole('tab',{name:/Tin nhắn riêng/}).click()
 await expect(panel).toContainText('Cần hỗ trợ')
 await page.getByRole('button',{name:'Thu gọn chat',exact:true}).click()
 await expect(panel).toBeHidden()
})

test('admin sees existing conversations by default and finds new recipients by search',async({page})=>{
 const existing={id:'existing',name:'Hội thoại đã nhắn',preview:'Tin gần nhất',at:Date.now()}
 const fresh={id:'fresh',name:'Người dùng mới',preview:null}
 await page.route('**/api/**',route=>{
  const url=new URL(route.request().url())
  if(url.pathname==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'admin',role:'admin',name:'Admin',email:'admin@test.local'}}})
  if(url.pathname==='/api/inbox')return route.fulfill({json:{unread:0,contacts:url.searchParams.get('q')?.trim()?[fresh]:[existing]}})
  if(url.pathname==='/api/inbox/fresh/messages')return route.fulfill({json:{messages:[],pins:[],hasMore:false}})
  return route.fulfill({json:{products:[],orders:[],coins:0,notifications:[],badges:[],enrollments:[],courses:[]}})
 })
 await page.goto('/admin')
 await page.getByRole('button',{name:'Mở chat Thế giới'}).click()
 await page.getByRole('tab',{name:/Tin nhắn riêng/}).click()
 const panel=page.getByRole('region',{name:'Inbox riêng với admin'}),search=panel.getByRole('textbox',{name:'Tìm user'})
 await expect(panel.getByRole('button',{name:/Hội thoại đã nhắn/})).toBeVisible()
 await expect(panel.getByRole('button',{name:/Người dùng mới/})).toHaveCount(0)
 await search.fill('Người dùng mới')
 await expect(panel.getByRole('button',{name:/Người dùng mới/})).toContainText('Chưa có hội thoại · Nhắn tin mới')
 await search.clear()
 await expect(panel.getByRole('button',{name:/Người dùng mới/})).toHaveCount(0)
 await expect(panel.getByRole('button',{name:/Hội thoại đã nhắn/})).toBeVisible()
 await search.fill('Người dùng mới')
 await panel.getByRole('button',{name:/Người dùng mới/}).click()
 await expect(panel.getByText('Bắt đầu một cuộc trò chuyện',{exact:true})).toBeVisible()
})
