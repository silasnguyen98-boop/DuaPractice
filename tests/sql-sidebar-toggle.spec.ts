import {test,expect} from '@playwright/test'
for(const course of ['sql','sql-advanced','sql-marketing','sql-product'])test(`SQL outline toggles, expands both panels and remembers the choice: ${course}`,async({page})=>{
 const id=`practice/${course}`
 await page.setViewportSize({width:1920,height:1000})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'outline-test',name:'An',email:'an@example.test',role:'student'}}})
  if(path==='/api/learning/enrollments')return r.fulfill({json:{enrollments:[{course:id,status:'approved'}]}})
  if(path==='/api/learning/courses')return r.fulfill({json:{courses:[{id,title:course,mode:'approval'}]}})
  if(path==='/api/auth/access')return r.fulfill({json:{allowed:true}})
  return r.fulfill({json:{progress:[],items:[],badges:[],notifications:[]}})
 })
 await page.goto(`/practice/${course}`)
 const sidebar=page.locator('.sidebar'),lesson=page.locator('.lesson-panel'),editor=page.locator('.lab-panel')
 const hide=page.getByRole('button',{name:'Thu gọn danh sách bài học',exact:true})
 await expect(hide).toHaveAttribute('aria-expanded','true')
 await expect(sidebar).toBeVisible()
 const before={lesson:(await lesson.boundingBox())!.width,editor:(await editor.boundingBox())!.width}
 await page.locator('.cm-content').first().fill('SELECT 42;')
 await hide.click()
 await expect(sidebar).toBeHidden()
 const overview=(await page.locator('.learning-overview').boundingBox())!
 const lessonBox=(await lesson.boundingBox())!,editorBox=(await editor.boundingBox())!
 expect(Math.abs(lessonBox.x-overview.x)).toBeLessThan(2)
 expect(Math.abs(editorBox.x+editorBox.width-overview.x-overview.width)).toBeLessThan(2)
 expect(await page.locator('.course-outline-handle > button').innerText()).toBe('')
 await page.screenshot({path:`/tmp/sql-outline-aligned-${course}.png`})
 expect((await lesson.boundingBox())!.width).toBeGreaterThan(before.lesson+50)
 expect((await editor.boundingBox())!.width).toBeGreaterThan(before.editor+50)
 await expect(page.locator('.cm-content').first()).toContainText('SELECT 42;')
 await expect(page.getByRole('button',{name:'Mở danh sách bài học',exact:true})).toHaveAttribute('aria-expanded','false')
 await page.reload()
 await expect(sidebar).toBeHidden()
 await page.getByRole('button',{name:'Mở danh sách bài học',exact:true}).click()
 await expect(sidebar).toBeVisible()
 await page.setViewportSize({width:390,height:844})
 await expect(page.locator('.course-outline-handle')).toBeHidden()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
