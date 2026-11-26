import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1440,height:1050}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 await page.goto(origin+'/shop?tab=pet');await page.locator('.bb-world').waitFor();assert.equal(await page.locator('.shop-card').count(),0);assert.equal(await page.locator('.shop-heading').count(),0);await page.getByRole('button',{name:'Về Tiệm Dứa',exact:true}).click();assert.equal(await page.locator('.bb-world').count(),0);await page.locator('.shop-item-blind-box h2').filter({hasText:'Blind Box - Dứa & Friend'}).waitFor();const motion=await page.locator('.shop-blind-box-buddy').evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).animationName));assert.ok(motion.every(name=>name.includes('shop-buddy-float')),'both preview pets gently float');await page.emulateMedia({reducedMotion:'reduce'});assert.ok((await page.locator('.shop-blind-box-buddy').evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).animationName))).every(name=>name==='none'),'reduced motion disables decorative movement');await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('.shop-item-blind-box').getByRole('button',{name:'Khám phá',exact:true}).click()
 await page.locator('.bb-card-button').first().waitFor();assert.equal(await page.locator('.bb-card-button').count(),8)
 assert.equal(await page.locator('.bb-card.is-secret.is-concealed').count(),1)
 await page.getByRole('button',{name:'Xem thẻ Mèo Dứa',exact:true}).click();await page.getByRole('button',{name:'Đóng xem thẻ'}).click()
 await page.getByRole('button',{name:'Hé lộ thẻ Secret',exact:true}).click();assert.equal(await page.locator('.bb-card.is-secret.is-concealed').count(),0)
 await page.locator('.bb-world').screenshot({path:'/tmp/blind-box-desktop.png'})
 const before=await page.evaluate(async()=>fetch('/api/shop').then(r=>r.json()));assert.equal(before.products.find(p=>p.id==='mystery-egg').price,2000000);await page.getByRole('button',{name:'Xé túi mù · 200.000 DUA',exact:true}).waitFor()
 for(let i=0;i<2;i++){
  await page.getByRole('button',{name:/Xé túi mù/}).click()
  await page.getByRole('button',{name:'Xé túi mù ngay',exact:true}).click()
  await page.locator('.bb-summon-opening').waitFor();await page.locator('.bb-pet-reveal').waitFor()
  await page.getByRole('button',{name:/Rủ bé đi học cùng/}).click()
 }
 const after=await page.evaluate(async()=>fetch('/api/shop').then(r=>r.json()))
 assert.equal(after.collection.length,before.collection.length+2)
 assert.equal(before.coins-after.coins,4000000)
 assert.equal(after.companion.cardId,after.collection[0].id)
 await page.reload();await page.locator('.bb-owned button').first().waitFor()
 await page.setViewportSize({width:390,height:844});await page.locator('.bb-world').screenshot({path:'/tmp/blind-box-mobile.png'})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 for(const route of ['/practice/sql','/theory/sql']){
  await page.goto(origin+route);await page.locator('.companion-nav-button').waitFor()
  assert.equal(await page.locator('.companion-layer').count(),0,'no reserved bottom row')
  assert.equal(await page.locator('.companion-nav-button').getAttribute('href'),'/pet-room')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[])
 console.log('PASS: 8 cards, Secret preview, repeated purchases, wallet, collection persistence, selected companion, mobile layout, compact header buddy on practice and theory. No browser errors.')
}finally{await browser.close()}
