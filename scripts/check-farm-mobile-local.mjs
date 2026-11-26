import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
import {readFileSync} from 'node:fs'
const verify=Boolean(process.env.MOBILE_FIX_CSS||process.env.MOBILE_DEPLOYED)
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const garden={water:123,fertilizer:56,coins:28415335,seeds:{daisy:3},plots:Array(12).fill(null),pets:[],animals:{},decorations:[],unlocks:[],harvested:0,history:[],version:1,welcomeGift:'cow',activeGarden:'meadow',missions:[]}
await page.route('**/api/**',r=>{
 const path=new URL(r.request().url()).pathname
 let value={ok:true,items:[],total:0,unreadCount:0,notifications:[],progress:[],courses:[],enrollments:[],badges:[],products:[],orders:[],coins:garden.coins,companion:{name:'Mèo Dứa',species:'cat',careDays:3,lastCareDay:null,hidden:false,resting:false,createdAt:Date.now(),cardId:'fixture-pet'},frame:null,collection:[],universeMessages:[]}
 if(path==='/api/auth/session')value={configured:true,user:{id:'mobile-layout-fixture',name:'Nguyễn Minh Anh',email:'mobile@example.test',role:'plus'}}
 if(path==='/api/learning/garden')value={garden}
 if(path.endsWith('/stream'))return r.fulfill({contentType:'text/event-stream',body:': fixture\n\n'})
 return r.fulfill({json:value})
})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
await page.goto('https://duaedu.net/garden');await page.locator('.garden-explore-shell').waitFor();await page.waitForTimeout(1500)
if(process.env.MOBILE_FIX_CSS)await page.addStyleTag({content:readFileSync(process.env.MOBILE_FIX_CSS,'utf8')})
if(process.env.MOBILE_PLAY_JS){await page.addScriptTag({content:readFileSync(process.env.MOBILE_PLAY_JS,'utf8'),type:'module'});await page.waitForTimeout(300)}
const measure=()=>page.evaluate(()=>{
 const selectors=['.app-navigation','.navigation-primary','.navigation-account-actions','.navigation-mobile-tools','.section-switch','.garden-explore-shell','.garden-play-hud','.garden-player-card','.garden-play-resources','.garden-current-world','.garden-travel-dock','.garden-explore-controls','.garden-tools-toggle']
 return {viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],items:selectors.map(s=>{const e=document.querySelector(s);if(!e)return {s,missing:true};const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {s,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),display:c.display,position:c.position}})}
})
for(const [width,height] of [[320,568],[390,844],[430,932],[768,844],[844,390],[1440,1000]]){
 await page.setViewportSize({width,height});await page.waitForTimeout(150)
 console.log(JSON.stringify(await measure()));if(verify){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal page overflow');const dock=await page.locator('.garden-travel-dock').boundingBox();assert.ok(dock.y+dock.height<=height+1,'travel dock stays in viewport');for(const el of await page.locator('.garden-play-hud button,.garden-tools-toggle,.garden-travel-dock .garden-travel-item').all()){const b=await el.boundingBox();if(!b)continue;assert.ok(b.x>=0&&b.x+b.width<=width+1,'farm controls fit viewport');}}await page.screenshot({path:`/tmp/farm-mobile-${process.env.MOBILE_FIX_CSS?'after':'before'}-${width}.png`})
 if(width===390){const before=await page.locator('.garden-explore-shell').boundingBox();await page.locator('.class-mobile-menu-toggle').click();if(verify){const after=await page.locator('.garden-explore-shell').boundingBox();assert.ok(Math.abs(before.y-after.y)<1,'opening menu keeps farm origin');assert.ok(await page.locator('.section-switch a').first().evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),'menu links above farm HUD');}await page.screenshot({path:`/tmp/farm-menu-${process.env.MOBILE_FIX_CSS?'after':'before'}.png`});console.log('MENU',JSON.stringify(await measure()));await page.keyboard.press('Escape')}
}
if(verify){
 await page.setViewportSize({width:390,height:844});
 await page.locator('.garden-tools-toggle').click();await page.locator('#garden-tools-panel').waitFor({state:'visible'});let rect=await page.locator('#garden-tools-panel').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=390&&rect.y>=61&&rect.y+rect.height<=844,'tool panel fits');await page.screenshot({path:'/tmp/farm-tools-after.png'});await page.getByRole('button',{name:'Thu gọn dụng cụ',exact:true}).click();
 await page.locator('.garden-play-menu button').first().click();await page.getByRole('dialog').waitFor();rect=await page.getByRole('dialog').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=390&&rect.y>=0&&rect.y+rect.height<=844,'inventory dialog fits');await page.keyboard.press('Escape');
 await page.goto('https://duaedu.net/practice');await page.locator('.class-mobile-menu-toggle').waitFor();if(process.env.MOBILE_FIX_CSS)await page.addStyleTag({content:readFileSync(process.env.MOBILE_FIX_CSS,'utf8')});await page.locator('.class-mobile-menu-toggle').click();assert.ok(await page.locator('.navigation-mobile-tools').isVisible(),'menu works outside farm');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'/tmp/navbar-practice-after.png'});
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:null}}));await page.goto('https://duaedu.net/practice');await page.locator('.auth-nav-login').waitFor();if(process.env.MOBILE_FIX_CSS)await page.addStyleTag({content:readFileSync(process.env.MOBILE_FIX_CSS,'utf8')});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.locator('.class-mobile-menu-toggle').click();assert.ok(await page.locator('.navigation-mobile-tools').isVisible());await page.screenshot({path:'/tmp/navbar-guest-after.png'});await page.keyboard.press('Escape');assert.equal(await page.locator('.class-mobile-menu-toggle').getAttribute('aria-expanded'),'false');
 assert.deepEqual(errors,[]);console.log('PASS: portrait/landscape/desktop, viewport bounds, menu overlay, tools, inventory, practice navbar; fixture API only')
}
console.log('ERRORS',errors);await browser.close()
