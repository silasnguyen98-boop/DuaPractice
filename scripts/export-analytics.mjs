import {createHmac} from 'node:crypto'
import {closeSync, existsSync, mkdtempSync, openSync, readFileSync, renameSync, rmSync, writeFileSync, writeSync} from 'node:fs'
import {basename, dirname, join, resolve} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {parseArgs} from 'node:util'
import {leaderboardParticipantReport, participantRange} from '../server/daily-leaderboard-participants.mjs'
import {blindBoxSeries} from '../server/blind-box.mjs'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const schema = read('./analytics-schema.sql')
const rankingCatalog = JSON.parse(read('../server/ranking-catalog.json'))
const courseCatalog = JSON.parse(read('../server/course-catalog.json'))
const boardLabels = {level:'Học bá',wealth:'Tài phiệt',goals:'Chuyên cần',pets:'Thợ săn'}
const tables = ['dim_date', 'dim_user', 'dim_activity', 'fact_user_activity_day', 'fact_leaderboard_day']
const dayMs = 86_400_000
const offset = 7 * 3_600_000
const vietnamDate = time => new Date(time + offset).toISOString().slice(0, 10)
const eligible = "SELECT id FROM users WHERE disabled=0 AND role<>'admin'"
const walletCategory = `CASE
  WHEN event LIKE 'quiz:%' THEN 'quiz'
  WHEN event LIKE 'attendance:%' THEN 'attendance'
  WHEN event LIKE 'pet-bank:interest:%' OR event LIKE 'pet-bank:interest-all:%' THEN 'claimed_interest'
  WHEN event LIKE 'pet-bank:deposit:%' OR event LIKE 'pet-bank:return:%' THEN 'bank_transfer'
  WHEN event LIKE 'arena:pet-duel:%' OR event LIKE 'pet-duel:%' THEN 'duel'
  WHEN event LIKE 'arena:%' THEN 'activity_reward'
  WHEN event GLOB '????????-????-4???-[89ab]???-????????????' AND event NOT GLOB '*[^0-9a-f-]*' THEN 'garden_or_lesson'
  WHEN event LIKE 'shop:%' OR event LIKE 'cafe:%' OR event LIKE 'answer:%' THEN 'purchase'
  WHEN event LIKE 'garden-price-correction:%' OR event LIKE 'currency-balance-preservation-%' THEN 'adjustment'
  ELSE 'other' END`

function buildAnalytics(source, target, range, key, now) {
  const report = leaderboardParticipantReport(source, rankingCatalog, range, now)
  const start = range.first * dayMs - offset
  const end = (range.last + 1) * dayMs - offset
  const firstDay = vietnamDate(start)
  const lastDay = vietnamDate(end - 1)
  const inserts = new Map(tables.map(table => {
    const columns = target.prepare(`PRAGMA table_info(${table})`).all().map(column => column.name)
    return [table, target.prepare(`INSERT INTO ${table} VALUES (${columns.map(() => '?').join(',')})`)]
  }))
  const put = (table, ...values) => inserts.get(table).run(...values)
  const dates = new Set()
  const addDate = day => {
    if (!dates.has(day)) {
      put('dim_date', day)
      dates.add(day)
    }
    return day
  }
  report.rows.forEach(row => addDate(row.date))
  const users = new Map()
  for (const row of source.prepare(`SELECT id, created_at FROM users WHERE id IN (${eligible}) AND created_at < ?`).iterate(end)) {
    const userKey = createHmac('sha256', key).update('dua-analytics:' + row.id).digest('hex')
    users.set(row.id, userKey)
    put('dim_user', userKey, addDate(vietnamDate(row.created_at)))
  }
  const courses = new Map(courseCatalog.map(item => [item.id, item.title]))
  for (const {id, title} of source.prepare('SELECT course AS id, title FROM class_cohorts').iterate()) courses.set(id, title)
  const activityKeys = new Set()
  const addActivity = (activityKey, type, code, title, parentKey = null, countsForXp = 0) => {
    if (!activityKeys.has(activityKey)) {
      put('dim_activity', activityKey, type, code, title, parentKey, countsForXp)
      activityKeys.add(activityKey)
    }
    return activityKey
  }
  const addCourse = course => addActivity('course:' + course, 'course_enrollment', course, courses.get(course) ?? course)
  const record = (day, userKey, activityKey, count = 1, {status = null, cost = 0, credited = 0, debited = 0} = {}) =>
    put('fact_user_activity_day', day, userKey, activityKey, count, status, cost, credited, debited)
  const attendance = addActivity('attendance', 'attendance', 'attendance', 'Điểm danh')
  const quiz = addActivity('quiz-knowledge', 'quiz_knowledge', 'quiz', 'Nộp Quiz kiến thức')
  const paidBoxes = Object.entries(blindBoxSeries)
    .filter(([series]) => series !== 'personality' && series !== 'zodiac')
  const boxKeys = new Map(paidBoxes.map(([series, {productId}]) => [
    productId, addActivity('box:' + productId, 'blind_box', productId, series),
  ]))
  for (const [board, title] of Object.entries(boardLabels)) addActivity(board, 'leaderboard', board, title)

  for (const row of source.prepare('SELECT user_id, day FROM daily_attendance WHERE day BETWEEN ? AND ?').iterate(firstDay, lastDay)) {
    if (users.has(row.user_id)) record(row.day, users.get(row.user_id), attendance)
  }
  for (const row of source.prepare("SELECT user_id, day FROM daily_mission_activity WHERE mission='quiz' AND day BETWEEN ? AND ?").iterate(firstDay, lastDay)) {
    if (users.has(row.user_id)) record(row.day, users.get(row.user_id), quiz)
  }
  for (const row of source.prepare('SELECT user_id, course, enrolled_at, status FROM course_enrollments WHERE enrolled_at >= ? AND enrolled_at < ?').iterate(start, end)) {
    if (!users.has(row.user_id)) continue
    record(vietnamDate(row.enrolled_at), users.get(row.user_id), addCourse(row.course), 1, {status:row.status})
  }
  for (const row of source.prepare('SELECT user_id, course, lesson, completed_at FROM learning_progress WHERE completed=1 AND completed_at >= ? AND completed_at < ?').iterate(start, end)) {
    if (!users.has(row.user_id)) continue
    const ranked = Number(rankingCatalog[row.course]?.includes(row.lesson) ?? false)
    const lesson = addActivity('lesson:' + JSON.stringify([row.course, row.lesson]),
      'lesson_completion', row.lesson, row.lesson, addCourse(row.course), ranked)
    record(vietnamDate(row.completed_at), users.get(row.user_id), lesson)
  }
  for (const row of source.prepare(`
    SELECT user_id, product_id, date(created_at / 1000, 'unixepoch', '+7 hours') AS day,
      count(*) AS opened, sum(price) AS spent
    FROM blind_box_pulls
    WHERE created_at >= ? AND created_at < ? AND price > 0
      AND product_id IN (SELECT value FROM json_each(?))
    GROUP BY user_id, product_id, day
  `).iterate(start, end, JSON.stringify([...boxKeys.keys()]))) {
    if (users.has(row.user_id)) record(row.day, users.get(row.user_id), boxKeys.get(row.product_id), row.opened, {cost:row.spent})
  }
  for (const row of source.prepare(`
    SELECT user_id, date(created_at / 1000, 'unixepoch', '+7 hours') AS day, ${walletCategory} AS category, count(*) AS events,
      sum(CASE WHEN amount > 0 THEN amount ELSE 0 END) AS credited,
      sum(CASE WHEN amount < 0 THEN -amount ELSE 0 END) AS debited
    FROM garden_coin_events WHERE created_at >= ? AND created_at < ? AND event <> 'opening'
    GROUP BY user_id, day, category
  `).iterate(start, end)) {
    if (!users.has(row.user_id)) continue
    const activity = addActivity('wallet:' + row.category, 'wallet', row.category, row.category)
    record(row.day, users.get(row.user_id), activity, row.events, {credited:row.credited, debited:row.debited})
  }
  for (const row of report.rows) {
    for (const board of Object.keys(boardLabels)) put('fact_leaderboard_day', row.date, board, row[board], row.change[board])
  }
}

function writePostgresFiles(db, folder) {
  const copy = []
  for (const table of tables) {
    const columns = db.prepare(`PRAGMA table_info(${table})`).all().map(column => column.name)
    const fd = openSync(join(folder, table + '.csv'), 'wx', 0o600)
    try {
      const csv = value => value === null ? '' : '"' + String(value).replaceAll('"', '""') + '"'
      let buffer = columns.map(csv).join(',') + '\n'
      for (const row of db.prepare(`SELECT * FROM ${table}`).iterate()) {
        buffer += columns.map(column => csv(row[column])).join(',') + '\n'
        if (buffer.length >= 64_000) {
          writeSync(fd, buffer)
          buffer = ''
        }
      }
      if (buffer) writeSync(fd, buffer)
    } finally { closeSync(fd) }
    copy.push(`\\copy ${table} (${columns.join(', ')}) FROM '${table}.csv' WITH (FORMAT csv, HEADER true)`)
  }
  const sql = [
    '\\set ON_ERROR_STOP on',
    'BEGIN;',
    'CREATE SCHEMA IF NOT EXISTS dua_analytics;',
    'REVOKE ALL ON SCHEMA dua_analytics FROM PUBLIC;',
    'SET LOCAL search_path TO dua_analytics, pg_catalog;',
    schema,
    `TRUNCATE TABLE ${tables.join(', ')};`,
    ...copy,
    'COMMIT;',
  ].join('\n')
  writeFileSync(join(folder, 'load-postgres.sql'), sql + '\n', {mode:0o600})
}

function main() {
  const {values, positionals} = parseArgs({
    allowPositionals:true,
    options:{from:{type:'string'},to:{type:'string'}},
  })
  if (positionals.length !== 2) throw Error('Cách dùng: node scripts/export-analytics.mjs <auth.sqlite> <thư-mục-mới> [--from YYYY-MM-DD --to YYYY-MM-DD]')
  const [sourcePath, folder] = positionals.map(item => resolve(item))
  const key = process.env.DUA_ANALYTICS_HMAC_KEY
  if (!key || Buffer.byteLength(key) < 32) throw Error('Đặt DUA_ANALYTICS_HMAC_KEY dài tối thiểu 32 byte.')
  const now = Date.now()
  const range = participantRange(new URLSearchParams(values), now)
  if (!range) throw Error('Chọn tối đa 366 ngày đã chốt theo giờ Việt Nam.')
  if (existsSync(folder)) throw Error('Chọn một thư mục đích mới.')
  const temporary = mkdtempSync(join(dirname(folder), '.' + basename(folder) + '-'))
  try {
    const source = new DatabaseSync(sourcePath, {readOnly:true})
    try {
      const output = new DatabaseSync(join(temporary, 'analytics.sqlite'))
      try {
        source.exec('PRAGMA query_only=ON; BEGIN')
        output.exec('PRAGMA foreign_keys=ON; BEGIN')
        output.exec(schema)
        buildAnalytics(source, output, range, key, now)
        output.exec('COMMIT')
        source.exec('COMMIT')
        if (output.prepare('PRAGMA foreign_key_check').get()) throw Error('Bản xuất có khóa ngoại không hợp lệ.')
        writePostgresFiles(output, temporary)
      } finally { output.close() }
    } finally { source.close() }
    renameSync(temporary, folder)
    console.log(`Đã xuất dữ liệu phân tích tại ${folder}`)
  } catch (error) {
    rmSync(temporary, {recursive:true,force:true})
    throw error
  }
}

try { main() } catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
