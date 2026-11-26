import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string}[]
async function setup(page:Page){
 await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:{id:'dark-surfaces',name:'An',role:'student'}}:path==='/api/learning/courses'?{courses}:path==='/api/learning/enrollments'?{enrollments:courses.map(c=>({course:c.id,status:'approved',enrolledAt:1}))}:path==='/api/auth/access'?{allowed:true}:{edits:[],progress:[],items:[],total:0,contacts:[],badges:[],unreadCount:0,products:[],orders:[],coins:0}})
 })
}
for(const path of ['google-sheets','excel','statistics','applied-math','da101','machine-learning','ai','data-driven','growth-analytics','python','sql','business-thinking','kpi-metrics','data-storytelling','google-sheets?lesson=sheets-14','excel?lesson=excel-25','statistics?lesson=statistics-viz-22','machine-learning?lesson=ml-16','ai?lesson=analyst-assistant','applied-math?lesson=math-12-3','applied-math?lesson=math-01-1'])test(`no invisible light text on light lesson surfaces: ${path}`,async({page})=>{
 await setup(page);await page.goto('/theory/'+path)
 const article=page.locator('.ai-doc-article,.knowledge-article,.applied-math-main').first()
 await expect(article).toBeVisible()
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
 await page.locator('details').evaluateAll(nodes=>nodes.forEach(node=>{if(node instanceof HTMLDetailsElement)node.open=true}))
 const issues=await article.evaluate(root=>{
  const rgb=(s:string)=>{const a=s.match(/[\d.]+/g)?.map(Number)??[0,0,0];return [a[0],a[1],a[2],a[3]??1]}
  const lum=(c:number[])=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((v,n,i)=>v+n*[.2126,.7152,.0722][i],0)
  const issues:{text:string;tag:string;classes:string;parent:string;contrast:number}[]=[]
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  for(let node=walker.nextNode();node;node=walker.nextNode()){
   if(!node.textContent?.trim())continue
   const el=node.parentElement
   if(!el||!(el instanceof HTMLElement)||!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||!el.getClientRects().length||el.closest('button:disabled,.cm-editor,.gs-sr-only,.sr-only,[hidden]'))continue
   const fg=rgb(getComputedStyle(el).color);let bg=[0,0,0,0],parent:Element|null=el
   while(parent&&bg[3]<.999){const c=rgb(getComputedStyle(parent).backgroundColor),alpha=bg[3]+c[3]*(1-bg[3]);bg=bg.slice(0,3).map((v,i)=>alpha?(v*bg[3]+c[i]*c[3]*(1-bg[3]))/alpha:0).concat(alpha);parent=parent.parentElement}
   if(bg[3]<1)bg=bg.slice(0,3).map(v=>v*bg[3]+255*(1-bg[3])).concat(1)
   const a=lum(fg),b=lum(bg),contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
   if(contrast<2&&((a>.5&&b>.5)||(a<.08&&b<.08)))issues.push({text:node.textContent.trim().slice(0,70),tag:el.tagName,classes:el.className,parent:el.parentElement?.className??'',contrast})
  }
  return issues
 })
 expect(issues).toEqual([])
})
for(const width of [1440,390])test(`Sheets goals, formulas and spreadsheet remain readable at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});await setup(page);await page.goto('/theory/google-sheets?lesson=sheets-01')
 await expect(page.locator('.sheets-learning-goal')).toBeVisible()
 await page.locator('.sheets-starter').evaluate(node=>{(node as HTMLDetailsElement).open=true})
 for(const selector of ['.sheets-learning-goal>strong','.sheets-learning-goal p','.sheets-learning-goal>span','.sheets-starter>summary','.sheets-starter p','.sheets-formula code','.gs-window strong','.gs-table-scroll th','.gs-table-scroll td']){
  const target=page.locator(selector).first();await expect(target).toBeVisible()
  const contrast=await target.evaluate(el=>{
   const rgb=(s:string)=>s.match(/[\d.]+/g)!.slice(0,3).map(Number)
   const lum=(c:number[])=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0)
   let p:Element|null=el,bg='rgba(0, 0, 0, 0)';while(p){bg=getComputedStyle(p).backgroundColor;if(!['rgba(0, 0, 0, 0)','transparent'].includes(bg))break;p=p.parentElement}
   const a=lum(rgb(getComputedStyle(el).color)),b=lum(rgb(bg));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
  })
  expect(contrast,selector).toBeGreaterThanOrEqual(4.5)
 }
 await page.locator('.sheets-learning-goal').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/sheets-dark-surfaces-${width}.png`})
 await page.getByRole('button',{name:'Chế độ tối',exact:true}).click()
 await expect(page.locator('.sheets-learning-goal')).toHaveCSS('background-color','rgb(243, 247, 236)')
})
