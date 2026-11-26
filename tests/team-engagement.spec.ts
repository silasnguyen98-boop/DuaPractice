import {test,expect,type Page} from '@playwright/test'
async function setup(page:Page,mode:'selection'|'live'|'result'|'unavailable',outcome:'win'|'tie'|'loss'='win',locked=false,late=false){
 const today='2026-11-06'
 let seen=false,joined=mode!=='selection'
 const team=(key:'a'|'b')=>({key,name:key==='a'?'Dưa':'Dừa',canJoin:!joined&&!(locked&&key==='a'),xp:outcome==='tie'?180:outcome==='loss'?(key==='a'?120:180):(key==='a'?180:120),averageXp:outcome==='tie'?180:outcome==='loss'?(key==='a'?120:180):(key==='a'?180:120),activeMembers:1,...(key==='a'&&joined?{leaders:[{rank:1,name:'Minh Anh',xp:180,isMe:false,reward:0}]}:{})})
 const data=()=>({serverTime:Date.now(),prompt:!seen&&(mode==='selection'&&!joined||mode==='result')?mode:null,battle:{id:'test-round',title:'Cuộc đua thử nghiệm',status:mode==='live'||late?'live':mode==='result'?'finished':'registration',startsAt:Date.now()+(late?-86400000:86400000),endsAt:Date.now()+8*86400000,minXp:100,prizePool:1000000,teams:[team('a'),team('b')],me:joined?{team:'a',xp:180,reward:mode==='result'&&outcome!=='loss'?10000:0,eligible:true}:null,winner:mode==='result'?(outcome==='tie'?'tie':outcome==='loss'?'b':'a'):null}})
 await page.route('**/api/**',async route=>{
  const path=new URL(route.request().url()).pathname
  if(path==='/api/auth/session')return route.fulfill({json:{configured:true,user:{id:'engagement-user',email:'reader@example.test',name:'Bạn đọc',role:'plus',monthlyAttendance:{today,startDay:today,day:1,cycle:0,gifts:[{slot:1,reward:'5.000 DUA',code:null,day:today}]}}}})
  if(path==='/api/learning/daily-missions')return route.fulfill({json:{day:today,serverTime:Date.now(),endsAt:Date.now()+86400000,eligible:true,missions:[],complete:0,total:4,bundle:{reward:100000,complete:false,claimed:false}}})
  if(path==='/api/team-battles/engagement')return mode==='unavailable'?route.fulfill({status:503,json:{error:'Unavailable'}}):route.fulfill({json:data()})
  if(path==='/api/team-battles/test-round/seen'){seen=true;return route.fulfill({json:{ok:true}})}
  if(path==='/api/team-battles/test-round/join'){joined=true;return route.fulfill({json:{ok:true}})}
  return route.fulfill({json:{items:[],unreadCount:0,progress:[],courses:[],enrollments:[],contacts:[]}})
 })
}
for(const width of [1440,390])test(`team choice takes priority over attendance and closes without another popup at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:950});await setup(page,'selection');await page.goto('/')
 const popup=page.locator('.battle-engagement-dialog')
 await expect(popup).toBeVisible();await expect(page.locator('dialog[open]')).toHaveCount(1)
 await expect(page.locator('.monthly-dialog')).not.toBeVisible()
 await expect(popup).not.toContainText('Quà điểm danh');await expect(popup).not.toContainText('HỆ TƯƠI MÁT');
 await expect(popup).toContainText('Về đây, tui gánh!');await expect(popup).toContainText('Bài khó? Bổ luôn!')
 expect(await popup.evaluate(el=>el.getBoundingClientRect().width<=innerWidth&&el.scrollHeight<=el.clientHeight)).toBe(true)
 await popup.screenshot({path:`/tmp/team-welcome-${width}.png`})
 await popup.getByRole('button',{name:'Đóng thông báo đấu đội'}).click()
 await expect(page.locator('dialog[open]')).toHaveCount(0)
 await page.reload()
 await expect(page.locator('.monthly-dialog')).toBeVisible()
 await expect(page.locator('dialog[open]')).toHaveCount(1)
})
test('joining from onboarding persists choice and leaves the daily gift available in the profile',async({page})=>{
 await setup(page,'selection');await page.goto('/')
 const popup=page.locator('.battle-engagement-dialog')
 await popup.getByRole('button',{name:'Chọn đội Dưa',exact:true}).click()
 await expect(popup).toContainText('Về đội Dưa nhé?')
 await popup.getByRole('button',{name:'Vào đội thôi!'}).click()
 await expect(page.locator('dialog[open]')).toHaveCount(0)
 await expect(page.locator('.home-battle-card')).toContainText('Minh Anh')
 await page.reload();await expect(page.locator('.monthly-dialog')).toBeVisible()
 await expect(page.locator('.battle-engagement-dialog')).toHaveCount(0)
})
test('live updates use a home card, not another automatic popup',async({page})=>{
 await setup(page,'live');await page.goto('/')
 await expect(page.locator('.monthly-dialog')).toBeVisible()
 await expect(page.locator('.battle-engagement-dialog')).toHaveCount(0)
 await page.getByRole('button',{name:'Đóng điểm danh'}).click()
 const card=page.locator('.home-battle-card')
 await expect(card).toContainText('180 XP/người');await expect(card).toContainText('120 XP/người');await expect(card).toContainText('Minh Anh')
 await expect(page.locator('dialog[open]')).toHaveCount(0)
 await page.reload();await expect(page.locator('.home-battle-card')).toBeVisible();await expect(page.locator('dialog[open]')).toHaveCount(0)
})
test('final result has priority, is acknowledged once and reports already credited rewards',async({page})=>{
 await setup(page,'result');await page.goto('/')
 const popup=page.locator('.battle-engagement-dialog')
 await expect(popup).toContainText('10.000 DUA');await expect(popup).toContainText('Đã cộng vào ví.')
 await expect(page.locator('dialog[open]')).toHaveCount(1)
 await popup.getByRole('button',{name:'Đóng thông báo đấu đội'}).click()
 await expect(page.locator('dialog[open]')).toHaveCount(0)
 await page.reload();await expect(page.locator('.monthly-dialog')).toBeVisible();await expect(page.locator('.battle-engagement-dialog')).toHaveCount(0)
})
test('battle service errors do not prevent attendance gifts from displaying',async({page})=>{
 await setup(page,'unavailable');await page.goto('/')
 await expect(page.locator('.monthly-dialog')).toBeVisible()
 await expect(page.locator('dialog[open]')).toHaveCount(1)
})

for(const outcome of ['win','tie','loss'] as const)test(`result popup has a readable ${outcome} design on mobile`,async({page})=>{
 await page.setViewportSize({width:390,height:900})
 await setup(page,'result',outcome);await page.goto('/')
 const popup=page.locator('.battle-engagement-dialog')
 await expect(popup).toBeVisible();await expect(popup.locator('.battle-result-scores>div')).toHaveCount(2)
 if(outcome==='tie')await expect(popup).toContainText('HÒA ĐIỂM!')
 if(outcome==='win')await expect(popup).toContainText('CHIẾN THẮNG!')
 if(outcome==='loss'){await expect(popup).toContainText('TRẬN ĐÃ KẾT THÚC');await expect(popup).not.toContainText('+10.000')}
 await expect(popup).not.toContainText('NaN');await expect(popup).not.toContainText('undefined')
 await popup.screenshot({path:`/tmp/battle-result-${outcome}-390.png`})
 const overflow=await popup.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,wide:[...el.querySelectorAll('*')].map(child=>({class:child.className,width:child.getBoundingClientRect().width,right:child.getBoundingClientRect().right})).filter(child=>child.right>el.getBoundingClientRect().right||child.width>el.clientWidth)}))
 expect(overflow.scroll,JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.width)
 await popup.getByRole('button',{name:'Đóng thông báo đấu đội'}).click();await expect(page.locator('dialog[open]')).toHaveCount(0)
})

test('unavailable team keeps its mascot full color and explains the team balance',async({page})=>{
 await page.setViewportSize({width:390,height:900});await setup(page,'selection','win',true);await page.goto('/')
 const popup=page.locator('.battle-engagement-dialog'),card=popup.getByRole('button',{name:'Chọn đội Dưa',exact:true})
 await expect(card).toBeDisabled();await expect(card).toHaveCSS('opacity','1')
 await expect(card).toContainText('Đội tạm đầy')
 await expect(popup.getByRole('button',{name:'Chọn đội Dừa',exact:true})).toBeEnabled()
 await popup.screenshot({path:'/tmp/battle-picker-locked-390.png'})
})
test('redesigned result popup supports the dark theme',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'))
 await page.setViewportSize({width:390,height:900});await setup(page,'result');await page.goto('/')
 const popup=page.locator('.battle-engagement-dialog')
 await expect(popup).toHaveCSS('background-color','rgb(255, 241, 206)')
 await expect(popup).toContainText('+10.000')
 await popup.screenshot({path:'/tmp/battle-result-dark-390.png'})
})

test('a late learner sees the team selection popup while the round is live',async({page})=>{
 await setup(page,'selection','win',false,true);await page.goto('/')
 const popup=page.locator('.battle-engagement-dialog')
 await expect(popup).toBeVisible()
 await expect(popup).toContainText('sau khi vào đội')
 await popup.getByRole('button',{name:'Chọn đội Dưa',exact:true}).click()
 await popup.getByRole('button',{name:'Vào đội thôi!',exact:true}).click()
 await expect(popup).not.toBeVisible()
 await page.reload();await expect(page.locator('.battle-engagement-dialog')).not.toBeVisible()
})
