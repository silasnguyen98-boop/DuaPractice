import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {parseRoute,routePath,normalizeRoute} from '../src/routeModel'
const lessons: {id:string;title:string}[]=JSON.parse(readFileSync(new URL('../src/cvPortfolioLessons.json',import.meta.url),'utf8'))
const read=(name:string)=>JSON.parse(readFileSync(new URL(`../server/${name}`,import.meta.url),'utf8'))
const course='theory/cv-portfolio-da',title='CV & Portfolio for Data Analyst',path='/theory/cv-portfolio-da'
async function setup(page:Page,enrolled=false){
 const saved:Record<string,unknown>[]=[]
 await page.route('**/api/**',r=>{
  const url=new URL(r.request().url())
  if(url.pathname==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'cv-reader',role:'guest',name:'An',email:'intern@test.example'}}})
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
test('CV route is separate from Interview and stays in DA navigation',()=>{
 expect(parseRoute(path)).toEqual({section:'knowledge',language:'da101',theoryCourse:'cv-portfolio-da'})
 expect(routePath(parseRoute(path))).toBe(path)
 expect(normalizeRoute({...parseRoute(path),language:'python'}).theoryCourse).toBeUndefined()
})
test('Free reader discovers CV course beside Interview, enrolls and resumes independent progress',async({page})=>{
 test.setTimeout(60000)
 const saved=await setup(page)
 await page.goto('/theory?group=interview')
 const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:title,exact:true})})
 await expect(card).toContainText('20 bài')
 await expect(card).toContainText('Miễn phí')
 await card.getByRole('button',{name:`Ghi danh: ${title}`,exact:true}).click()
 await card.getByRole('link',{name:`Bắt đầu học: ${title}`,exact:true}).click()
 if(new URL(page.url()).searchParams.get('intro')==='1')await page.getByRole('link',{name:'Vào lớp học',exact:true}).click()
 await expect(page.getByRole('heading',{name:lessons[0].title,exact:true})).toBeVisible()
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await page.getByRole('button',{name:'Bỏ qua',exact:true}).click()
 await expect(page.getByRole('heading',{name:lessons[1].title,exact:true})).toBeVisible()
 await expect.poll(()=>saved.some(p=>p.course===course&&p.lesson==='cv-portfolio-01'&&p.completed===true)).toBe(true)
 expect(saved.every(p=>p.course===course)).toBe(true)
 await page.reload()
 await expect(page.getByRole('heading',{name:lessons[1].title,exact:true})).toBeVisible()
})
for(const width of [1440,390])test(`CV samples and typography remain readable at ${width}px`,async({page})=>{
 test.setTimeout(60000)
 await page.setViewportSize({width,height:1000})
 await setup(page,true)
 await page.goto(`${path}?lesson=cv-portfolio-14`)
 await expect(page.getByRole('heading',{name:lessons[13].title,exact:true})).toBeVisible()
 await expect(page.locator('.interview-table-scroll')).toContainText('SQL 90%')
 await expect(page.locator('.interview-example')).toContainText('Dự án học tập')
 const typography=await page.locator('.interview-article').evaluate(article=>['.interview-section > p','.interview-example > p','.interview-example blockquote','.interview-checklist li','.interview-practice details > p'].map(selector=>{const style=getComputedStyle(article.querySelector(selector)!);return {font:style.fontFamily,size:style.fontSize,line:style.lineHeight}}))
 expect(new Set(typography.map(style=>JSON.stringify(style))).size).toBe(1)
 expect(typography[0].size).toBe(width===390?'14px':'15px')
 expect(typography[0].font).toContain('IBM Plex Sans')
 await expect(page.locator('.interview-sources')).toHaveCount(0)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.screenshot({path:`/tmp/cv-portfolio-${width}.png`,fullPage:false})
 if(width===390){
  await expect(page.locator('#interview-chapter optgroup')).toHaveCount(5)
  await expect(page.locator('#interview-chapter option')).toHaveCount(20)
  await page.getByLabel('Chọn bài học',{exact:true}).selectOption('cv-portfolio-20')
  await expect(page.getByRole('heading',{name:lessons[19].title,exact:true})).toBeVisible()
 }else{
  await page.getByRole('button',{name:'Thu gọn danh sách bài học',exact:true}).click()
  expect((await page.locator('.ai-docs-layout').boundingBox())!.width).toBeLessThanOrEqual(1060)
 }
})
test('all 20 lessons retain stable URLs including SQL sample and final checklist',async({page})=>{
 test.setTimeout(90000)
 await page.setViewportSize({width:390,height:1000})
 await setup(page,true)
 await page.goto(`${path}?lesson=cv-portfolio-01`)
 for(const lesson of lessons){
  await page.getByLabel('Chọn bài học',{exact:true}).selectOption(lesson.id)
  await expect(page).toHaveURL(new RegExp(`lesson=${lesson.id}`))
  await expect(page.getByRole('heading',{name:lesson.title,exact:true})).toBeVisible()
  await expect(page.locator('.interview-section')).toHaveCount(3)
  await expect(page.locator('.thinking-character-story')).toBeVisible()
 }
 await page.reload()
 await expect(page.getByRole('heading',{name:lessons[19].title,exact:true})).toBeVisible()
 await page.goto(`${path}?lesson=cv-portfolio-15`)
 await expect(page.getByLabel('Ví dụ: Sửa truy vấn và công khai phép kiểm tra')).toContainText('COUNT(o.order_id)')
})
