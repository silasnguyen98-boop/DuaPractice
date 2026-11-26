import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const course of ['sql','python','sql-product'])for(const width of [1440,390])test(`${course} has a concise problem and resizable code at ${width}px`,async({page})=>{
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'compact-reader',name:'Học viên',email:'compact@example.test',role:'student'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:[{course:`practice/${course}`,status:'approved',enrolledAt:1}]}})
  if(path==='/api/notifications')return route.fulfill({json:{items:[],unreadCount:0,total:0,page:1,pageSize:20}})
  if(path==='/api/auth/access')return route.fulfill({json:{allowed:true}})
  return route.fulfill({json:{progress:[],items:[],badges:[],edits:[],contacts:[],unread:0}})
 })
 await page.setViewportSize({width,height:1000})
 await page.goto(`/practice/${course}`)
 const panel=page.locator('.lesson-panel')
 await expect(panel.getByRole('heading',{name:'1. Đề bài và yêu cầu',exact:true})).toBeVisible()
 const order=await panel.evaluate(el=>{
  const selectors=['h2','.sql-expected summary,.practice-expected h2','.sql-data-section-heading,.dataset-heading']
  return selectors.map(selector=>el.querySelector(selector)?.getBoundingClientRect().top??-1)
 })
 expect(order[0]).toBeLessThan(order[1]);expect(order[1]).toBeLessThan(order[2])
 const problemTab=panel.getByRole('tab',{name:'Đề bài',exact:true}),guideTab=panel.getByRole('tab',{name:'Hướng dẫn',exact:true})
 await expect(problemTab).toHaveAttribute('aria-selected','true')
 await expect(panel.locator('.sql-step-guide,.sql-before-practice,.python-beginner-guide').filter({visible:true})).toHaveCount(0)
 await expect(page.locator('.run-actions > button')).toHaveCount(3)
 await guideTab.click()
 const guide=panel.getByRole('tabpanel',{name:'Hướng dẫn',exact:true})
 await expect(guide).toBeVisible()
 await expect(panel.getByRole('tabpanel',{name:'Đề bài',exact:true})).toBeHidden()
 if(course==='sql')await expect(guide.getByRole('heading',{name:'Cú pháp cần dùng',exact:true})).toBeVisible()
 if(course==='python')await expect(guide.locator('.python-beginner-guide')).toBeVisible()
 await problemTab.click()
 const editor=page.locator('.lab-panel .practice-code-editor').first()
 const content=editor.locator('.cm-content')
 const code=course==='python'?'print("giữ nguyên code")':'SELECT * FROM Customers;'
 await content.click();await page.keyboard.press('ControlOrMeta+A');await page.keyboard.insertText(code)
 await guideTab.click()
 await expect(content).toHaveText(code)
 await problemTab.click()
 await expect(content).toHaveText(code)
 await problemTab.focus();await page.keyboard.press('ArrowRight');await expect(guideTab).toBeFocused();await expect(guide).toBeVisible();await page.keyboard.press('Home');await expect(problemTab).toBeFocused();await expect(guide).toBeHidden()
 const before=await editor.locator('.cm-editor').boundingBox()
 await editor.getByRole('button',{name:'Thu nhỏ vùng code',exact:true}).click()
 const after=await editor.locator('.cm-editor').boundingBox()
 expect(after!.height).toBeLessThan(before!.height)
 if(width>1100)expect(after!.width).toBeLessThan(before!.width)
 await expect(content).toHaveText(code)
 await editor.getByRole('button',{name:'Mở rộng vùng code',exact:true}).click()
 await expect(content).toHaveText(code)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 if(course==='sql'){
  await page.getByRole('button',{name:'Chạy truy vấn',exact:true}).click()
  await expect(page.locator('.sql-result tbody tr').first()).toBeVisible()
 }
 // Read actual inherited backgrounds: a transparent button can otherwise hide
 // white text on the light editor toolbar even when its own CSS looks correct.
 await page.getByRole('button',{name:'Chế độ tối',exact:true}).click()
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
 for(const tab of [problemTab,guideTab]){
  await tab.click()
  await expect.poll(()=>page.locator('.practice-workspace-shell').evaluate(root=>{
   const rgb=(value:string)=>(value.match(/[\d.]+/g)||[]).map(Number)
   const luminance=(channels:number[])=>channels.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
   return [...root.querySelectorAll('*')].filter(el=>el instanceof HTMLElement&&el.closest('.lesson-panel,.lab-panel')&&el.getClientRects().length&&[...el.childNodes].some(node=>node.nodeType===3&&node.textContent?.trim())).flatMap(el=>{
    let ancestor:Element|null=el,background:number[]=[]
    while(ancestor){background=rgb(getComputedStyle(ancestor).backgroundColor);if(background.length===3||background[3]===1)break;ancestor=ancestor.parentElement}
    if(!ancestor)return []
    const foreground=luminance(rgb(getComputedStyle(el).color)),back=luminance(background)
    const contrast=(Math.max(foreground,back)+.05)/(Math.min(foreground,back)+.05)
    return contrast<4.5?[{text:el.textContent?.trim().slice(0,70),className:el.className,color:getComputedStyle(el).color,background,contrast}]:[]
   })
  })).toEqual([])
 }
})
