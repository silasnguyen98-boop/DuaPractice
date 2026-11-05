import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
async function setup(page:Page,role:string) {
 const entries=Array.from({length:10},(_,i)=>({rank:i+1,name:i===0?'Nguyễn Thị Minh Anh':`Người học ${i+1}`,points:1200-i*70,level:5,isCurrentUser:false}))
 await page.route('**/api/**',r=>r.fulfill({json:{}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{user:{id:'viewer',name:'Admin',email:'admin@example.test',role},configured:true}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:[]}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:[]}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[]}}))
 await page.route('**/api/learning/leaderboard?*',r=>r.fulfill({json:{entries,currentUser:null,total:120}}))
 await page.route('**/api/learning/wealth-leaderboard?*',r=>r.fulfill({json:{entries,currentUser:null,total:95}}))
}
test('admin exports PNG images in both formats and can switch boards',async({page})=>{
 await setup(page,'admin');await page.goto('/leaderboard')
 await expect(page.locator('.leaderboard-heading').getByRole('button',{name:'Xuất ảnh BXH'})).toBeVisible()
 await expect(page.getByRole('region',{name:'Vị trí của bạn',exact:true})).toHaveCount(0)
 await expect(page.getByText('Tài khoản admin không tham gia xếp hạng.',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Xuất ảnh BXH'}).click()
 const dialog=page.getByRole('dialog',{name:'Ảnh BXH đăng social'})
 await expect(dialog).toBeVisible()
 const download=dialog.getByRole('button',{name:'Tải ảnh PNG'})
 await expect(download).toBeEnabled()
 const background=await dialog.locator('canvas').evaluate(canvas=>Array.from((canvas as HTMLCanvasElement).getContext('2d')!.getImageData(40,40,1,1).data).slice(0,3))
 expect(background.every(channel=>channel>220)).toBe(true)
 for(const [format,width,height] of [['Bài đăng 4:5',1080,1350],['Story 9:16',1080,1920]] as const){
  await dialog.getByRole('button',{name:format}).click()
  await expect(download).toBeEnabled()
  const event=page.waitForEvent('download');await download.click();const file=await event
  expect(file.suggestedFilename()).toMatch(/duaedu-cham-hoc-week-.*\.png/)
  await file.saveAs(`/tmp/dua-social-${height}.png`)
  const path=await file.path();const png=readFileSync(path!)
  expect(png.subarray(1,4).toString()).toBe('PNG')
  expect(png.readUInt32BE(16)).toBe(width);expect(png.readUInt32BE(20)).toBe(height)
 }
 await dialog.getByRole('button',{name:'Đóng ảnh BXH'}).click()
 await page.getByRole('tab',{name:'Top Tài Phiệt',exact:true}).click()
 await page.getByRole('button',{name:'Xuất ảnh BXH'}).click()
 await expect(dialog.getByText(/Top 10 · Top Tài Phiệt/)).toBeVisible()
 await expect(download).toBeEnabled()
 await page.screenshot({path:'/tmp/dua-ranking-poster-preview.png',fullPage:true})
 await page.setViewportSize({width:390,height:844})
 expect(await dialog.evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(390)
})
test('ordinary accounts never see export controls',async({page})=>{
 for(const role of ['guest','plus','student']){
  await setup(page,role);await page.goto('/leaderboard')
  await expect(page.locator('.leaderboard-participants').first()).toBeVisible()
  await expect(page.getByRole('button',{name:'Xuất ảnh BXH'})).toHaveCount(0)
  await page.getByRole('tab',{name:'Top Tài Phiệt',exact:true}).click()
  await expect(page.locator('.wealth-honor-title')).toBeVisible()
  await expect(page.getByRole('button',{name:'Xuất ảnh BXH'})).toHaveCount(0)
 }
})
