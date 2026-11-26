// Use only the synthetic preview. Draws spend fake DUA in an in-memory database.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {universeMessageCatalog} from '../server/universe-messages.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4192'
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1440,height:1050},hasTouch:true,reducedMotion:'reduce'}),page=await context.newPage(),errors=[]
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
const state=()=>page.evaluate(()=>fetch('/api/shop',{cache:'no-store'}).then(r=>r.json()))
try{
 await page.goto(origin+'/shop');const item=page.locator('.shop-item-universe-message');await item.waitFor();await item.scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/dua-universe-shop.png'})
 await item.getByRole('button',{name:'Khám phá',exact:true}).click();await page.waitForURL('**/shop?tab=message');await page.getByRole('button',{name:'Rút một lá · 50.000 DUA',exact:true}).waitFor()
 await page.screenshot({path:'/tmp/dua-universe-deck.png'});const before=await state()
 // Lose the FIRST response after commit: daily limits must still allow a free receipt retry.
 let lostDraw
 await page.route('**/api/shop/buy',async route=>{const r=await route.fetch();lostDraw=(await r.json()).messageDraw;await route.abort('failed')})
 await page.getByRole('button',{name:'Rút một lá · 50.000 DUA',exact:true}).click();await page.getByRole('button',{name:'Xác nhận rút lá',exact:true}).click();await page.getByRole('button',{name:'Thử lại cùng lượt rút',exact:true}).waitFor()
 assert.ok(lostDraw?.id);const committed=await state();assert.equal(committed.coins,before.coins-500000)
 await page.unroute('**/api/shop/buy');await page.reload();await page.getByRole('button',{name:'Tiếp tục lượt rút',exact:true}).click();await page.getByRole('button',{name:'Thử lại cùng lượt rút',exact:true}).click();await page.getByRole('button',{name:'Lật lá bài',exact:true}).click()
 let after=await state();assert.equal(after.coins,committed.coins,'lost-response retry is not charged again');assert.equal(after.universeMessages.length,committed.universeMessages.length);assert.equal(after.universeMessageStatus.total,366);assert.equal(after.universeMessageStatus.collected,1);assert.equal(after.universeMessageStatus.canDraw,true)
 await page.getByRole('link',{name:`${formatDua(after.coins)} DUA Coins. Mở cửa hàng`,exact:true}).waitFor();await page.getByRole('article',{name:lostDraw.title,exact:true}).getByText(lostDraw.body,{exact:true}).waitFor()
 assert.equal(await page.getByRole('button',{name:/Rút thêm một lá/}).count(),0)
 await page.getByRole('dialog').screenshot({path:'/tmp/dua-universe-message.png'})
 for(let i=0;i<2;i++){
  await page.getByRole('button',{name:/^Rút lá tiếp theo/}).click();await page.getByRole('button',{name:'Xác nhận rút lá',exact:true}).click();await page.getByRole('button',{name:'Lật lá bài',exact:true}).click()
 }
 after=await state();assert.equal(after.universeMessages.length,3);assert.equal(new Set(after.universeMessages.map(c=>c.cardId)).size,3);assert.equal(after.universeMessageStatus.remainingToday,0);assert.equal(after.coins,before.coins-1500000)
 const rejected=await page.evaluate(async()=>{const r=await fetch('/api/shop/buy',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:'universe-message',expectedPrice:500000,requestId:'browser-daily-limit-bypass'})});return {status:r.status,data:await r.json()}})
 assert.equal(rejected.status,429);assert.equal((await state()).coins,after.coins,'daily rejection does not debit')
 await page.setViewportSize({width:390,height:844});await page.getByRole('dialog').screenshot({path:'/tmp/dua-universe-message-mobile.png'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.getByRole('button',{name:'Giữ lời nhắn này',exact:true}).click();await page.reload();await page.locator('.cosmic-history-card').first().waitFor();assert.equal(await page.locator('.cosmic-history-card').count(),after.universeMessages.length)
 assert.ok(await page.getByRole('button',{name:'Hẹn bạn ngày mai',exact:true}).isDisabled());await page.locator('.cosmic-history-card').first().click();await page.locator('.cosmic-card-front[aria-hidden=false]').waitFor();assert.equal((await state()).coins,after.coins,'reading is free');await page.getByRole('button',{name:'Đóng lá bài',exact:true}).click()
 await page.getByRole('button',{name:'Về Tiệm Dứa',exact:true}).click();await page.getByRole('button',{name:/^Đồ của tôi/}).click();await page.locator('.shop-item-universe-message').getByRole('button',{name:'Đọc lá của tôi'}).waitFor()
 await page.setViewportSize({width:320,height:680});assert.equal(await page.locator('.shop-tabs').evaluate(e=>getComputedStyle(e).display),'grid','eight categories remain readable in two rows on phones');await page.screenshot({path:'/tmp/dua-universe-owned-mobile.png'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'shop categories fit 320px')
 const other=await browser.newPage();await other.goto(origin+'/shop?tab=message');await other.locator('.cosmic-world').waitFor();assert.equal((await other.evaluate(()=>fetch('/api/shop').then(r=>r.json()))).universeMessages.length,0,'another account sees none of the saved messages');await other.close()
 // Read-only UI fixture verifies the full 366-card shelf is not truncated at 60.
 const full=await context.newPage();await full.route('**/api/shop',async route=>{const response=await route.fetch(),snapshot=await response.json();await route.fulfill({response,json:{...snapshot,universeMessages:universeMessageCatalog.map((card,i)=>({...card,cardId:card.id,id:`fixture-${i}`,price:500000,createdAt:Date.now()-i*86400000})),universeMessageStatus:{total:366,collected:366,remaining:0,completed:true,drawnToday:true,drawsToday:3,dailyLimit:3,remainingToday:0,canDraw:false,nextDrawAt:null,serverNow:Date.now()}}})})
 await full.goto(origin+'/shop?tab=message');await full.getByRole('button',{name:'Đã nhận đủ 366 thông điệp',exact:true}).waitFor();assert.ok(await full.getByRole('button',{name:'Đã nhận đủ 366 thông điệp',exact:true}).isDisabled());await full.getByRole('button',{name:'Xem thêm lá đã rút',exact:true}).click();assert.equal(await full.locator('.cosmic-history-card').count(),366);await full.close()
 assert.deepEqual(errors,[])
 console.log('PASS: shop product, confirmed 50,000-DUA purchase, three-per-day limit, 366-card completion, flip reveal, free history / reload / owned shelf, safe replay after a lost response and page reload, private history, 390/320px layout, no browser errors.')
}finally{await browser.close()}
