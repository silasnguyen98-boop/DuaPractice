import {test,expect,type Page} from '@playwright/test'
import {spawnSync} from 'node:child_process'
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {lessons,tracks} from '../src/lessons'
import {practiceCatalog} from '../src/practiceCatalog'
import {explainBasicPythonError} from '../src/pythonBeginnerHelp'
async function setup(page:Page,progress:object[]=[]){
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'python-beginner',name:'Học viên',email:'student@example.test',role:'student'}}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[{id:'practice/python',title:'Python cơ bản',mode:'open',pricing:'free'}]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'practice/python',status:'approved'}]}}))
 await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
 await page.route('**/api/notifications**',r=>r.fulfill({json:{items:[],total:0,unreadCount:0}}))
 const assets=process.env.PYODIDE_TEST_ASSETS
 if(assets)await page.route('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/**',async r=>{
  const name=new URL(r.request().url()).pathname.split('/').at(-1)!,path=join(assets,name)
  if(!existsSync(path))return r.continue()
  if(name==='pyodide.js')return r.fulfill({contentType:'application/javascript',body:readFileSync(path,'utf8')+'\nconst __originalLoader=window.loadPyodide;window.loadPyodide=async options=>{const runtime=await __originalLoader(options);window.__testPython=runtime;return runtime};',headers:{'Access-Control-Allow-Origin':'*'}})
  return r.fulfill({path,headers:{'Access-Control-Allow-Origin':'*'},contentType:name.endsWith('.wasm')?'application/wasm':name.endsWith('.js')?'application/javascript':name.endsWith('.json')?'application/json':'application/octet-stream'})
 })
}
test('Python basic has 158 exercises, correct prerequisites, and behaviorally checked answers',()=>{
 expect(tracks).toHaveLength(17)
 expect(new Set(lessons.map(l=>l.id)).size).toBe(158)
 expect(tracks.map(t=>lessons.filter(l=>l.track===t.id).length)).toEqual([8,6,8,10,12,10,12,10,7,11,12,6,12,11,8,8,7])
 expect(practiceCatalog.find(c=>c.id==='python-basic')?.lessons).toHaveLength(158)
 expect(lessons.slice(0,8).every(l=>l.track==='intro')).toBe(true)
 expect(lessons.find(l=>l.id==='py-basic-dicts-04')?.track).toBe('comprehensions')
 expect(lessons.find(l=>l.id==='py-basic-print-variables-07')?.track).toBe('tuple-set')
 expect(lessons.find(l=>l.id==='py-basic-input-output-07')?.track).toBe('mixed')
 const checked=spawnSync('python3',['scripts/check-python-basic.py'],{encoding:'utf8'})
 expect(checked.stderr).toBe('');expect(checked.status).toBe(0)
 expect(explainBasicPythonError("NameError: name 'total' is not defined")).toContain('biến “total”')
 expect(explainBasicPythonError('IndentationError: expected an indented block')).toContain('thụt lề')
})
for(const width of [1440,390])test(`Python beginner problem, explanations and progressive hints at ${width}px`,async({page})=>{
 await setup(page);await page.setViewportSize({width,height:950});await page.goto('/practice/python')
 await expect(page.locator('.lesson-panel h1')).toHaveText('Chạy dòng Python đầu tiên')
 await expect(page.getByRole('heading',{name:'1. Đề bài và yêu cầu',exact:true})).toBeVisible()
 await expect(page.locator('.python-beginner-guide').filter({visible:true})).toHaveCount(0)
 await page.getByRole('tab',{name:'Hướng dẫn',exact:true}).click()
 await expect(page.locator('.python-beginner-guide')).toContainText('print(...)')
 await page.getByRole('button',{name:'Xem gợi ý từng bước',exact:true}).click();await expect(page.locator('.python-beginner-hints li')).toHaveCount(1)
 await page.getByRole('button',{name:'Gợi ý tiếp theo',exact:true}).click();await expect(page.locator('.python-beginner-hints li')).toHaveCount(2)
 await page.getByRole('tab',{name:'Đề bài',exact:true}).click()
 if(width>850)await page.getByRole('button',{name:'Danh sách bài',exact:true}).click()
 const groups=page.locator(width>850?'.track-link':'.track-tabs button');await expect(groups).toHaveCount(17)
 await groups.last().click();await expect(page.locator('.lesson-panel h1')).toHaveText('Đếm tần suất từ')
 await expect(page.locator('.lesson-count')).toContainText('158')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.goto('/practice/python?lesson=py-basic-intro-07');await page.getByRole('tab',{name:'Hướng dẫn',exact:true}).click();await expect(page.locator('.python-beginner-guide')).toContainText('None nghĩa là chưa có giá trị')
 await page.screenshot({path:`/tmp/python-beginner-${width}.png`,fullPage:true})
})
test('real browser Python rejects a hardcoded result, accepts an algorithm and explains errors',async({page})=>{
 test.setTimeout(120000);await setup(page)
 const writes:{course:string;lesson:string;completed:boolean}[]=[]
 await page.route('**/api/learning/progress',r=>{if(r.request().method()==='PUT')writes.push(r.request().postDataJSON());return r.fulfill({json:{progress:[]}})})
 await page.goto('/practice/python?lesson=py-basic-operators-01')
 const editor=page.getByRole('textbox',{name:'Mã Python',exact:true})
 async function put(code:string){await editor.click();await editor.press('ControlOrMeta+A');await page.keyboard.insertText(code)}
 await put('result = 10\nprint(result)');await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(page.locator('.python-basic-check-help')).toBeVisible({timeout:90000});await expect(page.locator('.success-banner')).toHaveCount(0)
 expect(writes.some(w=>w.completed)).toBe(false)
 await put('result = a + b\nprint(result)');await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click()
 await expect(page.locator('.success-banner')).toBeVisible();await expect.poll(()=>writes.some(w=>w.course==='practice/python'&&w.lesson==='py-basic-operators-01'&&w.completed)).toBe(true)
 await put('print(missing_total)');await page.getByRole('button',{name:/^Chạy thử/}).click()
 await expect(page.locator('.python-beginner-error')).toContainText('Python chưa biết')
 await page.goto('/practice/python?lesson=py-basic-input-output-05');await expect(page.locator('.python-simulated-input')).toBeVisible()
 await expect(editor).not.toContainText('lambda');await put(lessons.find(l=>l.id==='py-basic-input-output-05')!.answer)
 await page.getByRole('button',{name:'Kiểm tra bài',exact:true}).click();await expect(page.locator('.success-banner')).toBeVisible()
})
test('all 158 reference answers pass the same grader in browser Python',async({page})=>{
 test.setTimeout(180000);await setup(page);await page.goto('/practice/python')
 await page.getByRole('button',{name:/^Chạy thử/}).click()
 await expect(page.locator('.runtime-status')).toContainText('Python đã sẵn sàng',{timeout:90000})
 const failures=await page.evaluate(async()=>{
  const url='/src/lessons.ts',graderUrl='/src/pythonBasicGrader.py?raw'
  const {lessons}=await import(/* @vite-ignore */url),{default:grader}=await import(/* @vite-ignore */graderUrl)
  const runtime=(window as unknown as {__testPython?:{runPythonAsync:(code:string)=>Promise<unknown>}}).__testPython??await window.loadPyodide!({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'})
  await runtime.runPythonAsync(grader)
  const failures:string[]=[]
  for(const lesson of lessons){
   const config={tests:lesson.tests,inputSetup:lesson.inputSetup,inputBindings:lesson.inputBindings,stdin:lesson.stdin,fixtures:lesson.fixtures,requiredSyntax:lesson.requiredSyntax}
   const actual=await runtime.runPythonAsync(`__import__('json').dumps(__basic_grade(${JSON.stringify(lesson.answer)}, __import__('json').loads(${JSON.stringify(JSON.stringify(config))})))`)
   const results=JSON.parse(String(actual)) as {passed:boolean;error?:string}[]
   if(results.some(r=>!r.passed))failures.push(lesson.id+': '+JSON.stringify(results.filter(r=>!r.passed)))
  }
  return failures
 })
 expect(failures).toEqual([])
})
test('an existing draft and completion resume using the original lesson ID',async({page})=>{
 const old=lessons.find(l=>l.id==='py-basic-print-variables-07')!
 await setup(page,[{course:'practice/python',lesson:old.id,code:old.answer,completed:true,updatedAt:1}]);await page.goto('/practice/python')
 await expect(page.locator('.lesson-panel h1')).toHaveText(old.title)
 await expect(page.getByRole('textbox',{name:'Mã Python',exact:true})).toContainText('a, b = b, a')
 await expect(page.locator('.sidebar-heading')).toContainText('1/158')
})
