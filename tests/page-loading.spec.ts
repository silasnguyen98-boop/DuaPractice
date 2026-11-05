import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
for(const path of ['/','/theory','/practice','/my-learning','/profile','/roadmap'])test(`${path} loads without lesson bodies or code runners`,async({page})=>{
 const requested:string[]=[]
 page.on('request',request=>requested.push(new URL(request.url()).pathname))
 await page.route('**/api/**',route=>{
  const url=new URL(route.request().url())
  if(url.pathname==='/api/auth/session')return route.fulfill({json:{configured:true,user:null}})
  if(url.pathname==='/api/learning/courses')return route.fulfill({json:{courses}})
  return route.fulfill({json:{progress:[],enrollments:[],notifications:[],badges:[],events:[],items:[],total:0,unread:0,contacts:[],missions:[]}})
 })
 await page.goto(path)
 await expect(page.locator('.app-navigation')).toBeVisible()
 if(path==='/theory'||path==='/practice')await expect(page.locator('.theory-course-card').first()).toBeVisible()
 const heavy=requested.filter(url=>/\/(LearningAppRoot\.tsx|sqlRuntime\.ts|sqlBankingCourses\.ts|learningCourses\.ts|sqlAdvancedLessons\.ts|thinkingFoundationCourses\.json)$/.test(url))
 expect(heavy).toEqual([])
})

test('a signed-in learner keeps progress and loads the SQL runner only after opening a lesson',async({page})=>{
 const requested:string[]=[],errors:string[]=[]
 page.on('request',request=>requested.push(new URL(request.url()).pathname));page.on('pageerror',error=>errors.push(error.message))
 const lessons=JSON.parse(readFileSync(new URL('../server/ranking-catalog.json',import.meta.url),'utf8')) as Record<string,string[]>
 const completed=lessons['theory/da101'][0]
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  return route.fulfill({json:path==='/api/auth/session'?{configured:true,user:{id:'loading-check',name:'Học viên',email:'loading@test.local',role:'student'}}:
   path==='/api/learning/courses'?{courses}:
   path==='/api/learning/enrollments'?{enrollments:['theory/da101','practice/sql'].map(course=>({course,status:'approved'}))}:
   path==='/api/learning/progress'?{progress:[{course:'theory/da101',lesson:completed,completed:true,updatedAt:1}]}:
   {progress:[],lessons:[],enrollments:[],notifications:[],items:[],badges:[],gifts:[],missions:[],contacts:[],events:[],entries:[],unread:0,coins:0}})
 })
 await page.goto('/my-learning')
 const course=page.locator('.learning-course-card').filter({hasText:'DA101'})
 await expect(course).toContainText(`1/${lessons['theory/da101'].length} bài hoàn thành`)
 expect(requested.some(url=>/\/sqlRuntime\.ts$/.test(url))).toBe(false)
 await course.getByRole('link',{name:'Tiếp tục học',exact:true}).click()
 await expect(page.locator('article h1')).toBeVisible()
 await page.goto('/practice/sql')
 await expect(page.locator('.cm-content')).toBeVisible()
 expect(requested.some(url=>/\/sqlRuntime\.ts$/.test(url))).toBe(true)
 expect(errors).toEqual([])
})
