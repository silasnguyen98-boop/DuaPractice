import {test,expect} from '@playwright/test'
for(const width of [1280,390])test(`chat reactions can be added, changed and removed at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900})
 await page.addInitScript(()=>{
  class MockStream extends EventTarget{
   static current:MockStream
   constructor(){super();MockStream.current=this;setTimeout(()=>{const message={id:'one',name:'Minh Anh',image:null,avatarFrame:null,text:'Chào cả nhà!',at:Date.now(),reactions:[],myReaction:null,reactionVersion:0};this.dispatchEvent(new MessageEvent('history',{data:JSON.stringify({messages:[message,...Array.from({length:12},(_,i)=>({...message,id:`filler-${i}`,name:'Bạn học',text:`Tin nhắn ${i}`}))],pins:[message]})}));this.dispatchEvent(new MessageEvent('presence',{data:JSON.stringify({online:3})}))},50)}
   close(){}
  }
  Object.assign(window,{EventSource:MockStream,chatEvent:(type:string,data:unknown)=>MockStream.current.dispatchEvent(new MessageEvent(type,{data:JSON.stringify(data)}))})
 })
 let mine:string|null=null,version=0,otherHearts=0,fail=false
 const reactions=()=>[...new Set([...(mine?[mine]:[]),...(otherHearts?['❤️']:[])])].map(emoji=>({emoji,count:(mine===emoji?1:0)+(emoji==='❤️'?otherHearts:0)}))
 await page.route('**/api/**',async r=>{
  const path=new URL(r.request().url()).pathname
  if(path==='/api/auth/session')return r.fulfill({json:{configured:true,user:{id:'me',name:'Tôi',role:'guest',image:null}}})
  if(path==='/api/world-chat/messages/one/reaction'){
   if(fail)return r.fulfill({status:500,json:{error:'Chưa cập nhật được cảm xúc.'}})
   mine=r.request().postDataJSON().emoji;version++
   const update={id:'one',reactions:reactions(),myReaction:mine,reactionVersion:version}
   await page.evaluate(update=>(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('reactions',update),update)
   return r.fulfill({json:update})
  }
  return r.fulfill({json:{products:[],orders:[],coins:0,frame:null,courses:[],enrollments:[],items:[],badges:[],unreadCount:0,total:0}})
 })
 await page.goto('/shop');await page.getByRole('button',{name:/Thế giới/}).click()
 const message=page.locator('.world-chat-messages article[data-message-id="one"]')
 await expect(message).toBeVisible()
 const openPicker=()=>message.getByRole('button',{name:'Thả cảm xúc cho tin nhắn của Minh Anh',exact:true}).click()
 await openPicker();await message.getByRole('button',{name:'Thả Thích',exact:true}).click()
 await expect(message.getByRole('button',{name:'Thích: 1 người',exact:true})).toHaveAttribute('aria-pressed','true')
 await openPicker();await message.getByRole('button',{name:'Thả Yêu thích',exact:true}).click()
 await expect(message.getByRole('button',{name:/^Thích:/})).toHaveCount(0)
 await expect(message.getByRole('button',{name:'Yêu thích: 1 người',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.locator('.world-chat-messages').evaluate(el=>{el.scrollTop=0})
 otherHearts=1;version++
 await page.evaluate(update=>(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('reactions',update),{id:'one',reactions:reactions(),reactionVersion:version})
 await expect(message.getByRole('button',{name:'Yêu thích: 2 người',exact:true})).toHaveAttribute('aria-pressed','true')
 expect(await page.locator('.world-chat-messages').evaluate(el=>el.scrollTop)).toBeLessThanOrEqual(2)
 await page.getByRole('button',{name:/Tin đã ghim/}).click()
 const pin=page.locator('.world-chat-pins article[data-message-id="one"]')
 await expect(pin.getByRole('button',{name:'Yêu thích: 2 người',exact:true})).toHaveAttribute('aria-pressed','true')
 await message.getByRole('button',{name:'Yêu thích: 2 người',exact:true}).click()
 await expect(message.getByRole('button',{name:'Yêu thích: 1 người',exact:true})).toHaveAttribute('aria-pressed','false')
 await expect(pin.getByRole('button',{name:'Yêu thích: 1 người',exact:true})).toHaveAttribute('aria-pressed','false')
 fail=true;await openPicker();await message.getByRole('button',{name:'Thả Thích',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('Chưa cập nhật được cảm xúc')
 await expect(message.getByRole('button',{name:/^Thích:/})).toHaveCount(0)
 fail=false;await message.getByRole('button',{name:'Thả Thích',exact:true}).click()
 await expect(message.getByRole('button',{name:'Thích: 1 người',exact:true})).toHaveAttribute('aria-pressed','true')
 await page.evaluate(update=>(window as unknown as {chatEvent:(type:string,data:unknown)=>void}).chatEvent('reactions',update),{id:'one',reactions:[{emoji:'❤️',count:999}],myReaction:'❤️',reactionVersion:version-1})
 await expect(message.getByRole('button',{name:'Thích: 1 người',exact:true})).toHaveAttribute('aria-pressed','true')
 await expect(message).not.toContainText('999')
 await openPicker();await expect(message.getByRole('group',{name:'Chọn cảm xúc cho tin nhắn',exact:true})).toBeVisible()
 await page.screenshot({path:`/tmp/world-chat-reactions-${width}.png`,fullPage:true})
 await message.getByRole('button',{name:'Thả Haha',exact:true}).press('Escape')
 await expect(message.getByRole('group',{name:'Chọn cảm xúc cho tin nhắn',exact:true})).toHaveCount(0)
 const bounds=await page.locator('.world-chat-panel').boundingBox();expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(width)
})
