// Run against the actual HTTP/IP preview URL to catch secure-context-only APIs.
// Purchases below are intercepted in the browser; this check does not spend DUA.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN
if(!origin)throw Error('Set COMPANION_PREVIEW_ORIGIN to the HTTP preview URL.')
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:390,height:844}}),errors=[]
page.on('pageerror',error=>errors.push(error.message))
try{
 await page.goto(origin+'/shop?tab=pet');await page.locator('.bb-card-button').first().waitFor()
 assert.equal(await page.evaluate(()=>isSecureContext),false,'Use the HTTP/IP preview, not localhost or HTTPS.')
 const data=await page.evaluate(()=>fetch('/api/shop').then(r=>r.json()))
 let requests=0
 await page.route('**/api/shop/buy',async route=>{
  const body=route.request().postDataJSON();assert.match(body.requestId,/^[a-f0-9]{32}$/);requests++
  const pull={id:'http-regression-preview',species:'cat',price:body.expectedPrice,createdAt:Date.now()}
  await route.fulfill({json:{...data,pull,collection:[pull,...data.collection]}})
 })
 await page.getByRole('button',{name:/Xé túi mù ·/}).click()
 await page.getByRole('button',{name:'Xé túi mù ngay',exact:true}).click()
 await page.locator('.bb-summon-opening').waitFor();await page.locator('.bb-pet-reveal').waitFor()
 assert.equal(requests,1);assert.deepEqual(errors,[])
 await page.getByRole('button',{name:'Cất vào bộ sưu tập',exact:true}).click()
 await page.getByRole('button',{name:/Xé túi mù ·/}).click()
 await page.getByRole('button',{name:'Xé túi mù ngay',exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS: HTTP/IP purchase dialog, secure request ID without randomUUID, automatic reveal, reopen, no browser errors. Purchase was mocked; wallet unchanged.')
}finally{await browser.close()}
