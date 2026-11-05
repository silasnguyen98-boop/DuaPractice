import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
type Study={bookmarked:boolean;note:string;revision:number}
async function setup(page:Page){
 const rows=new Map<string,Study>(),progress=new Map<string,Record<string,unknown>>();let fail=false
 await page.route('**/api/**',route=>{
  const url=new URL(route.request().url()),path=url.pathname,method=route.request().method()
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'study-reader',name:'Học viên',email:'study@test.example',role:'student'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses}})
  if(path==='/api/learning/enrollments')return route.fulfill({json:{enrollments:['theory/data-driven','practice/sql','practice/python'].map(course=>({course,status:'approved',enrolledAt:1}))}})
  if(path==='/api/learning/progress'){
   if(method==='PUT'){const value=route.request().postDataJSON(),key=value.course+':'+value.lesson;progress.set(key,{...progress.get(key),...value,updatedAt:Date.now()})}
   return route.fulfill({json:{progress:[...progress.values()]}})
  }
  if(path==='/api/learning/lesson-study'){
   const value=method==='PUT'?route.request().postDataJSON():Object.fromEntries(url.searchParams),key=value.course+':'+value.lesson
   if(method==='GET'&&value.list==='1'){const items=[...rows].filter(([key,row])=>key.startsWith(value.course+':')&&(row.bookmarked||row.note)).map(([key,row])=>({course:value.course,lesson:key.slice(value.course.length+1),bookmarked:row.bookmarked,hasNote:Boolean(row.note)}));return route.fulfill({json:{items,total:items.length,page:1,pageSize:20}})}
   if(method==='PUT'){if(fail)return route.fulfill({status:503,json:{error:'Chưa lưu được. Bản nháp vẫn được giữ.'}});const old=rows.get(key)??{bookmarked:false,note:'',revision:0};rows.set(key,{...old,...(value.note!==undefined?{note:value.note}:{}),...(value.bookmarked!==undefined?{bookmarked:value.bookmarked}:{}),revision:old.revision+1})}
   return route.fulfill({json:{study:rows.get(key)??{bookmarked:false,note:'',revision:0}}})
  }
  if(path==='/api/notifications')return route.fulfill({json:{items:[],unreadCount:0,total:0,page:1,pageSize:20}})
  return route.fulfill({json:{items:[],edits:[],badges:[],contacts:[],unread:0}})
 })
 return {rows,setFail:(value:boolean)=>{fail=value}}
}
for(const width of [1440,390])test(`top navigation, private note and saved lesson survive returning at ${width}px`,async({page})=>{
 const {rows}=await setup(page);await page.setViewportSize({width,height:1000});await page.goto('/theory/data-driven?lesson=data-driven-01')
 const tools=page.locator('.course-lesson-tools'),navigation=tools.getByRole('navigation',{name:'Điều hướng bài ở đầu trang'})
 await expect(navigation.getByRole('link',{name:'Bài tiếp',exact:true})).toHaveAttribute('href',/lesson=data-driven-04/)
 await tools.getByRole('button',{name:'Lưu bài',exact:true}).click();await expect(tools.getByRole('button',{name:'Đã lưu bài',exact:true})).toHaveAttribute('aria-pressed','true')
 await tools.getByRole('button',{name:'Ghi chú',exact:true}).click();await tools.getByRole('textbox',{name:'Nội dung ghi chú'}).fill('Cần nhớ: chọn chỉ số theo mục tiêu.')
 await tools.getByRole('button',{name:'Lưu ghi chú',exact:true}).click();await expect(tools.getByRole('status')).toHaveText('Đã lưu ghi chú riêng của bạn.')
 expect(rows.get('theory/data-driven:data-driven-01')?.bookmarked).toBe(true)
 await tools.getByRole('button',{name:'Bài đã lưu',exact:true}).click();await expect(tools.locator('.lesson-saved-panel a')).toHaveCount(1)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await navigation.getByRole('link',{name:'Bài tiếp',exact:true}).click();await expect(page).toHaveURL(/lesson=data-driven-04/)
 await navigation.getByRole('link',{name:'Bài trước',exact:true}).click();await expect(page).toHaveURL(/lesson=data-driven-01/)
 await tools.getByRole('button',{name:/^Ghi chú/}).click();await expect(tools.getByRole('textbox',{name:'Nội dung ghi chú'})).toHaveValue('Cần nhớ: chọn chỉ số theo mục tiêu.')
 await tools.screenshot({path:`/tmp/study-tools-${width}.png`})
})
test('failed note save preserves a private local draft across reload',async({page})=>{
 const controls=await setup(page);await page.goto('/theory/data-driven?lesson=data-driven-01');const tools=page.locator('.course-lesson-tools');await tools.getByRole('button',{name:'Ghi chú',exact:true}).click();await tools.getByRole('textbox',{name:'Nội dung ghi chú'}).fill('Bản nháp cần giữ');controls.setFail(true);await tools.getByRole('button',{name:'Lưu ghi chú',exact:true}).click();await expect(tools.getByRole('alert')).toContainText('Bản nháp vẫn được giữ');await page.reload();await tools.getByRole('button',{name:/^Ghi chú/}).click();await expect(tools.getByRole('textbox',{name:'Nội dung ghi chú'})).toHaveValue('Bản nháp cần giữ');controls.setFail(false);await tools.getByRole('button',{name:'Lưu ghi chú',exact:true}).click();await expect(tools.getByRole('status')).toHaveText('Đã lưu ghi chú riêng của bạn.')
})
test('practice top navigation preserves the code draft and handles first/last boundaries',async({page})=>{
 await setup(page);await page.goto('/practice/sql?lesson=sql-basic-intro-01');const nav=page.getByRole('navigation',{name:'Điều hướng bài ở đầu trang'}),editor=page.getByRole('textbox',{name:'Mã SQL',exact:true});await editor.fill('SELECT CustomerName FROM Customers;');await nav.getByRole('link',{name:'Bài tiếp',exact:true}).click();await expect(page).toHaveURL(/lesson=sql-basic-intro-02/);await nav.getByRole('link',{name:'Bài trước',exact:true}).click();await expect(editor).toHaveText('SELECT CustomerName FROM Customers;');await expect(nav.getByRole('link',{name:'Bài trước',exact:true})).toHaveCount(0);await page.goto('/theory/data-driven?lesson=data-driven-21');await expect(nav.getByRole('link',{name:'Bài tiếp',exact:true})).toHaveCount(0)
})
