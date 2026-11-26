import{test,expect,type Page}from'@playwright/test'
import{readFileSync}from'node:fs'
import{parseRoute,routePath}from'../src/routeModel'
import type{ThinkingFoundationCourseData}from'../src/thinkingFoundationCourses'
const courses:ThinkingFoundationCourseData[]=JSON.parse(readFileSync(new URL('../src/thinkingFoundationCourses.json',import.meta.url),'utf8'))
const read=(name:string)=>JSON.parse(readFileSync(new URL(`../server/${name}`,import.meta.url),'utf8'))
async function setup(page:Page,enrolled=true){
 const saved:Record<string,unknown>[]=[]
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'foundation-reader',name:'An',email:'an@test.example',role:'guest'}}})
  if(path==='/api/learning/courses')return route.fulfill({json:{courses:read('course-catalog.json'),theoryCards:read('theory-catalog.json'),practiceCards:[]}})
  if(path==='/api/learning/enrollments'){
   if(route.request().method()==='PUT'){enrolled=true;return route.fulfill({json:{enrollment:{course:route.request().postDataJSON().course,status:'approved',enrolledAt:1}}})}
   return route.fulfill({json:{enrollments:enrolled?[...courses.map(c=>({course:c.id,status:'approved',enrolledAt:1})),{course:'theory/growth-analytics',status:'approved',enrolledAt:1}]:[]}})
  }
  if(path==='/api/learning/progress'){
   if(route.request().method()==='PUT')saved.push(route.request().postDataJSON())
   return route.fulfill({json:{progress:saved}})
  }
  return route.fulfill({json:{items:[],edits:[],badges:[],notifications:[]}})
 })
 return saved
}
test('three routes retain separate course identity and appear in Học tư duy',async({page})=>{
 await setup(page);await page.goto('/theory?group=mindset')
 for(const course of courses){
  const path=`/theory/${course.slug}`
  expect(routePath(parseRoute(path))).toBe(path)
  const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:course.title,exact:true})})
  await expect(card).toBeVisible();await expect(card).toContainText('12 bài')
 }
})
test('new course badges expire seven days after opening, including while the page stays open',async({page})=>{
 await page.clock.install({time:new Date('2026-10-29T10:00:00+07:00')})
 await setup(page)
 await page.goto('/theory?group=mindset')
 for(const course of courses){
  const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:course.title,exact:true})})
  await expect(card.locator('.course-new-badge')).toHaveText('Mới')
 }
 const oldCourse=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:'DA101 - Nhập môn Data',exact:true})})
 await expect(oldCourse).toBeVisible()
 await expect(oldCourse.locator('.course-new-badge')).toHaveCount(0)
 await page.setViewportSize({width:390,height:900})
 await expect(page.locator('.course-new-badge')).toHaveCount(3)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 await page.clock.fastForward(7*24*60*60*1000)
 await expect(page.locator('.course-new-badge')).toHaveCount(0)
 await page.reload()
 await expect(page.locator('.course-new-badge')).toHaveCount(0)
})
test('Free reader enrolls, sees introduction and resumes independent progress',async({page})=>{
 test.setTimeout(60000)
 const saved=await setup(page,false),course=courses[0]
 await page.goto('/theory?group=mindset')
 const card=page.locator('.theory-course-item').filter({has:page.getByRole('heading',{name:course.title,exact:true})})
 await card.getByRole('button',{name:`Ghi danh: ${course.title}`,exact:true}).click()
 await card.getByRole('link',{name:`Bắt đầu học: ${course.title}`,exact:true}).click()
 if(new URL(page.url()).searchParams.get('intro')!=='1')await page.getByRole('link',{name:'Lời mở đầu',exact:true}).click()
 await expect(page.getByRole('heading',{name:course.introduction.title,exact:true})).toBeVisible()
 await page.getByRole('link',{name:'Vào lớp học',exact:true}).click()
 await expect(page.locator('.thinking-article h1')).toHaveText(course.lessons[0].title)
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await page.getByRole('button',{name:'Bỏ qua',exact:true}).click()
 await expect(page.locator('.thinking-article h1')).toHaveText(course.lessons[1].title)
 await expect.poll(()=>saved.some(p=>p.course===course.id&&p.lesson===course.lessons[0].id&&p.completed)).toBe(true)
 await page.reload();await expect(page.locator('.thinking-article h1')).toHaveText(course.lessons[1].title)
 await page.goto('/theory/business-thinking?lesson=business-01')
 await expect(page.locator('.classroom-lesson-state')).toHaveText('Đang học')
})
for(const course of courses)for(const width of [1440,390])test(`${course.slug}: all lessons, charts and CSV at ${width}px`,async({page})=>{
 test.setTimeout(90000)
 await setup(page);await page.setViewportSize({width,height:1000})
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message))
 await page.goto(`/theory/${course.slug}?lesson=${course.lessons[0].id}`)
 for(const [i,lesson]of course.lessons.entries()){
  await expect(page.locator('.thinking-article h1')).toHaveText(lesson.title)
  await expect(page.locator('.classroom-goals li')).toHaveCount(2)
  await expect(page.locator('.thinking-character-story')).toContainText(lesson.story.question)
  expect(await page.locator('.foundation-reading > section').evaluateAll(sections=>sections.map(section=>section.id))).toEqual(['lesson-understand','lesson-concept','lesson-data','lesson-analysis','lesson-conclusion','lesson-application','lesson-connection'])
  await expect(page.locator('#lesson-understand')).toContainText(lesson.sections[1].text)
  await expect(page.locator('#lesson-data')).toContainText(lesson.detail.tableGuide!)
  await expect(page.locator('#lesson-application')).toContainText(lesson.detail.application!)
  await expect(page.locator('#lesson-connection')).toContainText(lesson.detail.bridge!)
  await expect(page.locator('.thinking-data-table tbody tr')).toHaveCount(lesson.detail.table.rows.length)
  await expect(page.locator('.foundation-chart-scroll svg')).toBeVisible()
  await expect(page.locator('#lesson-analysis')).toContainText(lesson.detail.pitfall)
  const csvPath=await page.getByRole('link',{name:'Tải bảng CSV',exact:true}).getAttribute('href')
  expect(csvPath).toMatch(new RegExp(`/datasets/thinking-foundations/${lesson.id}\\.csv\\?v=[a-z0-9]+$`))
  const csv=await page.request.get(csvPath!)
  expect(csv.ok()).toBe(true);expect(await csv.text()).toContain(lesson.detail.table.columns[0])
  for(const row of lesson.detail.table.rows)for(const value of row)expect(await csv.text()).toContain(String(value))
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  if(i===0)await page.screenshot({path:`/tmp/${course.slug}-${width}.png`,fullPage:false})
  if(i===5){await page.locator('.foundation-figure').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/${course.slug}-chart-${width}.png`,fullPage:false})}
  if(i<course.lessons.length-1)await page.locator('.ai-doc-pagination button').last().click()
 }
 expect(errors).toEqual([])
 if(width===390){await expect(page.locator('#thinking-lesson optgroup')).toHaveCount(4);await expect(page.locator('#thinking-lesson option')).toHaveCount(12)}
})
test('chart toggles alter only the visual, keep source table and reset on lesson navigation',async({page})=>{
 test.setTimeout(60000)
 await setup(page)
 await page.goto('/theory/data-storytelling?lesson=story-07')
 const table=await page.locator('.thinking-data-table').innerText()
 const group=page.getByRole('group',{name:'Chọn chuỗi dữ liệu',exact:true})
 const first=group.getByRole('button').first()
 await first.click();await expect(first).toHaveAttribute('aria-pressed','false')
 expect(await page.locator('.thinking-data-table').innerText()).toBe(table)
 await page.getByRole('button',{name:'Xem cột',exact:true}).click()
 await expect(page.getByRole('button',{name:'Xem cột',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.locator('.ai-doc-pagination button').last().click()
 await page.locator('.ai-doc-pagination button').first().click()
 await expect(page.getByRole('button',{name:'Xem đường',exact:true})).toHaveAttribute('aria-pressed','true')
 await expect(page.getByRole('group',{name:'Chọn chuỗi dữ liệu',exact:true}).getByRole('button').first()).toHaveAttribute('aria-pressed','true')
})
test('new classes use the same reading typography and width as Growth Analytics',async({page})=>{
 test.setTimeout(60000)
 await setup(page)
 await page.setViewportSize({width:1440,height:1000})
 async function style(){return page.locator('.thinking-article').evaluate(article=>{
  const paragraph=getComputedStyle(article.querySelector('#lesson-understand>p')!),heading=getComputedStyle(article.querySelector('h1')!)
  return {font:paragraph.fontFamily,size:paragraph.fontSize,line:paragraph.lineHeight,headingSize:heading.fontSize,headingFont:heading.fontFamily,width:article.getBoundingClientRect().width}
 })}
 await page.goto('/theory/growth-analytics?lesson=growth-01')
 await expect(page.locator('.thinking-article h1')).toBeVisible()
 const baseline=await style()
 await page.goto('/theory/kpi-metrics?lesson=metrics-01')
 await expect(page.locator('.thinking-article h1')).toBeVisible()
 expect(await style()).toEqual(baseline)
})
