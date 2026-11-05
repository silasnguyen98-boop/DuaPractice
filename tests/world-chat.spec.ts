import {test,expect} from '@playwright/test'
test('world chat displays online presence, literal messages and mobile composer',async({page})=>{
 let sent=0
 await page.addInitScript(()=>{
  class MockStream extends EventTarget{
   static current:MockStream
   constructor(){super();MockStream.current=this;setTimeout(()=>this.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify({online:3})})),50)}
   close(){}
  }
  Object.assign(window,{EventSource:MockStream,chatEvent:(type:string,data:unknown)=>MockStream.current.dispatchEvent(new MessageEvent(type,{data:JSON.stringify(data)}))})
 })
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{user:{id:'chat-user',name:'Silas',email:'silas@example.test',role:'guest',image:null},configured:true}})
  if(path==='/api/world-chat/messages'){expect(route.request().postDataJSON()).toEqual([{text:'Xin chào!'},{text:'Mình trả lời nhé!',replyToId:'one'},{text:'❤️'},{text:'Chào 👋 bạn'}][sent++]);return route.fulfill({status:201,json:{ok:true}})}
  return route.fulfill({json:{products:[],orders:[],coins:500,frame:null,notifications:[],badges:[],enrollments:[],courses:[]}})
 })
 await page.goto('/shop')
 const toggle=page.getByRole('button',{name:/Thế giới/});await expect(toggle).toContainText('3 online');await toggle.click()
 await expect(page.getByRole('heading',{name:'Chat thế giới'})).toBeVisible()
 await page.evaluate(()=>{(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('message',{id:'one',name:'Bạn học',image:null,avatarFrame:'frame-leaf',text:'<img src=x onerror=alert(1)>',at:Date.now()})})
 await expect(page.getByRole('log')).toContainText('<img src=x onerror=alert(1)>');await expect(page.locator('.world-chat-messages .avatar-frame-leaf')).toBeVisible()
 await page.getByRole('textbox',{name:'Tin nhắn',exact:true}).fill('Xin chào!');await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click();await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('')
 await page.getByRole('button',{name:'Trả lời Bạn học',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('Đang trả lời @Bạn học')
 await page.getByRole('textbox',{name:'Tin nhắn',exact:true}).fill('Mình trả lời nhé!')
 await page.getByRole('button',{name:'Hủy trả lời',exact:true}).click()
 await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('Mình trả lời nhé!')
 await page.getByRole('button',{name:'Trả lời Bạn học',exact:true}).click()
 await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 await expect(page.getByRole('button',{name:'Hủy trả lời',exact:true})).toHaveCount(0)
 await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('')
 await page.evaluate(()=>{(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('message',{id:'two',name:'Silas',image:null,avatarFrame:null,text:'Mình trả lời nhé!',at:Date.now(),replyTo:{id:'one',name:'Bạn học',text:'<img src=x onerror=alert(1)>'}})})
 await expect(page.locator('.world-chat-quote')).toContainText('@Bạn học')
 await expect(page.locator('.world-chat-quote')).toContainText('<img src=x onerror=alert(1)>')
 await page.evaluate(()=>{(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('message',{id:'links',name:'Bạn chia sẻ',image:null,avatarFrame:null,text:'Xem (https://example.com/guide?q=hoa#reply). Và www.duaedu.net nhé! Có ngoặc: https://example.com/wiki/Flower_(garden). javascript:alert(1) <script>alert(1)</script>',at:Date.now()})})
 const links=page.getByRole('log').getByRole('link')
 await expect(links).toHaveCount(3)
 await expect(links.nth(0)).toHaveAttribute('href','https://example.com/guide?q=hoa#reply')
 await expect(links.nth(0)).toHaveText('https://example.com/guide?q=hoa#reply')
 await expect(links.nth(1)).toHaveAttribute('href','https://www.duaedu.net/')
 await expect(links.nth(2)).toHaveAttribute('href','https://example.com/wiki/Flower_(garden)')
 await expect(links.nth(0)).toHaveAttribute('target','_blank')
 await expect(links.nth(0)).toHaveAttribute('rel',/noopener/)
 await expect(page.getByRole('log')).toContainText('javascript:alert(1) <script>alert(1)</script>')
 await page.context().route('https://example.com/**',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:'<meta charset="utf-8"><h1>Link đã mở</h1>'}))
 const popupPromise=page.waitForEvent('popup')
 await links.nth(0).click()
 const popup=await popupPromise
 await expect(popup.getByRole('heading',{name:'Link đã mở'})).toBeVisible()
 await popup.close()
 await page.getByRole('button',{name:'Chọn biểu cảm',exact:true}).click()
 await page.getByRole('button',{name:'Trái tim',exact:true}).click()
 await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('❤️')
 await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 await expect(page.getByRole('group',{name:'Biểu cảm',exact:true})).toHaveCount(0)
 await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('')
 await page.getByRole('textbox',{name:'Tin nhắn',exact:true}).fill('Chào  bạn')
 await page.getByRole('textbox',{name:'Tin nhắn',exact:true}).evaluate((element:HTMLInputElement)=>element.setSelectionRange(5,5))
 await page.getByRole('button',{name:'Chọn biểu cảm',exact:true}).click()
 await page.getByRole('button',{name:'Vẫy chào',exact:true}).click()
 await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('Chào 👋 bạn')
 await page.getByRole('textbox',{name:'Tin nhắn',exact:true}).press('Escape')
 await expect(page.getByRole('group',{name:'Biểu cảm',exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
 await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('')
 await page.getByRole('button',{name:'Trả lời Bạn học',exact:true}).click()
 await page.setViewportSize({width:390,height:844});await expect(page.getByRole('textbox',{name:'Tin nhắn',exact:true})).toBeVisible()
 const rect=await page.locator('.world-chat-panel').boundingBox();expect(rect!.x).toBeGreaterThanOrEqual(0);expect(rect!.x+rect!.width).toBeLessThanOrEqual(390)
 await page.getByRole('button',{name:'Chọn biểu cảm',exact:true}).click()
 await expect(page.getByRole('button',{name:'Trái tim',exact:true})).toBeVisible()
 await page.screenshot({path:'/tmp/world-chat-mobile.png'})
 await page.getByRole('button',{name:'Thu gọn chat',exact:true}).click();await expect(page.getByRole('heading',{name:'Chat thế giới'})).toHaveCount(0)
})

test('world chat restores history after reload without duplicate messages',async({page})=>{
 await page.addInitScript(()=>{
  const message={id:'saved',name:'Bạn học',image:null,avatarFrame:null,text:'Tin nhắn trước khi reload',at:Date.now()}
  class MockStream extends EventTarget{
   constructor(){super();setTimeout(()=>{
    this.dispatchEvent(new MessageEvent('history',{data:JSON.stringify({messages:[message]})}))
    this.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify({online:1})}))
    this.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(message)}))
   },50)}
   close(){}
  }
  Object.assign(window,{EventSource:MockStream})
 })
 await page.route('**/api/**',route=>new URL(route.request().url()).pathname==='/api/auth/session'
  ?route.fulfill({json:{user:{id:'chat-user',name:'Silas',role:'guest',image:null},configured:true}})
  :route.fulfill({json:{products:[],orders:[],coins:500,notifications:[],enrollments:[],courses:[]}}))
 await page.goto('/shop')
 await page.getByRole('button',{name:/Thế giới/}).click()
 await expect(page.getByRole('log').getByText('Tin nhắn trước khi reload',{exact:true})).toHaveCount(1)
 await page.reload()
 await page.getByRole('button',{name:/Thế giới/}).click()
 await expect(page.getByRole('log').getByText('Tin nhắn trước khi reload',{exact:true})).toHaveCount(1)
})

for(const role of ['admin','guest'])test(`world chat pins persist in history and only ${role==='admin'?'admin can manage them':'admin sees management controls'}`,async({page})=>{
 const message={id:'pin-one',name:'Thông báo DUA',image:null,avatarFrame:null,text:'Lịch học mới: https://example.com/course',at:Date.now()-86400000}
 let pins:typeof message[]=role==='admin'?[]:[message],messages=[message]
 await page.setViewportSize({width:390,height:844})
 await page.addInitScript(()=>{
  class MockStream extends EventTarget{
   static current:MockStream
   constructor(){super();MockStream.current=this;void fetch('/api/world-chat/test-history').then(r=>r.json()).then(data=>{this.dispatchEvent(new MessageEvent('history',{data:JSON.stringify(data)}));this.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify({online:3})}))})}
   close(){}
  }
  Object.assign(window,{EventSource:MockStream,chatEvent:(type:string,data:unknown)=>MockStream.current.dispatchEvent(new MessageEvent(type,{data:JSON.stringify(data)}))})
 })
 await page.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname,method=route.request().method()
  if(path==='/api/auth/session')return route.fulfill({json:{user:{id:'pin-user',name:'Admin',role,image:null},configured:true}})
  if(path==='/api/world-chat/test-history')return route.fulfill({json:{messages,pins}})
  if(path==='/api/world-chat/pins/pin-one'&&method==='PUT'){expect(role).toBe('admin');pins=[message];return route.fulfill({json:{pins}})}
  if(path==='/api/world-chat/messages/pin-one'&&method==='DELETE'){expect(role).toBe('admin');pins=[];messages=[];return route.fulfill({json:{pins}})}
  return route.fulfill({json:{products:[],orders:[],coins:0,items:[],badges:[],enrollments:[],courses:[]}})
 })
 await page.goto('/shop');await expect(page.getByRole('button',{name:/Thế giới/})).toContainText('3 online');await page.getByRole('button',{name:/Thế giới/}).click()
 const panel=page.getByRole('region',{name:'Tin nhắn đã ghim'})
 if(role==='admin'){
  await page.getByRole('button',{name:'Ghim tin nhắn của Thông báo DUA',exact:true}).click()
  await expect(panel).toContainText(message.text)
  messages=[] // The ordinary history has expired; pinned history still comes from the server.
  await page.reload();await expect(page.getByRole('button',{name:/Thế giới/})).toContainText('3 online');await page.getByRole('button',{name:/Thế giới/}).click()
 }
 await expect(panel).toContainText(message.text)
 const disclosure=panel.getByRole('button',{name:/Tin đã ghim/})
 await expect(disclosure).toHaveAttribute('aria-expanded','false')
 await expect(panel.getByRole('link')).not.toBeVisible()
 const log=page.getByRole('log',{name:'Tin nhắn thế giới'})
 const collapsedHeight=await log.evaluate(element=>element.clientHeight)
 await disclosure.click()
 await expect(disclosure).toHaveAttribute('aria-expanded','true')
 await expect(panel.getByRole('link')).toBeVisible()
 expect(await log.evaluate(element=>element.clientHeight)).toBeLessThan(collapsedHeight)
 await disclosure.click()
 await expect(panel.getByRole('link')).not.toBeVisible()
 await disclosure.click()
 await expect(panel.getByRole('link')).toHaveAttribute('href','https://example.com/course')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/world-chat-pins-${role}-mobile.png`,fullPage:false})
 if(role==='admin'){
  await panel.getByRole('button',{name:'Xóa tin ghim của Thông báo DUA',exact:true}).click()
  await expect(panel).toHaveCount(0)
  await page.reload();await expect(page.getByRole('button',{name:/Thế giới/})).toContainText('3 online');await page.getByRole('button',{name:/Thế giới/}).click();await expect(panel).toHaveCount(0)
 }else{
  await expect(page.getByRole('button',{name:/Ghim tin nhắn|Xóa tin ghim/})).toHaveCount(0)
  await page.evaluate(()=>{(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('pins',{pins:[]})})
  await expect(panel).toHaveCount(0)
 }
})

for(const role of ['admin','plus'])for(const width of [1440,390])test(`chat image attachments ${role} at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.addInitScript(()=>{
  class MockStream extends EventTarget{
   static current:MockStream
   constructor(){super();MockStream.current=this;setTimeout(()=>{this.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify({online:2})}));this.dispatchEvent(new MessageEvent('history',{data:JSON.stringify({messages:[{id:'picture',name:'Admin',text:'Ảnh hướng dẫn',attachment:'/api/world-chat/images/picture',at:Date.now()}]})}))},50)}
   close(){}
  }
  Object.assign(window,{EventSource:MockStream,chatEvent:(type:string,data:unknown)=>MockStream.current.dispatchEvent(new MessageEvent(type,{data:JSON.stringify(data)}))})
 })
 let sent=0,fail=true,sentImage:Buffer|null=null
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP2kAAAAASUVORK5CYII=','base64')
 await page.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{user:{id:'image-user',role,name:'Admin',email:'images@test.local'},configured:true}})
  if(path.startsWith('/api/world-chat/images/'))return route.fulfill({contentType:sentImage&&path.endsWith('/sent-picture')?'image/webp':'image/png',body:sentImage&&path.endsWith('/sent-picture')?sentImage:png})
  if(path==='/api/world-chat/messages'){
   const body=route.request().postDataJSON();expect(body.attachment).toMatch(/^data:image\/webp;base64,/);expect(body.text).toBe('')
   if(fail){fail=false;return route.fulfill({status:429,json:{error:'Chờ một chút trước khi gửi tiếp nhé.'}})}
   sentImage=Buffer.from(body.attachment.split(',')[1],'base64')
   sent++;await page.evaluate(()=>{(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('message',{id:'sent-picture',name:'Admin',text:'',attachment:'/api/world-chat/images/sent-picture',at:Date.now()})})
   return route.fulfill({status:201,json:{ok:true}})
  }
  return route.fulfill({json:{products:[],orders:[],coins:500,frame:null,notifications:[],badges:[],enrollments:[],courses:[]}})
 })
 await page.goto('/shop');await page.getByRole('button',{name:/Thế giới/}).click()
 await expect(page.getByRole('img',{name:'Ảnh do Admin gửi'})).toBeVisible()
 const originalUrl=page.url()
 await page.getByRole('button',{name:'Mở ảnh của Admin',exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Xem ảnh'})).toBeVisible()
 expect(page.url()).toBe(originalUrl);expect(page.context().pages()).toHaveLength(1)
 await page.getByRole('button',{name:'Đóng ảnh',exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Xem ảnh'})).toHaveCount(0)
 const upload=page.getByRole('button',{name:'Đính kèm ảnh',exact:true})
 if(role==='admin'){
  await expect(upload).toBeVisible()
  const bytes=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=800;canvas.height=500;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#cfe5d4';ctx.fillRect(0,0,800,500);ctx.fillStyle='#285846';ctx.font='40px sans-serif';ctx.fillText('Dashboard',40,80);return canvas.toDataURL('image/png').split(',')[1]})
  // Copy a real bitmap to the browser clipboard, then paste with the keyboard.
  await page.context().grantPermissions(['clipboard-read','clipboard-write'])
  await page.evaluate(async base64=>{const data=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([data],{type:'image/png'})})])},bytes)
  const textbox=page.getByRole('textbox',{name:'Tin nhắn',exact:true})
  await textbox.fill('Ghi chú đang soạn');await textbox.press('Control+V')
  await expect(page.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toBeVisible()
  await expect(textbox).toHaveValue('Ghi chú đang soạn')
  await page.getByRole('button',{name:'Bỏ ảnh đính kèm'}).click()
  await textbox.fill('');await page.evaluate(()=>navigator.clipboard.writeText('Văn bản đã copy'));await textbox.press('Control+V')
  await expect(textbox).toHaveValue('Văn bản đã copy');await textbox.fill('')
  const file={name:'dashboard.png',mimeType:'image/png',buffer:Buffer.from(bytes,'base64')}
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Bỏ ảnh đính kèm'}).click();await expect(page.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toHaveCount(0)
  await page.evaluate(async base64=>{const data=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));await navigator.clipboard.write([new ClipboardItem({'image/png':new Blob([data],{type:'image/png'})})])},bytes)
  await textbox.press('Control+V')
  await expect(page.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
  await expect(page.getByRole('alert')).toContainText('Chờ một chút')
  await expect(page.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
  await expect(page.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toHaveCount(0)
  await expect(page.getByRole('log').getByRole('img',{name:'Ảnh do Admin gửi'})).toHaveCount(2)
  await expect(page.locator('img[src="/api/world-chat/images/sent-picture"]')).toHaveJSProperty('naturalWidth',800)
  expect(sent).toBe(1)
 }else{
  await expect(upload).toHaveCount(0);await expect(page.locator('input[type=file]')).toHaveCount(0)
  await page.getByRole('textbox',{name:'Tin nhắn',exact:true}).evaluate(element=>{const transfer=new DataTransfer();transfer.items.add(new File(['image'],'clipboard.png',{type:'image/png'}));element.dispatchEvent(new ClipboardEvent('paste',{clipboardData:transfer,bubbles:true,cancelable:true}))})
  await expect(page.getByRole('alert')).toContainText('Chỉ admin')
  await expect(page.getByRole('img',{name:'Ảnh sắp gửi',exact:true})).toHaveCount(0)
 }
 const panel=await page.locator('.world-chat-panel').boundingBox();expect(panel!.x).toBeGreaterThanOrEqual(0);expect(panel!.x+panel!.width).toBeLessThanOrEqual(width)
 await page.screenshot({path:`/tmp/world-chat-images-${role}-${width}.png`})
})
