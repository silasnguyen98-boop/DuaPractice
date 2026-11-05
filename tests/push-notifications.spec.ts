import {test,expect,type Page} from '@playwright/test'

async function setup(page:Page,permission:'default'|'granted'|'denied'='default') {
  await page.addInitScript(({permission})=>{
    let current:object|null=null
    const state={prompts:0,subscribeCalls:0,enabled:false}
    Object.assign(window,{pushTestState:state})
    const registration={pushManager:{getSubscription:async()=>current,subscribe:async()=>{
      state.subscribeCalls++
      const sub={endpoint:'https://fcm.googleapis.com/fcm/send/browser-test',toJSON:()=>({endpoint:'https://fcm.googleapis.com/fcm/send/browser-test',keys:{p256dh:'test',auth:'test'}}),unsubscribe:async()=>{current=null;return true}}
      current=sub;return sub
    }}}
    Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{register:async()=>registration,ready:Promise.resolve(registration),getRegistration:async()=>registration}})
    Object.defineProperty(window,'PushManager',{configurable:true,value:function(){}})
    const notification={permission,requestPermission:async()=>{state.prompts++;notification.permission=permission==='denied'?'denied':'granted';return notification.permission}}
    Object.defineProperty(window,'Notification',{configurable:true,value:notification})
  },{permission})
  let enabled=false
  const calls:{path:string;method:string}[]=[]
  await page.route('**/api/**',async route=>{
    const path=new URL(route.request().url()).pathname
    calls.push({path,method:route.request().method()})
    let body:object={}
    if(path==='/api/auth/session')body={configured:true,user:{id:'push-ui',name:'Học viên',email:'push@example.test',role:'student'}}
    else if(path==='/api/notifications')body={items:[],unreadCount:0,total:0,page:1,pageSize:20,latestPublishedAt:0}
    else if(path==='/api/push')body={publicKey:'B'+'A'.repeat(86)}
    else if(path==='/api/push/status')body={enabled}
    else if(path==='/api/push/subscription'){enabled=route.request().method()!=='DELETE';body={enabled}}
    else if(path==='/api/push/test')body={ok:true}
    else if(path==='/api/learning/enrollments')body={enrollments:[]}
    else if(path==='/api/learning/courses')body={courses:[]}
    else if(path==='/api/learning/progress')body={progress:[]}
    else if(path==='/api/learning/badges')body={badges:[]}
    else if(path==='/api/inbox')body={contacts:[],unread:0}
    else if(path.includes('garden'))body={garden:{coins:0,version:1}}
    await route.fulfill({json:body})
  })
  return calls
}
test('permission is requested only on click; enable, send test and disable are available',async({page})=>{
  const calls=await setup(page)
  await page.goto('/?push=notifications')
  const panel=page.getByRole('dialog',{name:'Thông báo',exact:true})
  await expect(panel).toBeVisible()
  const enable=panel.getByRole('button',{name:'Bật thông báo',exact:true})
  await expect(enable).toBeEnabled()
  expect(await page.evaluate(()=>(window as unknown as {pushTestState:{prompts:number}}).pushTestState.prompts)).toBe(0)
  await enable.click()
  await expect(panel.getByText('Đã bật trên thiết bị này',{exact:true})).toBeVisible()
  expect(await page.evaluate(()=>(window as unknown as {pushTestState:{prompts:number}}).pushTestState.prompts)).toBe(1)
  await panel.getByRole('button',{name:'Gửi thử',exact:true}).click()
  await expect(panel.getByRole('status')).toContainText('Đang gửi tin thử')
  await panel.getByRole('button',{name:'Tắt',exact:true}).click()
  await expect(enable).toBeEnabled()
  expect(calls.some(c=>c.path==='/api/push/subscription'&&c.method==='DELETE')).toBe(true)
})
test('denied permission explains how to unblock without prompting again',async({page})=>{
  await setup(page,'denied');await page.goto('/?push=notifications')
  const settings=page.getByRole('region',{name:'Nhận thông báo khi đóng web'})
  await settings.getByRole('button',{name:'Hướng dẫn bật',exact:true}).click()
  await expect(settings).toContainText('Bước 1 / 3')
  await expect(settings.getByRole('button',{name:'Bật thông báo',exact:true})).toHaveCount(0)
  expect(await page.evaluate(()=>(window as unknown as {pushTestState:{prompts:number}}).pushTestState.prompts)).toBe(0)
})
test('dismissed or quiet permission request shows recovery steps and can resume after allowing in browser settings',async({page})=>{
  await setup(page)
  await page.addInitScript(()=>{Notification.requestPermission=async()=> 'default'})
  await page.goto('/?push=notifications')
  const settings=page.getByRole('region',{name:'Nhận thông báo khi đóng web'})
  await settings.getByRole('button',{name:'Bật thông báo',exact:true}).click()
  await expect(settings).toContainText('Bước 1 / 3')
  await expect(settings).toContainText('Biểu tượng nằm bên trái chữ duaedu.net')
  await page.screenshot({path:'/tmp/push-simple-step-one.png'})
  await settings.getByRole('button',{name:'Tiếp theo',exact:true}).click()
  await settings.getByRole('button',{name:'Tiếp theo',exact:true}).click()
  const retry=settings.getByRole('button',{name:'Tôi đã cho phép',exact:true})
  await expect(retry).toBeEnabled()
  await page.screenshot({path:'/tmp/push-simple-help.png'})
  await page.evaluate(()=>{Object.defineProperty(Notification,'permission',{configurable:true,value:'granted'})})
  await retry.click()
  await expect(settings.getByText('Đã bật trên thiết bị này',{exact:true})).toBeVisible()
})
test('blocked permission can recover without requesting permission again after it is allowed in browser settings',async({page})=>{
  await setup(page,'denied');await page.goto('/?push=notifications')
  const settings=page.getByRole('region',{name:'Nhận thông báo khi đóng web'})
  await settings.getByRole('button',{name:'Hướng dẫn bật',exact:true}).click()
  await settings.getByRole('button',{name:'Tiếp theo',exact:true}).click()
  await settings.getByRole('button',{name:'Tiếp theo',exact:true}).click()
  const retry=settings.getByRole('button',{name:'Tôi đã cho phép',exact:true})
  await expect(retry).toBeEnabled()
  await retry.click()
  expect(await page.evaluate(()=>(window as unknown as {pushTestState:{prompts:number}}).pushTestState.prompts)).toBe(0)
  await page.evaluate(()=>{Object.defineProperty(Notification,'permission',{configurable:true,value:'granted'})})
  await retry.click()
  await expect(settings.getByText('Đã bật trên thiết bị này',{exact:true})).toBeVisible()
})
test('iPhone browser shows Home Screen instructions with no permission prompt',async({page})=>{
  await setup(page)
  await page.addInitScript(()=>{Object.defineProperty(navigator,'userAgent',{get:()=> 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'})})
  await page.setViewportSize({width:390,height:844})
  await page.goto('/?push=notifications')
  const settings=page.getByRole('region',{name:'Nhận thông báo khi đóng web'})
  await expect(settings).toContainText('Thêm vào Màn hình chính')
  await expect(settings.getByRole('button',{name:'Bật thông báo',exact:true})).toHaveCount(0)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.screenshot({path:'/tmp/push-iphone-instructions.png'})
})
test('server registration failure stays disabled and explains the failure',async({page})=>{
  await setup(page)
  await page.route('**/api/push/subscription',route=>route.fulfill({status:503,json:{error:'Chưa lưu được cài đặt thông báo. Vui lòng thử lại.'}}))
  await page.goto('/?push=notifications')
  const enable=page.getByRole('button',{name:'Bật thông báo',exact:true})
  await expect(enable).toBeEnabled();await enable.click()
  await expect(page.getByRole('region',{name:'Nhận thông báo khi đóng web'}).getByRole('alert')).toContainText('Chưa lưu được')
  await expect(enable).toBeEnabled()
})
test('embedded page asks to open a separate tab rather than requesting permission in a frame',async({page})=>{
  await setup(page);await page.goto('/')
  await page.evaluate(()=>{const frame=document.createElement('iframe');frame.src='/?push=notifications';frame.title='Embedded DuaEdu';document.body.appendChild(frame)})
  const frame=page.frameLocator('iframe[title="Embedded DuaEdu"]')
  await expect(frame.getByRole('link',{name:'Mở DuaEdu trong tab riêng',exact:true})).toBeVisible()
  await expect(frame.getByRole('button',{name:'Bật thông báo',exact:true})).toHaveCount(0)
})
