import {test,expect} from '@playwright/test'
import {lessons} from '../src/lessons'
for(const width of [1440,390])test(`Python only offers the next exercise after correct grading at ${width}px`,async({page})=>{
 test.setTimeout(60000)
 await page.clock.install()
 await page.setViewportSize({width,height:950})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'practice-next',role:'student',name:'Học viên'}}})
  if(path==='/api/auth/access')return r.fulfill({json:{allowed:true}})
  if(path==='/api/learning/courses')return r.fulfill({json:{courses:[{id:'practice/python',mode:'open'}]}})
  if(path==='/api/learning/enrollments')return r.fulfill({json:{enrollments:[{course:'practice/python',status:'approved'}]}})
  return r.fulfill({json:{progress:[],items:[],badges:[],unreadCount:0}})
 })
 // Grade responses are controlled so this UI test does not depend on downloading Python.
 await page.addInitScript(cases=>{
  const state={pass:false}
  Object.assign(window,{practiceGrade:state,loadPyodide:async()=>({
   loadPackage:async()=>{},loadPackagesFromImports:async()=>{},setStdout:()=>{},setStderr:()=>{},
   runPythonAsync:async(code:string)=>{
    if(code.includes('__basic_grade('))return JSON.stringify(cases.first.map(t=>({label:t.label,passed:state.pass})))
    if(!code.startsWith('__import__("json").dumps(eval('))return undefined
    const lesson=new URLSearchParams(location.search).get('lesson')
    const tests=lesson===cases.lastId?cases.last:cases.first
    const result=tests.find(t=>code.includes(JSON.stringify(t.expression)))
    return JSON.stringify(state.pass?result?.expected:null)
   },
  })})
 },{first:lessons[0].tests,last:lessons.at(-1)!.tests,lastId:lessons.at(-1)!.id})
 await page.goto('/practice/python?lesson='+lessons[0].id)
 const next=page.getByRole('button',{name:'Bài tiếp theo',exact:true})
 await expect(next).toHaveCount(0)
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(page.locator('.score-fail')).toBeVisible()
 await expect(next).toHaveCount(0)
 await page.evaluate(()=>{(window as unknown as {practiceGrade:{pass:boolean}}).practiceGrade.pass=true})
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(next).toBeVisible()
 if(width===1440){
  const editor=page.getByRole('textbox',{name:'Mã Python',exact:true})
  await editor.click();await editor.press('End');await page.keyboard.insertText(' # xem lai')
  await expect(page.locator('.practice-completion')).toHaveCount(0)
  await page.clock.runFor(6000);await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[0].title)
  await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
  await expect(page.locator('.practice-completion')).toContainText('Bạn có thể xem lại bài làm')
  await page.getByRole('button',{name:'Bật tự chuyển',exact:true}).click()
  await expect(page.locator('.practice-completion')).toContainText('sau 5 giây')
  await page.clock.runFor(4000);await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[0].title)
  await page.getByRole('button',{name:'Ở lại xem kết quả',exact:true}).click()
  await page.clock.runFor(7000);await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[0].title)
  await page.getByRole('button',{name:'Bật tự chuyển',exact:true}).click()
  await page.clock.runFor(5100)
 }else await next.click()
 await expect(page.locator('.lesson-panel h1')).toHaveText(lessons[1].title)
 await expect(page).toHaveURL(new RegExp(`lesson=${lessons[1].id}`))
 await expect(next).toHaveCount(0)
 await page.goto('/practice/python?lesson='+lessons.at(-1)!.id)
 await page.evaluate(()=>{(window as unknown as {practiceGrade:{pass:boolean}}).practiceGrade.pass=true})
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(page.locator('.practice-completion')).toContainText('Đây là bài cuối')
 await expect(next).toHaveCount(0)
 await page.clock.runFor(6000)
 await expect(page.locator('.lesson-panel h1')).toHaveText(lessons.at(-1)!.title)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
test('SQL advances after successful grading and pauses while the page is hidden',async({page})=>{
 await page.clock.install()
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'next-sql',name:'Học viên',role:'student'}}})
  if(path==='/api/learning/courses')return r.fulfill({json:{courses:[{id:'practice/sql-advanced',mode:'open'}]}})
  if(path==='/api/learning/enrollments')return r.fulfill({json:{enrollments:[{course:'practice/sql-advanced',status:'approved'}]}})
  if(path==='/api/auth/access')return r.fulfill({json:{allowed:true}})
  if(path==='/api/practice/sql-advanced/execute')return r.fulfill({json:{result:{columns:['EmployeeID'],values:[[1]]},tests:r.request().postDataJSON().check?[{label:'Dữ liệu mẫu',passed:true}]:null}})
  return r.fulfill({json:{progress:[],items:[],badges:[],unreadCount:0}})
 })
 await page.goto('/practice/sql-advanced')
 await page.getByRole('button',{name:'Chạy truy vấn',exact:true}).click()
 await expect(page.locator('.sql-result')).toBeVisible()
 await page.clock.runFor(6000)
 await expect(page.locator('.lesson-panel h1')).toHaveText('Nhân viên cùng người quản lý')
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(page.locator('.practice-completion')).toBeVisible()
 await page.getByRole('button',{name:'Bật tự chuyển',exact:true}).click()
 await page.clock.runFor(3000)
 await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'))})
 await page.clock.runFor(8000)
 await expect(page.locator('.lesson-panel h1')).toHaveText('Nhân viên cùng người quản lý')
 await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'});document.dispatchEvent(new Event('visibilitychange'))})
 await page.clock.runFor(2100)
 await expect(page.locator('.lesson-panel h1')).not.toHaveText('Nhân viên cùng người quản lý')
 await expect(page).toHaveURL(/lesson=sql-adv-join-02/)
})
