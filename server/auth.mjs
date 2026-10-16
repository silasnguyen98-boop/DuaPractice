import { readFileSync } from 'node:fs'
const enrollmentCatalog = JSON.parse(readFileSync(new URL('./course-catalog.json', import.meta.url), 'utf8'))
const sqlTheoryLessonIds = new Set(JSON.parse(readFileSync(new URL('./sql-theory-catalog.json', import.meta.url), 'utf8')).map(lesson => lesson.id))
const enrollmentCourses = new Set(enrollmentCatalog.map(course => course.id))
import { createAdvancedRunner } from './sql-advanced-runner.mjs'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { createStore, token } from './store.mjs'
import { createHackerRankEnrollment } from './enrollment.mjs'
import { createGoogleProvider } from './google.mjs'
export const protectedActions = new Set(['basic-practice', 'practice', 'hackerrank-guide', 'certificate-guide', 'ai', 'run-example', 'view-answer', 'view-result'])
export const allowedRoles = new Set(['student', 'admin'])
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
export function createAuthServer({ origin, store, provider, configured = true, sessionDuration = 30 * 86400000, isHackerRankStudent = createHackerRankEnrollment(), log = console, advancedRunner = createAdvancedRunner() }) {
  const appUrl = new URL(origin)
  if (appUrl.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(appUrl.hostname)) throw new Error('APP_ORIGIN must use HTTPS')
  origin = appUrl.origin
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
      if (request.method === 'GET' && url.pathname === '/api/health') {
        store.db.prepare('SELECT 1').get()
        return json(response, 200, { ok: true })
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/courses') {
        const participants = new Map(store.enrollmentCounts().map(row => [row.course, row.approved]))
        return json(response, 200, { courses: store.coursePolicies().map(course => ({ ...course, participantCount: participants.get(course.id) ?? 0 })), theoryCards: store.theoryCourses(), practiceCards: store.practiceCourses() })
      }
      if (request.method === 'GET' && url.pathname === '/api/auth/session') {
        const user = store.session(jar[sessionName])
        let hackerRankAccess = false
        if (user) { try { hackerRankAccess = await isHackerRankStudent(user.email) } catch { /* Fail closed without signing the user out. */ } }
        return json(response, 200, { user: user ? { ...user, hackerRankAccess } : null, configured })
      }
      if (request.method === 'GET' && url.pathname === '/api/auth/check') {
        const user = store.session(jar[sessionName])
        if (url.searchParams.get('action') === 'hackerrank-guide' && user) { response.statusCode = await isHackerRankStudent(user.email) ? 204 : 403; return response.end() }
        response.statusCode = !user ? 401 : (url.searchParams.get('action') === 'admin' ? user.role !== 'admin' : ['practice', 'certificate-guide'].includes(url.searchParams.get('action')) && !allowedRoles.has(user.role) && !store.hasAnyCourseAccess(user.id)) ? 403 : 204
        return response.end()
      }
      if (request.method === 'GET' && url.pathname === '/api/learning/leaderboard') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Đăng nhập để xem bảng xếp hạng.' })
        const subject = url.searchParams.get('subject') || 'all'
        if (!['all', 'sql', 'python'].includes(subject)) return json(response, 400, { error: 'Môn học không hợp lệ.' })
        const period = url.searchParams.get('period') || 'all'
        if (!['all', 'week', 'month', 'year'].includes(period)) return json(response, 400, { error: 'Kỳ xếp hạng không hợp lệ.' })
        return json(response, 200, store.leaderboard(user.id, subject, period))
      }
      if (request.method === 'POST' && url.pathname === '/api/practice/sql-advanced/execute') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Đăng nhập để thực hành SQL nâng cao.' })
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        if (!advancedRunner) return json(response, 503, { error: 'SQL Server lab chưa sẵn sàng.' })
        let body
        try { body = await readJson(request, 50000) } catch { return json(response, 400, { error: 'SQL tối đa 40000 ký tự.' }) }
        if (!body || typeof body.lessonId !== 'string' || typeof body.code !== 'string' || typeof body.check !== 'boolean') return json(response, 400, { error: 'Dữ liệu chạy SQL không hợp lệ.' })
        const course = sqlTheoryLessonIds.has(body.lessonId) ? 'theory/sql-advanced' : 'practice/sql-advanced'
        if (!store.hasCourseAccess(user, course)) return json(response, 403, { error: 'Bạn chưa được cấp quyền học lớp này.', course })
        try { return json(response, 200, await advancedRunner.run(body)) }
        catch (error) { return json(response, error.status || 400, { error: String(error.message || 'Không chạy được SQL.').slice(0,1000) }) }
      }
      if (url.pathname === '/api/learning/progress' && ['GET', 'PUT'].includes(request.method)) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để xem tiến độ.' })
        if (request.method === 'GET') return json(response, 200, { progress: store.progress(user.id) })
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        let body
        try { body = await readJson(request, 100000) } catch { return json(response, 400, { error: 'Dữ liệu không hợp lệ.' }) }
        if (!body || typeof body.course !== 'string' || !/^((practice|theory)\/(python|sql|power-bi|ai|google-sheets|statistics|da101|machine-learning|data-mindset)|practice\/(python-data-analyst|python-thinking|python-visualization|sql-advanced)|theory\/(applied-math|sql-advanced|python-data-analyst|python-intermediate|python-data-analyst-intermediate|python-data-analyst-advanced)|certification\/power-bi)$/.test(body.course) || typeof body.lesson !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(body.lesson) || typeof body.completed !== 'boolean' || (body.code !== undefined && (typeof body.code !== 'string' || body.code.length > 80000))) return json(response, 400, { error: 'Tiến độ không hợp lệ.' })
        if (!enrollmentCourses.has(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
        if (!store.hasCourseAccess(user, body.course)) return json(response, 403, { error: 'Vui lòng ghi danh và chờ duyệt nếu lớp yêu cầu.', course: body.course })
        store.saveProgress(user.id, body)
        return json(response, 200, { ok: true })
      }
      if (url.pathname === '/api/learning/enrollments' && ['GET', 'PUT'].includes(request.method)) {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để ghi danh.' })
        if (request.method === 'GET') return json(response, 200, { enrollments: store.enrollments(user.id) })
        if (request.headers.origin !== origin || (request.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(request.headers['sec-fetch-site']))) return json(response, 403, { error: 'Yêu cầu không hợp lệ.' })
        let body
        try { body = await readJson(request) } catch { return json(response, 400, { error: 'Dữ liệu không hợp lệ.' }) }
        if (!body || !enrollmentCourses.has(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
        return json(response, 200, { enrollment: store.enroll(user.id, body.course) })
      }
      if (request.method === 'PATCH' && ['/api/admin/course-policy', '/api/admin/enrollments', '/api/admin/theory-courses', '/api/admin/courses'].includes(url.pathname)) {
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
          if(body.group!==undefined && !['mindset','tools','cases','advanced'].includes(body.group)) return json(response,400,{error:'Nhóm lớp không hợp lệ.'})
          if(body.graphic!==undefined && body.graphic!==null && !['math','foundation','mindset','statistics','sheets','sql','python','python-data','workflow','case','dashboard','ml','ai','visualization'].includes(body.graphic)) return json(response,400,{error:'Minh họa không hợp lệ.'})
          const value={...body,title:body.title.trim(),description:body.description.trim(),tag:body.tag.trim()}
          if(!store.updateTheoryCourse(body.id,value,currentAdmin.id)) return json(response,404,{error:'Không tìm thấy lớp học.'})
          store.recordAdminEvent(currentAdmin.id,'course.updated',body.id,{title:value.title,visible:value.visible})
          return json(response,200,{ok:true})
        }
        if (!body || !enrollmentCourses.has(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
        if (url.pathname === '/api/admin/course-policy') {
          if (body.pricing !== undefined) {
            if (!['free','members','paid'].includes(body.pricing) || (body.pricing === 'paid' && (!Number.isSafeInteger(body.priceVnd) || body.priceVnd <= 0 || body.priceVnd > 1000000000))) return json(response, 400, { error: 'Học phí không hợp lệ.' })
            store.setCoursePricing(body.course, body.pricing, body.priceVnd)
          } else {
            if (!['open', 'approval'].includes(body.mode)) return json(response, 400, { error: 'Chế độ ghi danh không hợp lệ.' })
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
      if (request.method === 'GET' && url.pathname === '/api/admin/enrollments') {
        const user = store.session(jar[sessionName])
        if (!user) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (user.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        const course = url.searchParams.get('course') || enrollmentCatalog[0].id
        const page = Number(url.searchParams.get('page') || '1')
        if (!enrollmentCourses.has(course) || !Number.isSafeInteger(page) || page < 1 || page > 1000000) return json(response, 400, { error: 'Lớp học hoặc trang không hợp lệ.' })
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
        if (!body || !['guest', 'student', 'admin'].includes(body.role)) return json(response, 400, { error: 'Role không hợp lệ.' })
        const currentUser = store.session(jar[sessionName])
        if (!currentUser) return json(response, 401, { error: 'Vui lòng đăng nhập để tiếp tục.' })
        if (currentUser.role !== 'admin') return json(response, 403, { error: 'Chỉ quản trị viên mới được truy cập.' })
        const result = store.updateUserRole(roleRoute[1], body.role)
        if (result.error === 'NOT_FOUND') return json(response, 404, { error: 'Không tìm thấy người dùng.' })
        if (result.error === 'LAST_ADMIN') return json(response, 409, { error: 'Cần giữ ít nhất một quản trị viên.' })
        store.recordAdminEvent(currentUser.id,'user.role',roleRoute[1],{role:body.role})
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
        if (body.action === 'hackerrank-guide' && !await isHackerRankStudent(user.email)) return json(response, 403, { error: 'Email của bạn chưa có trong danh sách học viên lớp HackerRank.', hackerRankAccess: false })
        if (body.action !== 'hackerrank-guide' && body.course !== undefined) {
          if (!enrollmentCourses.has(body.course)) return json(response, 400, { error: 'Lớp học không hợp lệ.' })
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
  server.on('close', () => { if (advancedRunner) void advancedRunner.close() })
  server.requestTimeout = 15000
  server.headersTimeout = 10000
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
  const cleanup = setInterval(() => store.cleanup(), 300000).unref()
  const shutdown = () => { clearInterval(cleanup); server.close(() => { store.close(); process.exit(0) }); setTimeout(() => process.exit(1), 5000).unref() }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
  server.listen(Number(process.env.PORT || 3001), process.env.BIND_HOST || '0.0.0.0', () => console.log('DataLab auth server ready'))
}
