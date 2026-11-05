import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string}[]
async function setup(page:Page){
 const requested:string[]=[],errors:string[]=[]
 page.on('request',request=>requested.push(new URL(request.url()).pathname));page.on('pageerror',error=>errors.push(error.message))
 await page.route('**/api/**',route=>{const path=new URL(route.request().url()).pathname;return route.fulfill({json:
  path==='/api/auth/session'?{configured:true,user:{id:'course-loading',name:'Học viên',email:'course@test.local',role:'admin'}}:
  path==='/api/learning/courses'?{courses}:
  path==='/api/learning/enrollments'?{enrollments:courses.map(c=>({course:c.id,status:'approved'}))}:
  {progress:[],lessons:[],badges:[],gifts:[],contacts:[],notifications:[],items:[],events:[],missions:[],entries:[],coins:0,unread:0}})})
 return {requested,errors}
}
for(const path of ['/theory/da101','/theory/sql','/theory/python','/theory/python-intermediate','/theory/excel','/theory/google-sheets','/practice/python','/practice/python-data-analyst'])test(`${path} loads only its course`,async({page})=>{
 const {requested,errors}=await setup(page)
 await page.goto(path)
 await expect(page.locator('main h1').first()).toBeVisible()
 if(path.startsWith('/practice/'))await expect(page.locator('.cm-content').first()).toBeVisible()
 expect(requested.filter(url=>/\/(sqlBankingCourses\.ts|sqlAdvancedLessons\.ts|sqlRuntime\.ts|sqlAdvancedVisuals\.json)$/.test(url))).toEqual([])
 if(!path.startsWith('/practice/'))expect(requested.some(url=>url.endsWith('/PythonPractice.tsx'))).toBe(false)
 if(path==='/practice/python')expect(requested.some(url=>/\/(pythonDataAnalystLessons|pythonThinkingLessons|pythonVisualizationLessons)\.(ts|json)$/.test(url))).toBe(false)
 if(path==='/theory/da101')expect(requested.some(url=>/\/(KnowledgePage|SqlLab)\.tsx$/.test(url))).toBe(false)
 expect(errors).toEqual([])
})
test('SQL theory loads its runner on demand and still runs the example',async({page})=>{
 const {requested,errors}=await setup(page)
 await page.goto('/theory/sql')
 const playground=page.getByRole('region',{name:'Chạy thử SQL',exact:true})
 await expect(playground.getByRole('button',{name:'Chạy thử',exact:true})).toBeVisible()
 expect(requested.some(url=>url.endsWith('/sqlRuntime.ts'))).toBe(false)
 await playground.getByRole('button',{name:'Chạy thử',exact:true}).click()
 await expect(playground.locator('.theory-result table')).toBeVisible()
 expect(requested.some(url=>url.endsWith('/sqlRuntime.ts'))).toBe(true)
 expect(errors).toEqual([])
})
