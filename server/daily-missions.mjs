import {randomInt} from 'node:crypto'
import {duaScale,formatDua} from '../src/duaCurrency.mjs'
import {creditGardenCoins} from './garden.mjs'
import {dayAt} from './garden-progression.mjs'
import {lessonXP} from './experience.mjs'
import {createDailyMissionActivity} from './daily-mission-activity.mjs'
import {createDailyThreadMissions} from './daily-thread-missions.mjs'

const fail = (status,message) => { throw Object.assign(new Error(message),{status}) }
const dayLength = 86400000
const chests = {
  silver:{name:'Rương bạc',min:50_000,max:100_000},
  gold:{name:'Rương vàng',min:500_000,max:1_000_000},
  diamond:{name:'Rương kim cương',min:500_000,max:3_000_000},
}
const definitions = [
  {id:'teacher', title:'Đố vui cùng Thầy Tuấn Mạnh Data', description:'Trả lời đúng 5 câu hỏi SQL của thầy.', target:5, href:'/tiem-tra-dua', tier:'gold'},
  {id:'theory', title:'Học thêm một điều', description:'Hoàn thành 1 bài tự học mới.', target:1, href:'/theory', tier:'silver'},
  {id:'practice', title:'Ra tay luyện tập', description:'Vượt qua 1 bài thực hành mới.', target:1, href:'/practice', tier:'silver'},
  {id:'xp', title:'Nạp đầy một chút', description:'Kiếm 50 XP từ các bài học và bài thực hành mới.', target:50, href:'/my-learning', tier:'silver'},
  {id:'garden', title:'Chăm sóc khu vườn', description:'Gieo hạt, tưới cây, bón phân hoặc thu hoạch 1 lần.', target:1, href:'/garden', tier:'silver'},
  {id:'quiz', title:'Thử sức Quiz nhanh', description:'Nộp 1 bài chấm điểm trong Quiz nhanh.', target:1, href:'/quiz', tier:'silver'},
  {id:'threads', title:'Chia sẻ trên Threads', description:'Đăng 1 bài công khai về điều bạn học cùng DUA Edu và gửi link để được duyệt.', target:1, tier:'gold'},
]

export function createDailyMissions(db,catalog) {
  const valid = new Set(Object.entries(catalog).flatMap(([course,lessons]) => lessons.map(lesson => `${course}:${lesson}`)))
  db.exec(`CREATE TABLE IF NOT EXISTS daily_mission_claims(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL,mission TEXT NOT NULL,amount INTEGER NOT NULL,claimed_at INTEGER NOT NULL,PRIMARY KEY(user_id,day,mission));`)
  const activity = createDailyMissionActivity(db)
  const threads = createDailyThreadMissions(db)
  const account = db.prepare('SELECT role,disabled FROM users WHERE id=?')
  const completedLessons = db.prepare('SELECT course,lesson FROM learning_progress WHERE user_id=? AND completed=1 AND completed_at>=? AND completed_at<?')
  const correctAnswers = db.prepare(`SELECT COUNT(*) AS total FROM garden_coin_events
    WHERE user_id=? AND created_at>=? AND created_at<? AND amount>0 AND event LIKE 'arena:cafe-teacher:%'`)
  const getClaims = db.prepare('SELECT mission,amount FROM daily_mission_claims WHERE user_id=? AND day=?')
  const insertClaim = db.prepare('INSERT INTO daily_mission_claims(user_id,day,mission,amount,claimed_at) VALUES(?,?,?,?,?)')
  function getUser(userId) {
    const user = account.get(userId)
    if (!user || user.disabled) fail(401,'Vui lòng đăng nhập để xem nhiệm vụ.')
    return user
  }

  function forDay(userId,day) {
    const start = Date.parse(`${day}T00:00:00+07:00`), endsAt = start+dayLength
    const lessons = completedLessons.all(userId,start,endsAt).filter(p => valid.has(`${p.course}:${p.lesson}`))
    const events = activity.forDay(userId,day)
    const thread = threads.get(userId,day)
    const claims = new Map(getClaims.all(userId,day).map(row => [row.mission,row.amount]))
    const counters = {
      teacher:correctAnswers.get(userId,start,endsAt).total,
      theory:lessons.filter(p => p.course.startsWith('theory/')).length,
      practice:lessons.filter(p => p.course.startsWith('practice/')).length,
      xp:lessons.reduce((sum,p) => sum+lessonXP(p.course),0),
      garden:Number(events.has('garden')),
      quiz:Number(events.has('quiz')),
      threads:Number(thread?.status==='approved'),
    }
    const reward = id => ({claimed:claims.has(id), ...(claims.has(id) && {amount:claims.get(id)})})
    const missions = definitions.map(m => {
      const progress = claims.has(m.id) ? m.target : Math.min(counters[m.id],m.target)
      return {...m, progress, complete:progress===m.target, ...reward(m.id)}
    })
    const complete = missions.filter(m => m.complete).length, total = missions.length
    return {day,endsAt,missions,complete,total,thread,bundle:{tier:'diamond',complete:complete===total,...reward('bundle')}}
  }

  function view(userId,now=Date.now()) {
    const day = dayAt(now), eligible = getUser(userId).role!=='admin'
    const today = forDay(userId,day)
    const carryover = threads.lateDays(userId,day).flatMap(previousDay => {
      const previous = forDay(userId,previousDay)
      const threadReward = previous.missions.find(m => m.id==='threads')
      return [[threadReward,'threads'],[previous.bundle,'bundle']].flatMap(([chest,id]) =>
        chest.complete && !chest.claimed ? [{day:previousDay,id,tier:chest.tier}] : [])
    })
    return {...today,eligible,serverTime:now,carryover}
  }

  return {
    threads,
    view,
    claim(userId,id,day,now=Date.now()) {
      if (id!=='bundle' && !definitions.some(m => m.id===id)) fail(400,'Phần thưởng không hợp lệ.')
      db.exec('BEGIN IMMEDIATE')
      try {
        if (getUser(userId).role==='admin') fail(403,'Admin chỉ xem nhiệm vụ.')
        const today = dayAt(now)
        if (day!==today && (!['threads','bundle'].includes(id) || !threads.lateDays(userId,today).includes(day))) {
          fail(409,'Đã sang ngày mới. Hãy tải lại nhiệm vụ hôm nay.')
        }
        const status = forDay(userId,day)
        const reward = id==='bundle' ? status.bundle : status.missions.find(m => m.id===id)
        let awarded = 0
        if (!reward.claimed) {
          if (!reward.complete) fail(409,'Hoàn thành nhiệm vụ trước khi mở rương nhé!')
          const {name,min,max} = chests[reward.tier]
          awarded = randomInt(min,max+1)*duaScale
          insertClaim.run(userId,day,id,awarded,now)
          if (!creditGardenCoins(db,userId,{event:`arena:daily-mission:${day}:${id}`,amount:awarded,label:`${name} nhiệm vụ · +${formatDua(awarded)} DUA`},now)) {
            fail(409,'Rương này đã được mở.')
          }
        }
        const result = {...view(userId,now),awarded}
        db.exec('COMMIT')
        return result
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
  }
}

export async function handleDailyMissions({request,response,url,user,store,origin,json,readJson}) {
  if (!user) return json(response,401,{error:'Vui lòng đăng nhập để xem nhiệm vụ.'})
  const root = '/api/learning/daily-missions', service = store.dailyMissions
  const now = Date.now()
  try {
    if (url.pathname===root && request.method==='GET') return json(response,200,service.view(user.id,now))
    if (request.method!=='POST' || !['claim','threads','visit-garden'].some(path => url.pathname===`${root}/${path}`)) {
      return json(response,405,{error:'Phương thức không hợp lệ.'})
    }
    if (request.headers.origin!==origin || !['same-origin','none',undefined].includes(request.headers['sec-fetch-site'])) return json(response,403,{error:'Yêu cầu không hợp lệ.'})
    let body
    try { body = await readJson(request,2000) } catch { return json(response,400,{error:'Dữ liệu không hợp lệ.'}) }
    if (url.pathname===`${root}/claim`) return json(response,200,service.claim(user.id,body?.mission,body?.day,now))
    if (url.pathname===`${root}/threads`) service.threads.submit(user.id,body,now)
    return json(response,200,service.view(user.id,now))
  } catch(error) {
    if (error.status) return json(response,error.status,{error:error.message})
    throw error
  }
}
