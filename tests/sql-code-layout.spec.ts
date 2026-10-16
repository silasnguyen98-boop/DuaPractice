import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
const topics=JSON.parse(readFileSync(new URL('../src/sqlAnalystAdvancedTopics.json',import.meta.url),'utf8')) as {id:string;example:string}[]
test('advanced SQL samples keep separate clauses and indented blocks',()=>{
 const dynamic=topics.find(t=>t.id==='sql-da-advanced-04-06')!.example
 expect(dynamic).toContain("N'\n    SELECT\n")
 expect(dynamic).toContain('\nEXEC sp_executesql\n    @sql,')
 const transaction=topics.find(t=>t.id==='sql-da-advanced-05-04')!.example
 expect(transaction).toContain('BEGIN TRY\n    BEGIN TRANSACTION;')
 expect(transaction).toContain('\nBEGIN CATCH\n    IF XACT_STATE() <> 0\n        ROLLBACK TRANSACTION;')
 for(const topic of topics)expect(Math.max(...topic.example.split('\n').map(line=>line.length))).toBeLessThanOrEqual(100)
})
for(const width of [1440,390])test(`dynamic SQL keeps its multiline layout and wraps visually at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:null}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.goto('/theory/sql-advanced?lesson=sql-da-advanced-04-06')
 const editor=page.locator('.theory-editor .cm-content')
 await expect(editor).toHaveClass(/cm-lineWrapping/)
 await expect(editor.locator('.cm-line')).not.toHaveCount(1)
 await expect(editor).toContainText('EXEC sp_executesql')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.locator('.theory-editor').screenshot({path:`/tmp/sql-code-layout-${width}.png`})
})
