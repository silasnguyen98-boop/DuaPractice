import { parseClassCohort } from './class-cohorts.mjs'
import { createQuiz } from './quiz.mjs'
import {dailyUserMetrics, matchesDailyUserMetricsToken} from './daily-user-metrics.mjs'
import {participantRange} from './daily-leaderboard-participants.mjs'
import {createMysqlDialectRunner,dialectLessons,runDialectPractice,validateDialectRequest} from './sql-dialect-runner.mjs'
import {createSiteAnnouncement} from './site-announcement.mjs'
import {createLearningPaths} from './learning-paths.mjs'
import {excelLabs,excelLabCourse,excelLabExercises} from './excel-labs.mjs'
import {createPetSocial} from './pet-social.mjs'
import {nextRankingUpdate} from '../shared/ranking-schedule.mjs'
import {createPetRoom} from './pet-room.mjs'
import {formatDua} from '../src/duaCurrency.mjs'
import {handleDailyMissions} from './daily-missions.mjs'
import {createAnswerAccess,answerPrice} from './answer-access.mjs'
import {redactSolutions,solutionEdit} from './answer-content-policy.mjs'
import {handleTeamBattles} from './team-battles.mjs'
import {createDataChallenges} from './data-challenges.mjs'
import {createAdminRegistrations} from './admin-registrations.mjs'
import {createLessonStudy} from './lesson-study.mjs'
import {createLessonFeedback} from './lesson-feedback.mjs'
import {createFeedbackRewards} from './feedback-rewards.mjs'
import {createInbox} from './inbox.mjs'
import {createPushNotifications} from './push-notifications.mjs'
import {handleStreakGoals} from './streak-goals.mjs'
import {handlePromoCodes} from './promo-codes.mjs'
import {createWorldChat} from './world-chat.mjs'
import {createLessonContent} from './lesson-content.mjs'
import {handleShop} from './shop.mjs'
import {handleWorldEvents} from './world-events.mjs'
import {createArena,createArenaHandler} from './arena.mjs'
import {handleCommunityMissions} from './community-missions.mjs'
import {handleGiftCampaigns} from './gift-campaigns.mjs'
import {handleProClaims} from './pro-claims.mjs'
import {createZoomEnrollmentMailer,createZoomEnrollmentWorker} from './zoom-enrollment-mail.mjs'
import {proDurations} from './pro-membership.mjs'
import {requiresProAccount,hasCourseTier} from './pro-only-courses.mjs'
import {previewElearningCourse} from './elearning-model.mjs'
import {isAdminOnlyCourse,isUpcomingDomainCourse} from './admin-only-courses.mjs'
import { readFileSync } from 'node:fs'
const enrollmentCatalog = JSON.parse(readFileSync(new URL('./course-catalog.json', import.meta.url), 'utf8'))
const bankingSqlLessons=new Map(["sql-banking-fraud", "sql-banking-debt-collection", "sql-digital-banking"].flatMap(id=>JSON.parse(readFileSync(new URL('./'+id+'-catalog.json',import.meta.url),'utf8')).lessons.map(l=>[l.id,id])))
const sqlCreditLessonIds=new Set(JSON.parse(readFileSync(new URL('./sql-credit-catalog.json',import.meta.url),'utf8')).lessons.map(lesson=>lesson.id))
const sqlRetailBankingLessonIds=new Set(JSON.parse(readFileSync(new URL('./sql-retail-banking-catalog.json',import.meta.url),'utf8')).lessons.map(lesson=>lesson.id))
const sqlProductLessonIds=new Set(JSON.parse(readFileSync(new URL('./sql-product-catalog.json',import.meta.url),'utf8')).lessons.map(lesson=>lesson.id))
const sqlMarketingLessonIds=new Set(JSON.parse(readFileSync(new URL('./sql-marketing-catalog.json',import.meta.url),'utf8')).lessons.map(lesson=>lesson.id))
const sqlTheoryLessonIds = new Set(JSON.parse(readFileSync(new URL('./sql-theory-catalog.json', import.meta.url), 'utf8')).map(lesson => lesson.id))
const availabilityOptions = JSON.parse(readFileSync(new URL('./class-availability.json', import.meta.url), 'utf8'))
const elearningCourses = JSON.parse(readFileSync(new URL('./elearning-content.json', import.meta.url), 'utf8'))
const elearningById = new Map(elearningCourses.map(course => [course.id, course]))
const enrollmentCourses = new Set(enrollmentCatalog.filter(course => !course.id.startsWith('classes/')).map(course => course.id))
import { createAdvancedRunner } from './sql-advanced-runner.mjs'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { createStore, token } from './store.mjs'
import { createGoogleProvider } from './google.mjs'
import { createWelcomeMailer, createWelcomeWorker } from './welcome-mail.mjs'
import {resourceCategories, validateResource} from './resource-model.mjs'
import {validateNotification} from './notification-model.mjs'
export const protectedActions = new Set(['basic-practice', 'practice', 'hackerrank-guide', 'certificate-guide', 'ai', 'run-example', 'view-answer', 'view-result'])
export const allowedRoles = new Set(['plus', 'student', 'admin'])
export function safeReturnTo(value, origin) {
  try {
    if (!value || !value.startsWith('/') || value.startsWith('//') || Array.from(value).some(character => character === '\\' || character.charCodeAt(0) <= 32)) return '/theory/da101'
    const url = new URL(value, origin)
    if (url.origin !== origin || url.pathname.startsWith('/api/')) return '/theory/da101'
    return `${url.pathname}${url.search}${url.hash}`
  } catch { return '/theory/da101' }
}
function cookies(request) {
  const result = {}
  for (const part of (request.headers.cookie || '').split(';')) {
    const at = part.indexOf('=')
    if (at > 0) result[part.slice(0, at).trim()] = part.slice(at + 1).trim()
  }
  return result
}
async function readJson(request, limit = 2048) {
  let body = ''
  for await (const chunk of request) {
    body += chunk
    if (Buffer.byteLength(body) > limit) throw new Error('BODY_TOO_LARGE')
  }
  return JSON.parse(body || '{}')
}
export function createAuthServer({ origin, store, provider, configured = true, sessionDuration = 30 * 86400000, log = console, advancedRunner = createAdvancedRunner(), arena = createArena(store.db) }) {
  const dataChallenges = createDataChallenges(store)
  const hasEnrollmentCourse = id => typeof id === 'string' && (id.startsWith('classes/') ? Boolean(store.classCohorts.get(id)) : enrollmentCourses.has(id))
  const quiz = createQuiz(store.db)
  const petRoom=createPetRoom(store.db)
  const worldChat=createWorldChat(store.db)
  const petSocial=createPetSocial(store.db,{resolvePeer:petRoom.resolvePeer,notify:ids=>{try{worldChat.notifyPrivate(ids)}finally{petRoom.notifySocial(ids)}}})
  const inbox=createInbox(store.db)
  const feedbackRewards=createFeedbackRewards(store.db)
  const learningPaths=createLearningPaths(store)
  const handleArena = createArenaHandler(arena)
  const lessonContent = createLessonContent(store.db)
  const answerAccess=createAnswerAccess(store.db,{apply:(course,lessons)=>lessonContent.apply(course,lessons),hasAccess:(user,course)=>user.role==='admin'||(!isAdminOnlyCourse(course)&&store.hasCourseAccess(user,course)&&(!requiresProAccount(course)||hasCourseTier(user.role,course)||store.promoCodes.hasCourseAccess(user.id,course)))})
  const lessonFeedback = createLessonFeedback(store.db)
  const adminRegistrations = createAdminRegistrations(store)
  const lessonStudy = createLessonStudy(store.db)
  const appUrl = new URL(origin)
  if (appUrl.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(appUrl.hostname)) throw new Error('APP_ORIGIN must use HTTPS')
  origin = appUrl.origin
  const mysqlDialect=createMysqlDialectRunner()
  const siteAnnouncement=createSiteAnnouncement(store.db)
  const pushNotifications=createPushNotifications({db:store.db,origin,log})
  const secure = appUrl.protocol === 'https:'
  const sessionName = secure ? '__Host-datalab_session' : 'datalab_session'
  const attemptName = secure ? '__Host-datalab_oauth' : 'datalab_oauth'
  const redirectUri = `${origin}/api/auth/google/callback`
  const cookie = (name, value, age) => `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure ? '; Secure' : ''}`
  const json = (response, code, body) => { response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); response.end(JSON.stringify(body)) }
  const redirect = (response, location) => { response.writeHead(303, { Location: location }); response.end() }
  // Bound start requests without keeping unbounded per-IP state or trusting X-Forwarded-For.
  let starts = 0, windowEnds = Date.now() + 60000
  const server = createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Referrer-Policy', 'no-referrer')
    const url = new URL(request.url, origin)
    const jar = cookies(request)
    try {
      if (/^\/api\/(?:admin\/)?data-challenges(?:\/|$)/.test(url.pathname)) {
        return await dataChallenges({request,response,url,origin,json,readJson,sessionUser:()=>store.session(jar[sessionName])})
      }
      if (url.pathname === '/api/learning/quiz') {
        return await quiz.handle({ request, response, url, user: store.session(jar[sessionName]), origin, json, readJson })
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/home') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Vui lòng đăng nhập để xem tổng quan học tập.'})
        const {complete,total,missions,bundle} = store.dailyMissions.view(user.id)
        return json(response,200,{
          ...store.homeLearningOverview(user),
          quizzes:quiz.summary(user.id),
          daily:{complete,total,missions:missions.map(({id,title,complete,claimed,tier})=>({id,title,complete,claimed,tier})),diamondReady:bundle.complete&&!bundle.claimed&&user.role!=='admin'},
        })
      }
      if (request.method === 'GET' && /^\/api\/(reports|dashboard)\/(daily-user-metrics|daily-leaderboard-participants)$/.test(url.pathname)) {
        if (url.pathname.startsWith('/api/reports/')) {
          const token = process.env.DAILY_USER_METRICS_TOKEN
          if (!token) return json(response, 404, { error: 'Report unavailable.' })
          if (!matchesDailyUserMetricsToken(request.headers.authorization, token)) {
            return json(response, 401, { error: 'Invalid report token.' })
          }
        } else {
          const user = store.session(jar[sessionName])
          if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để xem báo cáo.' })
          if (user.role !== 'admin' && !user.isMod) {
            return json(response, 403, { error: 'Chỉ Admin và Mod được xem báo cáo.' })
          }
        }
        if (url.pathname.endsWith('/daily-user-metrics')) {
          return json(response, 200, { rows: dailyUserMetrics(store.db) })
        }
        const now = Date.now()
        const range = participantRange(url.searchParams, now)
        if (!range) return json(response, 400, {error:'Chọn tối đa 366 ngày đã kết thúc theo giờ Việt Nam.'})
        return json(response, 200, store.leaderboardParticipantReport(range, now))
      }
      if (url.pathname === '/api/site-announcement' || url.pathname === '/api/admin/site-announcement') {
        const admin = url.pathname.startsWith('/api/admin/')
        return await siteAnnouncement({request,response,admin,user:admin ? store.session(jar[sessionName]) : null,origin,json,readJson})
      }
      const excelLabMatch=/^\/api\/learning\/excel-labs\/([a-z-]+)$/.exec(url.pathname)
      if(excelLabMatch){
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập.'})
        if(excelLabMatch[1]==='python-excel'&&user.role!=='admin')return json(response,403,{error:'Lớp này chỉ dành cho quản trị viên.'})
        if(request.method!=='GET')return json(response,405,{error:'Phương thức không hợp lệ.'})
        const course=excelLabs.get(excelLabMatch[1])
        return course?json(response,200,{course}):json(response,404,{error:'Không tìm thấy lớp học.'})
      }
      if(['/api/learning/answers','/api/learning/answer-check'].includes(url.pathname)){
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập để mở lời giải.'})
        try{
          if(request.method==='GET'&&url.pathname==='/api/learning/answers'){
            const result=answerAccess.view(user.id,url.searchParams.get('course'),url.searchParams.get('lesson'))
            if(url.searchParams.get('status')==='1'){const {content,...status}=result;return json(response,200,status)}
            return json(response,200,result)
          }
          if(request.method!=='POST')return json(response,405,{error:'Phương thức không hợp lệ.'})
          if(request.headers.origin!==origin||!['same-origin','none',undefined].includes(request.headers['sec-fetch-site']))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
          let body;try{body=await readJson(request,4000)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
          if(url.pathname==='/api/learning/answer-check')return json(response,200,answerAccess.check(user.id,body??{}))
          return json(response,200,answerAccess.purchase(user.id,body?.course,body?.lesson,body?.confirmed,Date.now(),body?.expectedPrice??null))
        }catch(e){if(e.status)return json(response,e.status,{error:e.message});throw e}
      }
      if(url.pathname==='/api/learning/daily-missions'||url.pathname.startsWith('/api/learning/daily-missions/'))return await handleDailyMissions({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson})
      if(url.pathname==='/api/team-battles'||url.pathname.startsWith('/api/team-battles/')||(url.pathname==='/api/admin/team-battles'||url.pathname.startsWith('/api/admin/team-battles/')))return await handleTeamBattles({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson})
      if(url.pathname==='/api/push'||url.pathname.startsWith('/api/push/'))return await pushNotifications.handle({request,response,url,user:store.session(jar[sessionName]),sessionToken:jar[sessionName],json,readJson})
      if(url.pathname==='/api/learning/lesson-study')return await lessonStudy.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson,hasAccess:course=>{const current=store.session(jar[sessionName]);return current&&(current.role==='admin'||(!isAdminOnlyCourse(course)&&store.hasCourseAccess(current,course)&&(!requiresProAccount(course)||hasCourseTier(current.role,course)||store.promoCodes.hasCourseAccess(current.id,course))))}})
      if(url.pathname==='/api/admin/registrations')return await adminRegistrations.handle({request,response,url,user:store.session(jar[sessionName]),sessionUser:()=>store.session(jar[sessionName]),origin,json,readJson})
      if(['/api/learning/lesson-feedback','/api/admin/lesson-feedback'].includes(url.pathname))return await lessonFeedback.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson})
      if(url.pathname==='/api/admin/feedback-rewards')return await feedbackRewards.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson})
      if(url.pathname==='/api/inbox'||url.pathname.startsWith('/api/inbox/'))return await inbox.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson})
      if(url.pathname==='/api/pet-social'||url.pathname.startsWith('/api/pet-social/'))return await petSocial.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson})
      if(url.pathname==='/api/pet-room'||url.pathname.startsWith('/api/pet-room/'))return await petRoom.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson,sessionUser:()=>store.session(jar[sessionName])})
      if(url.pathname.startsWith('/api/world-chat/'))return await worldChat.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson,sessionUser:()=>store.session(jar[sessionName])})
      if(url.pathname==='/api/learning/activity'){
        if(request.method!=='GET')return json(response,405,{error:'Phương thức không hợp lệ.'})
        const raw=url.searchParams.get('after'),after=raw===null?null:Number(raw)
        if(after!==null&&(!Number.isSafeInteger(after)||after<0))return json(response,400,{error:'Mốc hoạt động không hợp lệ.'})
        return json(response,200,store.learningActivity.list(after))
      }
      store.expireProMemberships()
      if (['/api/admin/lesson-content','/api/learning/lesson-content'].includes(url.pathname)) {
        const user=store.session(jar[sessionName]),admin=url.pathname.startsWith('/api/admin/')
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập.'})
        if(admin&&user.role!=='admin')return json(response,403,{error:'Chỉ quản trị viên mới được chỉnh sửa nội dung.'})
        const course=url.searchParams.get('course')
        if(request.method==='GET'){
          if(admin&&!course)return json(response,200,{courses:lessonContent.courses()})
          if(!lessonContent.has(course))return json(response,404,{error:'Không tìm thấy lớp học.'})
          if(!admin&&user.role!=='admin'&&((isAdminOnlyCourse(course))||!store.hasCourseAccess(user,course)||(requiresProAccount(course)&&!hasCourseTier(user.role,course)&&!store.promoCodes.hasCourseAccess(user.id,course))))return json(response,403,{error:'Bạn chưa có quyền học lớp này.'})
          return json(response,200,admin?lessonContent.read(course):{edits:lessonContent.changes(course).map(edit=>({...edit,changes:edit.changes.filter(change=>!solutionEdit(change.path))}))})
        }
        if(admin&&request.method==='PUT'){
          if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Nguồn yêu cầu không hợp lệ.'})
          let body;try{body=await readJson(request,1024*1024)}catch{return json(response,400,{error:'Nội dung quá dài hoặc dữ liệu không hợp lệ.'})}
          const result=lessonContent.save(course,body.lesson,body.fields,body.revision,user.id)
          if(result.status===200)store.recordAdminEvent(user.id,'lesson.updated',`${course}:${body.lesson}`,{course,lesson:body.lesson,revision:result.revision})
          return json(response,result.status,result)
        }
        return json(response,405,{error:'Phương thức không hỗ trợ.'})
      }

      if((url.pathname.startsWith('/api/promo-codes/')||url.pathname.startsWith('/api/admin/promo-codes'))&&await handlePromoCodes({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson}))return
      if(url.pathname==='/api/shop'||url.pathname.startsWith('/api/shop/'))return await handleShop({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson,refreshCompanion:petRoom.refreshCompanion})
      if(url.pathname === '/api/arena' || url.pathname.startsWith('/api/arena/')) return await handleArena({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson,sessionUser:()=>store.session(jar[sessionName])})
      if(url.pathname==='/api/learning/paths'||url.pathname==='/api/admin/learning-paths'||url.pathname.startsWith('/api/admin/learning-paths/'))return await learningPaths.handle({request,response,url,user:store.session(jar[sessionName]),origin,json,readJson})
      if((url.pathname==='/api/world/events'||url.pathname.startsWith('/api/admin/world-events'))&&await handleWorldEvents({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson}))return
      if((url.pathname==='/api/community-missions'||url.pathname.startsWith('/api/admin/community-missions'))&&await handleCommunityMissions({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson}))return
      if(url.pathname.startsWith('/api/gift-campaigns/')||url.pathname.startsWith('/api/admin/gift-')) {
        if(await handleGiftCampaigns({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson}))return
      }
      if (url.pathname === '/api/pro-program/claim' || url.pathname.startsWith('/api/admin/pro-claims')) {
        if(await handleProClaims({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson}))return
      }
      if (url.pathname === '/api/pro-program/stats' && request.method === 'GET') return json(response, 200, store.proProgramStats())
      if (request.method === 'GET' && url.pathname === '/api/health') {
        store.db.prepare('SELECT 1').get()
        return json(response, 200, { ok: true })
      }
      if(url.pathname==='/api/community/mentions' && request.method==='GET'){
        if(!store.session(jar[sessionName]))return json(response,401,{error:'Vui lòng đăng nhập.'})
        const query=(url.searchParams.get('q') || '').trim()
        return json(response,200,{users:query.length>=1 && query.length<=60?store.communityMentionUsers(query):[]})
      }
      const interaction=/^\/api\/community\/posts\/(\d+)\/(likes|comments)$/.exec(url.pathname)
      if(interaction && ['GET','PUT','POST','DELETE'].includes(request.method)){
        const id=Number(interaction[1]),kind=interaction[2]
        if(!Number.isSafeInteger(id)||!store.communityPostExists(id))return json(response,404,{error:'Bài đăng không còn tồn tại.'})
        if(request.method==='GET' && kind==='comments'){
          const page=Number(url.searchParams.get('page') || 1)
          if(!Number.isSafeInteger(page)||page<1||page>1000000)return json(response,400,{error:'Trang không hợp lệ.'})
          return json(response,200,store.communityComments(id,page))
        }
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập để tương tác.'})
        if(request.headers.origin!==origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body;try{body=await readJson(request,16000)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
        if(kind==='likes' && request.method==='PUT'){
          if(typeof body?.liked!=='boolean')return json(response,400,{error:'Trạng thái tim không hợp lệ.'})
          return json(response,200,store.setCommunityLike(id,user.id,body.liked))
        }
        if(kind==='comments' && request.method==='DELETE'){
          if(!Number.isSafeInteger(body?.id))return json(response,400,{error:'Bình luận không hợp lệ.'})
          return store.deleteCommunityComment(body.id,id,user)?json(response,200,{ok:true}):json(response,404,{error:'Không có quyền xóa bình luận này.'})
        }
        if(kind==='comments' && request.method==='POST'){
          const content=typeof body?.content==='string'?body.content.trim():''
          if(!content || content.length>2000)return json(response,400,{error:'Bình luận cần từ 1 đến 2.000 ký tự.'})
          try{return json(response,201,{id:store.createCommunityComment(id,user.id,content,store.resolveCommunityMentions(content,body.mentions))})}
          catch(error){if(error.message==='COMMENT_TOO_FAST')return json(response,429,{error:'Vui lòng đợi 5 giây trước khi gửi bình luận tiếp.'});throw error}
        }
        return json(response,405,{error:'Phương thức không hợp lệ.'})
      }
      if(url.pathname === '/api/community/posts' && ['GET','POST','DELETE'].includes(request.method)) {
        if(request.method==='GET') {
          const page=Number(url.searchParams.get('page') || 1)
          if(!Number.isSafeInteger(page)||page<1||page>1000000) return json(response,400,{error:'Trang không hợp lệ.'})
          return json(response,200,store.communityPosts(page,store.session(jar[sessionName])?.id))
        }
        const user=store.session(jar[sessionName])
        if(!user) return json(response,401,{error:'Vui lòng đăng nhập để chia sẻ.'})
        if(request.headers.origin!==origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body
        try{body=await readJson(request,16000)}catch{return json(response,400,{error:'Nội dung không hợp lệ.'})}
        if(request.method==='DELETE') {
          if(!Number.isSafeInteger(body?.id)||body.id<1) return json(response,400,{error:'Bài đăng không hợp lệ.'})
          return store.deleteCommunityPost(body.id,user)?json(response,200,{ok:true}):json(response,404,{error:'Không tìm thấy bài đăng hoặc bạn không có quyền xóa.'})
        }
        const content=typeof body?.content==='string'?body.content.trim():''
        if(!content || content.length>2000) return json(response,400,{error:'Vui lòng nhập nội dung từ 1 đến 2.000 ký tự.'})
        try{return json(response,201,{id:store.createCommunityPost(user.id,content,store.resolveCommunityMentions(content,body.mentions))})}
        catch(error){if(error.message==='POST_TOO_FAST') return json(response,429,{error:'Bạn vui lòng đợi 30 giây trước khi đăng tiếp.'});throw error}
      }
      const memberRoute=/^\/api\/members\/([A-Za-z0-9_-]{1,128})$/.exec(url.pathname)
      if(memberRoute){
        if(request.method!=='GET')return json(response,405,{error:'Phương thức không hợp lệ.'})
        if(!store.session(jar[sessionName]))return json(response,401,{error:'Vui lòng đăng nhập để ghé thăm.'})
        const profile=store.memberProfile(memberRoute[1])
        return profile?json(response,200,profile):json(response,404,{error:'Không tìm thấy hồ sơ này.'})
      }
      if(request.method==='POST' && url.pathname==='/api/learning/garden/study'){
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập.'})
        if(request.headers.origin!==origin || (request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body
        try{body=await readJson(request,2000)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
        if(!body || typeof body.course!=='string' || !hasEnrollmentCourse(body.course) || !store.hasCourseAccess(user,body.course) || (isAdminOnlyCourse(body.course)&&user.role!=='admin') || (requiresProAccount(body.course)&&!hasCourseTier(user.role,body.course)&&!store.promoCodes.hasCourseAccess(user.id,body.course)))return json(response,403,{error:'Bạn chưa có quyền học lớp này.'})
        try{return json(response,200,store.gardenStudy(user.id,body))}catch(error){return json(response,400,{error:error.message})}
      }
      if (url.pathname === '/api/learning/garden' && ['GET','POST'].includes(request.method)) {
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập để chăm sóc khu vườn.'})
        if(request.method==='GET')return json(response,200,{garden:store.garden(user.id)})
        if(request.headers.origin!==origin || (request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body
        try {body=await readJson(request,16384)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
        try {return json(response,200,{garden:store.gardenAction(user.id,body)})}
        catch(error){return json(response,400,{error:error.message})}
      }
      if (url.pathname === '/api/learning/badges' && ['GET','POST'].includes(request.method)) {
        const user=store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Vui lòng đăng nhập.'})
        if (request.method==='GET') return json(response,200,{badges:store.pendingBadges(user.id)})
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body
        try {body=await readJson(request,1000)} catch {return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
        if(typeof body?.id!=='string') return json(response,400,{error:'Huy hiệu không hợp lệ.'})
        store.celebrateBadge(user.id,body.id)
        return json(response,200,{ok:true})
      }
      if (request.method === 'GET' && url.pathname === '/api/notifications') {
        const user = store.session(jar[sessionName]), page = Number(url.searchParams.get('page') || 1), seenAt = Number(url.searchParams.get('seenAt') || 0)
        if (!Number.isSafeInteger(page) || page < 1 || page > 1000000 || !Number.isSafeInteger(seenAt) || seenAt < 0) return json(response,400,{error:'Trang hoặc trạng thái đọc không hợp lệ.'})
        return json(response,200,store.listNotifications({page,userId:user?.id,unreadOnly:url.searchParams.get('filter') === 'unread',readThrough:user ? store.notificationReadThrough(user.id) : seenAt}))
      }
      if (request.method === 'POST' && url.pathname === '/api/notifications/read') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Vui lòng đăng nhập.'})
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        return json(response,200,{readThrough:store.readNotifications(user.id)})
      }
      const notificationView = /^\/api\/notifications\/((?:teacher-day-2026(?::|%3[aA]))?[a-zA-Z0-9-]{1,100})\/view$/.exec(url.pathname)
      if (request.method === 'POST' && notificationView) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Vui lòng đăng nhập.'})
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        if (!store.viewNotification(decodeURIComponent(notificationView[1]),user.id)) return json(response,404,{error:'Không tìm thấy thông báo.'})
        return json(response,200,{ok:true})
      }
      const notificationRoute = /^\/api\/admin\/notifications\/([a-zA-Z0-9-]{1,100})(\/publish)?$/.exec(url.pathname)
      if (url.pathname === '/api/admin/notifications' || notificationRoute) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Vui lòng đăng nhập.'})
        if (user.role !== 'admin') return json(response,403,{error:'Chỉ quản trị viên mới được đăng thông báo.'})
        if (request.method === 'GET' && !notificationRoute) {
          const page = Number(url.searchParams.get('page') || 1)
          if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) return json(response,400,{error:'Trang không hợp lệ.'})
          return json(response,200,store.listNotifications({admin:true,page}))
        }
        const publish = request.method === 'POST' && notificationRoute?.[2]
        const create = request.method === 'POST' && !notificationRoute
        const edit = ['PATCH','DELETE'].includes(request.method) && notificationRoute && !notificationRoute[2]
        if (!publish && !create && !edit) return json(response,405,{error:'Phương thức không hợp lệ.'})
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        if (publish) {
          const result = store.publishNotification(notificationRoute[1])
          if (!result) return json(response,404,{error:'Không tìm thấy thông báo.'})
          if (!result.alreadyPublished) store.recordAdminEvent(user.id,'notification.published',notificationRoute[1],{})
          return json(response,200,{ok:true,...result})
        }
        if (request.method === 'DELETE') {
          const removed = store.deleteNotification(notificationRoute[1])
          if (!removed) return json(response,404,{error:'Không tìm thấy thông báo.'})
          store.recordAdminEvent(user.id,'notification.deleted',notificationRoute[1],{title:removed.title})
          return json(response,200,{ok:true})
        }
        let value
        try {value = validateNotification(await readJson(request,16000))}
        catch (error) {return json(response,400,{error:error.message === 'BODY_TOO_LARGE' ? 'Thông báo quá dài.' : error instanceof SyntaxError ? 'Dữ liệu không hợp lệ.' : error.message})}
        const current = store.session(jar[sessionName])
        if (!current || current.role !== 'admin') return json(response,403,{error:'Quyền quản trị đã thay đổi.'})
        const id = store.saveNotification(value,notificationRoute?.[1])
        if (!id) return json(response,404,{error:'Không tìm thấy thông báo.'})
        store.recordAdminEvent(current.id,create ? 'notification.created' : 'notification.updated',id,{title:value.title})
        return json(response,create ? 201 : 200,{ok:true,id})
      }
      const resourceRoute = /^\/api\/admin\/resources\/([a-zA-Z0-9-]{1,100})$/.exec(url.pathname)
      const publicResources = url.pathname === '/api/resources'
      const adminResources = url.pathname === '/api/admin/resources' || Boolean(resourceRoute)
      if (publicResources || adminResources) {
        let admin
        if (adminResources) {
          admin = store.session(jar[sessionName])
          if (!admin) return json(response, 401, {error: 'Vui lòng đăng nhập.'})
          if (admin.role !== 'admin') return json(response, 403, {error: 'Chỉ quản trị viên mới được quản lý tài nguyên.'})
        }
        if (request.method === 'GET' && !resourceRoute) {
          const page = Number(url.searchParams.get('page') || 1), category = url.searchParams.get('category') || ''
          if (!Number.isSafeInteger(page) || page < 1 || page > 1000000 || (category && !Object.hasOwn(resourceCategories, category))) return json(response, 400, {error: 'Bộ lọc hoặc trang không hợp lệ.'})
          return json(response, 200, store.listResources({page, category, search: (url.searchParams.get('search') || '').trim().slice(0, 200), admin: adminResources}))
        }
        if (!adminResources || !['POST','PATCH','DELETE'].includes(request.method) || (request.method === 'POST' ? Boolean(resourceRoute) : !resourceRoute)) return json(response, 405, {error: 'Phương thức không hợp lệ.'})
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, {error: 'Yêu cầu không hợp lệ.'})
        const currentAdmin = store.session(jar[sessionName])
        if (!currentAdmin || currentAdmin.role !== 'admin') return json(response, 403, {error: 'Quyền quản trị đã thay đổi.'})
        if (request.method === 'DELETE') {
          if (!store.deleteResource(resourceRoute[1])) return json(response, 404, {error: 'Không tìm thấy tài nguyên.'})
          store.recordAdminEvent(currentAdmin.id, 'resource.deleted', resourceRoute[1], {})
          return json(response, 200, {ok: true})
        }
        let value
        try { value = validateResource(await readJson(request, 16000)) }
        catch (error) { return json(response, 400, {error: error.message === 'BODY_TOO_LARGE' ? 'Thông tin tài nguyên quá dài.' : error instanceof SyntaxError ? 'Dữ liệu không hợp lệ.' : error.message}) }
        const id = store.saveResource(value, resourceRoute?.[1])
        if (!id) return json(response, 404, {error: 'Không tìm thấy tài nguyên.'})
        store.recordAdminEvent(currentAdmin.id, request.method === 'POST' ? 'resource.created' : 'resource.updated', id, {title: value.title, visible: value.visible})
        return json(response, request.method === 'POST' ? 201 : 200, {ok: true, id})
      }
      if (request.method === 'GET' && ['/api/admin/domain-knowledge','/api/admin/data-driven-marketing','/api/admin/financial-analytics','/api/admin/banking-analytics','/api/admin/ecommerce-analytics','/api/admin/operations-analytics','/api/admin/product-analytics'].includes(url.pathname)) {
        const user=store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Vui lòng đăng nhập.'})
        const name=url.pathname.split('/').at(-1),course=`theory/${name}`
        if(user.role!=='admin'&&(isAdminOnlyCourse(course)||!store.hasCourseAccess(user,course)))return json(response,403,{error:'Bạn chưa có quyền học lớp này.'})
        const content=JSON.parse(readFileSync(new URL(`./${name}.json`,import.meta.url),'utf8'))
        const lessons=lessonContent.apply(`theory/${name}`,content.lessons)
        return json(response,200,{...content,lessons:user.role==='admin'?lessons:redactSolutions(lessons)})
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/courses') {
        const admin=store.session(jar[sessionName])?.role==='admin'
        return json(response, 200, { courses: store.publicCourseCommunity().filter(c=>c.visible !== false && (admin || !isAdminOnlyCourse(c.id))), theoryCards: store.theoryCourses().filter(c=>admin || !isAdminOnlyCourse(c.course) || isUpcomingDomainCourse(c.course)).map(c=>!admin && isUpcomingDomainCourse(c.course)?{...c,status:'updating'}:c), practiceCards: store.practiceCourses().filter(c=>admin || !isAdminOnlyCourse(c.course)) })
      }
      if(request.method==='PATCH' && url.pathname==='/api/auth/profile'){
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập để đổi tên hiển thị.'})
        if(request.headers.origin!==origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body;try{body=await readJson(request)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
        const raw=typeof body?.name==='string'?body.name:''
        if(/[\p{Cc}\p{Cf}]/u.test(raw))return json(response,400,{error:'Tên không được chứa ký tự điều khiển hoặc ký tự ẩn.'})
        const name=raw.normalize('NFC').trim().replace(/\s+/gu,' ')
        if([...name].length<2 || [...name].length>60)return json(response,400,{error:'Tên hiển thị cần từ 2 đến 60 ký tự.'})
        return json(response,200,{user:store.updateDisplayName(user.id,name)})
      }
      if (request.method === 'GET' && url.pathname === '/api/auth/session') {
        const user = store.session(jar[sessionName])
        let hackerRankAccess = false
        if (user) hackerRankAccess = store.hasCourseAccess(user,'certification/hackerrank-sql') || store.hasCourseAccess(user,'certification/hackerrank-sql-advanced')
        const attendance=user?store.attendance(user.id):null
        const monthlyAttendance=user?store.monthlyAttendance.visit(user.id):null
        return json(response, 200, { user: user ? { ...user, ...store.session(jar[sessionName]), hackerRankAccess, attendance, monthlyAttendance } : null, configured })
      }
      if (request.method === 'GET' && url.pathname === '/api/auth/check') {
        const user = store.session(jar[sessionName])
        if (url.searchParams.get('action') === 'hackerrank-guide' && user) { response.statusCode = (store.hasCourseAccess(user,'certification/hackerrank-sql') || store.hasCourseAccess(user,'certification/hackerrank-sql-advanced')) ? 204 : 403; return response.end() }
        if (url.searchParams.get('action') === 'certificate-guide' && url.searchParams.get('course')) { response.statusCode = !user ? 401 : store.hasCourseAccess(user,url.searchParams.get('course')) ? 204 : 403; return response.end() }
        response.statusCode = !user ? 401 : (url.searchParams.get('action') === 'admin' ? user.role !== 'admin' : ['practice', 'certificate-guide'].includes(url.searchParams.get('action')) && !allowedRoles.has(user.role) && !store.hasAnyCourseAccess(user.id)) ? 403 : 204
        return response.end()
      }
      if(['/api/learning/streak-goal','/api/learning/streak-leaderboard','/api/learning/streak-chest'].includes(url.pathname)&&await handleStreakGoals({request,response,url,user:store.session(jar[sessionName]),store,origin,json,readJson}))return
      if (request.method === 'GET' && url.pathname === '/api/learning/ranking-positions') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Đăng nhập để xem thứ hạng.'})
        const period = url.searchParams.get('period') || 'week'
        if (!['week','previous-week','month','all'].includes(period)) return json(response,400,{error:'Kỳ xếp hạng không hợp lệ.'})
        const now = Date.now()
        const rank = key => store.dailyRankings.board(key,user.id,now).currentUser?.rank ?? null
        const battle = store.teamBattles.dailyStandings(user.id,null,now).battle
        const team = battle?.teams.find(team=>team.key===battle.me?.team)
        return json(response,200,{
          level:rank(`study:all:${period}`),wealth:rank('wealth:assets'),
          goals:rank('streak'),pets:rank('pets:collection'),
          warrior:team?.contributors?.find(member=>member.isMe)?.rank??null
        })
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/practice-leaderboard') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Đăng nhập để xem bảng xếp hạng.'})
        const course = url.searchParams.get('course')
        if (!store.coursePolicies().some(item=>item.id===course && item.id.startsWith('practice/'))) return json(response,400,{error:'Lớp thực hành không hợp lệ.'})
        return json(response,200,store.dailyRankings.board(`practice:${course}`,user.id))
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/cafe-leaderboard') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, {error:'Đăng nhập để xem bảng xếp hạng.'})
        return json(response, 200, store.cafeLeaderboard(user.id))
      }
      if (request.method === 'GET' && ['/api/learning/pet-leaderboard', '/api/learning/pet-investment-leaderboard'].includes(url.pathname)) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, {error:'Đăng nhập để xem bảng xếp hạng.'})
        return json(response, 200, store.dailyRankings.board(url.pathname === '/api/learning/pet-investment-leaderboard' ? 'pets:investment' : 'pets:collection', user.id))
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/wealth-leaderboard') {
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Đăng nhập để xem bảng xếp hạng.'})
        const period=url.searchParams.get('period')||'all'
        if(!['all','week','previous-week'].includes(period))return json(response,400,{error:'Kỳ xếp hạng không hợp lệ.'})
        return json(response,200,store.dailyRankings.board('wealth:assets',user.id))
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/leaderboard') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Đăng nhập để xem bảng xếp hạng.' })
        const subject = url.searchParams.get('subject') || 'all'
        if (!['all', 'sql', 'python'].includes(subject)) return json(response, 400, { error: 'Môn học không hợp lệ.' })
        const period = url.searchParams.get('period') || 'all'
        if (!['all', 'week', 'previous-week', 'previous-month', 'month', 'year'].includes(period)) return json(response, 400, { error: 'Kỳ xếp hạng không hợp lệ.' })
        return json(response, 200, store.dailyRankings.board(`study:${subject}:${period}`,user.id))
      }
      if (request.method === 'POST' && ['/api/learning/sql-dialect/execute','/api/practice/sql-dialect/execute'].includes(url.pathname)) {
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Đăng nhập để chạy SQL.'})
        if(request.headers.origin!==origin||(request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        const practice=url.pathname.startsWith('/api/practice/')
        if(!store.hasCourseAccess(user,practice?'practice/sql':'theory/sql'))return json(response,403,{error:'Bạn cần ghi danh lớp SQL Cơ bản.'})
        let body
        try{body=await readJson(request,16000)}catch{return json(response,400,{error:'Dữ liệu chạy SQL không hợp lệ.'})}
        try{
          const code=validateDialectRequest(body,practice)
          if(body.engine==='mysql'&&!mysqlDialect||body.engine==='sqlserver'&&!advancedRunner?.runDialectExample)return json(response,503,{error:'Hệ SQL này đang tạm nghỉ.'})
          if(practice)return json(response,200,await runDialectPractice(body,code,{mysql:mysqlDialect,sqlserver:advancedRunner}))
          const result=body.engine==='mysql'?await mysqlDialect(body.lessonId,code):await advancedRunner.runDialectExample(dialectLessons[body.lessonId].table,code)
          return json(response,200,{result:result.result})
        }catch(error){return json(response,error.status??400,{error:String(error.message??'Không chạy được SQL.').slice(0,600)})}
      }
      if (request.method === 'POST' && /^\/api\/practice\/(sql-advanced|sql-marketing|sql-product|sql-retail-banking|sql-credit|sql-banking-fraud|sql-banking-debt-collection|sql-digital-banking)\/execute$/.test(url.pathname)) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Đăng nhập để thực hành SQL nâng cao.' })
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        if (!advancedRunner) return json(response, 503, { error: 'SQL Server lab chưa sẵn sàng.' })
        let body
        try { body = await readJson(request, 50000) } catch { return json(response, 400, { error: 'SQL tối đa 40000 ký tự.' }) }
        if (!body || typeof body.lessonId !== 'string' || typeof body.code !== 'string' || typeof body.check !== 'boolean') return json(response, 400, { error: 'Dữ liệu chạy SQL không hợp lệ.' })
        const banking=bankingSqlLessons.get(body.lessonId)
        const bankingPath=["sql-banking-fraud", "sql-banking-debt-collection", "sql-digital-banking"].find(id=>url.pathname.includes('/'+id+'/'))
        if(banking!==bankingPath)return json(response,400,{error:'Bài SQL không thuộc lớp này.'})
        const credit=sqlCreditLessonIds.has(body.lessonId)
        const retailBanking=sqlRetailBankingLessonIds.has(body.lessonId)
        const marketing=sqlMarketingLessonIds.has(body.lessonId)
        const product=sqlProductLessonIds.has(body.lessonId)
        if(url.pathname.includes('/sql-credit/')!==credit||url.pathname.includes('/sql-retail-banking/')!==retailBanking||url.pathname.includes('/sql-product/')!==product||url.pathname.includes('/sql-marketing/')!==marketing)return json(response,400,{error:'Bài SQL không thuộc lớp này.'})
        const course = banking?'practice/'+banking:credit?'practice/sql-credit':retailBanking?'practice/sql-retail-banking':product?'practice/sql-product':marketing?'practice/sql-marketing':sqlTheoryLessonIds.has(body.lessonId) ? 'theory/sql-advanced' : 'practice/sql-advanced'
        if (!store.hasCourseAccess(user, course)) return json(response, 403, { error: 'Bạn chưa được cấp quyền học lớp này.', course })
        try { return json(response, 200, await advancedRunner.run(body)) }
        catch (error) { return json(response, error.status || 400, { error: String(error.message || 'Không chạy được SQL.').slice(0,1000) }) }
      }
      const elearningMatch = /^\/api\/elearning\/courses\/([a-z0-9-]+)(?:\/(preview))?$/.exec(url.pathname)
      if (elearningMatch && request.method === 'GET') {
        if (elearningMatch[2] === 'preview') {
          const course = elearningById.get(`elearning/${elearningMatch[1]}`)
          return course ? json(response, 200, {course:previewElearningCourse(course)}) : json(response, 404, {error:'Không tìm thấy khóa học.'})
        }
        response.setHeader('Cache-Control', 'private, no-store')
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, {error:'Vui lòng đăng nhập để học E-learning.'})
        if (!hasCourseTier(user.role,`elearning/${elearningMatch[1]}`)&&!store.promoCodes.hasCourseAccess(user.id,`elearning/${elearningMatch[1]}`)) return json(response, 403, {error:'Gói tài khoản hiện tại chưa bao gồm lớp học này.'})
        const course = elearningById.get(`elearning/${elearningMatch[1]}`)
        if (!course) return json(response, 404, {error:'Không tìm thấy khóa học.'})
        if (!store.hasCourseAccess(user, course.id)) return json(response, 403, {error:'Vui lòng ghi danh để bắt đầu học.'})
        return json(response, 200, {course})
      }
      if (url.pathname === '/api/learning/progress' && ['GET', 'PUT'].includes(request.method)) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để xem tiến độ.' })
        if (request.method === 'GET') return json(response, 200, { progress: store.progress(user.id).filter(p=>user.role==='admin' || !isAdminOnlyCourse(p.course)) })
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        let body
        try { body = await readJson(request, 100000) } catch { return json(response, 400, { error: 'Dữ liệu không hợp lệ.' }) }
        if (!body || typeof body.course !== 'string' || typeof body.lesson !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(body.lesson) || typeof body.completed !== 'boolean' || (body.code !== undefined && (typeof body.code !== 'string' || body.code.length > 80000))) return json(response, 400, { error: 'Tiến độ không hợp lệ.' })
        if (!hasEnrollmentCourse(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
        if (requiresProAccount(body.course) && !hasCourseTier(user.role,body.course)&&!store.promoCodes.hasCourseAccess(user.id,body.course)) return json(response, 403, {error:'Gói tài khoản hiện tại chưa bao gồm lớp học này.'})
        if (isAdminOnlyCourse(body.course) && user.role!=='admin') return json(response,403,{error:isUpcomingDomainCourse(body.course)?'Khóa học đang cập nhật, chưa mở ghi danh.':'Lớp này chỉ dành cho quản trị viên.'})
        if (!(isAdminOnlyCourse(body.course) && user.role==='admin') && !store.hasCourseAccess(user, body.course)) return json(response, 403, { error: 'Vui lòng ghi danh và chờ duyệt nếu lớp yêu cầu.', course: body.course })
        if (body.course.startsWith('elearning/') && !elearningById.get(body.course)?.modules.some(module => module.lessons.some(lesson => lesson.id === body.lesson))) return json(response, 400, {error:'Bài học không hợp lệ.'})
        if(excelLabCourse(body.course) && !excelLabExercises(body.course).some(e=>e.id===body.lesson))return json(response,400,{error:'Bài thực hành không hợp lệ.'})
        store.saveProgress(user.id, body)
        return json(response, 200, { ok: true })
      }
      if (url.pathname === '/api/learning/referral' && request.method === 'POST') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response,401,{error:'Vui lòng đăng nhập để chia sẻ.'})
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body
        try { body = await readJson(request) } catch { return json(response,400,{error:'Dữ liệu không hợp lệ.'}) }
        const referral = typeof body?.course === 'string' ? store.referralLink(user.id,body.course) : null
        return referral ? json(response,200,referral) : json(response,400,{error:'Lớp học không hợp lệ.'})
      }
      if (url.pathname === '/api/learning/enrollments' && ['GET', 'PUT'].includes(request.method)) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để ghi danh.' })
        if (request.method === 'GET') return json(response, 200, { enrollments: store.enrollments(user.id).filter(e=>user.role==='admin' || !isAdminOnlyCourse(e.course)) })
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        let body
        try { body = await readJson(request) } catch { return json(response, 400, { error: 'Dữ liệu không hợp lệ.' }) }
        if (!body || !hasEnrollmentCourse(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
        if (requiresProAccount(body.course) && !hasCourseTier(user.role,body.course)&&!store.promoCodes.hasCourseAccess(user.id,body.course)) return json(response, 403, {error:'Gói tài khoản hiện tại chưa bao gồm lớp học này.'})
        if (isAdminOnlyCourse(body.course) && user.role!=='admin') return json(response,403,{error:isUpcomingDomainCourse(body.course)?'Khóa học đang cập nhật, chưa mở ghi danh.':'Lớp này chỉ dành cho quản trị viên.'})
        let zaloPhone = null
        let availability = null
        if (body.course.startsWith('classes/')) {
          if (!store.classCohorts.get(body.course).visible && !store.enrollments(user.id).some(item=>item.course===body.course)) {
            return json(response, 409, {error:'Lớp này đã ngừng nhận ghi danh.'})
          }
          zaloPhone = typeof body.zaloPhone === 'string' && body.zaloPhone.length <= 32 ? body.zaloPhone.replace(/[\s().-]/g, '').replace(/^\+84/, '0') : ''
          if (body.availability != null && body.availability !== '' && !availabilityOptions.includes(body.availability)) return json(response, 400, { error: 'Vui lòng chọn khung giờ hợp lệ.' })
          availability = availabilityOptions.includes(body.availability) ? body.availability : null
          if (!/^0[35789][0-9]{8}$/.test(zaloPhone)) return json(response, 400, { error: 'Vui lòng nhập SĐT Zalo Việt Nam hợp lệ (10 số hoặc +84).' })
        }
        return json(response, 200, { enrollment: store.enroll(user.id, body.course, zaloPhone, availability, body.referral) })
      }
      if (url.pathname === '/api/admin/class-cohorts' && ['GET','POST','PATCH'].includes(request.method)) {
        const admin = store.session(jar[sessionName])
        if (!admin) return json(response, 401, {error:'Vui lòng đăng nhập.'})
        if (admin.role !== 'admin') return json(response, 403, {error:'Chỉ quản trị viên mới được truy cập.'})
        if (request.method === 'GET') return json(response, 200, {courses:store.coursePolicies().filter(c=>c.id.startsWith('classes/'))})
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin','none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, {error:'Yêu cầu không hợp lệ.'})
        let cohort
        try { cohort = parseClassCohort(await readJson(request, 12000)) } catch { /* Invalid request body. */ }
        if (!cohort) return json(response, 400, {error:'Thông tin đợt khai giảng không hợp lệ.'})
        if (store.session(jar[sessionName])?.role !== 'admin') return json(response, 403, {error:'Chỉ quản trị viên mới được truy cập.'})
        const create = request.method === 'POST'
        if (!store.classCohorts.save(cohort, create)) return json(response, create ? 409 : 404, {error:create ? 'Mã lớp đã tồn tại.' : 'Không tìm thấy lớp học.'})
        store.recordAdminEvent(admin.id, 'course.updated', cohort.id, cohort)
        return json(response, create ? 201 : 200, {ok:true})
      }
      if ((request.method === 'PATCH' && ['/api/admin/course-policy', '/api/admin/enrollments', '/api/admin/theory-courses', '/api/admin/courses'].includes(url.pathname)) || (request.method === 'DELETE' && url.pathname === '/api/admin/enrollments')) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (user.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        let body
        try { body = await readJson(request, 12000) } catch { return json(response, 400, { error: 'Dữ liệu không hợp lệ.' }) }
        const currentAdmin = store.session(jar[sessionName])
        if (!currentAdmin) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (currentAdmin.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        if (['/api/admin/theory-courses','/api/admin/courses'].includes(url.pathname)) {
          if(!body || typeof body.id!=='string' || !['title','description','tag'].every(key=>typeof body[key]==='string' && body[key].trim().length>0 && body[key].length <= (key==='description'?2000:160)) || !['Cơ bản','Trung cấp','Nâng cao','Ứng dụng','Cơ bản đến ứng dụng'].includes(body.level) || typeof body.visible!=='boolean' || !Number.isSafeInteger(body.sortOrder) || body.sortOrder<0 || body.sortOrder>10000) return json(response,400,{error:'Thông tin lớp học không hợp lệ.'})
          if(body.group!==undefined && !['mindset','tools','cases','interview','advanced','domain','data-literacy'].includes(body.group)) return json(response,400,{error:'Nhóm lớp không hợp lệ.'})
          if(body.graphic!==undefined && body.graphic!==null && !['bank-credit','bank-retail','bank-fraud','bank-collection','bank-digital','product-case','marketing-case','math','foundation','mindset','statistics','sheets','sql','python','python-data','workflow','case','dashboard','ml','ai','visualization','interview'].includes(body.graphic)) return json(response,400,{error:'Minh họa không hợp lệ.'})
          const value={...body,title:body.title.trim(),description:body.description.trim(),tag:body.tag.trim()}
          if(!store.updateTheoryCourse(body.id,value,currentAdmin.id)) return json(response,404,{error:'Không tìm thấy lớp học.'})
          store.recordAdminEvent(currentAdmin.id,'course.updated',body.id,{title:value.title,visible:value.visible})
          return json(response,200,{ok:true})
        }
        if (!body || !hasEnrollmentCourse(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
        if (request.method === 'DELETE') {
          if (typeof body.userId !== 'string' || !body.userId.trim()) return json(response,400,{error:'Người học không hợp lệ.'})
          if (!store.removeEnrollment(body.course,body.userId,currentAdmin.id)) return json(response,404,{error:'Không tìm thấy ghi danh.'})
          return json(response,200,{ok:true})
        }
        if (url.pathname === '/api/admin/course-policy') {
          if (body.pricing !== undefined) {
            if (!['free','members','paid'].includes(body.pricing) || (body.pricing === 'paid' && (!Number.isSafeInteger(body.priceVnd) || body.priceVnd <= 0 || body.priceVnd > 1000000000))) return json(response, 400, { error: 'Học phí không hợp lệ.' })
            store.setCoursePricing(body.course, body.pricing, body.priceVnd)
          } else {
            if (!['open', 'approval'].includes(body.mode)) return json(response, 400, { error: 'Chế độ ghi danh không hợp lệ.' })
            if (requiresProAccount(body.course) && body.mode !== 'approval') return json(response, 400, {error:'Khóa học này yêu cầu gói hội viên; hãy giữ chế độ ghi danh cần duyệt.'})
            store.setCoursePolicy(body.course, body.mode, user.id)
          }
        } else {
          if (typeof body.userId !== 'string' || !['approved','rejected'].includes(body.status)) return json(response, 400, { error: 'Trạng thái duyệt không hợp lệ.' })
          if (!store.reviewEnrollment(body.course, body.userId, body.status, user.id)) return json(response, 404, { error: 'Không tìm thấy yêu cầu ghi danh.' })
        }
        store.recordAdminEvent(currentAdmin.id,url.pathname==='/api/admin/course-policy'?'course.policy':'enrollment.review',body.course,url.pathname==='/api/admin/course-policy'?{mode:body.mode,pricing:body.pricing,priceVnd:body.priceVnd}:{userId:body.userId,status:body.status})
        return json(response, 200, { ok: true })
      }
      if(request.method==='GET' && ['/api/admin/theory-courses','/api/admin/courses'].includes(url.pathname)) {
        const user=store.session(jar[sessionName])
        if(!user) return json(response,401,{error:'Vui lòng đăng nhập.'})
        if(user.role!=='admin') return json(response,403,{error:'Chỉ quản trị viên mới được truy cập.'})
        return json(response,200,{courses:url.pathname==='/api/admin/courses'?store.libraryCourses():store.theoryCourses()})
      }
      if (request.method === 'GET' && url.pathname === '/api/admin/pending-enrollments') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, {error: 'Vui lòng đăng nhập để tiếp tục.'})
        if (user.role !== 'admin') return json(response, 403, {error: 'Chỉ quản trị viên mới được truy cập.'})
        const page = Number(url.searchParams.get('page') || '1')
        if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) return json(response, 400, {error: 'Trang không hợp lệ.'})
        const search = (url.searchParams.get('search') || '').trim().slice(0, 200)
        const course = url.searchParams.get('course') || ''
        if (course && !hasEnrollmentCourse(course)) return json(response, 400, {error: 'Lớp học không hợp lệ.'})
        return json(response, 200, store.pendingEnrollments(search, page, course))
      }
      if (request.method === 'GET' && url.pathname === '/api/admin/enrollments') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (user.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        const course = url.searchParams.get('course') || enrollmentCatalog[0].id
        const page = Number(url.searchParams.get('page') || '1')
        if (!hasEnrollmentCourse(course) || !Number.isSafeInteger(page) || page < 1 || page > 1000000) return json(response, 400, { error: 'Lớp học hoặc trang không hợp lệ.' })
        const status = url.searchParams.get('status') || 'all'
        if (!['all','pending','approved','rejected'].includes(status)) return json(response, 400, { error: 'Trạng thái không hợp lệ.' })
        const counts = new Map(store.enrollmentCounts().map(row => [row.course, row]))
        const search = (url.searchParams.get('search') || '').trim().slice(0, 200)
        return json(response, 200, { courses: store.coursePolicies().map(item => ({ ...item, count: 0, pending: 0, approved: 0, rejected: 0, ...counts.get(item.id) })), course, ...store.enrolledLearners(course, search, page, status) })
      }
      if(request.method==='GET' && (url.pathname==='/api/admin/activity' || /^\/api\/admin\/users\/[^/]+$/.test(url.pathname))) {
        const user=store.session(jar[sessionName])
        if(!user) return json(response,401,{error:'Vui lòng đăng nhập.'})
        if(user.role!=='admin') return json(response,403,{error:'Chỉ quản trị viên mới được truy cập.'})
        if(url.pathname==='/api/admin/activity') {
          const page=Number(url.searchParams.get('page') || 1)
          if(!Number.isSafeInteger(page) || page<1 || page>1000000) return json(response,400,{error:'Trang không hợp lệ.'})
          return json(response,200,store.adminEvents(page))
        }
        const result=store.userDetails(decodeURIComponent(url.pathname.split('/').pop()))
        return json(response,result?200:404,result ?? {error:'Không tìm thấy người dùng.'})
      }
      const statusRoute=/^\/api\/admin\/users\/([^/]+)\/status$/.exec(url.pathname)
      if(request.method==='PATCH' && statusRoute) {
        const user=store.session(jar[sessionName])
        if(!user)return json(response,401,{error:'Vui lòng đăng nhập.'})
        if(user.role!=='admin')return json(response,403,{error:'Chỉ quản trị viên mới được truy cập.'})
        if(request.headers.origin!==origin || (request.headers['sec-fetch-site']&&!['same-origin','none'].includes(request.headers['sec-fetch-site'])))return json(response,403,{error:'Yêu cầu không hợp lệ.'})
        let body;try{body=await readJson(request)}catch{return json(response,400,{error:'Dữ liệu không hợp lệ.'})}
        if(typeof body?.disabled!=='boolean')return json(response,400,{error:'Trạng thái tài khoản không hợp lệ.'})
        const current=store.session(jar[sessionName])
        if(!current)return json(response,401,{error:'Vui lòng đăng nhập.'})
        if(current.role!=='admin')return json(response,403,{error:'Chỉ quản trị viên mới được truy cập.'})
        const result=store.setUserDisabled(statusRoute[1],body.disabled,current.id)
        if(result.error)return json(response,result.error==='NOT_FOUND'?404:409,{error:result.error==='SELF_DISABLE'?'Không thể khóa tài khoản đang sử dụng.':result.error==='LAST_ADMIN'?'Cần giữ ít nhất một quản trị viên hoạt động.':'Không tìm thấy tài khoản.'})
        store.recordAdminEvent(current.id,'user.status',statusRoute[1],{disabled:body.disabled})
        return json(response,200,result)
      }
      const moderatorRoute = /^\/api\/admin\/users\/([^/]+)\/moderator$/.exec(url.pathname)
      if (request.method === 'PATCH' && moderatorRoute) {
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) {
          return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        }
        let body
        try { body = await readJson(request) } catch { return json(response, 400, { error: 'Dữ liệu không hợp lệ.' }) }
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập.' })
        if (user.role !== 'admin') return json(response, 403, { error: 'Chỉ Admin được cấp quyền Mod.' })
        if (typeof body?.isMod !== 'boolean') return json(response, 400, { error: 'Quyền Mod không hợp lệ.' })
        const result = store.setUserModerator(moderatorRoute[1], body.isMod, user.id)
        if (result.error === 'NOT_FOUND') return json(response, 404, { error: 'Không tìm thấy người dùng.' })
        if (result.error === 'ADMIN') return json(response, 409, { error: 'Admin đã có quyền xem dashboard.' })
        return json(response, 200, result)
      }
      const roleRoute = /^\/api\/admin\/users\/([^/]+)\/role$/.exec(url.pathname)
      if ((request.method === 'GET' && url.pathname === '/api/admin/users') || (request.method === 'PATCH' && roleRoute)) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (user.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        if (request.method === 'GET') {
          const search = (url.searchParams.get('search') || '').trim().slice(0, 200)
          const page = Number(url.searchParams.get('page') || '1')
          if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) return json(response, 400, { error: 'Trang không hợp lệ.' })
          return json(response, 200, store.listUsers(search, page))
        }
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        let body
        try { body = await readJson(request) } catch { return json(response, 400, { error: 'Dữ liệu không hợp lệ.' }) }
        if (!body || !['guest', 'plus', 'student', 'admin'].includes(body.role)) return json(response, 400, { error: 'Role không hợp lệ.' })
        const currentUser = store.session(jar[sessionName])
        if (!currentUser) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (currentUser.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        if(body.role==='student' && body.durationMonths!==undefined && !proDurations.includes(body.durationMonths))return json(response,400,{error:'Thời hạn Pro phải là 1, 3, 6 hoặc 12 tháng.'})
        const result = store.updateUserRole(roleRoute[1], body.role, body.durationMonths ?? 12)
        if (result.error === 'NOT_FOUND') return json(response, 404, { error: 'Không tìm thấy người dùng.' })
        if (result.error === 'LAST_ADMIN') return json(response, 409, { error: 'Cần giữ ít nhất một quản trị viên.' })
        store.recordAdminEvent(currentUser.id,'user.role',roleRoute[1],{role:body.role,durationMonths:body.role==='student'?(body.durationMonths??12):null,proGrantedAt:result.user.proGrantedAt,proExpiresAt:result.user.proExpiresAt})
        return json(response, 200, result)
      }
      if (request.method === 'GET' && url.pathname === '/api/admin/overview') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (user.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        return json(response, 200, store.adminOverview())
      }
      if (request.method === 'GET' && url.pathname === '/api/auth/google') {
        if (!configured) return redirect(response, '/theory/da101?auth_error=unavailable')
        if (Date.now() > windowEnds) { starts = 0; windowEnds = Date.now() + 60000 }
        if (++starts > 120) return json(response, 429, { error: 'Hãy thử đăng nhập lại sau ít phút.' })
        store.cleanup()
        const attempt = { state: token(), binding: token(), verifier: token(), nonce: token(), returnTo: safeReturnTo(url.searchParams.get('return_to'), origin), expiresAt: Date.now() + 600000 }
        const target = await provider.authorize({ redirectUri, ...attempt })
        store.saveAttempt(attempt)
        response.setHeader('Set-Cookie', cookie(attemptName, attempt.binding, 600))
        return redirect(response, target)
      }
      if (request.method === 'GET' && url.pathname === '/api/auth/google/callback') {
        const attempt = store.consumeAttempt(url.searchParams.get('state'), jar[attemptName])
        response.setHeader('Set-Cookie', cookie(attemptName, '', 0))
        if (!attempt) return redirect(response, '/theory/da101?auth_error=expired')
        const failed = reason => {
          const target = new URL(attempt.return_to, origin)
          target.searchParams.set('auth_error', reason)
          return redirect(response, `${target.pathname}${target.search}${target.hash}`)
        }
        if (url.searchParams.has('error')) return failed('cancelled')
        let loginStage = 'provider'
        try {
          const claims = await provider.callback(url, attempt)
          loginStage = 'session'
          const { sessionToken } = store.signIn(claims, sessionDuration, jar[sessionName])
          response.setHeader('Set-Cookie', [cookie(attemptName, '', 0), cookie(sessionName, sessionToken, Math.floor(sessionDuration / 1000))])
          return redirect(response, attempt.return_to)
        } catch (error) {
          // Never log authorization codes, tokens, claims or provider error objects.
          const knownCode = [error?.code, error?.cause?.code].find(code => typeof code === 'string' && /^(OAUTH_[A-Z_]+|ERR_(SQLITE|JWT|JWS|JWKS)_[A-Z_]+|ECONNRESET|ETIMEDOUT|ENOTFOUND)$/.test(code)) || 'UNKNOWN'
          const providerError = ['invalid_client', 'invalid_grant', 'unauthorized_client', 'temporarily_unavailable', 'server_error'].includes(error?.error) ? error.error : 'none'
          log.error(`Google login failed: stage=${loginStage} code=${knownCode} provider=${providerError}`)
          return failed('failed')
        }
      }
      if (request.method === 'POST' && ['/api/auth/logout', '/api/auth/access'].includes(url.pathname)) {
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        if (url.pathname === '/api/auth/logout') {
          store.logout(jar[sessionName])
          response.setHeader('Set-Cookie', cookie(sessionName, '', 0))
          return json(response, 200, { ok: true })
        }
        const body = await readJson(request)
        if (!protectedActions.has(body.action)) return json(response, 400, { error: 'Thao tác không hợp lệ.' })
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if(isAdminOnlyCourse(body.course)&&user.role!=='admin')return json(response,403,{error:'Lớp này chỉ dành cho quản trị viên.'})
        if(body.action==='view-answer'&&body.lesson!==undefined){
          try{const result=answerAccess.view(user.id,body.course,body.lesson);return json(response,result.allowed?200:403,result)}catch(e){if(e.status)return json(response,e.status,{error:e.message});throw e}
        }
        if(body.action==='view-answer'&&!['plus','student','admin'].includes(user.role))return json(response,403,{allowed:false,price:answerPrice,error:`Mở lời giải bằng Plus hoặc ${formatDua(answerPrice)} DUA cho một bài.`})
        if (body.action === 'hackerrank-guide' && !store.hasCourseAccess(user,body.course === 'certification/hackerrank-sql-advanced' ? body.course : 'certification/hackerrank-sql')) return json(response, 403, { error: 'Vui lòng ghi danh và chờ admin duyệt lớp HackerRank.', hackerRankAccess: false })
        if (body.course !== undefined) {
          if (!hasEnrollmentCourse(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
          if (!store.hasCourseAccess(user, body.course)) return json(response, 403, { error: 'Bạn chưa được cấp quyền học lớp này.', course: body.course })
          return json(response, 200, { allowed: true })
        }
        if (['practice', 'certificate-guide'].includes(body.action) && !allowedRoles.has(user.role)) return json(response, 403, { error: 'Tính năng này chỉ dành cho học viên từ các lớp học của DUA Edu.', role: user.role })
        return json(response, 200, { allowed: true })
      }
      return json(response, 404, { error: 'Không tìm thấy API.' })
    } catch {
      log.error('Auth request failed')
      return json(response, 503, { error: 'Đăng nhập tạm thời gián đoạn. Vui lòng thử lại.' })
    }
  })
  let dailyRankingTimer
  const refreshDailyRankings=()=>{
    let retry=false
    try{store.dailyRankings.refresh();store.teamBattles.refreshDailyRankings();arena.refreshDailyRankings()}catch{retry=true;log.error('Daily ranking capture temporarily unavailable')}
    const now=Date.now(),next=nextRankingUpdate(now)
    dailyRankingTimer=setTimeout(refreshDailyRankings,retry?60000:Math.max(1,next-now));dailyRankingTimer.unref()
  }
  refreshDailyRankings()
  server.on('close',()=>clearTimeout(dailyRankingTimer))
  const settleRankingRewards=()=>{
    try{store.rankingRewards.settle()}catch{log.error('Weekly ranking rewards temporarily unavailable')}
    try{store.teamBattles.settle()}catch{log.error('Team battle rewards temporarily unavailable')}
  }
  settleRankingRewards()
  const rankingRewardsTimer=setInterval(settleRankingRewards,60000);rankingRewardsTimer.unref()
  const pushTimer=setInterval(()=>{void pushNotifications.run()},15000);pushTimer.unref()
  server.on('close',()=>{clearInterval(pushTimer);void pushNotifications.close()})
  server.on('close',()=>clearInterval(rankingRewardsTimer))
  const arenaCleanup=setInterval(()=>{try{arena.cleanupRooms?.()}catch{log.error('Arena room cleanup failed')}},5000);arenaCleanup.unref()
  server.on('close', () => { clearInterval(arenaCleanup);if (advancedRunner) void advancedRunner.close() })
  server.requestTimeout = 15000
  server.headersTimeout = 10000
  server.on('close',()=>worldChat.close())
  server.on('close',()=>petRoom.close())
  return server
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origin = process.env.APP_ORIGIN || 'http://localhost:5173'
  const store = createStore(process.env.AUTH_DATABASE_PATH || './data/auth.sqlite')
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
  const configured = Boolean(clientId && clientSecret)
  if (!configured) console.warn('Google OAuth is not configured; protected content remains locked')
  const provider = createGoogleProvider({ clientId, clientSecret })
  const server = createAuthServer({ origin, store, provider, configured })
  const mailer = createWelcomeMailer()
  if (!mailer) console.warn('SMTP is not configured; welcome emails remain queued')
  const welcomeWorker = createWelcomeWorker({store,send:mailer})
  const welcomeTimer = setInterval(() => { void welcomeWorker.run() }, 30000).unref()
  void welcomeWorker.run()
  const zoomMailer=createZoomEnrollmentMailer()
  if(!zoomMailer)console.warn('Zoom registration email sending disabled or SMTP missing; requests remain queued')
  const zoomWorker=createZoomEnrollmentWorker({store,send:zoomMailer})
  const zoomTimer=setInterval(()=>{void zoomWorker.run()},30000).unref()
  void zoomWorker.run()
  store.expireProMemberships()
  const membershipTimer=setInterval(()=>{try{store.expireProMemberships()}catch{console.error('Pro membership expiry temporarily unavailable')}},60000).unref()
  const cleanup = setInterval(() => store.cleanup(), 300000).unref()
  const shutdown = () => { clearInterval(cleanup); clearInterval(membershipTimer); clearInterval(welcomeTimer); clearInterval(zoomTimer); server.close(() => { store.close(); process.exit(0) }); setTimeout(() => process.exit(1), 5000).unref() }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
  server.listen(Number(process.env.PORT || 3001), process.env.BIND_HOST || '0.0.0.0', () => console.log('DataLab auth server ready'))
}
