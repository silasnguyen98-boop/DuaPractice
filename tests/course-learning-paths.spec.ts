import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
import type {LearningPathDefinition} from '../shared/learning-paths'
const courses=JSON.parse(readFileSync(new URL('../server/course-catalog.json',import.meta.url),'utf8')) as {id:string;title:string;path:string}[]
const summaries=JSON.parse(readFileSync(new URL('../src/courseSummaries.json',import.meta.url),'utf8')) as {id:string;lessons:{id:string}[]}[]
const defaults=JSON.parse(readFileSync(new URL('../server/learning-path-defaults.json',import.meta.url),'utf8')) as LearningPathDefinition[]
const cards=JSON.parse(readFileSync(new URL('../server/theory-catalog.json',import.meta.url),'utf8')) as {id:string;course:string;visible:boolean}[]
async function setup(page:Page,{signedIn=false,hiddenAdvanced=false,fail=false}={}){
 await page.route('https://avatars.paths.test/**',r=>r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="12" fill="#8da968"/></svg>'}))
 const sql=summaries.find(c=>c.id==='theory/sql')!,advanced=summaries.find(c=>c.id==='theory/sql-advanced')!
 const progress=[...sql.lessons.map(l=>({course:sql.id,lesson:l.id,completed:true,updatedAt:1})),{course:sql.id,lesson:sql.lessons[0].id,completed:true,updatedAt:2},{course:sql.id,lesson:'not-a-lesson',completed:true,updatedAt:2},{course:advanced.id,lesson:advanced.lessons[0].id,completed:true,updatedAt:3}]
 await page.route('**/api/**',r=>r.fulfill({json:{items:[],entries:[],badges:[],contacts:[],unreadCount:0}}))
 await page.route('**/api/auth/session',r=>r.fulfill({json:{configured:true,user:signedIn?{id:'path-learner',name:'Bạn học',role:'student',email:'path@test.example'}:null}}))
 await page.route('**/api/learning/courses',r=>r.fulfill({json:{courses:courses.map(c=>({...c,participantCount:25,participantAvatars:['https://avatars.paths.test/a.svg']})),theoryCards:cards.map(c=>({...c,visible:hiddenAdvanced&&c.course==='theory/sql-advanced'?false:c.visible}))}}))
 await page.route('**/api/learning/paths',r=>r.fulfill(fail?{status:503,json:{error:'Unavailable'}}:{json:{paths:defaults.map(p=>({...p,participantCount:p.id==='sql'?1234:0,participantAvatars:p.id==='sql'?['https://avatars.paths.test/a.svg','https://avatars.paths.test/b.svg']:[]}))}}))
 await page.route('**/api/learning/enrollments',r=>r.fulfill({json:{enrollments:courses.map(c=>({course:c.id,status:'approved',enrolledAt:1}))}}))
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress}}))
}
for(const width of [1440,390,320])test(`levels connect course cards with arrows at ${width}px`,async({page})=>{
 await setup(page);await page.setViewportSize({width,height:1000})
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('/roadmap')
 await expect(page.getByRole('heading',{name:'Học theo lộ trình.'})).toBeVisible()
 const sql=page.locator('.path-sql')
 await expect(sql).toContainText('3 LEVEL')
 await expect(sql).toContainText('1.234 bạn đã tham gia')
 await expect(sql.locator('.course-participant-avatars img')).toHaveCount(2)
 await expect(page.locator('.path-python')).toContainText('0 bạn đã tham gia')
 await sql.getByRole('link',{name:'Khám phá lộ trình',exact:true}).click();await expect(page).toHaveURL(/track=sql/)
 await expect(page.locator('.learning-path-stage')).toHaveCount(3)
 await expect(page.locator('.learning-path-detail-meta')).toContainText('1.234 bạn đã tham gia')
 const foundation=page.locator('.learning-path-stage').first()
 await expect(foundation.getByRole('heading',{name:'Học nền tảng',exact:true})).toBeVisible()
 expect(await foundation.locator('.learning-path-course').evaluateAll(els=>els.map(el=>el.getAttribute('data-course')))).toEqual(['theory/sql','practice/sql','certification/hackerrank-sql'])
 await expect(foundation.locator('.learning-path-connector')).toHaveCount(2)
 await expect(foundation.locator('.path-tile-footer .course-participant-avatars img')).toHaveCount(3)
 await expect(foundation.locator('.theory-course-participants').first()).toContainText('25 người tham gia')
 await expect(foundation.locator('.learning-path-course-art svg.course-cover-graphic')).toHaveCount(3)
 await expect(foundation.getByRole('link',{name:'Ôn & xem cách thi'})).toHaveAttribute('href','/certification/sql/guide/hackerrank-sql?level=basic')
 await page.reload();await expect(page.locator('.learning-path-course')).toHaveCount(9)
 await page.screenshot({path:`/tmp/learning-path-chain-sql-${width}.png`,fullPage:true})
 await page.getByRole('navigation',{name:'Chọn lộ trình'}).getByRole('link',{name:'Python',exact:true}).click()
 await expect(page.locator('.learning-path-stage')).toHaveCount(3)
 await expect(page.locator('.learning-path-course')).toHaveCount(8)
 await expect(page.locator('.node-certificate')).toHaveCount(0)
 for(const href of await page.locator('.learning-path-course .path-tile-footer>a').evaluateAll(els=>els.map(el=>el.getAttribute('href'))))expect(courses.some(c=>c.path===new URL(href!,'http://localhost').pathname)).toBe(true)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 await page.screenshot({path:`/tmp/learning-path-chain-python-${width}.png`,fullPage:true})
 expect(errors).toEqual([])
})
test('progress deduplicates valid lessons and resumes the next unfinished card',async({page})=>{
 await setup(page,{signedIn:true});await page.goto('/roadmap?track=sql')
 const sql=summaries.find(c=>c.id==='theory/sql')!,practice=summaries.find(c=>c.id==='practice/sql')!,path=defaults.find(p=>p.id==='sql')!
 const total=path.levels.flatMap(l=>l.nodes).reduce((sum,n)=>sum+summaries.find(c=>c.id===n.course)!.lessons.length,0)
 await expect(page.locator('.learning-path-course[data-course="theory/sql"]')).toHaveClass(/is-complete/)
 await expect(page.locator('.learning-path-summary p')).toHaveText(`${sql.lessons.length+1}/${total} bài đã hoàn thành`)
 await expect(page.locator('.learning-path-summary a')).toHaveAttribute('href',`/practice/sql?lesson=${encodeURIComponent(practice.lessons[0].id)}`)
 await expect(page.locator('.learning-path-summary a')).toContainText('Tiếp tục học')
})
test('hidden classes are omitted; failed path API can be retried without stale cards',async({page})=>{
 await setup(page,{hiddenAdvanced:true});await page.goto('/roadmap?track=sql')
 await expect(page.locator('.learning-path-course')).toHaveCount(8)
 await expect(page.locator('.learning-path-course[data-course="theory/sql-advanced"]')).toHaveCount(0)
 await setup(page,{fail:true});await page.reload()
 await expect(page.getByRole('alert')).toContainText('Chưa tải được lộ trình')
 await expect(page.locator('.learning-path-course')).toHaveCount(0)
 await setup(page);await page.getByRole('button',{name:'Thử lại',exact:true}).click()
 await expect(page.locator('.learning-path-course')).toHaveCount(9)
})
test('Data Analyst remains separate; an empty published list has a clear state',async({page})=>{
 await setup(page);await page.goto('/roadmap')
 await expect(page.locator('.learning-path-card')).toHaveCount(2)
 await page.goto('/roadmap?track=data-analyst')
 await expect(page.locator('.rm-node')).toHaveCount(8)
 await page.route('**/api/learning/paths',r=>r.fulfill({json:{paths:[]}}))
 await page.goto('/roadmap');await expect(page.getByText(/Dứa đang chuẩn bị các lộ trình mới/)).toBeVisible()
 await expect(page.locator('.learning-path-card')).toHaveCount(0)
})

test('library style cards keep a separate participant footer in dark mode',async({page})=>{
 await setup(page,{signedIn:true});await page.addInitScript(()=>localStorage.setItem('dua-color-theme','dark'));
 await page.goto('/roadmap');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 const card=page.locator('.path-sql');await expect(card.locator('.path-tile-footer .course-participant-avatars img')).toHaveCount(2);await expect(card.locator('.path-tile-footer>a')).toHaveText('Tiếp tục học');
 await page.screenshot({path:'/tmp/path-library-hub-dark.png',fullPage:true});
 await card.getByRole('link',{name:'Tiếp tục học',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('.learning-path-course').first().locator('.path-tile-footer .theory-course-participants')).toContainText('25 người tham gia');
 await page.screenshot({path:'/tmp/path-library-detail-dark.png',fullPage:true});
})

test('a lesson left in progress in the library resumes at the same lesson from the path',async({page})=>{
 await setup(page,{signedIn:true});const course=summaries.find(c=>c.id==='theory/sql')!;const lesson=course.lessons[8].id;
 await page.route('**/api/learning/progress',r=>r.fulfill({json:{progress:[{course:course.id,lesson:course.lessons[0].id,completed:true,updatedAt:1},{course:course.id,lesson,completed:false,updatedAt:2}]}}));
 await page.goto('/theory');const card=page.locator('a.theory-course-card[href^="/theory/sql?"]').first();await expect(card).toHaveAttribute('href',`/theory/sql?lesson=${lesson}`);
 await page.goto('/roadmap?track=sql');await expect(page.locator('.learning-path-course[data-course="theory/sql"] .path-tile-footer a')).toHaveAttribute('href',`/theory/sql?lesson=${lesson}`);await expect(page.locator('.learning-path-summary a')).toHaveAttribute('href',`/theory/sql?lesson=${lesson}`);
})
