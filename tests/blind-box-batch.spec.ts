import {test,expect} from '@playwright/test'
for(const width of [320,390,820,1024,1440])test(`blind boxes support one or ten at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.emulateMedia({reducedMotion:'reduce'})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 const products=['fallen-box','data-squad-box'].map(id=>({id,kind:'pet',name:id,enabled:true,price:id==='fallen-box'?5000000:2000000}))
 let collection:{id:string;species:string;createdAt:number}[]=[],coins=100000000,requests=0
 await page.route('**/api/**',r=>r.fulfill({json:{}}))
 for(const [url,json] of Object.entries({'**/api/learning/courses':{courses:[]},'**/api/learning/enrollments':{enrollments:[]},'**/api/learning/progress':{progress:[]},'**/api/notifications?**':{items:[],unreadCount:0}}))await page.route(url,r=>r.fulfill({json}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{user:{id:'batch-user',name:'Bạn học',email:'batch@example.test',role:'student'},configured:true}}))
 await page.route('**/api/shop',r=>r.fulfill({json:{products,coins,collection,orders:[],companion:null}}))
 await page.route('**/api/shop/pet-bank',r=>r.fulfill({json:{pets:[],accounts:[],operations:[],coins,serverNow:Date.now(),totals:{principal:0,interest:0}}}))
 await page.route('**/api/shop/buy',r=>{
  const body=r.request().postDataJSON();requests++
  const price=products.find(product=>product.id===body.productId)?.price
  expect([1,10]).toContain(body.quantity);expect(body.expectedPrice).toBe(price);expect(body.requestId).toMatch(/^[a-z0-9_-]{16,80}$/i)
  const fallen=['fallen-king','fallen-time','fallen-knowledge','fallen-fate','fallen-painter','fallen-angel','fallen-knight','fallen-heart']
  const pulls=Array.from({length:body.quantity},(_,i)=>({id:`${requests}-${i}`,species:body.productId==='data-squad-box'?'data-python':fallen[i%fallen.length],createdAt:Date.now()}))
  coins-=body.quantity*body.expectedPrice;collection=[...pulls,...collection]
  return r.fulfill({json:{products,coins,collection,orders:[],companion:null,pull:pulls[0],pulls,alreadyPurchased:false}})
 })
 await page.goto('/shop?tab=pet&series=fallen')
 await page.getByRole('button',{name:'Xé 10 túi',exact:true}).click()
 await page.getByRole('button',{name:'Xé 10 túi mù · 5.000.000 DUA',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Đón 10 người bạn nhỏ?'})
 await expect(dialog).toContainText('Số dư sau khi đổi: 5.000.000 DUA')
 await dialog.getByRole('button',{name:'Xé 10 túi mù ngay',exact:true}).click()
 await expect(page.locator('.bb-batch-results .bb-card')).toHaveCount(10)
 expect(requests).toBe(1)
 const popup=page.locator('.bb-batch-dialog')
 const size=await popup.evaluate(el=>({width:el.getBoundingClientRect().width,viewport:innerWidth,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}))
 expect(size.width).toBeGreaterThanOrEqual(Math.min(1300,size.viewport-28))
 expect(size.scrollWidth).toBeLessThanOrEqual(size.clientWidth)
 const dimensions=await popup.locator('.bb-batch-results > li').evaluateAll(items=>items.map(item=>{
  const art=item.querySelector('.bb-card-art')!.getBoundingClientRect()
  const card=item.querySelector('.bb-card')!.getBoundingClientRect()
  const action=item.querySelector('button')!.getBoundingClientRect()
  return {width:card.width,height:card.height,artTop:art.top-card.top,actionTop:action.top-card.top,row:card.top}
 }))
 for(const metric of ['width','height','artTop','actionTop'] as const){
  const values=dimensions.map(item=>item[metric])
  expect(Math.max(...values)-Math.min(...values),metric).toBeLessThanOrEqual(1)
 }
 const firstRow=dimensions.filter(item=>item.row===dimensions[0].row)
 expect(firstRow).toHaveLength(width>1100?5:width>870?4:width>650?3:2)
 await page.screenshot({path:`/tmp/dua-batch-production-candidate-${width}.png`})
 await page.getByRole('button',{name:'Cất vào bộ sưu tập',exact:true}).click()
 await page.getByRole('button',{name:'Biệt Đội Data',exact:true}).click()
 await page.getByRole('button',{name:'Xé 1 túi',exact:true}).click()
 await page.getByRole('button',{name:'Xé túi mù · 200.000 DUA',exact:true}).click()
 await page.getByRole('button',{name:'Xé túi mù ngay',exact:true}).click()
 await expect(page.locator('.bb-pet-reveal')).toBeVisible()
 expect(requests).toBe(2);expect(errors).toEqual([])
})
