import {test,expect} from '@playwright/test'
test('heart, comment, mention suggestions and reply work on mobile',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'me',name:'An',email:'a@test.local',role:'guest'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],unreadCount:0,total:0}}))
 let liked=false
 const comments=[{id:1,authorId:'other',authorName:'Bình Trần',content:'Bạn cần hỗ trợ gì?',createdAt:Date.now(),mentions:[] as {id:string;name:string}[]}]
 await page.route('**/api/community/mentions?**',r=>r.fulfill({json:{users:[{id:'other',name:'Bình Trần'}]}}))
 await page.route('**/api/community/posts**',r=>{
  const url=new URL(r.request().url()),method=r.request().method()
  if(url.pathname.endsWith('/likes')){liked=r.request().postDataJSON().liked;return r.fulfill({json:{liked,likeCount:liked?1:0,commentCount:comments.length}})}
  if(url.pathname.endsWith('/comments')){
   if(method==='POST'){
    const body=r.request().postDataJSON();expect(body.mentions).toEqual(['other'])
    comments.push({id:2,authorId:'me',authorName:'An',content:body.content,createdAt:Date.now(),mentions:[{id:'other',name:'Bình Trần'}]})
    return r.fulfill({status:201,json:{id:2}})
   }
   if(method==='DELETE'){comments.splice(1,1);return r.fulfill({json:{ok:true}})}
   return r.fulfill({json:{items:comments,total:comments.length,page:1,pageSize:20}})
  }
  return r.fulfill({json:{items:[{id:1,authorId:'other',authorName:'Bình Trần',content:'Cùng học SQL nhé!',createdAt:Date.now(),liked,likeCount:liked?1:0,commentCount:comments.length}],total:1}})
 })
 await page.goto('/community')
 await page.getByRole('button',{name:'Thả tim',exact:true}).click()
 await expect(page.getByRole('button',{name:'Bỏ thả tim',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.reload();await expect(page.getByRole('button',{name:'Bỏ thả tim',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Bỏ thả tim',exact:true}).click()
 await page.getByRole('button',{name:'1 bình luận',exact:true}).click()
 await expect(page.locator('.community-comment')).toHaveCount(1)
 await page.getByLabel('Viết bình luận',{exact:true}).fill('@Bình')
 await expect(page.getByRole('option',{name:'@Bình Trần',exact:true})).toBeVisible()
 await page.getByLabel('Viết bình luận',{exact:true}).press('Enter')
 await expect(page.getByLabel('Viết bình luận',{exact:true})).toHaveValue('@Bình Trần ')
 await page.getByLabel('Viết bình luận',{exact:true}).fill('@Bình Trần mình cần giúp với JOIN.')
 await page.getByRole('button',{name:'Gửi bình luận',exact:true}).click()
 await expect(page.locator('.community-comment')).toHaveCount(2)
 await expect(page.getByRole('listbox')).toHaveCount(0)
 await expect(page.locator('.community-comment').last().locator('mark')).toHaveText('@Bình Trần')
 await page.locator('.community-comment').first().getByRole('button',{name:'Trả lời',exact:true}).click()
 await expect(page.getByLabel('Viết bình luận',{exact:true})).toHaveValue('@Bình Trần ')
 page.on('dialog',dialog=>dialog.accept())
 await page.getByRole('button',{name:'Xóa bình luận của An',exact:true}).click()
 await expect(page.locator('.community-comment')).toHaveCount(1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/community-interactions-mobile.png',fullPage:true})
})
