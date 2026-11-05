import {test,expect,type Locator,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8'))
async function contrast(locator:Locator){
 return locator.evaluate(node=>{
  const rgb=(s:string)=>s.match(/[\d.]+/g)!.slice(0,3).map(Number)
  const lum=(c:number[])=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0)
  const fg=rgb(getComputedStyle(node).color);let parent:Element|null=node,bg='rgba(0, 0, 0, 0)'
  while(parent){bg=getComputedStyle(parent).backgroundColor;if(bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent')break;parent=parent.parentElement}
  const a=lum(fg),b=lum(rgb(bg));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 })
}
async function setup(page:Page,guest=false,configured=true){
 await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.route('**/api/**',r=>{
  const path=new URL(r.request().url()).pathname
  return r.fulfill({json:path==='/api/auth/session'?{configured,user:guest?null:{id:'dark-sql',name:'An',email:'an@example.test',role:'student'}}:path==='/api/learning/courses'?{courses}:path==='/api/learning/enrollments'?{enrollments:[{course:'theory/sql',status:'approved'}]}:path==='/api/auth/access'?{allowed:true}:{edits:[],progress:[],badges:[],items:[],total:0,unreadCount:0}})
 })
}
for(const width of [1440,390])test(`SQL theory visual tables, controls and editor remain readable in dark mode at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:1000});await setup(page)
 await page.goto('/theory/sql?lesson=sql-cast')
 await expect(page.locator('.sql-visual-table td').first()).toBeVisible()
 for(const selector of ['.sql-visual-table th','.sql-visual-table td','.sql-visual-table caption span','.sql-visual-controls select','.sql-visual-position span','.theory-data summary','.cm-line','.cm-gutters']){
  const target=page.locator(selector).first();await expect(target).toBeVisible();expect(await contrast(target),selector).toBeGreaterThanOrEqual(4.5)
 }
 const editor=page.locator('.cm-content');await expect(editor).toHaveCSS('background-color','rgb(17, 27, 22)')
 const before=await editor.innerText()
 await page.getByRole('button',{name:'Bước tiếp',exact:true}).click()
 for(const cell of await page.locator('.sql-visual-table td').all())expect(await contrast(cell)).toBeGreaterThanOrEqual(4.5)
 await page.locator('.theory-playground').getByRole('button',{name:'Chạy thử',exact:true}).click()
 await expect(page.locator('.theory-result')).toBeVisible()
 expect(await contrast(page.locator('.theory-result td').first())).toBeGreaterThanOrEqual(4.5)
 expect(await contrast(page.locator('.theory-result h3').first())).toBeGreaterThanOrEqual(4.5)
 await page.screenshot({path:`/tmp/dua-dark-sql-theory-${width}.png`,fullPage:true})
 await page.getByRole('button',{name:'Chế độ tối',exact:true}).click()
 await expect(page.locator('html')).toHaveAttribute('data-theme','light')
 expect(await editor.innerText()).toBe(before)
 await expect(editor).not.toHaveCSS('background-color','rgb(17, 27, 22)')
})
for(const configured of [true,false])test(`Google login text stays readable in dark mode, configured=${configured}`,async({page})=>{
 await setup(page,true,configured);await page.goto('/theory')
 await page.locator('.auth-nav-login').click()
 const google=page.locator('.auth-dialog .auth-google-button')
 await expect(google).toBeVisible();expect(await contrast(google)).toBeGreaterThanOrEqual(4.5)
 await expect(google).toHaveAttribute('aria-disabled',String(!configured))
 await page.screenshot({path:`/tmp/dua-dark-google-${configured}.png`})
 await page.locator('.auth-dialog-close').click()
 await page.goto('/')
 await page.locator('.auth-nav-login').click()
 expect(await contrast(google)).toBeGreaterThanOrEqual(4.5)
 await expect(page.locator('html')).toHaveAttribute('data-dark-content','false')
})
