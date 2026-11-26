// Visual QA on the fake-account preview. Purchases/care responses are mocked;
// no wallet, collection or production data is changed.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const origin=process.env.COMPANION_PREVIEW_ORIGIN||'http://localhost:4191'
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1440,height:1100},reducedMotion:'reduce'}),errors=[]
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
let snapshot
await page.route('**/api/shop',async route=>{const response=await route.fetch();const data=await response.json();snapshot={...data,companion:{...data.companion,species:'cat',name:'Mèo Dứa',resting:false,hidden:false}};await route.fulfill({response,json:snapshot})})
await page.route('**/api/shop/buy',route=>route.fulfill({json:{...snapshot,pull:{id:'art-preview-cat',species:'cat',createdAt:Date.now()}}}))
try{
 await page.goto(origin+'/shop?tab=pet');await page.locator('.bb-card-button').first().waitFor()
 await page.getByRole('button',{name:'Hé lộ thẻ Secret',exact:true}).click()
 assert.equal(await page.locator('.bb-lineup-grid .pet-art').count(),8)
 await page.locator('.bb-lineup-grid').scrollIntoViewIfNeeded();const hiddenHeader=await page.addStyleTag({content:'.app-navigation{visibility:hidden!important}'})
 await page.locator('.bb-lineup-grid').screenshot({path:'/tmp/dua-pets-vivid-lineup.png'});await hiddenHeader.evaluate(node=>node.remove())
 await page.locator('.companion-nav-button').screenshot({path:'/tmp/dua-pets-vivid-nav.png'})
 await page.getByRole('button',{name:/^Xé túi mù ·/}).click();await page.getByRole('button',{name:'Xé túi mù ngay',exact:true}).click();await page.locator('.bb-pet-reveal').waitFor()
 const art=page.locator('.bb-pet-reveal>.pet-art');assert.equal(await art.getAttribute('data-species'),'cat')
 // Check actual screen separation rather than relying on the SVG source values.
 const spacing=await art.evaluate(svg=>{const face=svg.querySelector('.pet-mouth').getBoundingClientRect(),gift=svg.querySelector('.pet-pineapple').getBoundingClientRect();return gift.top-face.bottom})
 assert.ok(spacing>12,'the pineapple crown is visibly separated from the mouth')
 await page.locator('.bb-pet-reveal').screenshot({path:'/tmp/dua-pets-vivid-cat-reveal.png'})
 await page.getByRole('dialog',{name:'Mèo Dứa chào bạn!'}).screenshot({path:'/tmp/dua-pets-vivid-dialog.png'})
 await page.setViewportSize({width:390,height:844});await page.locator('.bb-pet-reveal').screenshot({path:'/tmp/dua-pets-vivid-cat-mobile.png'})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile layout does not overflow')
 await page.getByRole('button',{name:'Đóng túi mù',exact:true}).click()
 await page.getByRole('button',{name:'Xem thẻ Rồng Mầm',exact:true}).click();await page.locator('.bb-detail-dialog .pet-art[data-species=dragon]').waitFor();await page.locator('.bb-detail-dialog').screenshot({path:'/tmp/dua-pets-vivid-dragon-mobile.png'});await page.getByRole('button',{name:'Đóng xem thẻ',exact:true}).click()
 assert.deepEqual(errors,[])
 console.log('PASS: all 8 species, richer art across collection / reveal / navbar, visible mouth-to-pineapple spacing, mobile detail and reveal, no browser errors; no purchases made.')
}finally{await browser.close()}
