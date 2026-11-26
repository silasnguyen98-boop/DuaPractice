import {test,expect} from '@playwright/test'
import {appliedMathLessons} from '../src/appliedMathLessons'
import {appliedMathReading} from '../src/appliedMathReading'
import {appliedMathDepth} from '../src/appliedMathDepth'
import {appliedMathCurriculum} from '../src/appliedMathCurriculum'
import {parseRoute,routePath} from '../src/routeModel'
import {mockEnrolledLearner} from './enrolled-fixture'
test('curriculum has 12 groups and 36 distinct numeric exercises',()=>{
 expect(appliedMathLessons).toHaveLength(36)
 expect(new Set(appliedMathLessons.map(l=>l.id)).size).toBe(36)
 for(const group of appliedMathCurriculum)expect(appliedMathLessons.filter(l=>l.category===group.title)).toHaveLength(3)
 for(const l of appliedMathLessons){expect(Number.isFinite(l.answer)).toBe(true);expect(l.concept.definition.length).toBeGreaterThan(40);expect(l.concept.formula.length).toBeGreaterThan(10);expect(l.application.when.length).toBeGreaterThan(20);expect(l.application.context.length).toBeGreaterThan(40);expect(l.application.interpretation.length).toBeGreaterThan(40)}
 expect(routePath(parseRoute('/theory/applied-math'))).toBe('/theory/applied-math')
})
for(const width of [1440,390])test(`math answers validate and save only correct progress at ${width}px`,async({page})=>{
 await mockEnrolledLearner(page);await page.setViewportSize({width,height:1000})
 const saved:object[]=[]
 await page.route('**/api/learning/progress',r=>{
  if(r.request().method()==='PUT'){saved.push(r.request().postDataJSON());return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{progress:[]}})
 })
 await page.goto('/theory/applied-math?lesson=math-01-2')
 await expect(page.getByRole('heading',{name:'Phân số và số thập phân',exact:true})).toBeVisible()
 await expect(page.locator('.math-concept')).toContainText('Phân số biểu diễn một phần của tổng')
 await expect(page.locator('.math-application')).toContainText('kế hoạch đào tạo')
 await expect(page.locator('.thinking-character-drawing')).toBeVisible()
 await page.getByLabel('Kết quả của bạn',{exact:true}).fill('0')
 await page.getByRole('button',{name:'Kiểm tra',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('Chưa đúng')
 expect(saved).toHaveLength(0)
 await page.getByLabel('Kết quả của bạn',{exact:true}).fill('0,375')
 await page.getByRole('button',{name:'Kiểm tra',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('Chính xác')
 await expect.poll(()=>saved.length).toBe(1)
 expect(saved[0]).toMatchObject({course:'theory/applied-math',lesson:'math-01-2',completed:true})
 await page.getByRole('button',{name:'Xem cách tính và lời giải',exact:true}).click()
 await expect(page.locator('.math-formula')).toContainText('0,375')
 await expect(page.locator('.math-solution')).toContainText('37,5%')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/applied-math-${width}.png`,fullPage:true})
})

for(const width of [1440,390])test(`end-of-group case requires calculation and interpretation at ${width}px`,async({page})=>{
 await mockEnrolledLearner(page)
 await page.setViewportSize({width,height:1000})
 const saved:object[]=[]
 await page.route('**/api/learning/progress',r=>{
  if(r.request().method()==='PUT'){saved.push(r.request().postDataJSON());return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{progress:[]}})
 })
 await page.goto('/theory/applied-math?lesson=math-03-3')
 await page.getByLabel('Kết quả của bạn').fill('96')
 await page.getByRole('button',{name:'Kiểm tra',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('Hoàn thành tình huống')
 expect(saved).toHaveLength(0)
 await page.locator('#math-case-answer').fill('-10')
 await page.getByLabel('Số đơn giảm 7,5% vì lấy −20% + 12,5%.',{exact:true}).check()
 await page.getByRole('button',{name:'Kiểm tra tình huống',exact:true}).click()
 await expect(page.locator('.math-case [role=status]')).toContainText('Phép tính đúng')
 expect(saved).toHaveLength(0)
 await page.getByLabel('Số đơn giảm 10% dù tỷ lệ chuyển đổi tăng.',{exact:true}).check()
 await page.getByRole('button',{name:'Kiểm tra tình huống',exact:true}).click()
 await expect.poll(()=>saved.length).toBe(1)
 expect(saved[0]).toMatchObject({lesson:'math-03-3',completed:true})
 await page.getByRole('button',{name:'Xem phân tích từng bước'}).click()
 await expect(page.locator('.math-case-solution')).toContainText('1.800')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/applied-math-depth-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Bài tiếp →'}).click()
 await expect(page.locator('.math-case')).toHaveCount(0)
})

test('introduction opens first, saves reading progress, and links to the first exercise',async({page})=>{
 await mockEnrolledLearner(page)
 await page.setViewportSize({width:390,height:1000})
 await page.goto('/theory/applied-math')
 await expect(page.getByRole('heading',{name:'Lời mở đầu: Những phép toán quen, những câu hỏi mới',exact:true})).toBeVisible()
 await expect(page.locator('.math-introduction')).toContainText('Chúng ta thực ra vẫn dùng toán mỗi ngày')
 await expect(page.locator('.math-answer')).toHaveCount(0)
 await expect.poll(()=>page.locator('.math-intro-illustration img').evaluate((img:HTMLImageElement)=>img.complete && img.naturalWidth>0)).toBe(true)
 await page.getByRole('button',{name:/Đánh dấu đã học xong|Học xong · sang bài tiếp|Hoàn thành · Nhận [\d.]+ DUA/,exact:true}).click()
 await expect(page.getByRole('button',{name:'Đã học xong',exact:true})).toBeDisabled()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.getByRole('button',{name:'Bắt đầu bài đầu tiên →',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Thứ tự phép tính',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'← Bài trước',exact:true}).click()
 await expect(page.locator('.math-introduction')).toBeVisible()
})

for(const width of [1440,390])test(`scale comparison explains count versus frequency at ${width}px`,async({page})=>{
 await mockEnrolledLearner(page)
 await page.setViewportSize({width,height:1000})
 await page.goto('/theory/applied-math?lesson=math-12-3')
 await expect(page.getByRole('heading',{name:'So sánh công bằng khi dữ liệu có quy mô khác nhau',exact:true})).toBeVisible()
 await expect(page.locator('.math-subtitle')).toContainText('nhiều sự cố hơn')
 await page.locator('.thinking-character-story').scrollIntoViewIfNeeded()
 await expect(page.locator('.thinking-character-drawing')).toBeVisible()
 const table=page.getByRole('table',{name:'Số liệu giả lập của hai nhóm vận hành'})
 await expect(table.getByRole('row').last().getByRole('cell').last()).toHaveText('?')
 const practice=page.getByRole('region',{name:'Bài tập thực hành'})
 await practice.getByRole('button',{name:'Kiểm tra',exact:true}).click()
 await expect(practice.getByRole('status')).toHaveText('Hãy nhập kết quả trước khi kiểm tra.')
 await page.getByLabel('Kết quả của bạn (sự cố/1.000 lượt)',{exact:true}).fill('12')
 await practice.getByRole('button',{name:'Kiểm tra',exact:true}).click()
 await expect(practice.getByRole('status')).toContainText('Bạn cần quy đổi về 1.000 lượt')
 await page.getByLabel('Kết quả của bạn (sự cố/1.000 lượt)',{exact:true}).fill('6')
 await practice.getByRole('button',{name:'Kiểm tra',exact:true}).click()
 await expect(practice.getByRole('status')).toHaveText('Chính xác! Nhóm B có 6 sự cố trên 1.000 lượt, thấp hơn nhóm A.')
 await expect(practice.locator('.math-feedback')).toContainText('chưa đủ để kết luận toàn diện')
 await expect(table.getByRole('row').last().getByRole('cell').last()).toHaveText('6')
 await practice.getByRole('button',{name:'Xem cách tính và lời giải',exact:true}).click()
 await expect(practice.locator('.math-solution')).toContainText('mức độ nghiêm trọng')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/math-scale-comparison-${width}.png`,fullPage:true})
})

for(const width of [1440,390])test(`all 36 math lessons retain calculation and case completion at ${width}px`,async({page})=>{
 test.setTimeout(180000)
 await page.route('**/api/notifications?**',r=>r.fulfill({json:{items:[],unreadCount:0}}))
 await mockEnrolledLearner(page);await page.setViewportSize({width,height:1000})
 const saved: {lesson:string}[]=[]
 await page.route('**/api/learning/progress',r=>{
  if(r.request().method()==='PUT'){saved.push(r.request().postDataJSON());return r.fulfill({json:{ok:true}})}
  return r.fulfill({json:{progress:[]}})
 })
 await page.goto('/theory/applied-math?lesson=math-01-1')
 for(const [i,lesson] of appliedMathLessons.entries()){
  if(i)await page.getByRole('button',{name:'Bài tiếp →',exact:true}).click()
  await expect(page.locator('.thinking-character-story')).toContainText(appliedMathReading[lesson.id].question)
  for(const paragraph of appliedMathReading[lesson.id].paragraphs)await expect(page.locator('.math-concept')).toContainText(paragraph)
  await expect(page.locator('.math-solution')).toHaveCount(0)
  const input=page.locator('#math-answer'),submit=page.getByRole('button',{name:'Kiểm tra',exact:true})
  await input.fill(String(lesson.answer+123));await submit.click()
  expect(saved).toHaveLength(i)
  await input.fill(String(lesson.answer));await submit.click()
  await expect(page.locator('.math-feedback [role=status]')).toContainText('Chính xác')
  if(i%3===2){
   expect(saved).toHaveLength(i)
   const depth=appliedMathDepth[Math.floor(i/3)]
   await page.locator('#math-case-answer').fill(String(depth.answer))
   await page.locator('.math-case-choice input').nth(depth.correctChoice).check()
   await page.getByRole('button',{name:'Kiểm tra tình huống',exact:true}).click()
  }
  await expect.poll(()=>saved.length).toBe(i+1)
  expect(saved[i].lesson).toBe(lesson.id)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }
})
