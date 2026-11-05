import {test,expect,type Page} from '@playwright/test'
import {lessons} from '../src/lessons'
async function setup(page:Page){
 await page.route('**/api/**',async r=>{
  const path=new URL(r.request().url()).pathname
  const value=path==='/api/auth/session'?{configured:true,user:{id:'layout',name:'Học viên',email:'layout@example.test',role:'student'}}:path==='/api/learning/enrollments'?{enrollments:[{course:'practice/python',status:'approved'}]}:path==='/api/learning/courses'?{courses:[{id:'practice/python',title:'Python',mode:'open',pricing:'free'}]}:path==='/api/learning/progress'?{progress:[]}:path==='/api/auth/access'?{allowed:true}:path==='/api/notifications'?{items:[],unreadCount:0,total:0}:path==='/api/learning/badges'?{badges:[]}:{contacts:[],unread:0}
  await r.fulfill({json:value})
 })
}
for(const width of [1440,1024,390])test(`Python keeps the problem readable with optional knowledge at ${width}px`,async({page})=>{
 await setup(page);await page.setViewportSize({width,height:950});await page.goto('/practice/python')
 await expect(page.locator('.lesson-panel h1')).toHaveText('Chạy dòng Python đầu tiên')
 await expect(page.locator('.sidebar')).toBeHidden()
 const problem=await page.locator('.lesson-panel').boundingBox(),editor=await page.getByRole('region',{name:'Trình soạn thảo Python'}).boundingBox()
 expect(problem).not.toBeNull();expect(editor).not.toBeNull()
 if(width>=1024){expect(problem!.width).toBeGreaterThan(400);expect(editor!.width).toBeGreaterThan(400);expect(Math.abs(problem!.y-editor!.y)).toBeLessThan(3)}
 else expect(editor!.y).toBeGreaterThan(problem!.y)
 const guide=page.locator('.python-optional-knowledge')
 await expect(guide).not.toHaveAttribute('open','')
 await expect(page.locator('.python-beginner-guide')).toBeHidden()
 await page.screenshot({path:`/tmp/python-focus-${width}.png`,fullPage:true})
 await guide.locator('summary').first().click();await expect(page.locator('.python-beginner-guide')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
test('outline toggles preserve code, remember the choice, and inputs stay visible without opening knowledge',async({page})=>{
 await setup(page);await page.goto('/practice/python')
 const code=page.getByRole('textbox',{name:'Mã Python',exact:true});await code.click();await code.press('ControlOrMeta+A');await page.keyboard.insertText('print("giu bai lam")')
 await page.getByRole('button',{name:'Danh sách bài',exact:true}).click();await expect(page.locator('.sidebar')).toBeVisible()
 await expect(code).toContainText('giu bai lam');await page.reload();await expect(page.locator('.sidebar')).toBeVisible()
 await page.getByRole('button',{name:'Ẩn danh sách bài',exact:true}).click();await expect(page.locator('.sidebar')).toBeHidden()
 const input=lessons.find(l=>l.stdin?.length)!
 await page.goto('/practice/python?lesson='+input.id)
 await expect(page.locator('.python-simulated-input')).toBeVisible()
 await expect(page.locator('.python-beginner-guide')).toBeHidden()
})
