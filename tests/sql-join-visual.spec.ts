import { mockEnrolledLearner } from './enrolled-fixture'
import { test, expect } from '@playwright/test'

test.beforeEach(async({page})=>mockEnrolledLearner(page))

test('all four JOIN simulations match SQLite results',async({page})=>{
  await page.goto('/theory/sql?lesson=join')
  const actual=await page.evaluate(async()=>{
    const paths=['/src/joinModel.ts','/src/theoryDatasets.ts','/src/sqlRuntime.ts']
    const model=await import(/* @vite-ignore */ paths[0]),{theoryTables}=await import(/* @vite-ignore */ paths[1]),{executeSqlExample}=await import(/* @vite-ignore */ paths[2])
    const results=[]
    for(const kind of ['INNER','LEFT','RIGHT','FULL']){
      const rows=model.buildJoinRows(kind).map((r:{aId:number|null;product:string|null;bId:number|null;price:number|null})=>[r.aId,r.product,r.bId,r.price])
      const executed=await executeSqlExample(model.joinQuery(kind),theoryTables('join'))
      results.push({kind,expected:rows.map(JSON.stringify).sort(),actual:executed[0].values.map(JSON.stringify).sort()})
    }
    return results
  })
  for(const result of actual) expect(result.actual,result.kind).toEqual(result.expected)
})
for(const width of [1440,390]) test(`JOIN restores diagrams, row animation and synchronized code at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height:1000})
  await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:{id:'learner',name:'An',email:'an@example.test',role:'guest'}}}))
  await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
  await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[{course:'theory/sql',status:'approved',enrolledAt:1}]}}))
  await page.route('**/api/auth/access',r=>r.fulfill({json:{allowed:true}}))
  await page.goto('/theory/sql?lesson=join')
  const visual=page.getByRole('region',{name:'Mô phỏng JOIN tương tác'})
  await expect(visual).toBeVisible()
  await expect(page.locator('#knowledge-demo')).toHaveCount(1)
  await expect(page.getByRole('region',{name:'Minh họa SQL cơ bản trên dữ liệu'})).toHaveCount(0)
  await expect(visual.getByRole('img',{name:/LEFT JOIN/})).toBeVisible()
  await expect(visual.locator('.join-output tbody tr')).toHaveCount(5)
  await expect(page.locator('.theory-editor .cm-content')).toContainText('LEFT JOIN')
  await visual.getByRole('button',{name:'FULL JOIN',exact:true}).click()
  await expect(visual.locator('.join-output tbody tr')).toHaveCount(6)
  await expect(visual.locator('.null-cell')).toHaveCount(6)
  await expect(page.locator('.theory-editor .cm-content')).toContainText('FULL OUTER JOIN')
  await page.getByRole('button',{name:'Chạy thử',exact:true}).click()
  await expect(page.locator('.theory-result tbody tr')).toHaveCount(6)
  await visual.getByRole('button',{name:'Đặt lại mô phỏng JOIN'}).click()
  await expect(visual.locator('.join-output tbody tr')).toHaveCount(0)
  await visual.getByRole('button',{name:'Bước tiếp',exact:true}).click()
  await expect(visual.locator('.join-output tbody tr')).toHaveCount(1)
  await expect(visual.locator('.join-table-a .row-highlight')).toHaveCount(1)
  await expect(visual.locator('.demo-explanation')).toContainText('ID 1')
  await visual.getByRole('button',{name:'Phát mô phỏng',exact:true}).click()
  await expect(visual.locator('.join-output tbody tr')).toHaveCount(6,{timeout:12000})
  await expect(visual.getByRole('button',{name:'Tạm dừng',exact:true})).toHaveCount(0)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await visual.screenshot({path:`/tmp/sql-join-restored-${width}.png`})
  // The next lesson starts with INNER, not the FULL selected in the LEFT lesson.
  await page.getByRole('button',{name:/Bài tiếp theo/}).click()
  await expect(page.locator('h1')).toHaveText('INNER JOIN: chỉ giữ dòng ghép được')
  await expect(visual.getByRole('button',{name:'INNER JOIN',exact:true})).toHaveAttribute('aria-pressed','true')
  await expect(visual.locator('.join-output tbody tr')).toHaveCount(3)
  await expect(page.locator('.theory-editor .cm-content')).toContainText('INNER JOIN')
})
