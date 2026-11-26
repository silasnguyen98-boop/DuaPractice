import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import type {LearningPathDefinition} from '../shared/learning-paths'
const original=JSON.parse(readFileSync(new URL('../server/learning-path-defaults.json',import.meta.url),'utf8')) as LearningPathDefinition[]
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string;title:string;path:string}[]
for(const width of [1440,390])test(`admin edits stages, node order, classes and publication at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000})
 let paths=structuredClone(original).map(p=>({...p,revision:1,updatedAt:1})),writes=0
 const resources=courses.filter(c=>/^(theory|practice|certification)\//.test(c.id)).map(c=>({...c,kind:c.id.startsWith('theory/')?'study':c.id.startsWith('practice/')?'practice':'certificate',visible:true}))
 await page.route('**/api/**',r=>r.fulfill({json:{items:[],entries:[],badges:[],contacts:[],counts:{admin:1},summary:{}}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'admin',name:'Admin',role:'admin',email:'admin@paths.test'}}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/learning/paths',r=>r.fulfill({json:{paths:paths.filter(p=>p.enabled)}}))
 await page.route('**/api/admin/learning-paths',r=>r.fulfill({json:{paths,resources}}))
 await page.route('**/api/admin/learning-paths/*',r=>{
  const id=new URL(r.request().url()).pathname.split('/').at(-1)!,body=r.request().postDataJSON(),old=paths.find(p=>p.id===id)!
  expect(body.expectedRevision).toBe(old.revision);writes++
  const value={...body,revision:old.revision+1,updatedAt:Date.now()};paths=paths.map(p=>p.id===id?value:p)
  return r.fulfill({json:{path:value}})
 })
 await page.goto('/admin?tab=learning-paths')
 await expect(page.getByRole('heading',{name:'Lộ trình học',exact:true})).toBeVisible()
 await page.getByLabel('Tên level 1',{exact:true}).fill('Nền tảng theo lớp')
 await page.getByRole('button',{name:'Đưa ô 1.1 xuống',exact:true}).click()
 expect(await page.getByRole('combobox',{name:'Lớp cho ô 1.1',exact:true}).inputValue()).toBe('practice/sql')
 await page.getByRole('combobox',{name:'Lớp cho ô 1.2',exact:true}).selectOption('theory/statistics')
 await page.getByRole('button',{name:'Đưa level 3 lên',exact:true}).click()
 await page.getByRole('button',{name:'Lưu lộ trình',exact:true}).click()
 await expect(page.locator('.admin-paths-notice')).toContainText('Đã lưu lộ trình')
 expect(paths[0].levels[0].title).toBe('Nền tảng theo lớp');expect(paths[0].levels[0].nodes[1].course).toBe('theory/statistics');expect(paths[0].levels[1].title).toBe('Học thực chiến')
 await expect(page.getByLabel('Tên level 1',{exact:true})).toHaveValue('Nền tảng theo lớp')
 await page.screenshot({path:`/tmp/admin-learning-paths-${width}.png`,fullPage:true})
 await page.getByLabel('Hiển thị cho người học',{exact:true}).uncheck()
 await page.getByRole('button',{name:'Lưu lộ trình',exact:true}).click()
 await expect(page.locator('.admin-paths-notice')).toContainText('Đã lưu lộ trình');expect(writes).toBe(2)
 await page.goto('/roadmap?track=sql')
 await expect(page.getByText('Lộ trình này hiện chưa được mở. Bạn có thể chọn một lộ trình bên dưới.')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
test('admin creates a hidden draft from real classes and can delete it after confirmation',async({page})=>{
 let paths=structuredClone(original).map(p=>({...p,revision:1,updatedAt:1})),created=false,deleted=false
 await page.route('**/api/**',r=>r.fulfill({json:{items:[],entries:[],badges:[],contacts:[],counts:{admin:1},summary:{}}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'admin',name:'Admin',role:'admin',email:'admin@paths.test'}}}))
 const resources=courses.map(c=>({...c,kind:c.id.startsWith('practice/')?'practice':c.id.startsWith('certification/')?'certificate':'study',visible:true}))
 await page.route('**/api/admin/learning-paths',r=>{
  if(r.request().method()==='POST'){const body=r.request().postDataJSON();expect(body.expectedRevision).toBe(0);expect(body.enabled).toBe(false);const path={...body,revision:1,updatedAt:1};paths.push(path);created=true;return r.fulfill({json:{path}})}
  return r.fulfill({json:{paths,resources}})
 })
 await page.route('**/api/admin/learning-paths/new-sql',r=>{expect(r.request().method()).toBe('DELETE');expect(r.request().postDataJSON().expectedRevision).toBe(1);paths=paths.filter(p=>p.id!=='new-sql');deleted=true;return r.fulfill({json:{ok:true}})})
 await page.goto('/admin?tab=learning-paths');await page.getByRole('button',{name:'Thêm lộ trình',exact:true}).click()
 await page.getByLabel('Mã lộ trình',{exact:true}).fill('new-sql');await page.getByLabel('Tên ngắn',{exact:true}).fill('SQL mới');await page.getByLabel('Tiêu đề',{exact:true}).fill('Lộ trình SQL mới')
 await page.getByRole('combobox',{name:'Lớp cho ô 1.1',exact:true}).selectOption('theory/sql')
 await page.getByRole('button',{name:'Lưu lộ trình',exact:true}).click();await expect(page.locator('.admin-paths-notice')).toContainText('Đã lưu');expect(created).toBe(true)
 page.once('dialog',d=>void d.accept());await page.getByRole('button',{name:'Xóa lộ trình',exact:true}).click();await expect(page.locator('.admin-paths-notice')).toContainText('Đã xóa');expect(deleted).toBe(true)
})
