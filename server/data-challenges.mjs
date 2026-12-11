import config from '../shared/data-challenge.json' with {type:'json'}

const {rubric, maxDomainLength, maxRewardLength} = config
const sample = {
  title: 'Doanh thu tăng, tại sao lợi nhuận lại giảm?',
  summary: 'Phân tích dữ liệu bán lẻ, tìm nguyên nhân lợi nhuận giảm và đề xuất hướng xử lý cho ban quản lý.',
  level: 'Junior – Intermediate',
  briefUrl: '', datasetUrl: '', submissionGuideUrl: '', domain: 'Bán lẻ', reward: '',
  startsAt: Date.parse('2026-12-10T00:00:00+07:00'),
  endsAt: Date.parse('2026-12-25T00:00:00+07:00'),
  resultsAt: Date.parse('2026-12-30T09:00:00+07:00'),
}

class ChallengeError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
const fail = (status, message) => { throw new ChallengeError(status, message) }
const missing = () => fail(404, 'Không tìm thấy Challenge hoặc bài nộp.')
const statusOf = (row, now) => row.deleted_at !== null ? 'deleted' : !row.published_at ? 'draft' : row.results_published_at ? 'finished'
  : now < row.starts_at ? 'upcoming' : now < row.ends_at ? 'open' : 'grading'

function field(value, label, max, required = true) {
  if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) {
    fail(400, `${label} cần có ${required ? 'từ 1 đến ' : 'tối đa '}${max} ký tự.`)
  }
  return value.trim()
}

function httpsLink(value, label, required = true, allowLocal = false) {
  const input = field(value, label, 2048, required)
  if (!input) return ''
  if (/\s/.test(input)) fail(400, `${label} cần là một liên kết duy nhất.`)
  let url
  try { url = new URL(input) } catch { fail(400, `${label} cần là liên kết HTTPS hợp lệ.`) }
  const local = allowLocal && url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname)
  if ((!local && url.protocol !== 'https:') || url.username || url.password) fail(400, `${label} cần là liên kết HTTPS hợp lệ.`)
  return url.href
}

function readSettings(body, origin) {
  const startsAt = body?.startsAt, endsAt = body?.endsAt, resultsAt = body?.resultsAt
  if (![startsAt, endsAt, resultsAt].every(time => Number.isSafeInteger(time) && time > 0 && time <= 8640000000000000)
      || startsAt >= endsAt || endsAt > resultsAt) {
    fail(400, 'Hạn nộp phải sau thời gian mở. Ngày công bố dự kiến phải bằng hoặc sau hạn nộp.')
  }
  const app = new URL(origin)
  const allowLocal = app.protocol === 'http:' && ['localhost','127.0.0.1'].includes(app.hostname)
  return {
    startsAt, endsAt, resultsAt,
    title: field(body.title, 'Tiêu đề', 140),
    summary: field(body.summary, 'Giới thiệu', 600),
    level: field(body.level, 'Cấp độ', 60),
    domain: field(body.domain ?? '', 'Lĩnh vực', maxDomainLength, false),
    reward: field(body.reward ?? '', 'Phần thưởng', maxRewardLength, false),
    briefUrl: httpsLink(body.briefUrl, 'Link đề bài', false, allowLocal),
    datasetUrl: httpsLink(body.datasetUrl, 'Link dataset', false, allowLocal),
    submissionGuideUrl: httpsLink(body.submissionGuideUrl ?? '', 'Link hướng dẫn nộp bài', false, allowLocal),
  }
}

export function createDataChallenges(store, clock = Date.now) {
  const {db} = store
  db.exec(`
    CREATE TABLE IF NOT EXISTS data_challenges (
      id INTEGER PRIMARY KEY, settings TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1,
      starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL, results_at INTEGER NOT NULL,
      published_at INTEGER, results_published_at INTEGER, deleted_at INTEGER, views INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS data_challenge_viewers (
      challenge_id INTEGER NOT NULL REFERENCES data_challenges(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY(challenge_id,user_id)
    );
    CREATE TABLE IF NOT EXISTS data_challenge_entries (
      id INTEGER PRIMARY KEY,
      challenge_id INTEGER NOT NULL REFERENCES data_challenges(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      joined_at INTEGER NOT NULL, submitted_at INTEGER, url TEXT,
      scores TEXT, total INTEGER, comment TEXT, feedback TEXT, revision INTEGER NOT NULL DEFAULT 1,
      UNIQUE(challenge_id,user_id)
    );
  `)
  transaction(()=>{
    if (!db.prepare("SELECT 1 FROM pragma_table_info('data_challenges') WHERE name='deleted_at'").get()) {
      db.exec('ALTER TABLE data_challenges ADD COLUMN deleted_at INTEGER')
    }
  })
  db.prepare(`INSERT OR IGNORE INTO data_challenges(id,settings,starts_at,ends_at,results_at) VALUES(1,?,?,?,?)`)
    .run(JSON.stringify(sample), sample.startsAt, sample.endsAt, sample.resultsAt)

  const record = db.prepare('SELECT * FROM data_challenges WHERE id=?')
  const participation = db.prepare(`SELECT id,joined_at,submitted_at,url,scores,total,comment,feedback,revision
    FROM data_challenge_entries WHERE challenge_id=? AND user_id=?`)
  const counts = db.prepare(`SELECT count(*) AS joined, count(submitted_at) AS submitted, count(total) AS graded,
    avg(total) AS average, count(feedback) AS feedbacks FROM data_challenge_entries WHERE challenge_id=?`)
  const rankSql = `SELECT e.id,u.name,e.total AS score,e.submitted_at,
    rank() OVER (ORDER BY e.total DESC) AS rank FROM data_challenge_entries e
    JOIN users u ON u.id=e.user_id WHERE e.challenge_id=? AND e.total IS NOT NULL`

  function challenge(id, admin = false) {
    const row = record.get(id)
    if (!row || (!admin && (!row.published_at || row.deleted_at !== null))) missing()
    return row
  }

  function transaction(action) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = action()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  function metrics(row, admin) {
    const {joined, submitted, graded, average, feedbacks} = counts.get(row.id)
    const stats = {joined, submitted, completionRate: joined ? submitted / joined : null,
      average: admin || row.results_published_at ? average : null}
    if (!admin) return stats
    const {viewers} = db.prepare('SELECT count(*) AS viewers FROM data_challenge_viewers WHERE challenge_id=?').get(row.id)
    const previous = db.prepare(`SELECT id FROM data_challenges WHERE published_at IS NOT NULL AND deleted_at IS NULL
      AND (starts_at,id)<(?,?) ORDER BY starts_at DESC,id DESC LIMIT 1`).get(row.starts_at,row.id)
    const priorJoined = previous ? counts.get(previous.id).joined : 0
    const repeated = priorJoined ? db.prepare(`SELECT count(*) AS n FROM data_challenge_entries current
      JOIN data_challenge_entries prior ON prior.user_id=current.user_id WHERE current.challenge_id=? AND prior.challenge_id=?`)
      .get(row.id,previous.id).n : 0
    return {...stats, graded, views:row.views, viewers, feedbacks,
      participationRate: viewers ? joined / viewers : null,
      repeatRate: priorJoined ? repeated / priorJoined : null,
      feedbackRate: joined ? feedbacks / joined : null}
  }

  function present(row, now, admin, detail = false, entry) {
    const {briefUrl, datasetUrl, submissionGuideUrl = '', domain = '', ...settings} = JSON.parse(row.settings)
    return {id:row.id, ...settings, domain, status:statusOf(row, now), stats:metrics(row, admin),
      ...(admin ? {briefUrl,datasetUrl,submissionGuideUrl,revision:row.revision}
        : detail ? {briefUrl,submissionGuideUrl,datasetUrl:entry ? datasetUrl : '',hasDataset:Boolean(datasetUrl)} : {})}
  }

  function result(row, entry) {
    if (!row.results_published_at) return {entries:[], current:null, total:0}
    const entries = db.prepare(`SELECT name,score,rank FROM (${rankSql})
      ORDER BY rank,submitted_at,id LIMIT 100`).all(row.id)
    const current = entry?.total != null
      ? db.prepare(`SELECT score,rank FROM (${rankSql}) WHERE id=?`).get(row.id, entry.id) ?? null
      : null
    return {entries, current, total:counts.get(row.id).graded}
  }

  function learnerDetail(row, user, now) {
    const entry = user ? participation.get(row.id,user.id) : null
    const leaderboard = result(row,entry)
    const own = entry ? {
      submittedAt:entry.submitted_at, url:entry.url,
      status: row.results_published_at && entry.total != null ? 'result'
        : entry.submitted_at ? (statusOf(row,now) === 'grading' ? 'waiting' : 'submitted') : 'registered',
      grade: row.results_published_at && entry.total != null
        ? {scores:JSON.parse(entry.scores),total:entry.total,comment:entry.comment} : null,
      feedback:entry.feedback,
    } : null
    return {...present(row,now,false,true,entry),own,leaderboard,serverTime:now}
  }

  function adminDetail(row, now) {
    const entries = db.prepare(`SELECT e.id,u.name,e.submitted_at AS submittedAt,e.url,e.scores,
      e.total,e.comment,e.feedback,e.revision FROM data_challenge_entries e JOIN users u ON u.id=e.user_id
      WHERE e.challenge_id=? ORDER BY e.submitted_at DESC,e.id`).all(row.id)
    const data = present(row,now,true)
    const canPublishResults = data.status === 'grading' && now >= row.results_at && data.stats.graded === data.stats.submitted
    return {...data,canPublishResults,serverTime:now,entries:entries.map(entry=>({...entry,scores:entry.scores ? JSON.parse(entry.scores) : null}))}
  }

  function save(id, body, user, now, origin) {
    const value = readSettings(body,origin)
    if (!id) {
      const {lastInsertRowid} = db.prepare('INSERT INTO data_challenges(settings,starts_at,ends_at,results_at) VALUES(?,?,?,?)')
        .run(JSON.stringify(value),value.startsAt,value.endsAt,value.resultsAt)
      store.recordAdminEvent(user.id,'data-challenge.create',String(lastInsertRowid),{title:value.title})
      return adminDetail(record.get(lastInsertRowid),now)
    }
    const row = challenge(id,true)
    if (row.revision !== body.revision) fail(409, 'Challenge vừa được thay đổi. Hãy tải lại trước khi lưu.')
    if (row.deleted_at !== null) fail(409, 'Hãy khôi phục Challenge trước khi chỉnh sửa.')
    if (row.results_published_at) fail(409, 'Kết quả đã công bố. Challenge đã được khóa.')
    if (row.published_at && (!value.briefUrl || !value.datasetUrl)) fail(400, 'Challenge đã công bố cần có cả link đề bài và dataset.')
    if (row.published_at && now >= row.starts_at && value.startsAt !== row.starts_at) fail(409, 'Không thể đổi giờ mở khi Challenge đã mở.')
    if (row.published_at && now >= row.ends_at && value.endsAt !== row.ends_at) fail(409, 'Không thể đổi hạn nộp khi đã hết hạn.')
    if (row.published_at && now < row.ends_at && value.endsAt <= now) fail(400, 'Hạn nộp mới phải ở trong tương lai.')
    db.prepare('UPDATE data_challenges SET settings=?,starts_at=?,ends_at=?,results_at=?,revision=revision+1 WHERE id=?')
      .run(JSON.stringify(value),value.startsAt,value.endsAt,value.resultsAt,id)
    store.recordAdminEvent(user.id,'data-challenge.update',String(id),{title:value.title})
    return adminDetail(record.get(id),now)
  }

  function publish(row, user, now, results) {
    if (row.deleted_at !== null) fail(409, 'Hãy khôi phục Challenge trước khi công bố.')
    if (results) {
      if (row.results_published_at) return adminDetail(row,now)
      if (statusOf(row,now) !== 'grading' || now < row.results_at) fail(409, 'Chưa đến giờ công bố kết quả.')
      const {submitted,graded} = counts.get(row.id)
      if (submitted !== graded) fail(409, 'Hãy chấm tất cả bài nộp trước khi công bố.')
      db.prepare('UPDATE data_challenges SET results_published_at=?,revision=revision+1 WHERE id=?').run(now,row.id)
    } else {
      if (row.published_at) return adminDetail(row,now)
      const {briefUrl,datasetUrl} = JSON.parse(row.settings)
      if (!briefUrl || !datasetUrl) fail(400, 'Thêm link đề bài và link dataset trước khi công bố.')
      db.prepare('UPDATE data_challenges SET published_at=?,revision=revision+1 WHERE id=?').run(now,row.id)
    }
    store.recordAdminEvent(user.id,results?'data-challenge.results':'data-challenge.publish',String(row.id),{})
    return adminDetail(record.get(row.id),now)
  }

  function changeDeletedStatus(row, body, user, now, deleted) {
    if (row.revision !== body?.revision) fail(409, 'Challenge vừa được thay đổi. Hãy tải lại trước khi tiếp tục.')
    if ((row.deleted_at !== null) === deleted) return adminDetail(row,now)
    db.prepare('UPDATE data_challenges SET deleted_at=?,revision=revision+1 WHERE id=?').run(deleted ? now : null,row.id)
    store.recordAdminEvent(user.id,deleted?'data-challenge.delete':'data-challenge.restore',String(row.id),{})
    return adminDetail(record.get(row.id),now)
  }

  function grade(row, entryId, body, user, now) {
    if (statusOf(row,now) !== 'grading') fail(409, 'Chỉ chấm bài sau hạn nộp và trước khi công bố kết quả.')
    const entry = db.prepare('SELECT revision FROM data_challenge_entries WHERE challenge_id=? AND id=? AND submitted_at IS NOT NULL').get(row.id,entryId)
    if (!entry) missing()
    if (entry.revision !== body?.revision) fail(409, 'Bài vừa được cập nhật. Hãy tải lại trước khi chấm.')
    const scores = {}
    for (const {id,label,max} of rubric) {
      const score = body?.scores?.[id]
      if (!Number.isInteger(score) || score < 0 || score > max) fail(400,`${label} cần có điểm nguyên từ 0 đến ${max}.`)
      scores[id] = score
    }
    const total = Object.values(scores).reduce((sum,score)=>sum+score,0)
    const comment = field(body.comment,'Nhận xét và điểm cần cải thiện',4000)
    db.prepare('UPDATE data_challenge_entries SET scores=?,total=?,comment=?,revision=revision+1 WHERE id=?')
      .run(JSON.stringify(scores),total,comment,entryId)
    store.recordAdminEvent(user.id,'data-challenge.grade',String(row.id),{entryId,total})
    return adminDetail(row,now)
  }

  function requireUser(sessionUser, admin) {
    const user = sessionUser()
    if (!user) fail(401, 'Vui lòng đăng nhập.')
    if (admin && user.role !== 'admin') fail(403, 'Chỉ tài khoản quản trị được quản lý Challenge.')
    return user
  }

  return async function handle({request,response,url,sessionUser,origin,json,readJson}) {
    const match = /^\/api\/(admin\/)?data-challenges(?:\/(\d+)(?:\/(.+))?)?$/.exec(url.pathname)
    try {
      if (!match) missing()
      const admin = Boolean(match[1]), id = match[2] ? Number(match[2]) : null, action = match[3]
      const method = request.method, now = clock()
      if (id !== null && (!Number.isSafeInteger(id) || id < 1)) missing()
      if (admin) requireUser(sessionUser,true)
      if (method === 'GET') {
        if (!id) {
          const rows = db.prepare(`SELECT * FROM data_challenges ${admin?'':'WHERE published_at IS NOT NULL AND deleted_at IS NULL'}
            ORDER BY deleted_at IS NOT NULL,starts_at DESC,id DESC`).all()
          return json(response,200,{challenges:rows.map(row=>present(row,now,admin)),serverTime:now})
        }
        const row = challenge(id,admin)
        if (!action) return json(response,200,admin ? adminDetail(row,now) : learnerDetail(row,sessionUser(),now))
        missing()
      }
      if (request.headers.origin !== origin) fail(403,'Nguồn yêu cầu không hợp lệ.')
      if (method === 'POST' && !admin && action === 'view') {
        const user = sessionUser()
        transaction(()=>{
          challenge(id)
          db.prepare('UPDATE data_challenges SET views=views+1 WHERE id=?').run(id)
          if (user) db.prepare('INSERT OR IGNORE INTO data_challenge_viewers VALUES(?,?)').run(id,user.id)
        })
        response.writeHead(204).end()
        return
      }
      requireUser(sessionUser,admin)
      if (method === 'POST' && admin && ((!id && !action) || action === 'save')) {
        const body = await readJson(request,32768)
        return json(response,id ? 200 : 201,transaction(()=>save(id,body,requireUser(sessionUser,true),clock(),origin)))
      }
      if (method === 'POST' && admin && (action === 'publish' || action === 'results')) {
        return json(response,200,transaction(()=>publish(challenge(id,true),requireUser(sessionUser,true),clock(),action==='results')))
      }
      if (method === 'POST' && admin && (action === 'delete' || action === 'restore')) {
        const body = await readJson(request)
        return json(response,200,transaction(()=>changeDeletedStatus(challenge(id,true),body,requireUser(sessionUser,true),clock(),action==='delete')))
      }
      const entryGrade = /^entries\/(\d+)\/grade$/.exec(action ?? '')
      if (method === 'POST' && admin && entryGrade) {
        const body = await readJson(request,16384)
        return json(response,200,transaction(()=>grade(challenge(id,true),Number(entryGrade[1]),body,requireUser(sessionUser,true),clock())))
      }
      if (!admin && method === 'POST' && ['join','submission','feedback'].includes(action)) {
        const body = action !== 'join' ? await readJson(request,8192) : null
        return json(response,200,transaction(()=>{
          const user = requireUser(sessionUser,false), at = clock(), row = challenge(id)
          const entry = participation.get(id,user.id)
          if (action === 'feedback') {
            if (!row.results_published_at || !entry) fail(409,'Bạn có thể gửi góp ý sau khi công bố kết quả.')
            const feedback = field(body?.feedback,'Góp ý',2000)
            db.prepare('UPDATE data_challenge_entries SET feedback=? WHERE id=?').run(feedback,entry.id)
          } else if (action === 'join' && entry) {
            return learnerDetail(row,user,at)
          } else {
            if (statusOf(row,at) !== 'open') fail(409,'Challenge hiện đã đóng hoặc chưa đến giờ mở.')
            if (action === 'join') {
              db.prepare('INSERT OR IGNORE INTO data_challenge_viewers VALUES(?,?)').run(id,user.id)
              db.prepare('INSERT INTO data_challenge_entries(challenge_id,user_id,joined_at) VALUES(?,?,?)').run(id,user.id,at)
            } else {
              if (!entry) fail(409,'Hãy đăng ký Challenge trước khi nộp bài.')
              const href = httpsLink(body?.url,'Link bài làm')
              db.prepare('UPDATE data_challenge_entries SET submitted_at=?,url=?,revision=revision+1 WHERE id=?')
                .run(at,href,entry.id)
            }
          }
          return learnerDetail(row,user,at)
        }))
      }
      missing()
    } catch (error) {
      if (error instanceof ChallengeError) return json(response,error.status,{error:error.message})
      if (error.message === 'BODY_TOO_LARGE') return json(response,413,{error:'Nội dung gửi quá dài.'})
      if (error instanceof SyntaxError) return json(response,400,{error:'Dữ liệu gửi chưa hợp lệ.'})
      throw error
    }
  }
}
