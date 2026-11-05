import {test,expect} from '@playwright/test'
for(const role of ['guest','admin'])for(const width of [390,1440])test(`private rich chat ${role} at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844})
 const image=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP2kAAAAASUVORK5CYII=','base64')
 let sentImage:Buffer|null=null
 type Message={id:number;text:string;at:number;fromAdmin:number;pinned:number;reactions:{emoji:string;count:number}[];myReaction:string|null;replyTo?:{id:number;text:string;fromAdmin:number};attachment?:string}
 let messages:Message[]=[{id:1,text:'Chào bạn https://example.com/help',at:Date.now(),fromAdmin:1,pinned:0,reactions:[],myReaction:null}]
 await page.addInitScript(()=>{class Stream extends EventTarget{close(){}}Object.assign(window,{EventSource:Stream})})
 await page.route('**/api/**',route=>{
  const req=route.request(),path=new URL(req.url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:role==='admin'?'admin':'learner',role,name:'Bạn học',email:'test@example.test',image:null}}})
  if(path==='/api/inbox')return route.fulfill({json:{unread:1,contacts:[{id:'learner',name:'Nguyễn Minh Anh',preview:'Mình cần hỗ trợ bài SQL',at:Date.now(),unread:1}]}})
  if(path==='/api/inbox/learner/read')return route.fulfill({json:{ok:true}})
  if(path==='/api/inbox/learner/messages'){
   if(req.method()==='POST'){
    const body=req.postDataJSON(),replyTo=body.replyToId?messages.find(m=>m.id===body.replyToId):undefined
    const message:Message={id:messages.at(-1)!.id+1,text:body.text,at:Date.now(),fromAdmin:role==='admin'?1:0,pinned:0,reactions:[],myReaction:null,...(replyTo?{replyTo:{id:replyTo.id,text:replyTo.text,fromAdmin:replyTo.fromAdmin}}:{})}
    if(body.attachment){expect(body.attachment).toMatch(/^data:image\/webp;base64,/);sentImage=Buffer.from(body.attachment.split(',')[1],'base64');message.attachment=`/api/inbox/learner/messages/${message.id}/image`}
    messages.push(message);return route.fulfill({status:201,json:{message}})
   }
   return route.fulfill({json:{messages,pins:messages.filter(m=>m.pinned),hasMore:false}})
  }
  const match=/\/api\/inbox\/learner\/messages\/(\d+)(?:\/(reaction|pin|image))?$/.exec(path)
  if(match){
   const message=messages.find(m=>m.id===Number(match[1]))!
   if(match[2]==='image')return route.fulfill({contentType:sentImage?'image/webp':'image/png',body:sentImage??image})
   if(req.method()==='DELETE'){messages=messages.filter(m=>m.id!==message.id);return route.fulfill({json:{ok:true}})}
   const body=req.postDataJSON()
   if(match[2]==='reaction'){message.myReaction=body.emoji;message.reactions=body.emoji?[{emoji:body.emoji,count:1}]:[]}
   if(match[2]==='pin')message.pinned=body.pinned?1:0
   return route.fulfill({json:{message}})
  }
  return route.fulfill({json:{products:[],orders:[],coins:0,notifications:[],badges:[],enrollments:[],courses:[],events:[],users:[],resources:[],stats:{}}})
 })
 await page.goto(role==='admin'?'/admin':'/shop')
 await page.getByRole('button',{name:'Mở chat Thế giới',exact:true}).click()
 await page.getByRole('tab',{name:/Tin nhắn riêng/}).click()
 if(role==='admin'){
  await expect(page.getByText('Mình cần hỗ trợ bài SQL',{exact:true})).toBeVisible()
  await page.screenshot({path:`/tmp/inbox-admin-directory-${width}.png`})
  await page.getByRole('button',{name:/Nguyễn Minh Anh/}).click()
 }
 const panel=page.getByRole('region',{name:'Inbox riêng với admin'}),first=panel.locator('article[data-message-id="1"]')
 await expect(first.getByRole('link',{name:'https://example.com/help',exact:true})).toHaveAttribute('href','https://example.com/help')
 await first.getByRole('button',{name:/Thả cảm xúc cho/}).click()
 await first.getByRole('button',{name:'Thả Thích',exact:true}).click()
 await expect(first.getByRole('button',{name:'Thích: 1 người'})).toHaveAttribute('aria-pressed','true')
 await first.getByRole('button',{name:/^Trả lời/}).click()
 await expect(panel.getByText('Đang trả lời DUA Edu')).toBeVisible()
 await panel.getByRole('textbox',{name:'Nội dung tin nhắn'}).fill('Cảm ơn ')
 await panel.getByRole('button',{name:'Chọn biểu cảm',exact:true}).click()
 await panel.getByRole('button',{name:'Vẫy chào',exact:true}).click()
 await panel.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 await expect(panel.locator('article[data-message-id="2"] blockquote')).toContainText('Chào bạn')
 await expect(panel.locator('article[data-message-id="2"] .inbox-bubble>p')).toHaveText('Cảm ơn 👋')
 if(role==='admin'){
  await first.getByRole('button',{name:'Ghim tin nhắn',exact:true}).click()
  await panel.getByRole('button',{name:/Tin đã ghim/}).click()
  await expect(panel.locator('.inbox-pin')).toContainText('Chào bạn')
  const bytes=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=480;canvas.height=260;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#dcebd2';ctx.fillRect(0,0,480,260);ctx.fillStyle='#3b6448';ctx.font='24px sans-serif';ctx.fillText('DUA Edu · Hỗ trợ học viên',25,60);return canvas.toDataURL('image/png').split(',')[1]})
  await page.context().grantPermissions(['clipboard-read','clipboard-write'])
  await page.evaluate(async base64=>{const data=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([data],{type:'image/png'})})])},bytes)
  await panel.getByRole('textbox',{name:'Nội dung tin nhắn'}).press('Control+V')
  await expect(panel.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toBeVisible()
  await panel.getByRole('button',{name:'Bỏ ảnh đính kèm'}).click()
  await panel.locator('input[type=file]').setInputFiles({name:'support.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')})
  await expect(panel.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toBeVisible()
  await panel.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
  await expect(panel.locator('article[data-message-id="3"] img')).toBeVisible()
  const originalUrl=page.url(),thumbnail=panel.locator('article[data-message-id="3"]').getByRole('button',{name:'Mở ảnh của DUA Edu'})
  await thumbnail.click()
  const popup=page.getByRole('dialog',{name:'Xem ảnh'})
  await expect(popup).toBeVisible();await expect(popup.getByRole('img')).toBeVisible()
  expect(page.url()).toBe(originalUrl);expect(page.context().pages()).toHaveLength(1)
  await page.keyboard.press('Escape');await expect(popup).toHaveCount(0);await expect(thumbnail).toBeFocused()
  await thumbnail.click();await page.getByRole('button',{name:'Đóng ảnh',exact:true}).click();await expect(popup).toHaveCount(0)
  await thumbnail.click();await popup.click({position:{x:3,y:3}});await expect(popup).toHaveCount(0)
  await first.getByRole('button',{name:'Xóa tin nhắn',exact:true}).click()
  await expect(first).toHaveCount(0);await expect(panel.locator('.inbox-pin')).toHaveCount(0)
 }else{
  await expect(panel.getByRole('button',{name:'Đính kèm ảnh'})).toHaveCount(0)
  await expect(first.getByRole('button',{name:'Ghim tin nhắn',exact:true})).toHaveCount(0)
 }
 await page.screenshot({path:`/tmp/inbox-rich-${role}-${width}.png`})
 if(width===390){
  await page.evaluate(()=>{Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>350});Object.defineProperty(window.visualViewport,'offsetTop',{configurable:true,get:()=>90});window.visualViewport!.dispatchEvent(new Event('resize'))})
  await panel.getByRole('button',{name:'Chọn biểu cảm',exact:true}).click()
  const box=await panel.getByRole('textbox',{name:'Nội dung tin nhắn'}).boundingBox()
  expect(box!.y).toBeGreaterThanOrEqual(90);expect(box!.y+box!.height).toBeLessThanOrEqual(440)
 }
})
