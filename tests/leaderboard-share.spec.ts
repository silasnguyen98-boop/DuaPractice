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
 await page.getByRole('button',{name:'Xuất ảnh BXH'}).click()
 const dialog=page.getByRole('dialog',{name:'Ảnh BXH đăng social'})
 await expect(dialog).toBeVisible()
 const download=dialog.getByRole('button',{name:'Tải ảnh PNG'})
 await expect(download).toBeEnabled()
 await expect(dialog.locator('[data-species="data-trophy"]')).toHaveCount(1)
 const background=await dialog.locator('canvas').evaluate(canvas=>Array.from((canvas as HTMLCanvasElement).getContext('2d')!.getImageData(40,40,1,1).data).slice(0,3))
 expect(background.every(channel=>channel>220)).toBe(true)
 for(const [format,width,height] of [['Bài đăng 4:5',1080,1350],['Story 9:16',1080,1920]] as const){
  await dialog.getByRole('button',{name:format}).click()
  await expect(dialog.locator('canvas')).toHaveAttribute('height',String(height))
  await expect(download).toBeEnabled()
  const hasMascot=await dialog.locator('canvas').evaluate((canvas,top)=>{
   const pixels=(canvas as HTMLCanvasElement).getContext('2d')!.getImageData(801,top,120,110).data
   let facePixels=0
   for(let i=0;i<pixels.length;i+=4)if(pixels[i]>235&&pixels[i+1]>175&&pixels[i+2]<165)facePixels++
   return facePixels>1000
  },height===1350?130:240)
  expect(hasMascot).toBe(true)
  const event=page.waitForEvent('download');await download.click();const file=await event
  expect(file.suggestedFilename()).toMatch(/duaedu-cham-hoc-week-.*\.png/)
  await file.saveAs(`/tmp/dua-social-${height}.png`)
  const path=await file.path();const png=readFileSync(path!)
  expect(png.subarray(1,4).toString()).toBe('PNG')
  expect(png.readUInt32BE(16)).toBe(width);expect(png.readUInt32BE(20)).toBe(height)
 }
 await dialog.getByRole('button',{name:'Đóng ảnh BXH'}).click()
 await page.getByRole('button',{name:/^Tài phiệt/}).click()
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
  await expect(page.getByRole('region',{name:'BXH Học bá'}).getByText('120 người tham gia')).toBeVisible()
  await expect(page.getByRole('button',{name:'Xuất ảnh BXH'})).toHaveCount(0)
  await page.getByRole('button',{name:/^Tài phiệt/}).click()
  await expect(page.getByText('95 người tham gia',{exact:true})).toBeVisible()
  await expect(page.getByRole('button',{name:'Xuất ảnh BXH'})).toHaveCount(0)
 }
})
