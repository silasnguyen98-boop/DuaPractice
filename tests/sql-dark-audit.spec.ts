import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const read=(file:string)=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url),'utf8'))
const courses=read('server/course-catalog.json')
async function setup(page:Page){
 await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  return r.fulfill({json:path==='/api/auth/session'?{configured:true,user:{id:'sql-audit',name:'An',email:'audit@example.test',role:'student'}}:path==='/api/learning/courses'?{courses}:path==='/api/learning/enrollments'?{enrollments:[{course:'theory/sql',status:'approved'},{course:'theory/sql-advanced',status:'approved'}]}:path==='/api/auth/access'?{allowed:true}:{edits:[],progress:[],badges:[],items:[],unreadCount:0,total:0}})
 })
}
async function failures(page:Page){
 return page.locator('.knowledge-article').evaluate(async root=>{
  await Promise.all(root.getAnimations({subtree:true}).filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))
  const parse=(s:string)=>{const a=s.match(/[\d.]+/g)?.map(Number)??[0,0,0,0];return[a[0],a[1],a[2],a[3]??1]}
  const blend=(a:number[],b:number[])=>a.slice(0,3).map((v,i)=>v*a[3]+b[i]*(1-a[3]))
  const lum=(rgb:number[])=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)
  const out:{text:string;selector:string;ratio:number;fg:string;bg:number[]}[]=[]
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while(walker.nextNode()){
   const text=walker.currentNode.textContent?.trim();const element=walker.currentNode.parentElement
   if(!text||!element||element.closest('svg,button:disabled,[aria-hidden=true],script,style'))continue
   if(!element.getClientRects().length)continue
   const style=getComputedStyle(element);if(style.visibility!=='visible')continue
   const ancestors=[];let n:Element|null=element,opacity=1
   while(n){ancestors.push(n);opacity*=Number(getComputedStyle(n).opacity);n=n.parentElement}
   if(opacity<.05)continue
   let bg=[255,255,255]
   for(const node of ancestors.reverse()){const s=getComputedStyle(node);bg=blend(parse(s.backgroundColor),bg);const gradient=s.backgroundImage.match(/rgba?\([^)]+\)/);if(gradient)bg=blend(parse(gradient[0]),bg)}
   const fg=parse(style.color);fg[3]*=opacity;const a=lum(blend(fg,bg)),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
   const large=parseFloat(style.fontSize)>=24||(parseFloat(style.fontSize)>=18.66&&Number(style.fontWeight)>=700)
   if(ratio<(large?3:4.5)-.01)out.push({text:text.slice(0,75),selector:element.tagName.toLowerCase()+'.'+element.className,ratio:Number(ratio.toFixed(2)),fg:style.color,bg:bg.map(Math.round)})
  }
  return out
 })
}
for(const [path,file] of [['/theory/sql','src/sqlBeginnerTopics.json'],['/theory/sql-advanced','src/sqlAnalystAdvancedTopics.json']])test('all SQL reading blocks meet dark contrast: '+path,async({page})=>{
 test.setTimeout(180000);await setup(page)
 const lessons=read(file)
 await page.goto(path+'?lesson='+lessons[0].id)
 const problems:unknown[]=[]
 for(const [index,lesson] of lessons.entries()){
  await expect(page.locator('.knowledge-article>h1')).toHaveText(lesson.title)
  await expect(page.locator('.sql-advanced-visual,.join-visual-demo')).toBeVisible()
  await expect(page.locator('.cm-content')).toBeVisible()
  const found=await failures(page);if(found.length)problems.push({lesson:lesson.id,failures:found})
  if(lesson.id==='sql-da-advanced-01-04')await page.locator('.sql-business-case').screenshot({path:'/tmp/dua-dark-lag-case-fixed.png'})
  if(index<lessons.length-1)await page.locator('.python-lesson-paging button').last().click()
 }
 expect(problems,JSON.stringify(problems,null,2)).toEqual([])
})
for(const width of [1440,390])test('JOIN states stay readable at '+width,async({page})=>{
 await page.setViewportSize({width,height:1000});await setup(page)
 await page.goto('/theory/sql?lesson=sql-inner-join')
 const demo=page.locator('.join-visual-demo')
 for(const kind of ['INNER','LEFT','RIGHT','FULL']){
  await demo.getByRole('button',{name:kind+' JOIN',exact:true}).click()
  expect(await failures(page)).toEqual([])
  const svgRatios=await demo.locator('.join-venn svg[role=img]').evaluate(svg=>{
   const rgb=(s:string)=>s.match(/[\d.]+/g)!.slice(0,3).map(Number)
   const lum=(s:string)=>rgb(s).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
   const circles=svg.querySelectorAll(':scope>circle')
   return [...svg.querySelectorAll('text')].map(text=>{
    const index=text.getAttribute('x')==='96'?0:text.getAttribute('x')==='265'?1:2
    const fg=lum(getComputedStyle(text).fill),bg=lum(getComputedStyle(circles[index]).fill)
    return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
   })
  })
  for(const ratio of svgRatios)expect(ratio).toBeGreaterThanOrEqual(4.5)
  await demo.getByRole('button',{name:'Bước tiếp',exact:true}).click()
  expect(await failures(page)).toEqual([])
  await demo.getByRole('button',{name:'Xem toàn bộ',exact:true}).click()
 }
 await demo.screenshot({path:'/tmp/dua-dark-join-fixed-'+width+'.png'})
 await page.getByRole('button',{name:'Chế độ tối',exact:true}).click()
 await expect(page.locator('html')).toHaveAttribute('data-theme','light')
 await expect(demo).not.toHaveCSS('background-color','rgb(27, 39, 32)')
})
