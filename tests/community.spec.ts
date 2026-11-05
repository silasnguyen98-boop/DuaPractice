import {test,expect} from '@playwright/test'
test.beforeEach(async({page})=>{
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],unreadCount:0,total:0}}))
})
for(const width of [1440,520,390])test(`community has compact group buttons and public feed at ${width}px`,async({page})=>{
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:null}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/community/posts**',r=>r.fulfill({json:{items:[{id:1,authorId:'a',authorName:'Minh Anh',content:'Mình vừa hoàn thành bài SQL đầu tiên! <script>alert(1)</script>',createdAt:Date.now()}],total:1}}))
 await page.setViewportSize({width,height:1000});await page.goto('/community')
 await expect(page.getByRole('heading',{name:'Cùng học Data, cùng phát triển'})).toBeVisible()
 await expect(page.locator('.community-group-buttons').getByRole('link',{name:'Nhóm Zalo hỗ trợ'})).toHaveAttribute('href','https://zalo.me/g/jklouwyv60291ncrfcq6')
 await expect(page.locator('.community-group-buttons').getByRole('link',{name:'Cộng đồng Facebook học tập'})).toHaveAttribute('href','https://www.facebook.com/groups/duaeducommunity')
 await expect(page.getByRole('button',{name:'Đăng nhập để chia sẻ'})).toBeVisible()
 await expect(page.locator('.community-post')).toContainText('<script>alert(1)</script>')
 await expect(page.locator('.community-post script')).toHaveCount(0)
 await expect(page.getByRole('button',{name:/Xóa bài/})).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/dua-community-${width}.png`,fullPage:true})
})
test('signed-in user posts publicly, sees errors, and deletes own post',async({page})=>{
 const posts:{id:number;authorId:string;authorName:string;content:string;createdAt:number}[]=[];let fail=false
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'a',name:'An',email:'a@test.local',role:'guest'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/community/posts**',r=>{
  if(r.request().method()==='POST'){
   if(fail)return r.fulfill({status:429,json:{error:'Bạn vui lòng đợi 30 giây trước khi đăng tiếp.'}})
   posts.unshift({id:1,authorId:'a',authorName:'An',content:r.request().postDataJSON().content,createdAt:Date.now()});return r.fulfill({status:201,json:{id:1}})
  }
  if(r.request().method()==='DELETE'){posts.length=0;return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{items:posts,total:posts.length}})
 })
 await page.goto('/community');await expect(page.getByText('Cùng bắt đầu cuộc trò chuyện')).toBeVisible()
 await page.getByLabel('Bạn muốn chia sẻ điều gì?').fill('Mình cần góp ý về bài học SQL.')
 await page.getByRole('button',{name:'Đăng chia sẻ',exact:true}).click()
 await expect(page.locator('.community-post')).toContainText('Mình cần góp ý về bài học SQL.')
 fail=true;await page.getByLabel('Bạn muốn chia sẻ điều gì?').fill('Bài thứ hai')
 await page.getByRole('button',{name:'Đăng chia sẻ',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('đợi 30 giây')
 await expect(page.getByLabel('Bạn muốn chia sẻ điều gì?')).toHaveValue('Bài thứ hai')
 page.on('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Xóa bài đăng của An'}).click()
 await expect(page.locator('.community-post')).toHaveCount(0)
})
