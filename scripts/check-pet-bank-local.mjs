// Synthetic preview only: fake DUA and its account-scoped bank-time advance route.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {formatDua} from '../src/duaCurrency.mjs'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4192',browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1440,height:1100},hasTouch:true,reducedMotion:'reduce'}),page=await context.newPage(),errors=[]
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
const bank=()=>page.evaluate(()=>fetch('/api/shop/pet-bank',{cache:'no-store'}).then(r=>r.json()))
async function captureBank(path){const style=await page.addStyleTag({content:'.app-navigation{visibility:hidden!important}'});await page.locator('.pet-bank').screenshot({path});await style.evaluate(node=>node.remove())}
async function ready(){await page.locator('.pet-bank-pet').first().waitFor()}
async function send(card,action,value){await card.getByRole('button',{name:action,exact:true}).click();if(value!==undefined)await page.locator('#pet-bank-amount').fill(value);await page.locator('.pet-bank-confirm').click();await page.getByRole('dialog',{name:/Nhờ bé giữ DUA|Đưa tiền gốc về ví|Nhận lãi bé đã giữ giúp/}).waitFor({state:'hidden'})}
try{
 await page.goto(origin+'/shop?tab=pet');await ready()
 // Buy two additional real preview pets. Every pull must appear independently.
 for(let i=0;i<2;i++)assert.equal((await page.request.post(origin+'/api/shop/buy',{headers:{origin},data:{productId:'mystery-egg',expectedPrice:2000000,requestId:`pet-bank-browser-box-${Date.now()}-${i}`}})).status(),200)
 await page.reload();await ready();let initial=await bank();assert.equal(initial.pets.length,3);assert.equal(await page.locator('.pet-bank-pet').count(),3)
 assert.equal(await page.locator('.companion-home').count(),0,'old large single-pet care stage removed');assert.equal(await page.locator('.bb-owned-grid').count(),0,'species-aggregated inventory removed')
 // Read-only fixture: demonstrate that three same-species IDs still render three cards.
 await page.route('**/api/shop/pet-bank',async route=>{if(route.request().method()!=='GET')return route.continue();const response=await route.fetch(),value=await response.json();await route.fulfill({response,json:{...value,pets:value.pets.map(p=>({...p,species:'cat',name:'Mèo Dứa'}))}})})
 await page.reload();await ready();assert.equal(await page.locator('.pet-bank-pet h4').filter({hasText:'Mèo Dứa'}).count(),3);await captureBank('/tmp/dua-pet-bank-duplicates.png');await page.unroute('**/api/shop/pet-bank')
 await page.reload();await ready();initial=await bank();const id=initial.pets[0].id,card=page.locator(`[data-pet-id="${id}"]`),before=initial.coins
 await send(card,'Gửi DUA','100.000');let current=await bank();assert.equal(current.coins,before-1000000);assert.equal(current.accounts.find(a=>a.cardId===id).principal,1000000)
 assert.equal(current.accounts.filter(a=>a.cardId!==id).reduce((n,a)=>n+a.principal,0),0,'other pet vaults are independent')
 // This route exists only in preview and advances this fake user's bank clock.
 assert.equal((await page.request.post(origin+'/__preview/pet-bank/advance?hours=24')).status(),200)
 await page.reload();await ready();current=await bank();assert.equal(current.accounts.find(a=>a.cardId===id).interest,600000)
 await card.getByRole('button',{name:'Nhận lãi',exact:true}).waitFor({state:'visible'});await captureBank('/tmp/dua-pet-bank-desktop.png')
 await send(card,'Nhận lãi');current=await bank();assert.equal(current.coins,before-1000000+600000);assert.equal(current.accounts.find(a=>a.cardId===id).principal,1000000)
 await send(card,'Rút gốc','40.000');current=await bank();assert.equal(current.coins,before-6000000+600000);assert.equal(current.accounts.find(a=>a.cardId===id).principal,6000000)
 // Lose a successful response, reload, then retry the exact transaction.
 await page.route('**/api/shop/pet-bank',async route=>{if(route.request().method()!=='POST')return route.continue();await route.fetch();await route.abort('failed')})
 await card.getByRole('button',{name:'Gửi DUA',exact:true}).click();await page.locator('#pet-bank-amount').fill('1.000');await page.locator('.pet-bank-confirm').click();await page.getByRole('button',{name:'Thử lại cùng giao dịch',exact:true}).waitFor();const committed=await bank();assert.equal(committed.accounts.find(a=>a.cardId===id).principal,610000)
 await page.unroute('**/api/shop/pet-bank');await page.reload();await ready();await page.getByRole('button',{name:'Tiếp tục giao dịch',exact:true}).click();await page.getByRole('button',{name:'Thử lại cùng giao dịch',exact:true}).click();await page.locator('.pet-bank-dialog').waitFor({state:'hidden'})
 current=await bank();assert.equal(current.coins,committed.coins);assert.equal(current.accounts.find(a=>a.cardId===id).principal,610000,'retry never deposits twice');await page.getByRole('link',{name:`${formatDua(current.coins)} DUA Coins. Mở cửa hàng`,exact:true}).waitFor()
 await page.request.post(origin+'/__preview/pet-bank/advance?hours=1');await page.reload();await ready();current=await bank();assert.equal(current.accounts.find(a=>a.cardId===id).interest,15250,'remaining principal and top-up accrue independently')
 await page.setViewportSize({width:390,height:844});await captureBank('/tmp/dua-pet-bank-mobile.png');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await card.getByRole('button',{name:'Nhận lãi',exact:true}).tap();await page.locator('.pet-bank-dialog').screenshot({path:'/tmp/dua-pet-bank-claim-mobile.png'});await page.getByRole('button',{name:'Đóng gửi rút DUA',exact:true}).tap()
 await card.getByRole('button',{name:'Chọn bé đi cùng',exact:true}).click();await page.waitForFunction(id=>document.querySelector(`[data-pet-id="${id}"]`).classList.contains('is-active'),id)
 await page.setViewportSize({width:320,height:680});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const other=await browser.newPage();await other.goto(origin+'/shop?tab=pet');await other.locator('.pet-bank-pet').waitFor();const privateState=await other.evaluate(()=>fetch('/api/shop/pet-bank').then(r=>r.json()));assert.equal(privateState.totals.principal,0);assert.equal(privateState.operations.length,0);assert.ok(!privateState.pets.some(p=>p.id===id));await other.close()
 assert.deepEqual(errors,[])
 console.log('PASS: each pull / duplicate shown separately; deposit, 24h simple interest, claim, partial withdrawal, lost-response replay after reload, independent top-up clocks, live wallet / pet selection, 390/320px UI and private vaults.')
}finally{await browser.close()}
