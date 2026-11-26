import {test,expect} from '@playwright/test'
for(const preference of ['saved','system'])test(`dark mode only applies to self-study and practice (${preference})`,async({page})=>{
 await page.emulateMedia({colorScheme:'dark'})
 await page.addInitScript(saved=>{if(sessionStorage.getItem('theme-test-initialized'))return;sessionStorage.setItem('theme-test-initialized','true');if(saved)localStorage.setItem('dua-color-theme','dark');else localStorage.removeItem('dua-color-theme')},preference==='saved')
 await page.route('**/api/**',r=>r.fulfill({json:{configured:false,user:null,products:[],orders:[],coins:0,courses:[],enrollments:[],progress:[],entries:[],items:[],total:0,unread:0,unreadCount:0,contacts:[]}}))
 for(const path of ['/','/leaderboard','/missions','/garden','/shop','/profile']){
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-theme','light')
  await expect(page.getByRole('button',{name:'Chế độ tối',exact:true})).toHaveCount(0)
  expect(await page.locator('html').evaluate(el=>getComputedStyle(el).colorScheme)).toBe('light')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#f7f8f5')
 }
 for(const path of ['/theory','/practice']){
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await expect(page.getByRole('button',{name:'Chế độ tối',exact:true})).toHaveAttribute('aria-pressed','true')
 }
 await page.getByRole('button',{name:'Chế độ tối',exact:true}).click()
 await expect(page.locator('html')).toHaveAttribute('data-theme','light')
 await page.goto('/theory')
 await expect(page.locator('html')).toHaveAttribute('data-theme','light')
})
test('leaving and re-entering learning through navigation preserves its dark preference',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.route('**/api/**',r=>r.fulfill({json:{configured:false,user:null,products:[],orders:[],coins:0,courses:[],enrollments:[],progress:[],items:[],total:0,contacts:[]}}))
 await page.goto('/theory')
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
 await page.locator('a.navigation-brand').click()
 await expect(page.locator('html')).toHaveAttribute('data-theme','light')
 await page.locator('.section-switch a[href="/theory"]').first().click()
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
 expect(await page.evaluate(()=>localStorage.getItem('dua-color-theme'))).toBe('dark')
})
