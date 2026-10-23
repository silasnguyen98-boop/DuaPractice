import { test, expect } from '@playwright/test'
import { createStore } from '../server/store.mjs'
import { createArena } from '../server/arena.mjs'
import { createAuthServer } from '../server/auth.mjs'
const start = 3000000
let now = start - 60000
let store: ReturnType<typeof createStore>
let server: ReturnType<typeof createAuthServer>
let alice: ReturnType<ReturnType<typeof createStore>['signIn']>
let bob: typeof alice

function answerIndex(room='sql', index=0, matchId=String(start)) {
  return store.db.prepare('SELECT answer FROM arena_match_questions WHERE room_id=? AND match_id=? AND question_index=?').get(room,matchId,index)!.answer as number
}

test.beforeAll(async () => {
  store = createStore(':memory:')
  const login = (name: string) => store.signIn({ sub: name, email: `${name}@example.test`, name, email_verified: true }, 86400000)
  alice = login('Alice'); bob = login('Bob')
  store.setRole(alice.user.email,'admin');store.setRole(bob.user.email,'admin')
  server = createAuthServer({ origin: 'http://127.0.0.1:4173', store, provider: {}, arena: createArena(store.db, { now: () => now, firstStartsAt:start }) })
  await new Promise<void>(resolve => server.listen(3001, '127.0.0.1', resolve))
})
test.afterAll(async () => { server.closeAllConnections(); await new Promise<void>(resolve => server.close(resolve)); store.close() })
test.beforeEach(async ({ context }) => { now = start - 60000; store.db.exec('DELETE FROM arena_presence; DELETE FROM arena_answers; DELETE FROM arena_members; DELETE FROM arena_rounds; DELETE FROM arena_matches; DELETE FROM arena_match_questions; DELETE FROM arena_participants; DELETE FROM arena_friend_rooms; DELETE FROM arena_question_sets; DELETE FROM gardens; DELETE FROM garden_coin_events; DELETE FROM garden_rewards;'); await context.route('**/api/learning/badges', r => r.fulfill({ json: { badges: [] } })) })

test('two browsers reveal when everyone answers and automatically advance together', async ({ browser }) => {
  const a = await browser.newContext(), b = await browser.newContext()
  for (const [context, session] of [[a, alice], [b, bob]] as const) await context.addCookies([{ name: 'datalab_session', value: session.sessionToken, domain: '127.0.0.1', path: '/' }])
  for (const context of [a, b]) await context.route('**/api/learning/badges', r => r.fulfill({ json: { badges: [] } }))
  const p1 = await a.newPage(), p2 = await b.newPage()
  try {
    for (const page of [p1, p2]) {
      await page.goto('/arena')
      await page.locator('.arena-sql').click()
      await expect(page.getByRole('heading', { name: /Trận bắt đầu sau/ })).toBeVisible()
    }
    await expect(p1.getByText('2 người thi đấu', { exact: true })).toBeVisible()
    now = start
    for (const page of [p1, p2]) await expect(page.locator('.arena-question')).toBeVisible()
    await p1.locator('.arena-answer').nth(answerIndex()).click()
    await p1.getByRole('button', { name: 'Chốt đáp án' }).click()
    await expect(p1.getByRole('status').filter({ hasText: /Đã chốt đáp án/ })).toBeVisible()
    await expect(p1.getByText(/Chính xác!/)).toHaveCount(0)
    await expect(p1.getByRole('button', { name: /Câu tiếp theo/ })).toHaveCount(0)
    now = start + 3000
    await p2.locator('.arena-answer').nth((answerIndex()+1)%4).click()
    await p2.getByRole('button', { name: 'Chốt đáp án' }).click()
    await expect(p1.getByRole('status').filter({ hasText: 'Chính xác! +1 điểm.' })).toBeVisible()
    await expect(p1.locator('.arena-teacher')).toContainText('Chúc mừng Alice trả lời đúng nhanh nhất')
    await expect(p2.getByRole('status').filter({ hasText: 'Chưa chính xác.' })).toBeVisible()
    await p1.reload()
    await expect(p1.getByRole('button', { name: 'Chia sẻ phòng', exact: true })).toBeVisible()
    await expect(p1.getByRole('status').filter({ hasText: 'Chính xác! +1 điểm.' })).toBeVisible()
    now = start + 12000
    for (const page of [p1,p2]) {
      await expect(page.locator('.arena-timer')).toContainText('1s')
      await expect(page.locator('.arena-feedback')).toBeVisible()
      await expect(page.locator('.arena-quiz-header')).toContainText('CÂU 1')
    }
    now = start + 13000
    for (const page of [p1, p2]) await expect(page.locator('.arena-quiz-header')).toContainText('CÂU 2')
    now = start + 125000
    await expect(p1.getByRole('heading', { name: 'Bạn đã hoàn thành trận đấu!' })).toBeVisible()
    await expect(p1.locator('.arena-result')).toContainText('Hạng #1')
    await p2.getByRole('button',{name:'Chọn đấu trường',exact:true}).click()
    await expect(p2.locator('.arena-lobby-ranking')).toContainText('Alice')
    await expect(p2.locator('.arena-lobby-ranking li.is-you')).toContainText('Bob')
    await p2.locator('.arena-sql').click()
    await expect(p2.getByRole('heading',{name:'Bạn đã hoàn thành trận đấu!'})).toBeVisible()
    now = start + 145000
    await expect(p1.getByRole('heading', { name: /Trận bắt đầu sau/ })).toBeVisible()
    await expect(p1.getByText('2 người thi đấu', { exact: true })).toBeVisible()
  } finally { await a.close(); await b.close() }
})

for (const width of [1440, 390, 320]) test(`gaming lobby and waiting room fit ${width}px`, async ({ page, context }) => {
  await context.addCookies([{ name: 'datalab_session', value: alice.sessionToken, domain: '127.0.0.1', path: '/' }])
  await page.setViewportSize({ width, height: 950 })
  await page.goto('/arena')
  await expect(page.locator('.arena-illustrated-room')).toHaveCount(8)
  await expect(page.locator('.arena-game-rules')).toContainText('5 câu / trận')
  await expect(page.locator('.arena-random-room')).toContainText('0 người đang chơi')
  await expect(page.locator('.arena-bank-size')).toHaveCount(8)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const rooms=(await page.locator('.arena-room-grid').boundingBox())!
  expect(rooms.y).toBeLessThan(width>900?700:820)
  await expect(page.locator('.arena-hero-art img')).toBeVisible()
  expect(await page.locator('.arena-hero-art img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
  await expect(page.locator('.arena-illustrated-room .arena-room-art')).toHaveCount(8)
  expect((await page.locator('.arena-illustrated-room').first().boundingBox())!.height).toBeGreaterThan(170)
  if(width>1100){
   await expect(page.getByRole('heading',{name:'BXH thế giới',exact:true})).toBeVisible()
   const selection=(await page.locator('.arena-room-selection').boundingBox())!,board=(await page.locator('.arena-lobby-board').boundingBox())!
   expect(board.x).toBeGreaterThan(selection.x+selection.width)
   expect(Math.abs(board.y-selection.y)).toBeLessThan(3)
  }else{
   await expect(page.locator('.arena-lobby-board')).toBeHidden()
   const toggle=page.getByRole('button',{name:'BXH',exact:true})
   expect((await toggle.boundingBox())!.y).toBeLessThan(rooms.y)
   await toggle.click()
   await expect(page.getByRole('dialog')).toBeVisible()
   await expect(page.getByRole('heading',{name:'BXH thế giới',exact:true})).toBeVisible()
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
   await page.screenshot({path:`/tmp/arena-board-dialog-${width}.png`})
   await page.keyboard.press('Escape')
   await expect(page.getByRole('dialog')).toHaveCount(0)
   await expect(toggle).toBeFocused()
  }
  await page.evaluate(()=>window.scrollTo(0,0))
  await page.screenshot({ path: `/tmp/dua-arena-lobby-${width}.png`, fullPage: true })
  await page.locator('.arena-python').click()
  await expect(page.getByRole('heading', { name: /Trận bắt đầu sau/ })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: `/tmp/dua-arena-waiting-${width}.png`, fullPage: true })
  now = start
  await expect(page.locator('.arena-question')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: `/tmp/dua-arena-battle-${width}.png`, fullPage: true })
})

test('blocked realtime stream still starts and advances the match through snapshot fallback', async ({page,context}) => {
  await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
  await page.route('**/api/arena/*/stream', route => route.abort())
  await page.goto('/arena')
  await page.locator('.arena-sql').click()
  await expect(page.getByRole('heading',{name:/Trận bắt đầu sau/})).toBeVisible()
  now=start
  await expect(page.locator('.arena-question')).toBeVisible()
  now=start+15000
  await expect(page.getByRole('status').filter({hasText:'Đáp án đúng:'})).toBeVisible()
  now=start+25000
  await expect(page.locator('.arena-quiz-header')).toContainText('CÂU 2')
})

test('late player enters the current question and the next match waits exactly one hundred seconds', async ({browser}) => {
  const a=await browser.newContext(), b=await browser.newContext()
  for(const [context,session] of [[a,alice],[b,bob]] as const) {
    await context.addCookies([{name:'datalab_session',value:session.sessionToken,domain:'127.0.0.1',path:'/'}])
    await context.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
  }
  const p1=await a.newPage(),p2=await b.newPage()
  try {
    await p1.goto('/arena');await p1.locator('.arena-sql').click()
    await expect(p1.getByRole('heading',{name:/Trận bắt đầu sau/})).toBeVisible()
    now=start+4000
    await expect(p1.locator('.arena-question')).toBeVisible()
    await p2.goto('/arena')
    await expect(p2.locator('.arena-sql')).toContainText('Có thể vào ngay')
    await p2.locator('.arena-sql').click()
    await expect(p2.locator('.arena-answer').nth(answerIndex())).toBeEnabled()
    await p2.locator('.arena-answer').nth(answerIndex()).click()
    await p2.getByRole('button',{name:'Chốt đáp án'}).click()
    await expect(p2.getByRole('status').filter({hasText:/Đã chốt đáp án/})).toBeVisible()
    await p1.locator('.arena-answer').nth(answerIndex()).click()
    await p1.getByRole('button',{name:'Chốt đáp án'}).click()
    await expect(p2.getByRole('status').filter({hasText:'Chính xác!'})).toBeVisible()
    now=start+14000
    await expect(p2.locator('.arena-quiz-header')).toContainText('CÂU 2')
    now=start+114000
    await expect(p2.getByRole('heading',{name:'Bạn đã hoàn thành trận đấu!'})).toBeVisible()
    await expect(p2.locator('.arena-result')).toContainText('Trận tiếp theo bắt đầu sau 1 phút 40 giây')
    now=start+134000
    await expect(p2.getByRole('heading',{name:/Trận bắt đầu sau/})).toBeVisible()
    now=start+213000
    await expect(p2.locator('.arena-big-countdown')).toHaveText('00:01')
    now=start+214000
    await expect(p2.locator('.arena-question')).toBeVisible()
  } finally {await a.close();await b.close()}
})

test('a returning tab that missed the waiting period can play the new match', async ({page,context}) => {
  await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
  await page.goto('/arena');await page.locator('.arena-python').click()
  await expect(page.getByRole('heading',{name:/Trận bắt đầu sau/})).toBeVisible()
  now=start+225000+3000
  await expect(page.locator('.arena-question')).toBeVisible()
  await expect(page.locator('.arena-answer').nth(answerIndex('python',0,String(start+225000)))).toBeEnabled()
  await page.locator('.arena-answer').nth(answerIndex('python',0,String(start+225000))).click()
  await page.getByRole('button',{name:'Chốt đáp án'}).click()
  await expect(page.getByRole('status').filter({hasText:'Chính xác!'})).toBeVisible()
})

test('Arena welcomes Free, Plus and Pro players and asks visitors to sign in', async ({browser}) => {
 for(const role of [null,'guest','plus','student'] as const){
  const context=await browser.newContext()
  try{
   if(role){const account=store.signIn({sub:`open-${role}`,email:`open-${role}@example.test`,name:role,email_verified:true},86400000);store.setRole(account.user.email,role);await context.addCookies([{name:'datalab_session',value:account.sessionToken,domain:'127.0.0.1',path:'/'}])}
   await context.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
   const page=await context.newPage();await page.goto('/arena')
   if(role){await expect(page.locator('.arena-room').first()).toBeVisible();await page.locator('.arena-sql').click();await expect(page.locator('.arena-match-title')).toBeVisible()}
   else await expect(page.getByRole('heading',{name:'Cùng chơi DUA Arena'})).toBeVisible()
   expect((await context.request.get('/api/arena')).status()).toBe(role?200:401)
  }finally{await context.close()}
 }
})

test('friend room share links put two browsers in the same private room', async ({browser}) => {
  const a=await browser.newContext(), b=await browser.newContext()
  try {
    for (const [context,session] of [[a,alice],[b,bob]] as const) {
      await context.addCookies([{name:'datalab_session',value:session.sessionToken,domain:'127.0.0.1',path:'/'}])
      await context.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
      await context.addInitScript(() => {
        Object.defineProperty(navigator,'share',{value:async()=>{throw new Error('Sharing must copy only the URL')},configurable:true})
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async(text:string)=>{sessionStorage.setItem('shared-arena-url',text)}},configurable:true})
      })
    }
    const p1=await a.newPage(),p2=await b.newPage()
    await p1.goto('/arena')
    await p1.getByRole('button',{name:'+ Tạo phòng',exact:true}).click()
    await p1.getByLabel('Chọn bộ câu hỏi',{exact:true}).selectOption('sql')
    await p1.getByLabel('Tên phòng',{exact:true}).fill('Phòng riêng cùng Dứa')
    await p1.getByRole('button',{name:'Tạo phòng & vào chơi',exact:true}).click()
    await expect(p1.getByRole('heading',{name:'Sẵn sàng vào trận',exact:true})).toBeVisible()
    await expect(p1.locator('.arena-mode-toolbar')).toContainText('Phòng riêng tư ·')
    await p1.getByRole('button',{name:'Chia sẻ phòng',exact:true}).click()
    await expect(p1.getByRole('status').filter({hasText:'Đã sao chép liên kết'})).toBeVisible()
    const invitation=await p1.evaluate(()=>sessionStorage.getItem('shared-arena-url'))
    expect(invitation).toMatch(/^http:\/\/127\.0\.0\.1:4173\/arena\?room=friend-[a-f0-9]{24}$/)
    await p2.goto(invitation!)
    await expect(p2.getByText('2 người thi đấu',{exact:true})).toBeVisible()
    await expect(p1.getByText('2 người thi đấu',{exact:true})).toBeVisible()
    await p2.reload()
    await expect(p2.getByText('2 người thi đấu',{exact:true})).toBeVisible()
    await p1.getByRole('button',{name:'Chọn đấu trường',exact:true}).click()
    await p1.getByRole('button',{name:/Phòng hệ thống/}).click()
    await p1.locator('.arena-sql').click()
    await p1.getByRole('button',{name:'Chia sẻ phòng',exact:true}).click()
    const publicInvitation=await p1.evaluate(()=>sessionStorage.getItem('shared-arena-url'))
    expect(publicInvitation).toBe('http://127.0.0.1:4173/arena?room=sql')
    await p2.goto(publicInvitation!)
    await expect(p2.getByText('2 người thi đấu',{exact:true})).toBeVisible()
  } finally {await a.close();await b.close()}
})


test('teacher shows reminders without a voice toggle', async ({page,context}) => {
  await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
  await page.goto('/arena?room=sql')
  await expect(page.locator('.arena-teacher')).toContainText('Chào bạn!')
  await expect(page.locator('.arena-teacher button')).toHaveCount(0)
  now=start
  await expect(page.locator('.arena-question')).toBeVisible()
  now=start+12000
  await expect(page.locator('.arena-teacher')).toContainText('còn 3 giây cuối')
  now=start+13000
  await page.locator('.arena-answer').nth(answerIndex()).click()
  await page.getByRole('button',{name:'Chốt đáp án'}).click()
  await expect(page.locator('.arena-teacher')).toContainText('Chúc mừng Alice trả lời đúng nhanh nhất')
})

test('lobby participant stack uses distinct players across rooms', async ({page,context}) => {
  await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
  const arena=createArena(store.db,{firstStartsAt:start})
  arena.join('sql',alice.user,now);arena.join('python',alice.user,now)
  arena.join('excel',bob.user,now)
  await page.goto('/arena')
  await expect(page.locator('.arena-participants')).toContainText('2 người đang vào trận')
  await expect(page.locator('.arena-avatar-stack > span')).toHaveCount(2)
  await expect(page.locator('.arena-avatar-stack')).toContainText('A')
  await expect(page.locator('.arena-avatar-stack')).toContainText('B')
  arena.leave('excel',bob.user)
  await page.reload()
  await expect(page.locator('.arena-participants')).toContainText('1 người đang vào trận')
  now+=31000
  await page.reload()
  await expect(page.locator('.arena-participants')).toContainText('0 người đang vào trận')
  await expect(page.locator('.arena-avatar-stack > span')).toHaveCount(0)
})

test('five correct answers credit fifteen DUA, refresh the header balance and wait one hundred seconds',async({page,context})=>{
  await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
  await page.goto('/arena?room=sql')
  await expect(page.locator('.arena-waiting-rules')).toContainText('5 câu hỏi')
  await expect(page.locator('.arena-waiting-rules')).toContainText('+3 DUA')
  await expect(page.locator('.navigation-dua-coins strong')).toHaveText(/^\d+$/)
  const before=Number(await page.locator('.navigation-dua-coins strong').innerText())
  now=start
  for(let index=0;index<5;index++){
    await expect(page.locator('.arena-quiz-header')).toContainText(`CÂU ${index+1}`)
    await expect(page.locator('.arena-question')).toBeVisible()
    await page.locator('.arena-answer').nth(answerIndex('sql',index)).click()
    await page.getByRole('button',{name:'Chốt đáp án',exact:true}).click()
    await expect(page.locator('.arena-feedback')).toContainText('Chính xác! +1 điểm. +3 DUA.')
    await expect(page.locator('.navigation-dua-coins strong')).toHaveText(String(before+(index+1)*3))
    now+=10000
  }
  await expect(page.locator('.arena-result')).toContainText('Đã nhận 15 DUA trong trận này')
  await expect(page.locator('.arena-result')).toContainText('Trận tiếp theo bắt đầu sau 1 phút 40 giây')
  await page.reload()
  await expect(page.locator('.arena-coin-reward')).toContainText('15 DUA')
  await expect(page.locator('.navigation-dua-coins strong')).toHaveText(String(before+15))
  now+=99000
  await expect(page.locator('.arena-big-countdown')).toHaveText('00:01')
  now+=1000
  await expect(page.locator('.arena-quiz-header')).toContainText('CÂU 1')
  await expect(page.locator('.navigation-dua-coins strong')).toHaveText(String(before+15))
})

test('random room reports empty rooms and joins another present player',async({page,context})=>{
 await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
 await page.goto('/arena')
 await expect(page.locator('.arena-popular-rooms')).toHaveCount(0)
 await expect(page.getByText('Các phòng · Đông người lên trước',{exact:true})).toHaveCount(0)
 await expect(page.locator('.arena-game-rules')).toContainText('15 giây / câu')
 await expect(page.locator('.arena-bank-size').first()).toHaveText('5 câu / trận')
 await page.getByRole('button',{name:'Chọn phòng ngẫu nhiên',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('Hiện không có phòng nào phù hợp với bạn!')
 createArena(store.db,{now:()=>now,firstStartsAt:start}).join('excel',bob.user,now)
 await expect(page.locator('.arena-popular-rooms button')).toHaveCount(1)
 await expect(page.locator('.arena-popular-rooms button')).toContainText('1 người đang chơi')
 expect(await page.locator('.arena-popular-rooms').evaluate(node=>!!(document.querySelector('.arena-random-room')!.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
 await page.getByRole('button',{name:'Chọn phòng ngẫu nhiên',exact:true}).click()
 await expect(page).toHaveURL(/room=excel/)
 await expect(page.locator('.arena-waiting-rules')).toContainText('15 giây / câu')
 now=start
 await expect(page.locator('.arena-timer')).toContainText('15s')
 now=start+11000
 await expect(page.locator('.arena-timer')).toContainText('4s')
 await expect(page.locator('.arena-question')).toBeVisible()
 now=start+15000
 await expect(page.getByRole('status').filter({hasText:'Đáp án đúng:'})).toBeVisible()
})


test('copy room link falls back to a selectable plain URL when clipboard permission is denied',async({page,context})=>{
 await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'share',{value:async()=>{throw new Error('Native sharing must not open')},configurable:true})
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('NotAllowedError')}},configurable:true})
 })
 await page.goto('/arena?room=math')
 await page.getByRole('button',{name:'Chia sẻ phòng',exact:true}).click()
 const link=page.getByRole('textbox',{name:'Liên kết mời chơi',exact:true})
 await expect(link).toHaveValue('http://127.0.0.1:4173/arena?room=math')
 await link.focus()
 expect(await link.evaluate(input=>(input as HTMLInputElement).selectionEnd!-(input as HTMLInputElement).selectionStart!)).toBe('http://127.0.0.1:4173/arena?room=math'.length)
})

test('room chat reaches another player, stays between matches and renders text safely on mobile',async({browser})=>{
 const a=await browser.newContext(),b=await browser.newContext({viewport:{width:390,height:844}})
 try{
  for(const [context,session]of [[a,alice],[b,bob]] as const)await context.addCookies([{name:'datalab_session',value:session.sessionToken,domain:'127.0.0.1',path:'/'}])
  for(const context of [a,b])await context.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
  const p1=await a.newPage(),p2=await b.newPage()
  for(const page of [p1,p2]){await page.goto('/arena?room=sql');await expect(page.getByRole('region',{name:'Chat phòng'})).toBeVisible()}
  const text='Chào phòng SQL <img src=x onerror=alert(1)>'
  await p1.getByRole('textbox',{name:'Tin nhắn',exact:true}).fill(text)
  await p1.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
  await expect(p2.getByRole('log')).toContainText(text)
  await expect(p2.getByRole('log').locator('img')).toHaveCount(0)
  now=start+145000
  await expect(p2.getByRole('log')).toContainText(text)
  await p2.reload();await expect(p2.getByRole('log')).toContainText(text)
  expect(await p2.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await p2.screenshot({path:'/tmp/arena-room-chat-mobile.png',fullPage:true})
  await p2.getByRole('textbox',{name:'Tin nhắn',exact:true}).fill('Bản nháp vẫn còn')
  await p2.getByRole('tab',{name:/BXH/}).click()
  await expect(p2.getByRole('log')).toBeHidden()
  await expect(p2.getByRole('heading',{name:'Bảng xếp hạng',exact:true})).toBeVisible()
  now+=2000
  await p1.getByRole('textbox',{name:'Tin nhắn',exact:true}).fill('Tin mới khi đang xem BXH')
  await p1.getByRole('button',{name:'Gửi tin nhắn',exact:true}).click()
  await expect(p2.getByLabel('1 tin mới',{exact:true})).toBeVisible()
  await p2.getByRole('tab',{name:/Trò chuyện/}).click()
  await expect(p2.getByRole('textbox',{name:'Tin nhắn',exact:true})).toHaveValue('Bản nháp vẫn còn')
  await expect(p2.getByRole('log')).toContainText('Tin mới khi đang xem BXH')
  await expect(p2.getByLabel('1 tin mới',{exact:true})).toHaveCount(0)
  for(let i=0;i<14;i++){
   now+=2000
   const reply=await p1.request.post('http://127.0.0.1:4173/api/arena/sql/chat',{headers:{origin:'http://127.0.0.1:4173'},data:{text:`Cuộn tin ${i} · Nội dung trò chuyện trong phòng`}})
   expect(reply.ok()).toBe(true)
  }
  await expect(p2.getByRole('log')).toContainText('Cuộn tin 13')
  await p2.getByRole('log').evaluate(el=>{el.scrollTop=0;el.dispatchEvent(new Event('scroll'))})
  await p2.getByRole('tab',{name:/BXH/}).click()
  await p2.getByRole('tab',{name:/Trò chuyện/}).click()
  expect(await p2.getByRole('log').evaluate(el=>el.scrollTop)).toBe(0)
  await p2.setViewportSize({width:1440,height:900})
  await p2.evaluate(()=>window.scrollTo(0,0))
  await p2.screenshot({path:'/tmp/arena-room-tabs-desktop.png',fullPage:true})
  const input=await p2.getByRole('textbox',{name:'Tin nhắn',exact:true}).boundingBox()
  expect(input!.y+input!.height).toBeLessThan(900)
 }finally{await a.close();await b.close()}
})

test('popular rooms show active counts, lead the room list and can be entered directly on mobile',async({page,context})=>{
 await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
 const arena=createArena(store.db,{firstStartsAt:start})
 arena.join('sql',alice.user,now);arena.join('sql',bob.user,now);arena.join('strategy',alice.user,now)
 await page.setViewportSize({width:390,height:844})
 await page.goto('/arena')
 const popular=page.getByRole('region',{name:'Phòng đang đông người'})
 await expect(popular.getByRole('button')).toHaveCount(2)
 await expect(popular.getByRole('button').first()).toContainText('2 người đang chơi')
 await expect(page.locator('.arena-room-grid>.arena-room').first()).toHaveClass(/arena-sql/)
 await expect(page.locator('.arena-room-grid>.arena-room').nth(1)).toHaveClass(/arena-strategy/)
 await page.screenshot({path:'/tmp/arena-popular-rooms-mobile.png',fullPage:true})
 arena.leave('sql',alice.user);arena.leave('sql',bob.user)
 await page.reload()
 await expect(popular.getByRole('button')).toHaveCount(1)
 await expect(page.locator('.arena-room-grid>.arena-room').first()).toHaveClass(/arena-strategy/)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await popular.getByRole('button').click()
 await expect(page).toHaveURL(/room=strategy/)
 await expect(page.getByRole('heading',{name:'Trận bắt đầu sau'})).toBeVisible()
})

test('waiting players review only their submitted previous answers and automatically return to the new match',async({page,context})=>{
 await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
 const arena=createArena(store.db,{firstStartsAt:start})
 for(const user of [alice,bob])arena.join('sql',user.user,start-1)
 let time=start
 for(let index=0;index<5;index++){
  arena.view('sql',alice.user.id,time)
  const answer=answerIndex('sql',index)
  if(index===0||index===2)arena.answer('sql',alice.user,{matchId:String(start),index,choice:index===2?(answer+1)%4:answer},time+1000)
  const next=arena.answer('sql',bob.user,{matchId:String(start),index,choice:answer},time+2000)
  time=next.phase==='reveal'?next.endsAt:time+25000
 }
 now=time+20000
 const waiting=arena.view('sql',alice.user.id,now)
 await page.setViewportSize({width:1440,height:900})
 await page.goto('/arena?room=sql')
 await page.getByRole('button',{name:/Xem lại trận trước/}).click()
 const review=page.getByRole('region',{name:'Xem lại trận trước',exact:true})
 await expect(review).toBeVisible()
 await expect(review.getByRole('button',{name:'Xem lại câu 1',exact:true})).toBeVisible()
 await expect(review.getByRole('button',{name:'Xem lại câu 2',exact:true})).toHaveCount(0)
 await expect(review).toContainText('Bạn đã trả lời đúng!')
 await review.getByRole('button',{name:'Câu sau',exact:true}).click()
 await expect(review).toContainText('Cùng xem lại câu này nhé.')
 await expect(review.locator('.arena-review-options .is-correct')).toContainText('Đáp án đúng')
 await expect(review.locator('.arena-review-options .is-wrong')).toContainText('Bạn chọn')
 await page.screenshot({path:'/tmp/arena-previous-review-desktop.png',fullPage:true})
 await page.reload()
 await page.getByRole('button',{name:/Xem lại trận trước/}).click()
 await page.setViewportSize({width:390,height:844})
 await expect(review).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/arena-previous-review-mobile.png',fullPage:true})
 now=waiting.startsAt
 await expect(page.locator('.arena-question')).toBeVisible()
 await expect(review).toHaveCount(0)
 await expect(page.getByRole('tab',{name:/Trò chuyện/})).toBeVisible()
})

 test('create a reusable private question set and open a public community room on mobile',async({page,context})=>{
 await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
 await page.setViewportSize({width:390,height:844})
 await page.goto('/arena')
 await page.getByRole('button',{name:'Bộ câu hỏi',exact:true}).click()
 await page.getByRole('button',{name:'Tạo bộ câu hỏi',exact:true}).click()
 await page.getByLabel('Tên bộ câu hỏi',{exact:true}).fill('Kiến thức của Alice')
 for(let i=0;i<5;i++){
  const question=page.getByRole('group',{name:`Câu ${i+1}`,exact:true})
  await question.getByLabel('Nội dung',{exact:true}).fill(`Câu hỏi riêng số ${i+1}: ${'Nội dung dài để kiểm tra lưu trên máy chủ. '.repeat(5)}`)
  for(let j=0;j<4;j++)await question.getByLabel(`Đáp án ${'ABCD'[j]}`,{exact:true}).fill(`Lựa chọn ${j+1}`)
  await question.getByLabel('Đáp án đúng',{exact:true}).selectOption('2')
 }
 await page.getByRole('button',{name:'Lưu bộ câu hỏi',exact:true}).click()
 await expect(page.locator('.arena-my-sets')).toContainText('Kiến thức của Alice')
 await page.getByRole('button',{name:'Đóng',exact:true}).click()
 await page.reload()
 await page.getByRole('button',{name:'Bộ câu hỏi',exact:true}).click()
 await expect(page.locator('.arena-my-sets')).toContainText('Kiến thức của Alice')
 await page.getByRole('button',{name:'Dùng tạo phòng',exact:true}).click()
 await page.getByLabel('Tên phòng',{exact:true}).fill('Kiến thức của Alice')
 await page.getByLabel('Ai có thể vào phòng?',{exact:true}).selectOption('public')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:'/tmp/arena-create-custom-room-mobile.png',fullPage:true})
 await page.getByRole('button',{name:'Tạo phòng & vào chơi',exact:true}).click()
 await expect(page).toHaveURL(/room=friend-/)
 await expect(page.locator('.arena-match-title')).toContainText('KIẾN THỨC CỦA ALICE')
 await expect(page.locator('.arena-waiting-rules')).toContainText('Không cộng DUA')
 const id=new URL(page.url()).searchParams.get('room')!
 await expect(page.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeDisabled()
 createArena(store.db).join(id,bob.user,now)
 await expect(page.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeEnabled()
 await page.getByRole('button',{name:'Chọn đấu trường',exact:true}).click()
 await page.getByRole('button',{name:/Phòng cộng đồng/}).click()
 await expect(page.locator('.arena-community-empty')).toHaveCount(0)
 await expect(page.locator('.arena-illustrated-room').filter({hasText:'Kiến thức của Alice'})).toBeVisible()
 const other=createArena(store.db).questionSets(bob.user)
 expect(other.sets).toHaveLength(0)
 await page.locator('.arena-illustrated-room').filter({hasText:'Kiến thức của Alice'}).click()
 await expect(page).toHaveURL(new RegExp(id))
 await expect(page.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeEnabled()
 await page.getByRole('button',{name:'Bắt đầu trận',exact:true}).click()
 await expect(page.locator('.arena-question')).toContainText('Câu hỏi riêng')
 await expect(page.locator('.arena-answers button')).toHaveCount(4)
})

for(const visibility of ['public','private'])test(`host controls ${visibility} rooms and starts only with two present players`,async({browser})=>{
 test.setTimeout(60000)
 const owner=await browser.newContext(),guest=await browser.newContext()
 try{
  for(const [context,session] of [[owner,alice],[guest,bob]] as const){
   await context.addCookies([{name:'datalab_session',value:session.sessionToken,domain:'127.0.0.1',path:'/'}])
   await context.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))
  }
  const a=await owner.newPage(),b=await guest.newPage()
  await a.setViewportSize({width:390,height:844})
  await a.goto('/arena');await a.getByRole('button',{name:'+ Tạo phòng',exact:true}).click()
  await a.getByLabel('Chọn bộ câu hỏi',{exact:true}).selectOption('sql')
  await a.getByLabel('Ai có thể vào phòng?',{exact:true}).selectOption(visibility)
  await a.getByLabel('Tên phòng',{exact:true}).fill('Phòng học cùng Dứa')
  await a.getByRole('button',{name:'Tạo phòng & vào chơi',exact:true}).click()
  await expect(a.getByRole('heading',{name:'Sẵn sàng vào trận',exact:true})).toBeVisible()
  const url=a.url(),id=new URL(url).searchParams.get('room')!
  await expect(a.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeDisabled()
  now+=120000
  store.db.prepare('UPDATE arena_presence SET last_seen_at=? WHERE room_id=? AND user_id=?').run(now,id,alice.user.id)
  await expect(a.locator('.arena-question')).toHaveCount(0)
  await expect(a.locator('.arena-big-countdown')).toHaveCount(0)
  await b.goto('/arena');await b.getByRole('button',{name:/Phòng cộng đồng/}).click()
  if(visibility==='public'){
   await expect(b.locator('.arena-illustrated-room')).toHaveCount(1)
   await b.locator('.arena-illustrated-room').click()
  }else{
   await expect(b.locator('.arena-illustrated-room')).toHaveCount(0)
   await b.goto(url)
  }
  await expect(b.getByRole('heading',{name:'Chờ chủ phòng bắt đầu',exact:true})).toBeVisible()
  await expect(b.getByRole('region',{name:'Quyền chủ phòng',exact:true})).toHaveCount(0)
  await expect(a.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeEnabled()
  const state=await (await b.request.get(`/api/arena/${id}/state`)).json()
  expect((await b.request.post(`/api/arena/${id}/start`,{headers:{origin:'http://127.0.0.1:4173'},data:{matchId:state.matchId}})).status()).toBe(403)
  await a.getByLabel('Bộ câu hỏi của phòng',{exact:true}).selectOption('python')
  await expect(a.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeDisabled()
  await a.getByRole('button',{name:'Áp dụng bộ câu hỏi',exact:true}).click()
  await expect(b.locator('.arena-match-title')).toContainText('PHÒNG HỌC CÙNG DỨA')
  await expect(b.locator('.arena-room-question-source')).toContainText('Python')
  await b.getByRole('button',{name:'Chọn đấu trường',exact:true}).click()
  await expect(a.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeDisabled()
  await b.goto(url)
  await expect(a.getByRole('button',{name:'Bắt đầu trận',exact:true})).toBeEnabled()
  expect(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await a.screenshot({path:`/tmp/arena-owner-${visibility}-mobile.png`,fullPage:true})
  await a.getByRole('button',{name:'Bắt đầu trận',exact:true}).click()
  for(const page of [a,b]){
   await expect(page.locator('.arena-question')).toBeVisible()
   await expect(page.locator('.arena-host-controls')).toHaveCount(0)
   await expect(page.locator('.arena-quiz-header')).toContainText('CÂU 1')
  }
 }finally{await owner.close();await guest.close()}
})

test('lobby rankings remain beside room selection while switching room types',async({page,context})=>{
 await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
 const arena=createArena(store.db,{firstStartsAt:start})
 arena.join('sql',alice.user,now);arena.join('sql',bob.user,now)
 now=start
 arena.view('sql',alice.user.id,now)
 const answer=answerIndex()
 arena.answer('sql',alice.user,{matchId:String(start),index:0,choice:answer},now+10)
 arena.answer('sql',bob.user,{matchId:String(start),index:0,choice:(answer+1)%4},now+20)
 now+=100
 await page.setViewportSize({width:1440,height:950});await page.goto('/arena')
 const board=page.getByRole('complementary',{name:'Bảng xếp hạng Arena',exact:true})
 await expect(board).toBeVisible();await expect(board).toContainText('Alice');await expect(board).toContainText('Bob')
 await expect(board.locator('li.is-you')).toContainText('Alice')
 await page.getByRole('button',{name:/Phòng cộng đồng/}).click()
 await expect(board).toBeVisible();await expect(board).toContainText('Alice')
 const selection=(await page.locator('.arena-room-selection').boundingBox())!,bounds=(await board.boundingBox())!
 expect(bounds.x).toBeGreaterThan(selection.x+selection.width)
 await page.screenshot({path:'/tmp/arena-unified-lobby-ranking.png',fullPage:true})
 await page.setViewportSize({width:390,height:844})
 await page.getByRole('button',{name:'BXH',exact:true}).click()
 await expect(page.getByRole('dialog')).toContainText('Alice')
 await page.getByRole('button',{name:'Đóng bảng xếp hạng',exact:true}).click()
 await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('named rooms survive refresh, keep their name when the bank changes and disappear after everyone leaves',async({browser})=>{
 test.setTimeout(60000)
 const owner=await browser.newContext(),guest=await browser.newContext()
 try{
  for(const [context,session] of [[owner,alice],[guest,bob]] as const){await context.addCookies([{name:'datalab_session',value:session.sessionToken,domain:'127.0.0.1',path:'/'}]);await context.route('**/api/learning/badges',r=>r.fulfill({json:{badges:[]}}))}
  const a=await owner.newPage(),b=await guest.newPage()
  await a.goto('/arena');await a.getByRole('button',{name:'+ Tạo phòng',exact:true}).click()
  await a.getByLabel('Chọn bộ câu hỏi',{exact:true}).selectOption('sql')
  await expect(a.getByRole('button',{name:'Tạo phòng & vào chơi',exact:true})).toBeDisabled()
  await a.getByLabel('Tên phòng',{exact:true}).fill('Cùng Dứa ôn bài tối nay')
  await a.getByLabel('Ai có thể vào phòng?',{exact:true}).selectOption('public')
  await a.getByRole('button',{name:'Tạo phòng & vào chơi',exact:true}).click()
  await expect(a.locator('.arena-match-title')).toContainText('CÙNG DỨA ÔN BÀI TỐI NAY')
  const url=a.url(),id=new URL(url).searchParams.get('room')!
  await a.reload()
  await expect(a.locator('.arena-match-title')).toContainText('CÙNG DỨA ÔN BÀI TỐI NAY')
  await a.getByLabel('Bộ câu hỏi của phòng',{exact:true}).selectOption('python')
  await a.getByRole('button',{name:'Áp dụng bộ câu hỏi',exact:true}).click()
  await expect(a.locator('.arena-room-question-source')).toContainText('Python')
  await expect(a.locator('.arena-match-title')).toContainText('CÙNG DỨA ÔN BÀI TỐI NAY')
  await b.goto(url);await expect(b.locator('.arena-match-title')).toContainText('CÙNG DỨA ÔN BÀI TỐI NAY')
  await a.getByRole('button',{name:'Chọn đấu trường',exact:true}).click()
  await expect(b.locator('.arena-manual-count')).toContainText('1 người trong phòng')
  await b.getByRole('button',{name:'Chọn đấu trường',exact:true}).click()
  await expect.poll(async()=>(await a.request.get(`/api/arena/${id}/state`)).status()).toBe(404)
  await a.getByRole('button',{name:/Phòng cộng đồng/}).click()
  await expect(a.locator('.arena-illustrated-room')).toHaveCount(0)
  await a.goto(url)
  await expect(a).toHaveURL(/\/arena$/)
  await expect(a.getByRole('status').filter({hasText:'Phòng không còn tồn tại'})).toBeVisible()
 }finally{await owner.close();await guest.close()}
})

test('expired rooms return open tabs to the lobby with a closed-room notice',async({page,context})=>{
 await context.addCookies([{name:'datalab_session',value:alice.sessionToken,domain:'127.0.0.1',path:'/'}])
 await page.goto('/arena');await page.getByRole('button',{name:'+ Tạo phòng',exact:true}).click()
 await page.getByLabel('Tên phòng',{exact:true}).fill('Phòng kết nối lại')
 await page.getByLabel('Chọn bộ câu hỏi',{exact:true}).selectOption('sql')
 await page.getByRole('button',{name:'Tạo phòng & vào chơi',exact:true}).click()
 await expect(page.locator('.arena-host-controls')).toBeVisible()
 now+=31001
 await page.request.get('/api/arena')
 await expect(page).toHaveURL(/\/arena$/)
 await expect(page.getByRole('status').filter({hasText:'Phòng không còn tồn tại'})).toBeVisible()
})
