import {completeCafeDrinkOrder} from './cafe-drink-test-helper.mjs'
// Synthetic preview only: three browser identities, no production writes.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4192'
const browser=await chromium.launch({headless:true}),contexts=await Promise.all([0,1,2].map(()=>browser.newContext({viewport:{width:1440,height:1000}}))),pages=await Promise.all(contexts.map(c=>c.newPage())),[a,b,c]=pages,errors=[]
for(const p of pages)p.on('pageerror',e=>errors.push(e.message))
async function sit(p,table,seat){await p.getByRole('button',{name:`Ngồi ghế ${seat} · Bàn ${table}`,exact:true}).click();await completeCafeDrinkOrder(p,table,seat);await p.locator('.cafe-channel strong').filter({hasText:`Bàn ${table}`}).waitFor()}
async function send(p,text){await p.locator('#pet-room-chat-input').fill(text);await p.keyboard.press('Enter')}
async function layout(p){await p.waitForTimeout(150);const d=await p.evaluate(()=>{const r=document.querySelector('.pet-room-composer').getBoundingClientRect();return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,bottom:r.bottom}});assert.ok(d.scrollWidth<=d.width,'no page horizontal overflow');assert.ok(d.scrollHeight<=d.height+2,`no page vertical overflow: ${JSON.stringify(d)}`);assert.ok(d.bottom<=d.height,'composer visible')}
try{
 // Exercise HTTP polling alongside normal SSE users.
 await c.route('**/api/pet-room/stream*',route=>route.abort())
 await Promise.all(pages.map(p=>p.goto(origin+'/pet-room')))
 await Promise.all(pages.map(p=>p.locator('.pet-room-connection.is-online').waitFor()))
 assert.equal(await a.locator('.cafe-seat').count(),24);assert.equal(await a.locator('.cafe-table').count(),4)
 await layout(a);await a.screenshot({path:'/tmp/dua-cafe-desktop.png'})
 await sit(a,'Tán Lá',1);await sit(b,'Tán Lá',2);await sit(c,'Nắng Mai',1)
 await a.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click()
 await b.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click()
 await c.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click()
 const secret=`Riêng bàn Tán Lá ${Date.now()}`;await send(a,secret)
 await b.locator('.pet-room-messages').getByText(secret,{exact:true}).waitFor()
 await c.waitForTimeout(2200)
 assert.equal(await c.getByText(secret,{exact:true}).count(),0,'other table receives no message or bubble')
 await a.screenshot({path:'/tmp/dua-cafe-table-chat.png'})
 await b.getByRole('button',{name:'Đứng dậy',exact:true}).click();await b.locator('.cafe-channel strong').filter({hasText:'Sảnh chung'}).waitFor()
 assert.equal(await b.getByText(secret,{exact:true}).count(),0,'standing clears table messages and bubbles')
 await a.getByRole('button',{name:'Đóng lịch sử',exact:true}).click()
 await a.setViewportSize({width:390,height:844});await layout(a)
 await a.screenshot({path:'/tmp/dua-cafe-mobile.png'})
 // Horizontal pan keeps all four tables reachable on a phone.
 await a.getByRole('button',{name:'Ngồi ghế 6 · Bàn Hoa Nhỏ',exact:true}).click()
 await a.locator('.cafe-channel strong').filter({hasText:'Bàn Hoa Nhỏ'}).waitFor()
 await a.locator('.cafe-stand').click();await a.locator('.cafe-channel strong').filter({hasText:'Sảnh chung'}).waitFor()
 const me=a.locator('.pet-room-player.is-you'),before=await me.evaluate(e=>parseFloat(e.style.left))
 await a.getByRole('button',{name:'Đi trái',exact:true}).click()
 await a.waitForFunction(before=>parseFloat(document.querySelector('.pet-room-player.is-you').style.left)<before-.2,before)
 await a.getByRole('button',{name:'Lịch sử trò chuyện',exact:true}).click();await layout(a)
 await a.screenshot({path:'/tmp/dua-cafe-mobile-chat.png'})
 await a.setViewportSize({width:320,height:680});await layout(a)
 assert.deepEqual(errors,[])
 console.log('PASS: 4 tables / 24 seats, SSE + polling, private table chat, clear channel on standing, mobile pan / seating / movement, 320px and 390px layout, no browser errors.')
}finally{await browser.close()}
