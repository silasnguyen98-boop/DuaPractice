// Synthetic preview only; does not purchase or mutate a user's collection.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4192',required='Bạn phải sở hữu 1 pet cute mới được vào khu vực này.'
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[]
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
try{
 await page.goto(origin+'/__preview/shop?as=no-pet')
 const card=page.locator('.shop-grid .shop-item-blind-box');await card.waitFor()
 assert.equal(await page.locator('.shop-blind-box-entry').count(),0,'Blind Box is a grid card, not a separate banner')
 assert.equal(await card.locator('h2').textContent(),'Blind Box - Dứa & Friend')
 const count=await page.locator('.shop-grid .shop-card').count();assert.equal(parseInt(await page.locator('.shop-shelf-title>span').textContent()),count,'shelf total includes Blind Box')
 await card.scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/dua-shop-blind-box-card.png'})
 await page.getByRole('link',{name:'Vào Dứa Café',exact:true}).click()
 const gate=page.getByRole('dialog',{name:'Hẹn bạn và bé ở Dứa Café'});await gate.waitFor();await gate.getByText(required,{exact:true}).waitFor()
 assert.equal(new URL(page.url()).pathname,'/shop','no-pet navigation stays on current page')
 await page.screenshot({path:'/tmp/dua-cafe-pet-required.png'})
 await gate.getByRole('link',{name:'Ghé Blind Box'}).click();await page.waitForURL('**/shop?tab=pet');await page.locator('.bb-world').waitFor()
 // Server access remains blocked even if the URL is opened directly.
 const response=await page.request.get(origin+'/api/pet-room');assert.equal(response.status(),409)
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-gate').getByText(required,{exact:true}).waitFor()
 assert.equal(await page.locator('.pet-room-board').count(),0)
 await page.setViewportSize({width:390,height:844});await page.getByRole('link',{name:'Vào Dứa Café',exact:true}).click();await page.getByRole('dialog').getByText(required,{exact:true}).waitFor()
 const size=await page.getByRole('dialog').evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight}});assert.ok(size.left>=0&&size.right<=size.width&&size.top>=0&&size.bottom<=size.height,'mobile gate fits viewport')
 await page.screenshot({path:'/tmp/dua-cafe-pet-required-mobile.png'});await page.keyboard.press('Escape')
 await page.goto(origin+'/shop');await card.waitFor();await card.scrollIntoViewIfNeeded();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile shop has no horizontal overflow');await page.screenshot({path:'/tmp/dua-shop-blind-box-card-mobile.png'})
 // Existing pet owners still enter with one click.
 await page.goto(origin+'/__preview/shop?as=dua');await page.locator('.shop-item-blind-box').waitFor();await page.waitForFunction(()=>document.querySelector('.companion-nav-button')?.getAttribute('title')?.includes('Đi cùng'))
 await page.getByRole('link',{name:'Vào Dứa Café',exact:true}).click();await page.waitForURL('**/pet-room');await page.locator('.pet-room-connection.is-online').waitFor()
 // A failed ownership lookup is retriable and never interpreted as permission.
 await page.route('**/api/shop',route=>route.fulfill({status:503,contentType:'application/json',body:'{"error":"test offline"}'}));await page.goto(origin+'/shop');await page.waitForTimeout(200)
 await page.getByRole('link',{name:'Vào Dứa Café',exact:true}).click();await page.getByRole('dialog',{name:'Chưa kiểm tra được thú'}).waitFor()
 await page.unroute('**/api/shop');await page.getByRole('dialog').getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByRole('dialog',{name:'Bé đã sẵn sàng đi café!'}).waitFor();await page.getByRole('dialog').getByRole('link',{name:'Vào Dứa Café'}).click();await page.locator('.pet-room-connection.is-online').waitFor()
 // The icon is also visible to a logged-out visitor.
 await page.route('**/api/auth/session',route=>route.fulfill({contentType:'application/json',body:'{"user":null,"configured":true}'}));await page.goto(origin+'/shop');await page.getByRole('link',{name:'Vào Dứa Café',exact:true}).click();await page.getByRole('dialog').getByText(required,{exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS: Blind Box grid card and count, visible no-pet/guest shortcut, exact ownership message, Blind Box link, server/direct URL protection, mobile gate, owner entry, retriable lookup error, no browser errors.')
}finally{await browser.close()}
