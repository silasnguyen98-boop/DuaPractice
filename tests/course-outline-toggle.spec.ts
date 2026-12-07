import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const read=(name:string)=>JSON.parse(readFileSync(new URL(`../server/${name}`,import.meta.url),'utf8'))
const courses=read('course-catalog.json')
const rankings=read('ranking-catalog.json')
const elearning=read('elearning-content.json')
const ids=[...courses.filter((course:{id:string})=>course.id.startsWith('theory/')).map((course:{id:string})=>course.id),'practice/python','practice/python-thinking','practice/sql-product','certification/power-bi','elearning/power-bi']
for(const id of ids)test(`course edge handle collapses and restores its outline: ${id}`,async({page})=>{
 test.setTimeout(60000)
 await page.setViewportSize({width:1920,height:1000})
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'edge-test',name:'An',email:'edge@example.test',role:'admin'}}})
  if(path==='/api/learning/courses')return r.fulfill({json:{courses}})
  if(path==='/api/learning/enrollments')return r.fulfill({json:{enrollments:courses.map((c:{id:string})=>({course:c.id,status:'approved',enrolledAt:1}))}})
  if(path==='/api/auth/access')return r.fulfill({json:{allowed:true}})
  if(path==='/api/learning/lesson-content')return r.fulfill({json:{edits:[]}})
  if(/^\/api\/admin\/(data-driven-marketing|product-analytics|operations-analytics|ecommerce-analytics|banking-analytics|financial-analytics|domain-knowledge)$/.test(path))return r.fulfill({json:read(`${path.split('/').at(-1)}.json`)})
  if(path.startsWith('/api/elearning/courses/'))return r.fulfill({json:{course:elearning.find((c:{id:string})=>c.id===id)}})
  return r.fulfill({json:{progress:[],items:[],badges:[],notifications:[]}})
 })
 if(id.startsWith('practice/python'))await page.addInitScript(()=>{if(localStorage.getItem('datalab-python-outline-collapsed')===null)localStorage.setItem('datalab-python-outline-collapsed','false')})
 const course=courses.find((c:{id:string})=>c.id===id)
 const database=id==='theory/database-foundations'
 await page.goto(`${course.path}?lesson=${rankings[id][database?1:0]}`)
 const sidebar=page.locator('.app-shell > .sidebar,.elearning-classroom-sidebar').first()
 const button=page.getByRole('button',{name:'Thu gọn danh sách bài học',exact:true})
 await expect(button).toBeVisible({timeout:30000})
 const before=(await sidebar.boundingBox())!,control=(await button.boundingBox())!
 const right=id.startsWith('elearning/')
 expect(Math.abs(control.x+control.width/2-(right?before.x:before.x+before.width))).toBeLessThan(2)
 const content=page.locator(right?'.elearning-classroom-main':'.main-area').first()
 const beforeWidth=(await content.boundingBox())!.width
 const diagram=page.locator('.database-illustration')
 const diagramWidth=database?(await diagram.boundingBox())!.width:0
 await button.click()
 await expect(sidebar).toBeHidden()
 const open=page.getByRole('button',{name:'Mở danh sách bài học',exact:true})
 await expect(open).toHaveAttribute('aria-expanded','false')
 await page.mouse.move(0,0)
 await expect(page.getByRole('tooltip',{name:'Mở danh sách bài học'})).toBeHidden()
 const collapsed=(await open.boundingBox())!
 const desktopMenu=page.locator('.desktop-navigation:visible')
 if(right)expect(Math.abs(collapsed.x+collapsed.width-await page.evaluate(()=>Math.min(document.documentElement.clientWidth,document.body.clientWidth)))).toBeLessThan(2)
 else {
  const menu=await desktopMenu.boundingBox()
  expect(Math.abs(collapsed.x-(menu?menu.x+menu.width:0))).toBeLessThan(2)
 }
 expect((await content.boundingBox())!.width).toBeGreaterThan(beforeWidth+200)
 if(database){
  expect((await diagram.boundingBox())!.width).toBeGreaterThan(diagramWidth+100)
  const columns=await diagram.locator('.database-relationships li').evaluateAll(rows=>rows.map(row=>{
   const [left,label,right]=Array.from(row.children,cell=>cell.getBoundingClientRect())
   return [left.right,label.left+label.width/2,right.left]
  }))
  expect(columns).toHaveLength(3)
  for(const edges of columns) {
   expect(Math.max(...edges.map((edge,index)=>Math.abs(edge-columns[0][index])))).toBeLessThan(1)
  }
 }
 if(id.startsWith('theory/')||id.startsWith('certification/')){
  const layout=page.locator('.ai-docs-layout,.knowledge-main,.applied-math-main').first()
  const box=(await layout.boundingBox())!
  const main=(await content.boundingBox())!
  expect(box.width).toBeGreaterThan(main.width-70)
  if(id==='theory/da101'){
   const header=(await page.locator('.da101-shell .ai-doc-header').boundingBox())!,body=(await page.locator('#da101-foundation').boundingBox())!
   expect(body.width).toBeGreaterThan(1200)
   expect(Math.abs(header.width-body.width)).toBeLessThan(1)
  }
  expect(Math.abs(box.x+box.width/2-(main.x+main.width/2))).toBeLessThan(2)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
 }
 if(id==='theory/sql'||id==='theory/data-driven-marketing')await page.screenshot({path:`/tmp/outline-collapsed-${id.split('/')[1]}.png`})
 await open.hover()
 await expect(page.getByRole('tooltip',{name:'Mở danh sách bài học'})).toBeVisible()
 await page.reload({waitUntil:'domcontentloaded'})
 await expect(open).toBeVisible()
 if(database){
  await page.getByRole('button',{name:'Thu gọn menu',exact:true}).click()
  await expect.poll(async()=>{
   const menu=(await desktopMenu.boundingBox())!,handle=(await open.boundingBox())!
   return Math.abs(handle.x-menu.x-menu.width)
  }).toBeLessThan(2)
  await page.setViewportSize({width:1000,height:850})
  await expect(desktopMenu).toHaveCount(0)
  await expect.poll(async()=>(await open.boundingBox())?.x).toBe(0)
 }
 await open.click()
 await expect(sidebar).toBeVisible()
 if(id==='practice/sql-product')await page.screenshot({path:'/tmp/course-outline-edge-expanded.png'})
 await page.setViewportSize({width:390,height:844})
 await expect(page.locator('.course-outline-handle')).toBeHidden()
})
