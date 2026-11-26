import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),a=await browser.newContext(),b=await browser.newContext(),page=await a.newPage(),peer=await b.newPage(),errors=[]
for(const p of[page,peer])p.on('pageerror',e=>errors.push(e.message))
try{
 await page.goto(origin+'/pet-room');await page.locator('.pet-room-connection.is-online').waitFor()
 await peer.goto(origin+'/pet-room');await peer.locator('.pet-room-connection.is-online').waitFor()
 assert.equal(await page.locator('.pet-room-play #pet-room-chat-input').count(),1)
 assert.equal(await page.locator('.pet-room-social input').count(),0)
 const input=page.locator('#pet-room-chat-input'),me=page.locator('.pet-room-player.is-you')
 await input.focus();const before=await me.evaluate(e=>[e.style.left,e.style.top])
 await page.keyboard.type('wasd');await page.keyboard.press('ArrowLeft');await page.waitForTimeout(350)
 assert.deepEqual(await me.evaluate(e=>[e.style.left,e.style.top]),before,'typing must not move the pet')
 const text=`Nhắn ngay dưới sân ${Date.now()}`
 await input.fill(text);await page.keyboard.press('Enter')
 if(!await peer.locator('.pet-room-social').count())await peer.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();
 await peer.locator('.pet-room-messages').getByText(text,{exact:true}).waitFor()
 await page.locator('.pet-room-player.is-you .pet-room-speech').filter({hasText:text}).waitFor()
 assert.equal(await input.evaluate(e=>document.activeElement===e),true,'keep focus for continued typing')
 await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();await page.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click()
 assert.equal(await input.isVisible(),true,'collapsing history must keep composer available')
 await input.focus();await page.keyboard.press('Escape');assert.equal(await page.locator('.pet-room-board').evaluate(e=>document.activeElement===e),true)
 await page.setViewportSize({width:390,height:844});await input.scrollIntoViewIfNeeded();const scroll=await page.evaluate(()=>scrollY)
 const reply=`Tin mới không kéo trang xuống ${Date.now()}`
 await peer.locator('#pet-room-chat-input').fill(reply);await peer.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 await page.locator('.pet-room-speech').filter({hasText:reply}).waitFor()
 assert.equal(await page.evaluate(()=>scrollY),scroll,'incoming chat must not scroll the page to history')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS: composer under field, Enter sends and retains focus, typing does not move pet, Escape returns to field, collapsed history retains input, incoming chat does not scroll mobile page.')
}finally{await browser.close()}
