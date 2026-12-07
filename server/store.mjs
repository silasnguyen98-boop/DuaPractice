import {migrateAppClocks} from './database-consolidation.mjs'
import { createClassCohorts } from './class-cohorts.mjs'
import {isLoginOnlyCourse} from '../shared/login-course-access.mjs'
import {createCommunityStatisticsRevision} from './course-community-revision.mjs'
import {applyExcelCourseOpening} from './excel-course-opening.mjs'
import {createDailyRankings} from './daily-rankings.mjs'
import {leaderboardParticipantReport} from './daily-leaderboard-participants.mjs'
import {migrateDuaCurrency} from './dua-currency-migration.mjs'
import {createDailyMissions} from './daily-missions.mjs'
import {createTeamBattles} from './team-battles.mjs'
import {mergeThinkingCourses} from './merge-thinking-courses.mjs'
import {createMonthlyAttendance} from './monthly-attendance.mjs'
import {createLearningActivity} from './learning-activity.mjs'
import {createStreakGoals} from './streak-goals.mjs'
import {createPromoCodes} from './promo-codes.mjs'
import {createShop} from './shop.mjs'
import {blindBoxCatalog} from './blind-box.mjs'
import {createRankingRewards} from './ranking-rewards.mjs'
import {createWorldEvents} from './world-events.mjs'
import {createCommunityMissions} from './community-missions.mjs'
import {createGiftCampaigns} from './gift-campaigns.mjs'
import {createProClaims} from './pro-claims.mjs'
import {experienceRules,levelFromXP,lessonXP} from './experience.mjs'
import {createGarden} from './garden.mjs'
import {proExpiry,proDurations} from './pro-membership.mjs'
import {requiresProAccount, hasCourseTier} from './pro-only-courses.mjs'
import {proParticipantMilestone} from './pro-program.mjs'
import {isAdminOnlyCourse} from './admin-only-courses.mjs'
import { userGrowth } from './user-growth.mjs'
import { applyClassOffer } from './class-pricing.mjs'
import { rankingPeriod } from './ranking-period.mjs'
import { readFileSync } from 'node:fs'
const rankingCatalog = JSON.parse(readFileSync(new URL('./ranking-catalog.json', import.meta.url), 'utf8'))
const theoryCatalog = JSON.parse(readFileSync(new URL('./theory-catalog.json', import.meta.url), 'utf8'))
const practiceCatalog = JSON.parse(readFileSync(new URL('./practice-catalog.json', import.meta.url), 'utf8'))
const libraryCatalog = [...theoryCatalog.map(c=>({...c,section:'theory'})),...practiceCatalog.map(c=>({...c,section:'practice'}))]
const courseCatalog = JSON.parse(readFileSync(new URL('./course-catalog.json', import.meta.url), 'utf8'))
const rankingLessons = Object.entries(rankingCatalog).flatMap(([course, lessons]) => lessons.map(lesson => `${course}:${lesson}`))
import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
export const hash = value => createHash('sha256').update(value).digest('hex')
// Match the effective enrollment shown to learners without making temporary gifts permanent.
const effectiveEnrollments = `WITH active_gifts AS (
  SELECT * FROM promo_course_grants WHERE expires_at > unixepoch('subsec') * 1000
), effective_enrollments AS (
  SELECT user_id, course, enrolled_at, status, reviewed_at, zalo_phone, availability
  FROM course_enrollments e
  WHERE NOT EXISTS (SELECT 1 FROM active_gifts g WHERE g.user_id=e.user_id AND g.course=e.course)
  UNION ALL
  SELECT user_id, course, granted_at, 'approved', granted_at, NULL, NULL FROM active_gifts
)`
const presentEnrollment = ({zaloPhone, ...entry}) => entry.course.startsWith('classes/') ? {...entry, needsZaloPhone:!zaloPhone} : entry
export const publicMemberId = id => hash(`member:${id}`).slice(0,32)
export const token = () => randomBytes(32).toString('base64url')
export function createStore(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(path)
  let communityCache=null
  db.function('member_id',{deterministic:true},publicMemberId)
  db.function('learning_level',{deterministic:true},levelFromXP)
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, google_sub TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
      name TEXT NOT NULL, image TEXT, role TEXT NOT NULL DEFAULT 'guest' CHECK(role IN ('guest', 'plus', 'student', 'admin')), created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL, last_login_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS welcome_emails (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent')),
      attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at INTEGER NOT NULL DEFAULT 0,
      lease TEXT, locked_until INTEGER, created_at INTEGER NOT NULL, sent_at INTEGER, message_id TEXT
    );
    CREATE TABLE IF NOT EXISTS course_referral_links (
      code TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), course TEXT NOT NULL,
      created_at INTEGER NOT NULL, UNIQUE(user_id, course)
    );
    CREATE TABLE IF NOT EXISTS course_referrals (
      user_id TEXT NOT NULL REFERENCES users(id), course TEXT NOT NULL,
      code TEXT NOT NULL REFERENCES course_referral_links(code), created_at INTEGER NOT NULL,
      PRIMARY KEY(user_id, course)
    );
    CREATE INDEX IF NOT EXISTS course_referrals_code ON course_referrals(code);
    CREATE TABLE IF NOT EXISTS zoom_enrollment_emails (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course TEXT NOT NULL, enrolled_at INTEGER NOT NULL, payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent')),
      attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at INTEGER NOT NULL DEFAULT 0,
      lease TEXT, locked_until INTEGER, created_at INTEGER NOT NULL, sent_at INTEGER, message_id TEXT
    );
    CREATE INDEX IF NOT EXISTS zoom_emails_pending ON zoom_enrollment_emails(status,next_attempt_at,created_at);
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
    CREATE TABLE IF NOT EXISTS learning_progress (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course TEXT NOT NULL, lesson TEXT NOT NULL, code TEXT, completed INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL, PRIMARY KEY(user_id, course, lesson)
    );
    CREATE TABLE IF NOT EXISTS course_enrollments (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course TEXT NOT NULL, enrolled_at INTEGER NOT NULL,
      PRIMARY KEY(user_id, course)
    );
    CREATE TABLE IF NOT EXISTS course_policies (course TEXT PRIMARY KEY, mode TEXT NOT NULL CHECK(mode IN ('open', 'approval')));
    CREATE INDEX IF NOT EXISTS course_enrollments_course ON course_enrollments(course, enrolled_at);
    CREATE TABLE IF NOT EXISTS oauth_attempts (
      state TEXT PRIMARY KEY, binding_hash TEXT NOT NULL, verifier TEXT NOT NULL,
      nonce TEXT NOT NULL, return_to TEXT NOT NULL, expires_at INTEGER NOT NULL
    );`)
  // Rebuild the role constraint while preserving user columns, indexes and references.
  const userSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get().sql
  if (!userSchema.includes("'plus'")) {
    const indexes = db.prepare("SELECT sql FROM sqlite_master WHERE tbl_name='users' AND type IN ('index','trigger') AND sql IS NOT NULL").all()
    db.exec('PRAGMA foreign_keys=OFF; BEGIN IMMEDIATE')
    try {
      db.exec(userSchema.replace(/CREATE TABLE (?:IF NOT EXISTS )?["`]?users["`]?/i, 'CREATE TABLE users_with_plus').replace(/'guest',\s*'student',\s*'admin'/g, "'guest', 'plus', 'student', 'admin'"))
      db.exec('INSERT INTO users_with_plus SELECT * FROM users; DROP TABLE users; ALTER TABLE users_with_plus RENAME TO users')
      for (const index of indexes) db.exec(index.sql)
      if (db.prepare('PRAGMA foreign_key_check').all().length) throw new Error('PLUS_MIGRATION_FOREIGN_KEY_FAILURE')
      db.exec('COMMIT')
    } catch (error) { db.exec('ROLLBACK'); throw error }
    finally { db.exec('PRAGMA foreign_keys=ON') }
  }
  db.exec(`CREATE TABLE IF NOT EXISTS theory_courses (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, level TEXT NOT NULL, tag TEXT NOT NULL,
    visible INTEGER NOT NULL DEFAULT 1 CHECK(visible IN (0,1)), sort_order INTEGER NOT NULL,
    updated_at INTEGER, updated_by TEXT REFERENCES users(id)
  )`)
  db.exec(`CREATE TABLE IF NOT EXISTS admin_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, actor_id TEXT NOT NULL REFERENCES users(id),
    action TEXT NOT NULL, target TEXT NOT NULL, detail TEXT NOT NULL, created_at INTEGER NOT NULL
  ); CREATE INDEX IF NOT EXISTS admin_events_time ON admin_events(created_at DESC)`)
  const resourceDefinition = `(
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL CHECK(category IN ('dataset','cheatsheet','book','guide','other')),
    source TEXT NOT NULL DEFAULT '', view_url TEXT NOT NULL DEFAULT '', download_url TEXT NOT NULL DEFAULT '',
    visible INTEGER NOT NULL DEFAULT 1 CHECK(visible IN (0,1)), sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
  )`
  db.exec('CREATE TABLE IF NOT EXISTS resources ' + resourceDefinition)
  if (!db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='resources'").get().sql.includes("'guide'")) {
    db.exec('BEGIN IMMEDIATE')
    try {
      db.exec('CREATE TABLE resources_next ' + resourceDefinition)
      db.exec(`INSERT INTO resources_next (id,title,description,category,source,view_url,download_url,visible,sort_order,created_at,updated_at)
        SELECT id,title,description,category,source,view_url,download_url,visible,sort_order,created_at,updated_at FROM resources`)
      db.exec('DROP TABLE resources; ALTER TABLE resources_next RENAME TO resources; COMMIT')
    } catch (error) {db.exec('ROLLBACK'); throw error}
  }
  migrateAppClocks(db)
  db.exec("INSERT INTO app_clocks VALUES ('notification',0) ON CONFLICT(name) DO NOTHING")
  db.exec('CREATE INDEX IF NOT EXISTS resources_listing ON resources(visible, sort_order, created_at DESC)')
  db.exec(`CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, link TEXT NOT NULL DEFAULT '',
    published_at INTEGER, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
  ); CREATE INDEX IF NOT EXISTS notifications_published ON notifications(published_at DESC);
  CREATE TABLE IF NOT EXISTS notification_reads (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, read_through INTEGER NOT NULL
  )`)
  if (!db.prepare('PRAGMA table_info(notifications)').all().some(column => column.name === 'audience')) db.exec("ALTER TABLE notifications ADD COLUMN audience TEXT NOT NULL DEFAULT 'all' CHECK(audience IN ('all','free','vip','pro','admin'))")
  if (!db.prepare('PRAGMA table_info(notifications)').all().some(column => column.name === 'cta_label')) db.exec("ALTER TABLE notifications ADD COLUMN cta_label TEXT NOT NULL DEFAULT 'Xem thêm'")
  if (!db.prepare('PRAGMA table_info(notifications)').all().some(column => column.name === 'recipient_user_id')) db.exec('ALTER TABLE notifications ADD COLUMN recipient_user_id TEXT REFERENCES users(id) ON DELETE CASCADE')
  db.exec('CREATE INDEX IF NOT EXISTS notifications_recipient ON notifications(recipient_user_id, published_at DESC)')
  db.exec(`CREATE TABLE IF NOT EXISTS notification_views (
    notification_id TEXT NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewed_at INTEGER NOT NULL,
    PRIMARY KEY(notification_id,user_id)
  )`)
  const metadataColumns = new Set(db.prepare('PRAGMA table_info(theory_courses)').all().map(c=>c.name))
  if(!metadataColumns.has('group_id')) db.exec('ALTER TABLE theory_courses ADD COLUMN group_id TEXT')
  if(!metadataColumns.has('graphic')) db.exec('ALTER TABLE theory_courses ADD COLUMN graphic TEXT')
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const c of libraryCatalog) db.prepare('INSERT INTO theory_courses (id,title,description,level,tag,visible,sort_order) VALUES (?,?,?,?,?,1,?) ON CONFLICT(id) DO NOTHING').run(c.id,c.title,c.description,c.level,c.tag,c.sortOrder)
    const marketing = libraryCatalog.find(c=>c.id==='domain-knowledge')
    if (marketing) db.prepare("UPDATE theory_courses SET title=?, group_id='domain' WHERE id='domain-knowledge' AND title IN ('Domain Knowledge cho Data Analyst','Marketing Data Analyst - Phân tích dữ liệu domain Marketing cho Data Analyst')").run(marketing.title)
    for (const [id, previousTitle] of [['sheets', 'Google Sheets cho Data'], ['sheets-case', 'Sales Case · Google Sheets'], ['data-driven-marketing', 'Data-Driven Marketing Fundamentals'], ['data-driven-marketing', 'Data-Driven Marketing Fundamentals - Nền tảng Marketing dựa trên dữ liệu'], ['domain-knowledge', 'Marketing Analytics cho Data Analyst']]) {
      const card = libraryCatalog.find(c => c.id === id)
      if (card) db.prepare('UPDATE theory_courses SET title=? WHERE id=? AND title=?').run(card.title, id, previousTitle)
    }
    // Rename SQL practice cards without changing IDs, enrollment, or learner progress.
    for(const id of ['sql-basic','sql-advanced','sql-marketing','sql-product']){
      const card=libraryCatalog.find(c=>c.id===id)
      if(card)db.prepare("UPDATE theory_courses SET title=? WHERE id=? AND (title IN ('SQL Cơ bản','SQL cơ bản','SQL nâng cao') OR title LIKE 'Thực hành SQL%')").run(card.title,id)
    }
    // Normalize the five banking practice titles while preserving IDs and custom metadata.
    for(const [id,previousTitle] of [["sql-credit", "Thực chiến SQL trên bộ dữ liệu tín dụng ngân hàng (Credit Analytics)"], ["sql-retail-banking", "Thực chiến SQL trên bộ dữ liệu Retail Banking"], ["sql-banking-fraud", "Thực chiến bộ dữ liệu ngân hàng - Banking Fraud Analytics"], ["sql-banking-debt-collection", "Thực chiến bộ dữ liệu ngân hàng - Banking Debt Collection"], ["sql-digital-banking", "Thực chiến bộ dữ liệu ngân hàng - Digital Banking Analytics"]]){
      const card=libraryCatalog.find(c=>c.id===id)
      if(card)db.prepare('UPDATE theory_courses SET title=? WHERE id=? AND title=?').run(card.title,id,previousTitle)
    }
    // Restore the original English keywords for previously translated domain course titles.
    for (const [previousTitle, title] of [["Phân tích dữ liệu tiếp thị cho chuyên viên phân tích dữ liệu", "Marketing Analytics - Phân tích dữ liệu Marketing cho Data Analyst"], ["Phân tích dữ liệu tài chính cho chuyên viên phân tích dữ liệu", "Financial Data Analytics - Phân tích dữ liệu tài chính cho Data Analyst"], ["Phân tích dữ liệu ngân hàng cho chuyên viên phân tích dữ liệu", "Banking Data Analytics - Phân tích dữ liệu ngân hàng cho Data Analyst"], ["Phân tích dữ liệu thương mại điện tử cho chuyên viên phân tích dữ liệu", "E-commerce Data Analytics - Phân tích dữ liệu thương mại điện tử cho Data Analyst"], ["Phân tích dữ liệu vận hành doanh nghiệp cho chuyên viên phân tích dữ liệu", "Operations Data Analytics - Phân tích dữ liệu vận hành doanh nghiệp cho Data Analyst"], ["Phân tích dữ liệu sản phẩm số cho chuyên viên phân tích dữ liệu", "Digital Product Analytics - Phân tích dữ liệu sản phẩm số cho Data Analyst"]]) {
      const card=libraryCatalog.find(c=>c.title===title)
      if(card)db.prepare('UPDATE theory_courses SET title=? WHERE id=? AND title=?').run(title,card.id,previousTitle)
    }
    const sheetsCard=libraryCatalog.find(c=>c.id==='sheets')
    if(sheetsCard)db.prepare('UPDATE theory_courses SET description=? WHERE id=? AND description IN (?,?)').run(sheetsCard.description,'sheets','Làm sạch dữ liệu, dùng công thức và tổng hợp báo cáo trên Sheets.','Công thức, làm sạch và tổng hợp dữ liệu bằng bảng tính.')
    db.exec('COMMIT')
  } catch(error) { db.exec('ROLLBACK'); throw error }
  db.exec(`CREATE TABLE IF NOT EXISTS earned_badges (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, id TEXT NOT NULL, name TEXT NOT NULL, detail TEXT NOT NULL, celebrated INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id,id))`)
  db.exec(`CREATE TABLE IF NOT EXISTS daily_attendance (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL, PRIMARY KEY(user_id, day)
  )`)
  const userColumns = db.prepare('PRAGMA table_info(users)').all()
  if (!userColumns.some(column => column.name === 'role')) {
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'guest' CHECK(role IN ('guest', 'plus', 'student', 'admin'))")
  }
  for(const column of ['pro_granted_at','pro_expires_at','pro_duration_months','plus_expires_at'])if(!userColumns.some(c=>c.name===column))db.exec(`ALTER TABLE users ADD COLUMN ${column} INTEGER`)
  db.exec("CREATE INDEX IF NOT EXISTS users_pro_expiry ON users(pro_expires_at) WHERE role='student'")
  db.exec("CREATE INDEX IF NOT EXISTS users_plus_expiry ON users(plus_expires_at) WHERE role='plus'")
  if(!userColumns.some(c=>c.name==='display_name')) db.exec('ALTER TABLE users ADD COLUMN display_name TEXT')
  if(!userColumns.some(c=>c.name==='disabled')) db.exec('ALTER TABLE users ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0 CHECK(disabled IN (0,1))')
  if (!userColumns.some(column => column.name === 'is_mod')) {
    db.exec('ALTER TABLE users ADD COLUMN is_mod INTEGER NOT NULL DEFAULT 0 CHECK(is_mod IN (0,1))')
  }
  const progressColumns = db.prepare('PRAGMA table_info(learning_progress)').all()
  if (!progressColumns.some(column => column.name === 'completed_at')) {
    db.exec('BEGIN IMMEDIATE')
    try {
      db.exec('ALTER TABLE learning_progress ADD COLUMN completed_at INTEGER')
      db.exec('UPDATE learning_progress SET completed_at = updated_at WHERE completed = 1')
      db.exec('COMMIT')
    } catch (error) { db.exec('ROLLBACK'); throw error }
  }
  const policyColumns = new Set(db.prepare('PRAGMA table_info(course_policies)').all().map(column => column.name))
  if (!policyColumns.has('pricing')) db.exec("ALTER TABLE course_policies ADD COLUMN pricing TEXT CHECK(pricing IN ('free','members','paid'))")
  if (!policyColumns.has('price_vnd')) db.exec('ALTER TABLE course_policies ADD COLUMN price_vnd INTEGER')
  const enrollmentColumns = new Set(db.prepare('PRAGMA table_info(course_enrollments)').all().map(column => column.name))
  db.exec('BEGIN IMMEDIATE')
  try {
    if (!enrollmentColumns.has('status')) db.exec("ALTER TABLE course_enrollments ADD COLUMN status TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('pending','approved','rejected'))")
    if (!enrollmentColumns.has('reviewed_at')) db.exec('ALTER TABLE course_enrollments ADD COLUMN reviewed_at INTEGER')
    if (!enrollmentColumns.has('availability')) db.exec('ALTER TABLE course_enrollments ADD COLUMN availability TEXT')
    if (!enrollmentColumns.has('zalo_phone')) db.exec('ALTER TABLE course_enrollments ADD COLUMN zalo_phone TEXT')
    if (!enrollmentColumns.has('reviewed_by')) db.exec('ALTER TABLE course_enrollments ADD COLUMN reviewed_by TEXT REFERENCES users(id)')
    for (const course of courseCatalog) db.prepare('INSERT INTO course_policies (course, mode, pricing, price_vnd) VALUES (?, ?, ?, ?) ON CONFLICT(course) DO NOTHING').run(course.id, course.mode, course.pricing ?? null, course.priceVnd ?? null)
    for (const course of courseCatalog.filter(course => course.pricing)) db.prepare('UPDATE course_policies SET pricing = ?, price_vnd = ? WHERE course = ? AND pricing IS NULL').run(course.pricing, course.priceVnd ?? null, course.id)
    db.prepare("UPDATE course_policies SET pricing = 'free' WHERE pricing IS NULL AND mode = 'open'").run()
    for(const course of ['theory/domain-knowledge','theory/financial-analytics','theory/banking-analytics','theory/ecommerce-analytics','theory/operations-analytics','theory/product-analytics'])if(requiresProAccount(course))db.prepare("UPDATE course_policies SET mode='approval',pricing='members',price_vnd=NULL WHERE course=?").run(course)
    db.exec('COMMIT')
  } catch (error) { db.exec('ROLLBACK'); throw error }
  const classCohorts = createClassCohorts(db, courseCatalog.filter(course => course.id.startsWith('classes/')))
  applyExcelCourseOpening(db)
  db.exec(`CREATE TABLE IF NOT EXISTS community_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL, created_at INTEGER NOT NULL
  ); CREATE INDEX IF NOT EXISTS community_posts_time ON community_posts(created_at DESC,id DESC)`)
  if(!db.prepare('PRAGMA table_info(community_posts)').all().some(c=>c.name==='mentions'))db.exec("ALTER TABLE community_posts ADD COLUMN mentions TEXT NOT NULL DEFAULT '[]'")
  db.exec(`CREATE TABLE IF NOT EXISTS community_likes(post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,PRIMARY KEY(post_id,user_id));
    CREATE TABLE IF NOT EXISTS community_comments(id INTEGER PRIMARY KEY AUTOINCREMENT,post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,content TEXT NOT NULL,mentions TEXT NOT NULL DEFAULT '[]',created_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS community_comments_post ON community_comments(post_id,id)`)
  function notifyProGranted(userId, months, grantedAt, expiresAt, renewed) {
    const duration=months===12?'1 năm':`${months} tháng`
    const format=value=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})
    const title=renewed?'Tài khoản Pro đã được cấp lại':'Bạn đã được nâng cấp lên Pro'
    const body=`Bạn đã được ${renewed?'cấp lại':'cấp'} tài khoản EduLab Pro trong ${duration}. Có hiệu lực từ ${format(grantedAt)} đến ${format(expiresAt)} (giờ Việt Nam). Bạn có thể sử dụng các quyền lợi dành cho Pro và khám phá các lớp học.`
    const publishedAt=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(grantedAt).value
    db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at)
      VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(randomUUID(),title,body,'/theory','Khám phá lớp học',userId,publishedAt,grantedAt,grantedAt)
  }
  function notifyEnrollmentApproved(course, userId) {
    const info = classCohorts.get(course) ?? courseCatalog.find(item => item.id === course)
    if (!info) throw new Error('UNKNOWN_COURSE')
    const card = libraryCatalog.find(item => item.course === course && !['sheets-case','powerbi-case','python-cases'].includes(item.id))
    const title = (card && db.prepare('SELECT title FROM theory_courses WHERE id=?').get(card.id)?.title) || info.title
    const now = Date.now()
    const publishedAt = db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
    db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at)
      VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(randomUUID(),'Ghi danh đã được duyệt',`Bạn đã được duyệt vào lớp “${title}”. Bạn có thể bắt đầu học ngay.`,info.path,'Vào học',userId,publishedAt,now,now)
  }
  function notifyEnrollmentPending(course, userId) {
    const info = classCohorts.get(course) ?? courseCatalog.find(item => item.id === course)
    if (!info) throw new Error('UNKNOWN_COURSE')
    const card = libraryCatalog.find(item => item.course === course && !['sheets-case','powerbi-case','python-cases'].includes(item.id))
    const title = (card && db.prepare('SELECT title FROM theory_courses WHERE id=?').get(card.id)?.title) || info.title
    const now = Date.now()
    const publishedAt = db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
    db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at)
      VALUES(?,?,?,?,?,'all',?,?,?,?)`).run(randomUUID(),course.startsWith('classes/')?'Đã nhận đăng ký lớp Zoom':'Đã nhận yêu cầu ghi danh',course.startsWith('classes/')?`DUA Edu đã nhận đăng ký lớp Zoom “${title}”. Vui lòng liên hệ DUA Edu để được tư vấn lịch học, học phí và hoàn tất ghi danh. Khi nhắn tin, bạn gửi tên lớp và email đã đăng ký để DUA Edu kiểm tra.`:`Đã nhận yêu cầu ghi danh lớp “${title}”. Vui lòng liên hệ DUA Edu để được duyệt vào lớp. Khi nhắn tin, bạn gửi tên lớp và email đã ghi danh để DUA Edu kiểm tra.`,'https://www.facebook.com/profile.php?id=61568059236647','Liên hệ DUA Edu qua Facebook',userId,publishedAt,now,now)
  }
  const learningActivity=createLearningActivity(db,course=>{
    if(isAdminOnlyCourse(course))return null
    const info=courseCatalog.find(c=>c.id===course)
    if(!info)return null
    const card=libraryCatalog.find(c=>c.course===course)
    const current=card?db.prepare('SELECT title,visible FROM theory_courses WHERE id=?').get(card.id):null
    if(current&&!current.visible)return null
    return {...info,title:current?.title||info.title}
  },rankingCatalog)
  const garden = createGarden(db,rankingCatalog)
  const rankingRewards = createRankingRewards(db,rankingLessons)
  const shop = createShop(db,rankingRewards)
  shop.backfillSchoolFrames()
  const proClaims = createProClaims(db,notifyProGranted)
  const gifts = createGiftCampaigns(db,notifyProGranted)
  const communityMissions = createCommunityMissions(db)
  const promoCodes=createPromoCodes(db)
  const communityRevision=createCommunityStatisticsRevision(db)
  mergeThinkingCourses(db)
  const monthlyAttendance=createMonthlyAttendance(db)
  migrateDuaCurrency(db)
  const store = {
    dailyMissions:createDailyMissions(db,rankingCatalog),
    homeLearningOverview(user) {
      const progress = db.prepare(`SELECT course,lesson,completed,updated_at AS updatedAt
        FROM learning_progress WHERE user_id=? ORDER BY updated_at DESC`).all(user.id)
        .filter(entry => rankingCatalog[entry.course]?.includes(entry.lesson) && (user.role==='admin' || !isAdminOnlyCourse(entry.course)))
        .map(entry => ({...entry, completed:Boolean(entry.completed)}))
      let xp = 0
      const completed = new Map()
      for (const entry of progress) {
        if (!entry.completed) continue
        xp += lessonXP(entry.course)
        completed.set(entry.course,(completed.get(entry.course)??0)+1)
      }
      const completedCourses = [...completed].filter(([course,count]) => count===rankingCatalog[course].length).length
      return {progress,xp,completedCourses}
    },
    teamBattles:createTeamBattles(db,rankingCatalog),
    worldEvents: createWorldEvents(db),
    communityMissions,
    promoCodes,
    proClaims,
    gifts,
    garden(userId) {return garden.sync(userId)},
    gardenAction(userId,body) {return garden.action(userId,body)},
    gardenStudy(userId,body) {return garden.study(userId,body)},
    communityPostExists(id){return Boolean(db.prepare('SELECT 1 FROM community_posts p JOIN users u ON u.id=p.user_id WHERE p.id=? AND u.disabled=0').get(id))},
    communityReactions(id,userId=null){return {likeCount:db.prepare('SELECT COUNT(*) AS n FROM community_likes l JOIN users u ON u.id=l.user_id WHERE l.post_id=? AND u.disabled=0').get(id).n,liked:Boolean(userId && db.prepare('SELECT 1 FROM community_likes WHERE post_id=? AND user_id=?').get(id,userId)),commentCount:db.prepare('SELECT COUNT(*) AS n FROM community_comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=? AND u.disabled=0').get(id).n}},
    setCommunityLike(id,userId,liked){
      if(liked)db.prepare('INSERT OR IGNORE INTO community_likes(post_id,user_id) VALUES(?,?)').run(id,userId)
      else db.prepare('DELETE FROM community_likes WHERE post_id=? AND user_id=?').run(id,userId)
      return this.communityReactions(id,userId)
    },
    communityMentionUsers(query){return db.prepare("SELECT id,name FROM users WHERE disabled=0 AND name<>'' AND instr(lower(name),lower(?))>0 ORDER BY name,id LIMIT 8").all(query)},
    resolveCommunityMentions(content,ids){
      if(!Array.isArray(ids))return []
      return [...new Set(ids)].slice(0,10).flatMap(id=>{if(typeof id!=='string')return [];const u=db.prepare('SELECT id,name FROM users WHERE id=? AND disabled=0').get(id);return u && content.includes('@'+u.name)?[u]:[]})
    },
    communityComments(postId,page=1){
      const total=db.prepare('SELECT COUNT(*) AS n FROM community_comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=? AND u.disabled=0').get(postId).n
      const items=db.prepare('SELECT c.id,c.user_id AS authorId,u.name AS authorName,c.content,c.mentions,c.created_at AS createdAt FROM community_comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=? AND u.disabled=0 ORDER BY c.id LIMIT 20 OFFSET ?').all(postId,(page-1)*20).map(item=>({...item,mentions:JSON.parse(item.mentions)}))
      return {items,total,page,pageSize:20}
    },
    createCommunityComment(postId,userId,content,mentions){
      const latest=db.prepare('SELECT created_at FROM community_comments WHERE user_id=? ORDER BY id DESC LIMIT 1').get(userId)
      if(latest && Date.now()-latest.created_at<5000)throw new Error('COMMENT_TOO_FAST')
      return Number(db.prepare('INSERT INTO community_comments(post_id,user_id,content,mentions,created_at) VALUES(?,?,?,?,?)').run(postId,userId,content,JSON.stringify(mentions),Date.now()).lastInsertRowid)
    },
    deleteCommunityComment(id,postId,user){return db.prepare("DELETE FROM community_comments WHERE id=? AND post_id=? AND (user_id=? OR ?='admin')").run(id,postId,user.id,user.role).changes>0},
    communityPosts(page=1,userId=null) {
      const total=db.prepare('SELECT COUNT(*) AS count FROM community_posts p JOIN users u ON u.id=p.user_id WHERE u.disabled=0').get().count
      const items=db.prepare(`SELECT p.id,p.user_id AS authorId,u.name AS authorName,p.content,p.created_at AS createdAt
        FROM community_posts p JOIN users u ON u.id=p.user_id WHERE u.disabled=0 ORDER BY p.created_at DESC,p.id DESC LIMIT 20 OFFSET ?`).all((page-1)*20)
      return {items:items.map(item=>({...item,mentions:JSON.parse(db.prepare('SELECT mentions FROM community_posts WHERE id=?').get(item.id).mentions),...this.communityReactions(item.id,userId)})),total,page,pageSize:20}
    },
    createCommunityPost(userId,content,mentions=[]) {
      const latest=db.prepare('SELECT created_at FROM community_posts WHERE user_id=? ORDER BY created_at DESC LIMIT 1').get(userId)
      if(latest && Date.now()-latest.created_at<30000) throw new Error('POST_TOO_FAST')
      return Number(db.prepare('INSERT INTO community_posts(user_id,content,created_at,mentions) VALUES(?,?,?,?)').run(userId,content,Date.now(),JSON.stringify(mentions)).lastInsertRowid)
    },
    deleteCommunityPost(id,user) {
      return db.prepare("DELETE FROM community_posts WHERE id=? AND (user_id=? OR ?='admin')").run(id,user.id,user.role).changes>0
    },

    db,
    listNotifications({admin = false, page = 1, readThrough = 0, unreadOnly = false, userId} = {}) {
      rankingRewards.settle()
      const role = userId ? db.prepare('SELECT role FROM users WHERE id=? AND disabled=0').get(userId)?.role : null
      const audience = role === 'admin' ? 'admin' : role === 'student' ? 'pro' : role === 'guest' ? 'free' : 'visitor'
      const visibility = "published_at IS NOT NULL AND ((recipient_user_id IS NULL AND (audience='all' OR audience=?)) OR recipient_user_id=?)"
      const recipient = role ? userId : null
      const unreadCondition = 'published_at > ? AND NOT EXISTS (SELECT 1 FROM notification_views v WHERE v.notification_id=notifications.id AND v.user_id=?)'
      const viewed = new Set(recipient ? db.prepare('SELECT notification_id FROM notification_views WHERE user_id=?').all(recipient).map(row=>row.notification_id) : [])
      const where = admin ? 'WHERE recipient_user_id IS NULL' : `WHERE ${visibility}` + (unreadOnly ? ` AND ${unreadCondition}` : '')
      const parameters = admin ? [] : [audience, recipient, ...(unreadOnly ? [readThrough,recipient] : [])]
      const total = db.prepare('SELECT COUNT(*) AS n FROM notifications ' + where).get(...parameters).n
      const items = db.prepare(`SELECT ${admin ? '(SELECT COUNT(*) FROM notification_views v WHERE v.notification_id=notifications.id) AS readCount,' : ''} id,title,body,link,cta_label AS ctaLabel,audience,published_at AS publishedAt,created_at AS createdAt,updated_at AS updatedAt FROM notifications ${where}
        ORDER BY COALESCE(published_at,created_at) DESC,id LIMIT 20 OFFSET ?`).all(...parameters, (page - 1) * 20).map(item => {const reward=recipient?rankingRewards.forNotification(item.id,recipient):null;return {...item,...(reward?{reward}:{}),read:item.publishedAt !== null && (item.publishedAt <= readThrough || viewed.has(item.id))}})
      const unreadCount = db.prepare(`SELECT COUNT(*) AS n FROM notifications WHERE ${visibility} AND ${unreadCondition}`).get(audience,recipient,readThrough,recipient).n
      const latestPublishedAt = db.prepare("SELECT value FROM app_clocks WHERE name='notification'").get().value
      return {items,total,page,pageSize:20,unreadCount,latestPublishedAt}
    },
    viewNotification(id,userId) {
      const role = db.prepare('SELECT role FROM users WHERE id=? AND disabled=0').get(userId)?.role
      const audience = role === 'admin' ? 'admin' : role === 'student' ? 'pro' : role === 'guest' ? 'free' : 'visitor'
      const item = db.prepare("SELECT id FROM notifications WHERE id=? AND published_at IS NOT NULL AND ((recipient_user_id IS NULL AND (audience='all' OR audience=?)) OR recipient_user_id=?)").get(id,audience,role ? userId : null)
      if (!role || !item) return false
      db.prepare('INSERT OR IGNORE INTO notification_views(notification_id,user_id,viewed_at) VALUES(?,?,?)').run(id,userId,Date.now())
      return true
    },
    notificationReadThrough(userId) {return db.prepare('SELECT read_through FROM notification_reads WHERE user_id=?').get(userId)?.read_through ?? 0},
    readNotifications(userId) {
      const through = db.prepare("SELECT value FROM app_clocks WHERE name='notification'").get().value
      db.prepare('INSERT INTO notification_reads(user_id,read_through) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET read_through=MAX(read_through,excluded.read_through)').run(userId,through)
      return through
    },
    saveNotification(value, id) {
      const now = Date.now()
      if (id) return db.prepare('UPDATE notifications SET title=?,body=?,link=?,cta_label=?,audience=?,updated_at=? WHERE id=? AND recipient_user_id IS NULL').run(value.title,value.body,value.link,value.ctaLabel?.trim() || 'Xem thêm',value.audience ?? 'all',now,id).changes ? id : null
      id = randomUUID()
      db.prepare('INSERT INTO notifications(id,title,body,link,cta_label,audience,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)').run(id,value.title,value.body,value.link,value.ctaLabel?.trim() || 'Xem thêm',value.audience ?? 'all',now,now)
      return id
    },
    publishNotification(id) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const item = db.prepare('SELECT published_at FROM notifications WHERE id=? AND recipient_user_id IS NULL').get(id)
        if (!item) {db.exec('ROLLBACK'); return null}
        if (item.published_at !== null) {db.exec('COMMIT'); return {publishedAt:item.published_at, alreadyPublished:true}}
        const publishedAt = db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(Date.now()).value
        db.prepare('UPDATE notifications SET published_at=?,updated_at=? WHERE id=?').run(publishedAt,Date.now(),id)
        db.exec('COMMIT')
        return {publishedAt,alreadyPublished:false}
      } catch (error) {db.exec('ROLLBACK'); throw error}
    },
    deleteNotification(id) {return db.prepare('DELETE FROM notifications WHERE id=? AND recipient_user_id IS NULL RETURNING title').get(id)},
    listResources({search = '', category = '', page = 1, admin = false} = {}) {
      const filter = '%' + search.replace(/[\\%_]/g, value => '\\' + value) + '%'
      const where = "FROM resources WHERE (? = 1 OR visible = 1) AND (? = '' OR category = ?) AND (title LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' OR source LIKE ? ESCAPE '\\')"
      const args = [Number(admin), category, category, filter, filter, filter]
      const total = db.prepare('SELECT COUNT(*) AS total ' + where).get(...args).total
      const resources = db.prepare(`SELECT id,title,description,category,source,view_url AS viewUrl,download_url AS downloadUrl,visible,sort_order AS sortOrder,created_at AS createdAt,updated_at AS updatedAt
        ${where} ORDER BY sort_order ASC, created_at DESC, id LIMIT 24 OFFSET ?`).all(...args, (page - 1) * 24).map(row => ({...row, visible: Boolean(row.visible)}))
      return {resources, total, page, pageSize: 24}
    },
    saveResource(value, id) {
      const now = Date.now()
      const args = [value.title, value.description, value.category, value.source, value.viewUrl, value.downloadUrl, Number(value.visible), value.sortOrder]
      if (id) return db.prepare('UPDATE resources SET title=?,description=?,category=?,source=?,view_url=?,download_url=?,visible=?,sort_order=?,updated_at=? WHERE id=?').run(...args, now, id).changes ? id : null
      id = randomUUID()
      db.prepare('INSERT INTO resources(title,description,category,source,view_url,download_url,visible,sort_order,updated_at,id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(...args, now, id, now)
      return id
    },
    deleteResource(id) { return db.prepare('DELETE FROM resources WHERE id=?').run(id).changes > 0 },
    expireProMemberships(now = Date.now()) {
      db.prepare("UPDATE users SET role='guest',plus_expires_at=NULL,updated_at=? WHERE role='plus' AND plus_expires_at<=?").run(now,now)
      const changed=db.prepare("UPDATE users SET role=CASE WHEN plus_expires_at>? THEN 'plus' ELSE 'guest' END,updated_at=? WHERE role='student' AND pro_expires_at IS NOT NULL AND pro_expires_at<=?").run(now,now,now).changes
      this.promoCodes.restoreMemberships(now)
      db.prepare(`UPDATE course_enrollments SET status='approved',reviewed_at=?,reviewed_by=NULL
        WHERE status='pending' AND course LIKE 'elearning/%' AND EXISTS (
          SELECT 1 FROM users u WHERE u.id=course_enrollments.user_id AND u.disabled=0 AND (u.role='admin' OR (u.role='student' AND (u.pro_expires_at IS NULL OR u.pro_expires_at>?)))
        )`).run(now,now)
      return changed
    },
    cleanup(now = Date.now()) {
      this.expireProMemberships(now)
      db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now)
      db.prepare('DELETE FROM oauth_attempts WHERE expires_at <= ?').run(now)
    },
    saveAttempt(attempt) {
      db.prepare('INSERT INTO oauth_attempts VALUES (?, ?, ?, ?, ?, ?)').run(attempt.state, hash(attempt.binding), attempt.verifier, attempt.nonce, attempt.returnTo, attempt.expiresAt)
    },
    consumeAttempt(state, binding, now = Date.now()) {
      if (!state || !binding) return null
      // DELETE RETURNING makes a callback single-use even for concurrent requests.
      return db.prepare('DELETE FROM oauth_attempts WHERE state = ? AND binding_hash = ? AND expires_at > ? RETURNING *').get(state, hash(binding), now) ?? null
    },
    updateDisplayName(userId,name){
      return db.prepare('UPDATE users SET display_name=?,name=?,updated_at=? WHERE id=? AND disabled=0 RETURNING id,email,name,image,role,pro_granted_at AS proGrantedAt,pro_expires_at AS proExpiresAt,pro_duration_months AS proDurationMonths,plus_expires_at AS plusExpiresAt').get(name,name,Date.now(),userId)
    },
    signIn(claims, duration, previousToken, now = Date.now()) {
      if (!claims.sub || !claims.email || claims.email_verified !== true) throw new Error('UNVERIFIED_GOOGLE_IDENTITY')
      this.expireProMemberships(now)
      const sessionToken = token()
      db.exec('BEGIN IMMEDIATE')
      try {
        const isNewUser = !db.prepare('SELECT 1 FROM users WHERE google_sub=?').get(claims.sub)
        const user = db.prepare(`INSERT INTO users (id, google_sub, email, name, image, role, created_at, updated_at, last_login_at)
          VALUES (?, ?, ?, ?, ?, 'guest', ?, ?, ?)
          ON CONFLICT(google_sub) DO UPDATE SET email=excluded.email, name=COALESCE(users.display_name,excluded.name),
            image=excluded.image, updated_at=excluded.updated_at, last_login_at=excluded.last_login_at
          RETURNING id, email, name, image, role, pro_granted_at AS proGrantedAt, pro_expires_at AS proExpiresAt,pro_duration_months AS proDurationMonths,plus_expires_at AS plusExpiresAt`).get(randomUUID(), claims.sub, claims.email, claims.name || claims.email.split('@')[0], typeof claims.picture === 'string' && claims.picture.startsWith('https://') ? claims.picture : null, now, now, now)
        if(db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id).disabled) throw new Error('ACCOUNT_DISABLED')
        if (isNewUser) db.prepare('INSERT INTO welcome_emails(user_id,created_at) VALUES (?,?)').run(user.id,now)
        if (previousToken) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(previousToken))
        db.prepare('INSERT INTO sessions VALUES (?, ?, ?, ?)').run(hash(sessionToken), user.id, now, now + duration)
        shop.grantSchoolFrame(user.id,now)
        db.exec('COMMIT')
        return { user, sessionToken }
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    awardBadges(userId, attendance) {
      const progress = this.progress(userId).filter(p => p.completed && rankingCatalog[p.course]?.includes(p.lesson))
      const completed = progress.length
      const finished = Object.entries(rankingCatalog).filter(([course, lessons]) => lessons.length && lessons.every(lesson => progress.some(p => p.course === course && p.lesson === lesson))).length
      const days = attendance ?? this.attendanceSummary(userId)
      const badges = [
        ['first-day','Khởi đầu mới','Điểm danh ngày đầu tiên',days.total,1],
        ['streak-3','Giữ lửa','Điểm danh 3 ngày liên tiếp',days.longest,3],
        ['streak-7','Một tuần bền bỉ','Điểm danh 7 ngày liên tiếp',days.longest,7],
        ['streak-30','Thói quen vàng','Điểm danh 30 ngày liên tiếp',days.longest,30],
        ['lesson-1','Bước tiến đầu tiên','Hoàn thành 1 bài học',completed,1],
        ['lesson-10','Ham học hỏi','Hoàn thành 10 bài học',completed,10],
        ['lesson-50','Chinh phục tri thức','Hoàn thành 50 bài học',completed,50],
        ['course-1','Về đích','Hoàn thành một lớp học',finished,1],
      ]
      for (const [id,name,detail,value,goal] of badges) {
        if (value < goal) continue
        db.exec('BEGIN IMMEDIATE')
        try {
          const added = db.prepare('INSERT OR IGNORE INTO earned_badges(user_id,id,name,detail) VALUES(?,?,?,?)').run(userId,id,name,detail).changes
          if (added) {
            const now=Date.now(), publishedAt=db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value").get(now).value
            db.prepare('INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run(randomUUID(),`Huy hiệu mới: ${name}`,`Chúc mừng bạn đã mở khóa huy hiệu “${name}”! ${detail}. Mỗi nỗ lực đều xứng đáng được ghi nhận.`,'/profile#badges','Xem huy hiệu','all',userId,publishedAt,now,now)
          }
          db.exec('COMMIT')
        } catch (error) {db.exec('ROLLBACK');throw error}
      }
    },
    pendingBadges(userId) {
      this.awardBadges(userId)
      return db.prepare('SELECT id,name,detail FROM earned_badges WHERE user_id=? AND celebrated=0 ORDER BY rowid').all(userId)
    },
    celebrateBadge(userId,id) {db.prepare('UPDATE earned_badges SET celebrated=1 WHERE user_id=? AND id=?').run(userId,id)},
    attendanceSummary(userId) {
      const days=db.prepare('SELECT day FROM daily_attendance WHERE user_id=? ORDER BY day').all(userId)
      let run=0,longest=0,previous=null
      for(const {day} of days) {run=previous && Date.parse(day)-Date.parse(previous)===86400000?run+1:1;longest=Math.max(longest,run);previous=day}
      return {total:days.length,longest}
    },
    attendance(userId, now = Date.now()) {
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year:'numeric', month:'2-digit', day:'2-digit' }).format(now)
      db.prepare('INSERT OR IGNORE INTO daily_attendance (user_id,day) VALUES (?,?)').run(userId,today)
      const days = db.prepare('SELECT day FROM daily_attendance WHERE user_id=? ORDER BY day').all(userId).map(row=>row.day)
      let run=0, longest=0, previous=null
      for(const day of days) {
        run=previous && Date.parse(day)-Date.parse(previous)===86400000 ? run+1 : 1
        longest=Math.max(longest,run); previous=day
      }
      shop.grantSchoolFrame(userId,now)
      this.awardBadges(userId,{total:days.length,longest})
      garden.sync(userId,now)
      return {today, current:run, longest, total:days.length, days}
    },
    monthlyAttendance,
    shop,
    rankingRewards,
    learningActivity,
    cafeLeaderboard(currentUserId) {
      const study = `
        SELECT a.user_id, COUNT(*) AS points,
          SUM(a.rowid IN (SELECT MIN(rowid) FROM cafe_teacher_answers WHERE reward > 0 GROUP BY round_id)) AS tiebreak
        FROM cafe_teacher_answers a
        WHERE a.reward > 0
        GROUP BY a.user_id
      `
      const rps = `
        SELECT user_id, SUM(won) AS points, SUM(drawn) AS tiebreak
        FROM (
          SELECT inviter_id AS user_id, COALESCE(winner_id = inviter_id, 0) AS won, winner_id IS NULL AS drawn
          FROM pet_duels WHERE kind = 'rps' AND status = 'finished'
          UNION ALL
          SELECT target_id, COALESCE(winner_id = target_id, 0), winner_id IS NULL
          FROM pet_duels WHERE kind = 'rps' AND status = 'finished'
        )
        GROUP BY user_id
      `
      const board = scores => {
        const rows = db.prepare(`
          WITH scores AS (${scores}), ranked AS (
            SELECT u.id, COALESCE(NULLIF(u.display_name, ''), u.name) AS name, u.image, s.points, s.tiebreak,
              RANK() OVER (ORDER BY s.points DESC, s.tiebreak DESC) AS rank,
              ROW_NUMBER() OVER (ORDER BY s.points DESC, s.tiebreak DESC, u.name, u.id) AS position
            FROM scores s JOIN users u ON u.id = s.user_id
            WHERE u.disabled = 0 AND u.role <> 'admin'
          )
          SELECT * FROM ranked WHERE position <= 10 OR id = ? ORDER BY position
        `).all(currentUserId)
        const present = row => ({
          memberId: publicMemberId(row.id), name: row.name, rank: row.rank, points: row.points,
          tiebreak: row.tiebreak, image: row.image?.startsWith('https://') ? row.image : null,
          avatarFrame: shop.frame(row.id), isCurrentUser: row.id === currentUserId,
        })
        const current = rows.find(row => row.id === currentUserId)
        return {entries: rows.filter(row => row.position <= 10).map(present), currentUser: current ? present(current) : null}
      }
      return {study: board(study), rps: board(rps)}
    },
    streakGoals:createStreakGoals(db,publicMemberId,shop.frame),
    session(sessionToken, now = Date.now()) {
      this.expireProMemberships(now)
      if (!sessionToken) return null
      const account = db.prepare(`SELECT users.id, users.email, users.name, users.image, users.role, users.is_mod AS isMod, users.pro_granted_at AS proGrantedAt, users.pro_expires_at AS proExpiresAt,users.pro_duration_months AS proDurationMonths,users.plus_expires_at AS plusExpiresAt,appearance.background AS profileBackground FROM sessions
        JOIN users ON users.id = sessions.user_id LEFT JOIN shop_appearance appearance ON appearance.user_id=users.id WHERE token_hash = ? AND expires_at > ? AND users.disabled=0`).get(hash(sessionToken), now) ?? null
      return account?{...account,isMod:Boolean(account.isMod),avatarFrame:shop.frame(account.id,now)}:null
    },
    libraryCourses() {
      const rows = new Map(db.prepare('SELECT id,title,description,level,tag,visible,sort_order AS sortOrder,group_id,graphic,updated_at AS updatedAt FROM theory_courses').all().map(row=>[row.id,row]))
      return libraryCatalog.map(c=>{
        const row=rows.get(c.id)
        return {...c,...row,description:row?.updatedAt?row.description:c.description,group:row?.group_id ?? c.group,graphic:row?.graphic ?? undefined,visible:Boolean(row?.visible)}
      }).sort((a,b)=>a.sortOrder-b.sortOrder || a.id.localeCompare(b.id))
    },
    theoryCourses() { return this.libraryCourses().filter(c=>c.section==='theory') },
    practiceCourses() { return this.libraryCourses().filter(c=>c.section==='practice') },
    updateTheoryCourse(id, value, adminId) {
      if(!libraryCatalog.some(c=>c.id===id)) return false
      return db.prepare('UPDATE theory_courses SET title=?,description=?,level=?,tag=?,visible=?,sort_order=?,group_id=?,graphic=?,updated_at=?,updated_by=? WHERE id=?').run(value.title,value.description,value.level,value.tag,Number(value.visible),value.sortOrder,value.group ?? null,value.graphic ?? null,Date.now(),adminId,id).changes > 0
    },
    recordAdminEvent(actor,action,target,detail) {
      db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES (?,?,?,?,?)').run(actor,action,target,JSON.stringify(detail),Date.now())
    },
    adminEvents(page=1) {
      const total=db.prepare('SELECT COUNT(*) AS n FROM admin_events').get().n
      const events=db.prepare('SELECT e.id,e.action,e.target,e.detail,e.created_at AS createdAt,u.name AS actor,u.email AS actorEmail FROM admin_events e JOIN users u ON u.id=e.actor_id ORDER BY e.id DESC LIMIT 30 OFFSET ?').all((page-1)*30).map(e=>({...e,detail:JSON.parse(e.detail)}))
      return {events,total,page,pageSize:30}
    },
    proProgramStats() {
      this.expireProMemberships()
      const count = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role='student'").get().count
      return {participantMilestone: proParticipantMilestone(count)}
    },
    adminOverview() {
      this.expireProMemberships()
      const proClaimsPending=db.prepare("SELECT (SELECT count(*) FROM pro_claims WHERE status='pending')+(SELECT count(*) FROM gift_claims WHERE status='pending') AS n").get().n
      const summary=db.prepare("SELECT COUNT(*) AS enrollments,COALESCE(SUM(status='pending'),0) AS pending,COALESCE(SUM(status='approved'),0) AS approved FROM course_enrollments").get()
      summary.courses=libraryCatalog.length
      summary.practiceCourses=practiceCatalog.length
      summary.newUsers=db.prepare('SELECT COUNT(*) AS n FROM users WHERE created_at>=?').get(Date.now()-7*86400000).n
      summary.activeLearners=db.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM learning_progress WHERE updated_at>=?').get(Date.now()-7*86400000).n
      const counts=Object.fromEntries(db.prepare('SELECT role, COUNT(*) AS count FROM users GROUP BY role').all().map(row=>[row.role,row.count]))
      const titles=new Map(this.coursePolicies().map(c=>[c.id,c.title]))
      const popular=this.enrollmentCounts().sort((a,b)=>b.approved-a.approved).slice(0,5).map(c=>({...c,title:titles.get(c.course) ?? c.course}))
      return {counts,summary:{...summary,proClaimsPending},popular,recent:this.adminEvents().events.slice(0,5),userGrowth:userGrowth(db.prepare("SELECT role,created_at AS createdAt FROM users WHERE role IN ('guest','plus','student') AND created_at>=?").all(Date.now()-370*86400000))}
    },
    userDetails(id) {
      const user=db.prepare('SELECT id,name,email,role,disabled,created_at AS createdAt,last_login_at AS lastLoginAt,pro_granted_at AS proGrantedAt,pro_expires_at AS proExpiresAt,pro_duration_months AS proDurationMonths FROM users WHERE id=?').get(id)
      if(!user) return null
      const courses=this.coursePolicies()
      const enrollments=db.prepare(`SELECT e.course,e.status,e.enrolled_at AS enrolledAt,
       (SELECT COUNT(*) FROM learning_progress p WHERE p.user_id=e.user_id AND p.course=e.course AND p.completed=1) AS completedLessons,
       (SELECT MAX(updated_at) FROM learning_progress p WHERE p.user_id=e.user_id AND p.course=e.course) AS lastStudiedAt
       FROM course_enrollments e WHERE e.user_id=? ORDER BY e.enrolled_at DESC`).all(id).map(e=>({...e,title:courses.find(c=>c.id===e.course)?.title ?? e.course,totalLessons:rankingCatalog[e.course]?.length ?? 0}))
      return {user,enrollments}
    },
    classCohorts,
    leaderboardParticipantReport(range, now) {
      return leaderboardParticipantReport(db, rankingCatalog, range, now)
    },
    coursePolicies() {
      const modes = new Map(db.prepare('SELECT course, mode, pricing, price_vnd AS priceVnd FROM course_policies').all().map(({course, ...policy}) => [course, policy]))
      const titles=new Map(this.libraryCourses().filter(c=>!['sheets-case','powerbi-case','python-cases'].includes(c.id)).map(c=>[c.course,c.title]))
      const library = courseCatalog.filter(course => !course.id.startsWith('classes/'))
      return [...library, ...classCohorts.list()].map(course => ({ ...course, ...modes.get(course.id), title: titles.get(course.id) ?? course.title }))
    },
    hasCourseAccess(user, course) {
      this.expireProMemberships()
      if(user)user={...user,role:db.prepare('SELECT role FROM users WHERE id=? AND disabled=0').get(user.id)?.role}
      if(isLoginOnlyCourse(course))return Boolean(user?.role)
      if (isAdminOnlyCourse(course)) return user?.role==='admin'
      if(user?.role&&this.promoCodes.hasCourseAccess(user.id,course))return true
      if (requiresProAccount(course) && !hasCourseTier(user?.role, course)) return false
      if (isAdminOnlyCourse(course)) return user?.role==='admin'
      if(course==='theory/domain-knowledge'&&user?.role==='admin')return true
      return Boolean(user && db.prepare("SELECT 1 FROM course_enrollments WHERE user_id = ? AND course = ? AND status = 'approved'").get(user.id, course))
    },
    hasAnyCourseAccess(userId) {
      return this.promoCodes.courseGrants(userId).length>0 || Boolean(db.prepare("SELECT 1 FROM course_enrollments WHERE user_id = ? AND status = 'approved' LIMIT 1").get(userId))
    },
    enrollments(userId) {
      const existing=db.prepare('SELECT course, enrolled_at AS enrolledAt, status, reviewed_at AS reviewedAt, zalo_phone AS zaloPhone FROM course_enrollments WHERE user_id = ? ORDER BY enrolled_at DESC, course').all(userId).map(presentEnrollment)
      const grants=this.promoCodes.courseGrants(userId),courses=new Set(grants.map(g=>g.course))
      return [...grants,...existing.filter(e=>!courses.has(e.course))]
    },
    referralLink(userId, course) {
      const info = this.coursePolicies().find(item => item.id === course)
      if (!info || course.startsWith('classes/') || isAdminOnlyCourse(course)) return null
      db.prepare('INSERT INTO course_referral_links(code,user_id,course,created_at) VALUES(?,?,?,?) ON CONFLICT(user_id,course) DO NOTHING').run(token(),userId,course,Date.now())
      const {code} = db.prepare('SELECT code FROM course_referral_links WHERE user_id=? AND course=?').get(userId,course)
      const {count} = db.prepare("SELECT COUNT(*) AS count FROM course_referrals r JOIN course_referral_links l ON l.code=r.code JOIN course_enrollments e ON e.user_id=r.user_id AND e.course=r.course WHERE l.user_id=? AND r.course=? AND e.status='approved'").get(userId,course)
      const {total} = db.prepare("SELECT COUNT(*) AS total FROM course_referrals r JOIN course_referral_links l ON l.code=r.code JOIN course_enrollments e ON e.user_id=r.user_id AND e.course=r.course WHERE l.user_id=? AND e.status='approved'").get(userId)
      return {code, path:info.path, count, total}
    },
    enroll(userId, course, zaloPhone = null, availability = null, referral = null) {
      this.expireProMemberships()
      db.exec('BEGIN IMMEDIATE')
      try {
        const previous = db.prepare('SELECT status FROM course_enrollments WHERE user_id=? AND course=?').get(userId,course)
        const policy = db.prepare('SELECT mode FROM course_policies WHERE course = ?').get(course)
        if (!policy) throw new Error('UNKNOWN_COURSE')
        const role = db.prepare('SELECT role FROM users WHERE id = ?').get(userId)?.role
        if (requiresProAccount(course) && !hasCourseTier(role, course)) throw new Error('PRO_REQUIRED')
        const proAccess = !course.startsWith('classes/') && !isAdminOnlyCourse(course) && hasCourseTier(role,course)
        const status = (course.startsWith('elearning/') || policy.mode === 'approval') && !proAccess ? 'pending' : 'approved'
        db.prepare(`INSERT INTO course_enrollments (user_id, course, enrolled_at, status, zalo_phone, availability) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, course) DO UPDATE SET status = CASE WHEN ? THEN 'approved' ELSE course_enrollments.status END, zalo_phone = COALESCE(NULLIF(course_enrollments.zalo_phone, ''), excluded.zalo_phone), availability = COALESCE(excluded.availability, course_enrollments.availability)`).run(userId, course, Date.now(), status, zaloPhone, availability, proAccess ? 1 : 0)
        const enrollment = db.prepare('SELECT course, enrolled_at AS enrolledAt, status, reviewed_at AS reviewedAt, zalo_phone AS zaloPhone FROM course_enrollments WHERE user_id = ? AND course = ?').get(userId, course)
        if (!previous) {
          if (typeof referral === 'string' && referral.length <= 100) {
            const link = db.prepare("SELECT code FROM course_referral_links WHERE code=? AND (course=? OR (?='theory/data-driven' AND course='theory/data-mindset')) AND user_id<>?").get(referral,course,course,userId)
            if (link) db.prepare('INSERT OR IGNORE INTO course_referrals(user_id,course,code,created_at) VALUES(?,?,?,?)').run(userId,course,link.code,Date.now())
          }
          learningActivity.enrolled(userId,course)
          if(enrollment.status==='pending'||course.startsWith('classes/'))notifyEnrollmentPending(course,userId)
          if(course.startsWith('classes/')){
            const info=applyClassOffer(this.coursePolicies().find(item=>item.id===course),enrollment.enrolledAt)
            db.prepare('INSERT INTO zoom_enrollment_emails(id,user_id,course,enrolled_at,payload,created_at) VALUES(?,?,?,?,?,?)').run(randomUUID(),userId,course,enrollment.enrolledAt,JSON.stringify({courseTitle:info.title,coursePath:info.path,pricing:info.pricing,priceVnd:info.priceVnd,tuitionCapturedAt:enrollment.enrolledAt}),Date.now())
          }
        }
        db.exec('COMMIT')
        return presentEnrollment(enrollment)
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    setCoursePricing(course, pricing, priceVnd) {
      return db.prepare('UPDATE course_policies SET pricing = ?, price_vnd = ? WHERE course = ?').run(pricing, pricing === 'paid' ? priceVnd : null, course).changes > 0
    },
    setCoursePolicy(course, mode, adminId) {
      if (requiresProAccount(course) && mode !== 'approval') return false
      db.exec('BEGIN IMMEDIATE')
      try {
        const result = db.prepare('UPDATE course_policies SET mode = ? WHERE course = ?').run(mode, course)
        if (!result.changes) { db.exec('ROLLBACK'); return false }
        if (mode === 'open') {
          const pending = db.prepare("SELECT user_id FROM course_enrollments WHERE course=? AND status='pending'").all(course)
          db.prepare("UPDATE course_enrollments SET status = 'approved', reviewed_at = ?, reviewed_by = ? WHERE course = ? AND status = 'pending'").run(Date.now(), adminId, course)
          for (const entry of pending) notifyEnrollmentApproved(course, entry.user_id)
        }
        db.exec('COMMIT')
        return true
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    removeEnrollment(course, userId, adminId) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const removed = db.prepare('DELETE FROM course_enrollments WHERE course = ? AND user_id = ?').run(course, userId).changes > 0
        if (removed) this.recordAdminEvent(adminId, 'enrollment.deleted', course, {userId})
        db.exec('COMMIT')
        return removed
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    reviewEnrollment(course, userId, status, adminId) {
      if (status === 'approved' && requiresProAccount(course) && !hasCourseTier(db.prepare('SELECT role FROM users WHERE id=?').get(userId)?.role, course)) return false
      db.exec('BEGIN IMMEDIATE')
      try {
        const previous = db.prepare('SELECT status FROM course_enrollments WHERE course=? AND user_id=?').get(course,userId)
        if (!previous) {db.exec('ROLLBACK'); return false}
        db.prepare('UPDATE course_enrollments SET status = ?, reviewed_at = ?, reviewed_by = ? WHERE course = ? AND user_id = ?').run(status, Date.now(), adminId, course, userId)
        if (status === 'approved' && previous.status !== 'approved') notifyEnrollmentApproved(course,userId)
        db.exec('COMMIT')
        return true
      } catch (error) {db.exec('ROLLBACK'); throw error}
    },
    publicCourseCommunity() {
      const courses = this.coursePolicies()
      // Cache public statistics only; policies remain fresh and access checks never read this cache.
      const revision=communityRevision()
      const now=Date.now()
      if(!communityCache||communityCache.revision!==revision||now>=communityCache.expiresAt){
      const counts = new Map(this.enrollmentCounts().map(row => [row.course, row.approved]))
      const avatars = new Map()
      const avatarQuery=db.prepare(`${effectiveEnrollments} SELECT e.course,u.image FROM effective_enrollments e JOIN users u ON u.id=e.user_id WHERE e.course=? AND e.status='approved' AND u.image LIKE 'https://%' ORDER BY e.enrolled_at DESC,u.id LIMIT 3`)
      const rows=courses.flatMap(course=>avatarQuery.all(course.id))
      for (const row of rows) {
        try {
          const url = new URL(row.image)
          if (url.protocol !== 'https:' || url.username || url.password) continue
          const images = avatars.get(row.course) ?? []
          images.push(url.href)
          avatars.set(row.course, images)
        } catch { /* Ignore old malformed profile photos. */ }
      }
      const nextGiftExpiry=db.prepare('SELECT MIN(expires_at) AS at FROM promo_course_grants WHERE expires_at>?').get(now).at
      communityCache={revision,expiresAt:Math.min(now+5000,nextGiftExpiry??Infinity),counts,avatars}
      }
      const {counts,avatars}=communityCache
      const popular = new Set([...courses].sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || a.id.localeCompare(b.id)).slice(0, 3).filter(course => (counts.get(course.id) ?? 0) >= 50).map(course => course.id))
      return courses.map(course => ({...applyClassOffer(course), participantCount: counts.get(course.id) ?? 0, isPopular: popular.has(course.id), participantAvatars: [...(avatars.get(course.id) ?? [])]}))
    },
    enrollmentCounts() {
      return db.prepare(`${effectiveEnrollments} SELECT course, COUNT(*) AS count, SUM(status = 'pending') AS pending, SUM(status = 'approved') AS approved, SUM(status = 'rejected') AS rejected FROM effective_enrollments GROUP BY course`).all()
    },
    pendingEnrollments(search = '', page = 1, course = '') {
      const filter = '%' + search.replace(/[\\%_]/g, value => '\\' + value) + '%'
      const where = "FROM course_enrollments e JOIN users u ON u.id = e.user_id WHERE e.status = 'pending' AND (? = '' OR e.course = ?) AND (u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\')"
      const total = db.prepare('SELECT COUNT(*) AS total ' + where).get(course, course, filter, filter).total
      const titles = new Map(this.coursePolicies().map(course => [course.id, course.title]))
      const requests = db.prepare(`SELECT u.id, u.name, u.email, u.role, e.zalo_phone AS zaloPhone, e.availability, e.course, e.enrolled_at AS enrolledAt ${where}
        ORDER BY e.enrolled_at ASC, e.course, u.id LIMIT 50 OFFSET ?`).all(course, course, filter, filter, (page - 1) * 50)
        .map(row => ({...row, courseTitle: titles.get(row.course) ?? row.course}))
      const counts = new Map(db.prepare("SELECT course, COUNT(*) AS pending FROM course_enrollments WHERE status='pending' GROUP BY course").all().map(row => [row.course, row.pending]))
      const courses = this.coursePolicies().map(item => ({id: item.id, title: item.title, kind: item.kind, pending: counts.get(item.id) ?? 0}))
        .filter(item => item.pending > 0 || item.id === course)
      return {requests, total, page, pageSize: 50, courses}
    },
    enrolledLearners(course, search = '', page = 1, status = 'all') {
      const filter = '%' + search.replace(/[\\%_]/g, value => '\\' + value) + '%'
      const where = "FROM effective_enrollments e JOIN users u ON u.id = e.user_id WHERE e.course = ? AND (u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\') AND (? = 'all' OR e.status = ?)"
      const args = [course, filter, filter, status, status]
      const total = db.prepare(effectiveEnrollments + ' SELECT COUNT(*) AS total ' + where).get(...args).total
      const learners = db.prepare(`${effectiveEnrollments} SELECT u.id, u.name, u.email, u.role, e.zalo_phone AS zaloPhone, e.availability, e.enrolled_at AS enrolledAt, e.status, e.reviewed_at AS reviewedAt,
        (SELECT MAX(p.updated_at) FROM learning_progress p WHERE p.user_id = u.id AND p.course = e.course) AS lastStudiedAt,
        (SELECT COUNT(*) FROM learning_progress p WHERE p.user_id = u.id AND p.course = e.course AND p.completed = 1) AS completedLessons
        ${where} ORDER BY e.enrolled_at DESC, u.id LIMIT 50 OFFSET ?`).all(...args, (page - 1) * 50)
      return { learners, total, page, pageSize: 50 }
    },
    progress(userId) {
      return db.prepare('SELECT course, lesson, code, completed, completed_at AS completedAt, updated_at AS updatedAt FROM learning_progress WHERE user_id = ? ORDER BY updated_at DESC').all(userId).map(row => ({ ...row, completed: Boolean(row.completed) }))
    },
    saveProgress(userId, value) {
      const wasCompleted=db.prepare('SELECT completed FROM learning_progress WHERE user_id=? AND course=? AND lesson=?').get(userId,value.course,value.lesson)?.completed
      db.prepare(`INSERT INTO learning_progress (user_id, course, lesson, code, completed, updated_at, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, course, lesson) DO UPDATE SET
        code=COALESCE(excluded.code, learning_progress.code),
        completed=MAX(learning_progress.completed, excluded.completed), updated_at=excluded.updated_at,
        completed_at=COALESCE(learning_progress.completed_at, excluded.completed_at)`).run(userId, value.course, value.lesson, value.code ?? null, value.completed ? 1 : 0, Date.now(), value.completed ? Date.now() : null)
      if (value.completed) {this.awardBadges(userId);garden.sync(userId);if(!wasCompleted&&rankingCatalog[value.course]?.includes(value.lesson))learningActivity.completed(userId,value.course)}
    },
    petLeaderboard(currentUserId, investment = false, allRows = false) {
      const secretSpecies = JSON.stringify(blindBoxCatalog.filter(pet => pet.secret).map(pet => pet.id))
      const totals = investment
        ? `SELECT o.user_id, COUNT(DISTINCT o.species) AS petCount, 0 AS secretCount,
             SUM(l.principal) AS principal
           FROM owned o JOIN pet_bank_lots l ON l.user_id = o.user_id AND l.card_id = o.id
           WHERE l.principal > 0 GROUP BY o.user_id`
        : `SELECT user_id, COUNT(*) AS petCount,
             SUM(species IN (SELECT value FROM json_each(?))) AS secretCount, 0 AS principal
           FROM owned GROUP BY user_id`
      const order = investment ? 't.principal DESC' : 't.petCount DESC, t.secretCount DESC'
      const params = investment ? [] : [secretSpecies]
      const rows = db.prepare(`WITH owned AS (
        SELECT user_id, id, species FROM blind_box_pulls
        UNION ALL SELECT user_id, id, species FROM starter_pets
        UNION ALL SELECT user_id, id, species FROM pet_bank_legacy_pets
        UNION ALL
        SELECT c.user_id, NULL, json_extract(c.state, '$.species')
        FROM learning_companions c
        WHERE json_extract(c.state, '$.species')
          AND COALESCE(json_extract(c.state, '$.cardId'), '') = ''
          AND NOT EXISTS (SELECT 1 FROM pet_bank_legacy_pets l WHERE l.user_id = c.user_id)
      ), totals AS (${totals}), ranked AS (
        SELECT u.id, COALESCE(NULLIF(u.display_name, ''), u.name) AS name, u.image, t.petCount, t.secretCount, t.principal,
          RANK() OVER (ORDER BY ${order}) AS rank,
          ROW_NUMBER() OVER (ORDER BY ${order}, u.name, u.id) AS position,
          COUNT(*) OVER () AS total
        FROM totals t JOIN users u ON u.id = t.user_id
        WHERE u.disabled = 0 AND u.role <> 'admin'
      )
      SELECT * FROM ranked WHERE ? OR position <= 10 OR id = ? ORDER BY position`).all(...params, Number(allRows), currentUserId)
      const present = row => ({
        memberId: publicMemberId(row.id), name: row.name, rank: row.rank,
        image: row.image?.startsWith('https://') ? row.image : null, avatarFrame: shop.frame(row.id),
        petCount: row.petCount, secretCount: row.secretCount, isCurrentUser: row.id === currentUserId,
        ...(investment ? {principal: row.principal} : {}),
      })
      const current = rows.find(row => row.id === currentUserId)
      return {entries: rows.filter(row => allRows || row.position <= 10).map(present), currentUser: current ? present(current) : null, total: rows[0]?.total ?? 0}
    },
    practiceLeaderboard(currentUserId, course, allRows = false) {
      const lessons = rankingCatalog[course] ?? []
      const rows = db.prepare(`WITH scores AS (
        SELECT u.id,u.name,u.image,SUM(p.completed=1) AS completed
        FROM users u JOIN learning_progress p ON p.user_id=u.id
        WHERE u.disabled=0 AND u.role<>'admin' AND p.course=? AND p.lesson IN (SELECT value FROM json_each(?))
        GROUP BY u.id
      ), ranked AS (
        SELECT *,completed*${experienceRules.practice} AS points,RANK() OVER (ORDER BY completed DESC) AS rank,
        ROW_NUMBER() OVER (ORDER BY completed DESC,name,id) AS position,COUNT(*) OVER () AS total FROM scores
      ) SELECT * FROM ranked WHERE (? OR position<=10 OR id=?) ORDER BY position`).all(course,JSON.stringify(lessons),Number(allRows),currentUserId)
      const present = row => ({memberId:publicMemberId(row.id),avatarFrame:shop.frame(row.id),rank:row.rank,name:row.name,image:row.image?.startsWith('https://') ? row.image : null,completed:row.completed,points:row.points,isCurrentUser:row.id===currentUserId})
      return {entries:rows.filter(row=>allRows||row.position<=10).map(present),currentUser:rows.some(row=>row.id===currentUserId)?present(rows.find(row=>row.id===currentUserId)):null,total:rows[0]?.total ?? 0,totalLessons:lessons.length,pointsPerLesson:experienceRules.practice}
    },
    memberProfile(id) {
      const user=db.prepare('SELECT id,name,image FROM users WHERE member_id(id)=? AND disabled=0').get(id)
      if(!user)return null
      const lessons=db.prepare('SELECT course,lesson FROM learning_progress WHERE user_id=? AND completed=1').all(user.id).filter(p=>rankingCatalog[p.course]?.includes(p.lesson))
      const xp=lessons.reduce((sum,p)=>sum+(p.course.startsWith('practice/')?experienceRules.practice:experienceRules.knowledge),0)
      const earned=db.prepare(`SELECT COALESCE(SUM(CASE WHEN amount>0 AND event NOT LIKE 'pet-bank:return:%' THEN amount ELSE 0 END),0) AS n FROM garden_coin_events WHERE user_id=?`).get(user.id).n
      return {member:{...(shop.background(user.id)?{profileBackground:shop.background(user.id)}:{}),id:publicMemberId(user.id),name:user.name,image:user.image?.startsWith('https://')?user.image:null,...(shop.frame(user.id)?{avatarFrame:shop.frame(user.id)}:{}),xp,level:levelFromXP(xp),completed:lessons.length,earned},garden:garden.visit(user.id)}
    },
    wealthLeaderboard(currentUserId, period = 'all', now = Date.now()) {
      const { start, end } = rankingPeriod(period, now)
      const rows=db.prepare(`WITH scores AS (
        SELECT u.id,u.name,u.image,COALESCE(SUM(CASE WHEN e.amount>0 AND e.event NOT LIKE 'pet-bank:return:%' THEN e.amount ELSE 0 END),0) AS points
        FROM users u LEFT JOIN garden_coin_events e ON e.user_id=u.id AND e.created_at>=? AND e.created_at<? WHERE u.disabled=0 AND u.role<>'admin' GROUP BY u.id
        HAVING (? != 'previous-week' OR SUM(CASE WHEN e.amount>0 AND e.event NOT LIKE 'pet-bank:return:%' THEN 1 ELSE 0 END)>0)
      ), ranked AS (
        SELECT *,RANK() OVER (ORDER BY points DESC) AS rank,
        ROW_NUMBER() OVER (ORDER BY points DESC,name,id) AS position,COUNT(*) OVER () AS total FROM scores
      ) SELECT * FROM ranked WHERE position<=10 OR id=? ORDER BY position`).all(start,end,period,currentUserId)
      const present=row=>({memberId:publicMemberId(row.id),avatarFrame:shop.frame(row.id),rank:row.rank,name:row.name,image:row.image?.startsWith('https://')?row.image:null,points:row.points,isCurrentUser:row.id===currentUserId})
      return {entries:rows.filter(row=>row.position<=10).map(present),currentUser:rows.some(row=>row.id===currentUserId)?present(rows.find(row=>row.id===currentUserId)):null,total:rows[0]?.total??0,metric:'dua-earned',period,periodStart:start,periodEnd:end}
    },
    leaderboard(currentUserId, subject = 'all', period = 'all', now = Date.now()) {
      const { start, end } = rankingPeriod(period, now)
      const limit = ['previous-week','previous-month'].includes(period) ? 10 : 100
      const rows = db.prepare(`WITH eligible AS MATERIALIZED (
        SELECT p.* FROM learning_progress p
        WHERE p.course || ':' || p.lesson IN (SELECT value FROM json_each(?)) AND p.completed = 1 AND p.completed_at >= ? AND p.completed_at < ? AND (? = 'all' OR p.course = 'practice/' || ? OR (? = 'sql' AND p.course = 'practice/sql-advanced') OR (? = 'python' AND p.course IN ('practice/python-data-analyst', 'practice/python-thinking', 'practice/python-visualization')))
      ), scores AS (
        SELECT u.id,u.name,u.image,COUNT(p.lesson) AS completed,
          COALESCE(SUM(CASE WHEN p.lesson IS NULL THEN 0 WHEN p.course LIKE 'practice/%' THEN ? ELSE ? END),0) AS points,
          SUM(CASE WHEN p.course IN ('practice/sql','practice/sql-advanced') THEN 1 ELSE 0 END) AS sqlCompleted,
          SUM(CASE WHEN p.course IN ('practice/python','practice/python-data-analyst','practice/python-thinking','practice/python-visualization') THEN 1 ELSE 0 END) AS pythonCompleted
        FROM users u LEFT JOIN eligible p ON p.user_id=u.id WHERE u.disabled=0 AND u.role<>'admin' GROUP BY u.id
        HAVING (? NOT IN ('previous-week','previous-month') OR COUNT(p.lesson)>0)
      ), levels AS (
        SELECT *,learning_level(points) AS level FROM scores
      ), ranked AS (
        SELECT *,RANK() OVER (ORDER BY level DESC,points DESC) AS rank,
          ROW_NUMBER() OVER (ORDER BY level DESC,points DESC,name,id) AS position,COUNT(*) OVER () AS total FROM levels
      ) SELECT * FROM ranked WHERE position<=? OR id=? ORDER BY position`).all(JSON.stringify(rankingLessons),start,end,subject,subject,subject,subject,experienceRules.practice,experienceRules.knowledge,period,limit,currentUserId)
      const present = row => ({ memberId:publicMemberId(row.id),avatarFrame:shop.frame(row.id), rank: row.rank, name: row.name, image: row.image?.startsWith('https://') ? row.image : null, points: row.points, xp:row.points, level:row.level, completed: row.completed,
        sqlCompleted: row.sqlCompleted, pythonCompleted: row.pythonCompleted, isCurrentUser: row.id === currentUserId })
      return { entries: rows.filter(row => row.position <= limit).map(present),
        currentUser: rows.find(row => row.id === currentUserId) ? present(rows.find(row => row.id === currentUserId)) : null,
        total: rows[0]?.total ?? 0, subject, period, periodStart: start, periodEnd: end, metric:'level-xp',unit:'XP',experienceRules }
    },
    listUsers(search = '', page = 1) {
      this.expireProMemberships()
      const filter = '%' + search.replace(/[\\%_]/g, value => '\\' + value) + '%'
      const where = "WHERE name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\'"
      const total = db.prepare('SELECT COUNT(*) AS total FROM users ' + where).get(filter, filter).total
      const users = db.prepare('SELECT id, name, email, role, is_mod AS isMod, disabled, last_login_at, pro_granted_at AS proGrantedAt, pro_expires_at AS proExpiresAt,pro_duration_months AS proDurationMonths FROM users ' + where + ' ORDER BY created_at DESC, id LIMIT 50 OFFSET ?').all(filter, filter, (page - 1) * 50)
      return { users: users.map(user => ({ ...user, isMod: Boolean(user.isMod) })), total, page, pageSize: 50 }
    },
    setUserModerator(id, isMod, actorId) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const result = db.prepare('UPDATE users SET is_mod = ? WHERE id = ? AND role <> ? AND is_mod <> ?')
          .run(Number(isMod), id, 'admin', Number(isMod))
        const target = db.prepare('SELECT role FROM users WHERE id = ?').get(id)
        if (result.changes) this.recordAdminEvent(actorId, 'user.moderator', id, { isMod })
        db.exec('COMMIT')
        return !target ? { error: 'NOT_FOUND' } : target.role === 'admin' ? { error: 'ADMIN' } : { isMod }
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
    updateUserRole(id, role, durationMonths = 12, now = Date.now()) {
      if(!['guest','plus','student','admin'].includes(role))return {error:'INVALID_ROLE'}
      if(role==='student'&&!proDurations.includes(durationMonths))return {error:'INVALID_PRO_DURATION'}
      db.exec('BEGIN IMMEDIATE')
      try {
        const target = db.prepare('SELECT id, name, email, role, disabled FROM users WHERE id = ?').get(id)
        if (!target) { db.exec('ROLLBACK'); return { error: 'NOT_FOUND' } }
        if (!target.disabled && target.role === 'admin' && role !== 'admin' && db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND disabled=0").get().count <= 1) {
          db.exec('ROLLBACK'); return { error: 'LAST_ADMIN' }
        }
        const grantedAt=role==='student'?now:null, expiresAt=role==='student'?proExpiry(now,durationMonths):null
        db.prepare('UPDATE users SET role = ?, plus_expires_at=NULL, pro_granted_at = ?, pro_expires_at = ?, pro_duration_months = ?, updated_at = ? WHERE id = ?').run(role,grantedAt,expiresAt,role==='student'?durationMonths:null,now,id)
        if(role==='student')notifyProGranted(id,durationMonths,grantedAt,expiresAt,target.role==='student')
        db.exec('COMMIT')
        return { user: { ...target, role, proGrantedAt:grantedAt, proExpiresAt:expiresAt, proDurationMonths:role==='student'?durationMonths:null } }
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    setUserDisabled(id, disabled, actor) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const user=db.prepare('SELECT id,role,disabled FROM users WHERE id=?').get(id)
        if(!user){db.exec('ROLLBACK');return {error:'NOT_FOUND'}}
        if(disabled && id===actor){db.exec('ROLLBACK');return {error:'SELF_DISABLE'}}
        if(disabled && !user.disabled && user.role==='admin' && db.prepare("SELECT COUNT(*) AS n FROM users WHERE role='admin' AND disabled=0").get().n<=1){db.exec('ROLLBACK');return {error:'LAST_ADMIN'}}
        db.prepare('UPDATE users SET disabled=?,updated_at=? WHERE id=?').run(Number(disabled),Date.now(),id)
        if(disabled)db.prepare('DELETE FROM sessions WHERE user_id=?').run(id)
        db.exec('COMMIT');return {ok:true}
      }catch(error){db.exec('ROLLBACK');throw error}
    },
    setRole(email, role) {
      if (!['guest', 'plus', 'student', 'admin'].includes(role)) throw new Error('INVALID_ROLE')
      const now=Date.now(),grantedAt=role==='student'?now:null,expiresAt=role==='student'?proExpiry(now,12):null
      return db.prepare('UPDATE users SET role=?,plus_expires_at=NULL,pro_granted_at=?,pro_expires_at=?,pro_duration_months=?,updated_at=? WHERE lower(email)=lower(?)').run(role,grantedAt,expiresAt,role==='student'?12:null,now,email).changes
    },
    logout(sessionToken) { if (sessionToken) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(sessionToken)) },
    close() { db.close() },
  }
  store.dailyRankings=createDailyRankings(db,store,publicMemberId,rankingCatalog)
  return store
}
