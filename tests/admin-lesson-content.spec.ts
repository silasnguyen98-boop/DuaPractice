import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('../server/lesson-content-catalog.json',import.meta.url),'utf8'))
for(const width of [1440,390])test(`admin edits a lesson and learners see it at ${width}px`,async({page})=>{
 const course=catalog.find((c:{id:string})=>c.id==='theory/da101'),lesson=course.lessons[0]
 let revision=0,changes:{path:string[];value:string}[]=[]
 await page.setViewportSize({width,height:1000})
 await page.route('**/api/**',async route=>{
  const url=new URL(route.request().url()),path=url.pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'content-admin',name:'Admin',role:'admin',email:'admin@test.local'}}})
  if(path==='/api/admin/overview')return route.fulfill({json:{counts:{admin:1},summary:{courses:1}}})
  if(path==='/api/admin/lesson-content'){
   if(route.request().method()==='PUT'){
    const body=route.request().postDataJSON();changes=body.fields.map((field:{path:string[];value:string})=>({path:field.path,value:field.value}));revision++
    return route.fulfill({json:{revision}})
   }
   return route.fulfill({json:url.searchParams.has('course')?{lessons:[{id:lesson.id,title:lesson.title,revision,fields:[{path:['title'],label:'title',value:changes.find(f=>f.path[0]==='title')?.value??lesson.title},{path:['intro'],label:'intro',value:changes.find(f=>f.path[0]==='intro')?.value??lesson.intro},{path:['foundation','knowledge','0'],label:'foundation',value:changes.find(f=>f.path[0]==='foundation')?.value??lesson.foundation.knowledge[0]}]}]}:{courses:[{id:course.id,title:course.title,lessonCount:1}]}})
  }
  if(path==='/api/learning/lesson-content')return route.fulfill({json:{edits:changes.length?[{lesson:lesson.id,changes}]:[]}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:[{id:course.id,title:course.title,mode:'open'}]}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:course.id,status:'approved'}]}})
  return route.fulfill({json:{progress:[],items:[],badges:[],unreadCount:0,total:0}})
 })
 await page.goto('/admin?tab=lesson-content')
 await expect(page.getByRole('heading',{level:1,name:'Nội dung tự học'})).toBeVisible()
 const editor=page.getByRole('textbox',{name:'Nội dung toàn bộ bài học'})
 await expect(editor).toHaveCount(1)
 await expect(page.locator('.lesson-document textarea')).toHaveCount(0)
 await editor.locator('[data-field="0"]').fill('Bài học do admin cập nhật')
 await editor.locator('[data-field="1"]').fill('Nội dung mới đã được lưu từ trang quản trị.')
 await editor.locator('[data-field="2"]').fill('Phần giải thích được biên tập trong cùng một ô.')
 await editor.locator('[data-field="1"]').click()
 await editor.press('End')
 await editor.press('Enter')
 await editor.pressSequentially('Dòng bổ sung.')
 await expect.poll(()=>editor.locator('[data-field="1"]').textContent()).toContain('\nDòng bổ sung.')
 await editor.click()
 await editor.press('ControlOrMeta+a')
 await editor.press('Backspace')
 await editor.press('ControlOrMeta+z')
 await expect(editor).toContainText('Bài học do admin cập nhật')
 await expect(editor).toContainText('Phần giải thích được biên tập trong cùng một ô.')
 await page.getByRole('button',{name:'Xem trước',exact:true}).click()
 await expect(editor).toHaveAttribute('contenteditable','false')
 await expect(editor).toContainText('Nội dung mới đã được lưu từ trang quản trị.')
 await page.getByRole('button',{name:'Soạn bài',exact:true}).click()
 await expect(editor).toHaveAttribute('contenteditable','true')
 await page.screenshot({path:`/tmp/admin-editor-single-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Lưu nội dung bài học'}).click()
 await expect(page.getByRole('status')).toContainText('Đã lưu nội dung')
 expect(revision).toBe(1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.reload()
 await expect(page.getByRole('textbox',{name:'Nội dung toàn bộ bài học'})).toContainText('Bài học do admin cập nhật')
 await page.goto(`/theory/da101?lesson=${lesson.id}`)
 await expect(page.locator('article h1')).toHaveText('Bài học do admin cập nhật')
 await expect(page.locator('article')).toContainText('Nội dung mới đã được lưu từ trang quản trị.')
 await expect(page.locator('article')).toContainText('Dòng bổ sung.')
 await expect(page.locator('article')).toContainText('Phần giải thích được biên tập trong cùng một ô.')
 await expect(page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/})).toBeEnabled()
})
