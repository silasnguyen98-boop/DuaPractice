import {completeCafeDrinkOrder} from './cafe-drink-test-helper.mjs'
// Synthetic preview only: type immediately after sitting, then send by click/Enter.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191',table=process.env.CAFE_CHAT_TEST_TABLE||'Tán Lá',otherTable=table==='Hoa Nhỏ'?'Nắng Mai':'Hoa Nhỏ'
const browser=await chromium.launch({headless:true}),contexts=await Promise.all([0,1,2].map(()=>browser.newContext({viewport:{width:1440,height:1000}}))),pages=await Promise.all(contexts.map(c=>c.newPage())),[a,b,c]=pages,errors=[]
for(const p of pages){p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))}
async function sit(p,table,seat){await p.getByRole('button',{name:`Xem bàn ${table}`,exact:true}).click();await p.getByRole('button',{name:`Ngồi ghế ${seat} · Bàn ${table}`,exact:true}).click();await completeCafeDrinkOrder(p,table,seat);await p.waitForFunction(()=>document.activeElement?.id==='pet-room-chat-input');assert.ok(await p.locator('.pet-room-player.is-you.is-seated').count())}
try{
 await c.route('**/api/pet-room/stream*',r=>r.abort())
 await Promise.all(pages.map(p=>p.goto(origin+'/pet-room')));await Promise.all(pages.map(p=>p.locator('.pet-room-connection.is-online').waitFor()))
 await sit(a,table,1);await sit(b,table,2);await sit(c,otherTable,1)
 const text=`Chao ban, wasd WASD ${Date.now()}`
 await a.keyboard.type(text,{delay:20});await a.waitForTimeout(2200)
 assert.equal(await a.locator('#pet-room-chat-input').inputValue(),text,'typing movement keys stays in the draft across presence updates')
 assert.equal(await a.locator('.pet-room-player.is-you.is-seated').count(),1,'typing does not stand up')
 await a.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 await b.locator('.cafe-chat-preview').getByText(text,{exact:true}).waitFor();assert.equal(await a.locator('#pet-room-chat-input').inputValue(),'')
 await c.waitForTimeout(2200);assert.equal(await c.getByText(text,{exact:true}).count(),0,'other table sees no message')
 await a.screenshot({path:'/tmp/dua-cafe-chat-focus-desktop.png'})
 await a.setViewportSize({width:390,height:844});await sit(a,table,4)
 const mobile=`Xin chào từ ghế 4 ${Date.now()}`;await a.keyboard.type(mobile);await a.keyboard.press('Enter');await b.locator('.cafe-chat-preview').getByText(mobile,{exact:true}).waitFor()
 await a.screenshot({path:'/tmp/dua-cafe-chat-focus-mobile.png'})
 await a.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();await a.locator('.pet-room-messages').getByText(mobile,{exact:true}).waitFor()
 await a.getByRole('button',{name:'Đóng lịch sử',exact:true}).click();await a.getByRole('button',{name:'Đứng dậy',exact:true}).click();await a.locator('.cafe-channel strong').filter({hasText:'Sảnh chung'}).waitFor();assert.equal(await a.locator('.cafe-chat-preview').count(),0,'standing clears the table preview')
 assert.deepEqual(errors,[]);console.log('PASS: immediate typing after seating, WASD stays in chat, draft survives polling, click and Enter send, inline receipt, private table delivery, mobile seat 4, history and standing.')
}finally{await browser.close()}
