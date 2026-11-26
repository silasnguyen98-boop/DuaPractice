import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {parseRoute,routePath,normalizeRoute} from '../src/routeModel'
const read=(name:string)=>JSON.parse(readFileSync(new URL(`../server/${name}`,import.meta.url),'utf8'))
const course='theory/da-interview-intern',title='DA Interview Handbook - Intern',path='/theory/da-interview-intern'
async function setup(page:Page,enrolled=false){
 const saved:Record<string,unknown>[]=[]
 await page.route('**/api/**',r=>{
  const url=new URL(r.request().url())
  if(url.pathname==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'intern-reader',role:'guest',name:'An',email:'intern@test.example'}}})
  if(url.pathname==='/api/learning/courses')return r.fulfill({json:{courses:read('course-catalog.json'),theoryCards:read('theory-catalog.json'),practiceCards:[]}})
  if(url.pathname==='/api/learning/enrollments'){
   if(r.request().method()==='PUT'){expect(r.request().postDataJSON()).toEqual({course});enrolled=true;return r.fulfill({json:{enrollment:{course,status:'approved',enrolledAt:1}}})}
   return r.fulfill({json:{enrollments:enrolled?[{course,status:'approved',enrolledAt:1}]:[]}})
  }
  if(url.pathname==='/api/learning/progress'){
   if(r.request().method()==='PUT')saved.push(r.request().postDataJSON())
   return r.fulfill({json:{progress:saved}})
  }
  if(url.pathname==='/api/auth/access')return r.fulfill({json:{allowed:true}})
  return r.fulfill({json:{items:[],badges:[],edits:[],notifications:[]}})
 })
 return saved
}
test('handbook links retain the separate course and normalize safely',()=>{
 expect(parseRoute(path)).toEqual({section:'knowledge',language:'da101',theoryCourse:'da-interview-intern'})
 expect(routePath(parseRoute(path))).toBe(path)
 expect(normalizeRoute({...parseRoute(path),language:'python'}).theoryCourse).toBeUndefined()
})
test('Free reader finds the interview category, enrolls immediately and resumes chapter progress',async({page})=>{
 test.setTimeout(60000)
 const saved=await setup(page)
 await page.goto('/theory?group=interview')
 await expect(page.getByRole('heading',{name:'Luyện phỏng vấn',exact:true})).toBeVisible()
 const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:title,exact:true})})
 await expect(card).toContainText('Miễn phí')
 await card.getByRole('button',{name:`Ghi danh: ${title}`,exact:true}).click()
 await card.getByRole('link',{name:`Bắt đầu học: ${title}`,exact:true}).click()
 await expect(page.getByRole('heading',{name:'Hiểu về DA Interview',exact:true})).toBeVisible()
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await page.getByRole('button',{name:'Bỏ qua',exact:true}).click()
 await expect(page.getByRole('heading',{name:'CV & Portfolio',exact:true})).toBeVisible()
 await expect.poll(()=>saved.some(p=>p.course===course&&p.lesson==='interview-intern-01'&&p.completed===true)).toBe(true)
 await page.reload()
 await expect(page.getByRole('heading',{name:'CV & Portfolio',exact:true})).toBeVisible()
})
for(const width of [1440,390])test(`technical chapter and examples stay readable at ${width}px`,async({page})=>{
 test.setTimeout(60000)
 await page.setViewportSize({width,height:1000})
 await setup(page,true)
 await page.goto(`${path}?lesson=interview-intern-04`)
 await expect(page.getByRole('heading',{name:'Technical Interview',exact:true})).toBeVisible()
 await expect(page.locator('.interview-reading')).toContainText('COUNT(o.order_id)')
 await expect(page.locator('.thinking-character-story')).toBeVisible()
 await expect(page.locator('.interview-section').first()).toContainText('Trước khi tính toán')
 await expect(page.locator('.interview-dialogue')).toHaveCount(0)
 const typography=await page.locator('.interview-article').evaluate(article=>{
  const selectors=['.interview-section > p','.interview-section li','.interview-checklist li','.interview-practice details > p']
  return selectors.map(selector=>{const node=article.querySelector(selector);if(!node)throw new Error(`Missing reading content: ${selector}`);const style=getComputedStyle(node);return {font:style.fontFamily,size:style.fontSize,line:style.lineHeight}})
 })
 expect(new Set(typography.map(style=>JSON.stringify(style))).size).toBe(1)
 expect(typography[0].font).toContain('IBM Plex Sans')
 expect(typography[0].size).toBe(width===390?'14px':'15px')
 await expect(page.getByRole('heading',{name:'Đọc thêm từ nguồn gốc'})).toHaveCount(0)
 await expect(page.locator('.interview-sources')).toHaveCount(0)
 const sql=page.getByLabel('Ví dụ: SQL: từ yêu cầu đến một truy vấn có thể giải thích')
 await expect(sql).toContainText('LEFT JOIN')
 await page.screenshot({path:`/tmp/interview-handbook-${width}.png`,fullPage:false})
 await sql.scrollIntoViewIfNeeded()
 await page.screenshot({path:`/tmp/interview-handbook-sql-${width}.png`,fullPage:false})
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 if(width===1440){await page.getByRole('button',{name:'Thu gọn danh sách bài học',exact:true}).click();const box=(await page.locator('.ai-docs-layout').boundingBox())!;expect(box.width).toBeLessThanOrEqual(1060)}
 else{await page.getByLabel('Chọn bài học').selectOption('interview-intern-06');await expect(page.getByRole('heading',{name:'Interview Preparation',exact:true})).toBeVisible()}
})
