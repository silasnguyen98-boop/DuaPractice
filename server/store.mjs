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
export const token = () => randomBytes(32).toString('base64url')
export function createStore(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(path)
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, google_sub TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
      name TEXT NOT NULL, image TEXT, role TEXT NOT NULL DEFAULT 'guest' CHECK(role IN ('guest', 'student', 'admin')), created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL, last_login_at INTEGER NOT NULL
    );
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
  db.exec(`CREATE TABLE IF NOT EXISTS theory_courses (
    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, level TEXT NOT NULL, tag TEXT NOT NULL,
    visible INTEGER NOT NULL DEFAULT 1 CHECK(visible IN (0,1)), sort_order INTEGER NOT NULL,
    updated_at INTEGER, updated_by TEXT REFERENCES users(id)
  )`)
  db.exec(`CREATE TABLE IF NOT EXISTS admin_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, actor_id TEXT NOT NULL REFERENCES users(id),
    action TEXT NOT NULL, target TEXT NOT NULL, detail TEXT NOT NULL, created_at INTEGER NOT NULL
  ); CREATE INDEX IF NOT EXISTS admin_events_time ON admin_events(created_at DESC)`)
  const metadataColumns = new Set(db.prepare('PRAGMA table_info(theory_courses)').all().map(c=>c.name))
  if(!metadataColumns.has('group_id')) db.exec('ALTER TABLE theory_courses ADD COLUMN group_id TEXT')
  if(!metadataColumns.has('graphic')) db.exec('ALTER TABLE theory_courses ADD COLUMN graphic TEXT')
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const c of libraryCatalog) db.prepare('INSERT INTO theory_courses (id,title,description,level,tag,visible,sort_order) VALUES (?,?,?,?,?,1,?) ON CONFLICT(id) DO NOTHING').run(c.id,c.title,c.description,c.level,c.tag,c.sortOrder)
    db.exec('COMMIT')
  } catch(error) { db.exec('ROLLBACK'); throw error }
  const userColumns = db.prepare('PRAGMA table_info(users)').all()
  if (!userColumns.some(column => column.name === 'role')) {
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'guest' CHECK(role IN ('guest', 'student', 'admin'))")
  }
  if(!userColumns.some(c=>c.name==='disabled')) db.exec('ALTER TABLE users ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0 CHECK(disabled IN (0,1))')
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
    if (!enrollmentColumns.has('reviewed_by')) db.exec('ALTER TABLE course_enrollments ADD COLUMN reviewed_by TEXT REFERENCES users(id)')
    for (const course of courseCatalog) db.prepare('INSERT INTO course_policies (course, mode) VALUES (?, ?) ON CONFLICT(course) DO NOTHING').run(course.id, course.mode)
    db.prepare("UPDATE course_policies SET pricing = 'free' WHERE pricing IS NULL AND mode = 'open'").run()
    db.exec('COMMIT')
  } catch (error) { db.exec('ROLLBACK'); throw error }
  return {
    db,
    cleanup(now = Date.now()) {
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
    signIn(claims, duration, previousToken, now = Date.now()) {
      if (!claims.sub || !claims.email || claims.email_verified !== true) throw new Error('UNVERIFIED_GOOGLE_IDENTITY')
      const sessionToken = token()
      db.exec('BEGIN IMMEDIATE')
      try {
        const user = db.prepare(`INSERT INTO users (id, google_sub, email, name, image, role, created_at, updated_at, last_login_at)
          VALUES (?, ?, ?, ?, ?, 'guest', ?, ?, ?)
          ON CONFLICT(google_sub) DO UPDATE SET email=excluded.email, name=excluded.name,
            image=excluded.image, updated_at=excluded.updated_at, last_login_at=excluded.last_login_at
          RETURNING id, email, name, image, role`).get(randomUUID(), claims.sub, claims.email, claims.name || claims.email.split('@')[0], typeof claims.picture === 'string' && claims.picture.startsWith('https://') ? claims.picture : null, now, now, now)
        if(db.prepare('SELECT disabled FROM users WHERE id=?').get(user.id).disabled) throw new Error('ACCOUNT_DISABLED')
        if (previousToken) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(previousToken))
        db.prepare('INSERT INTO sessions VALUES (?, ?, ?, ?)').run(hash(sessionToken), user.id, now, now + duration)
        db.exec('COMMIT')
        return { user, sessionToken }
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    session(sessionToken, now = Date.now()) {
      if (!sessionToken) return null
      return db.prepare(`SELECT users.id, users.email, users.name, users.image, users.role FROM sessions
        JOIN users ON users.id = sessions.user_id WHERE token_hash = ? AND expires_at > ? AND users.disabled=0`).get(hash(sessionToken), now) ?? null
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
    adminOverview() {
      const summary=db.prepare("SELECT COUNT(*) AS enrollments,COALESCE(SUM(status='pending'),0) AS pending,COALESCE(SUM(status='approved'),0) AS approved FROM course_enrollments").get()
      summary.courses=libraryCatalog.length
      summary.practiceCourses=practiceCatalog.length
      summary.newUsers=db.prepare('SELECT COUNT(*) AS n FROM users WHERE created_at>=?').get(Date.now()-7*86400000).n
      summary.activeLearners=db.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM learning_progress WHERE updated_at>=?').get(Date.now()-7*86400000).n
      const counts=Object.fromEntries(db.prepare('SELECT role, COUNT(*) AS count FROM users GROUP BY role').all().map(row=>[row.role,row.count]))
      const titles=new Map(this.coursePolicies().map(c=>[c.id,c.title]))
      const popular=this.enrollmentCounts().sort((a,b)=>b.approved-a.approved).slice(0,5).map(c=>({...c,title:titles.get(c.course) ?? c.course}))
      return {counts,summary,popular,recent:this.adminEvents().events.slice(0,5)}
    },
    userDetails(id) {
      const user=db.prepare('SELECT id,name,email,role,disabled,created_at AS createdAt,last_login_at AS lastLoginAt FROM users WHERE id=?').get(id)
      if(!user) return null
      const courses=this.coursePolicies()
      const enrollments=db.prepare(`SELECT e.course,e.status,e.enrolled_at AS enrolledAt,
       (SELECT COUNT(*) FROM learning_progress p WHERE p.user_id=e.user_id AND p.course=e.course AND p.completed=1) AS completedLessons,
       (SELECT MAX(updated_at) FROM learning_progress p WHERE p.user_id=e.user_id AND p.course=e.course) AS lastStudiedAt
       FROM course_enrollments e WHERE e.user_id=? ORDER BY e.enrolled_at DESC`).all(id).map(e=>({...e,title:courses.find(c=>c.id===e.course)?.title ?? e.course,totalLessons:rankingCatalog[e.course]?.length ?? 0}))
      return {user,enrollments}
    },
    coursePolicies() {
      const modes = new Map(db.prepare('SELECT course, mode, pricing, price_vnd AS priceVnd FROM course_policies').all().map(({course, ...policy}) => [course, policy]))
      const titles=new Map(this.libraryCourses().filter(c=>!['sheets-case','powerbi-case','python-cases'].includes(c.id)).map(c=>[c.course,c.title]))
      return courseCatalog.map(course => ({ ...course, ...modes.get(course.id), title: titles.get(course.id) ?? course.title }))
    },
    hasCourseAccess(user, course) {
      return Boolean(user && db.prepare("SELECT 1 FROM course_enrollments WHERE user_id = ? AND course = ? AND status = 'approved'").get(user.id, course))
    },
    hasAnyCourseAccess(userId) {
      return Boolean(db.prepare("SELECT 1 FROM course_enrollments WHERE user_id = ? AND status = 'approved' LIMIT 1").get(userId))
    },
    enrollments(userId) {
      return db.prepare('SELECT course, enrolled_at AS enrolledAt, status, reviewed_at AS reviewedAt FROM course_enrollments WHERE user_id = ? ORDER BY enrolled_at DESC, course').all(userId)
    },
    enroll(userId, course) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const policy = db.prepare('SELECT mode FROM course_policies WHERE course = ?').get(course)
        if (!policy) throw new Error('UNKNOWN_COURSE')
        db.prepare('INSERT INTO course_enrollments (user_id, course, enrolled_at, status) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, course) DO NOTHING').run(userId, course, Date.now(), policy.mode === 'approval' ? 'pending' : 'approved')
        const enrollment = db.prepare('SELECT course, enrolled_at AS enrolledAt, status, reviewed_at AS reviewedAt FROM course_enrollments WHERE user_id = ? AND course = ?').get(userId, course)
        db.exec('COMMIT')
        return enrollment
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    setCoursePricing(course, pricing, priceVnd) {
      return db.prepare('UPDATE course_policies SET pricing = ?, price_vnd = ? WHERE course = ?').run(pricing, pricing === 'paid' ? priceVnd : null, course).changes > 0
    },
    setCoursePolicy(course, mode, adminId) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const result = db.prepare('UPDATE course_policies SET mode = ? WHERE course = ?').run(mode, course)
        if (!result.changes) { db.exec('ROLLBACK'); return false }
        if (mode === 'open') db.prepare("UPDATE course_enrollments SET status = 'approved', reviewed_at = ?, reviewed_by = ? WHERE course = ? AND status = 'pending'").run(Date.now(), adminId, course)
        db.exec('COMMIT')
        return true
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
    reviewEnrollment(course, userId, status, adminId) {
      return db.prepare('UPDATE course_enrollments SET status = ?, reviewed_at = ?, reviewed_by = ? WHERE course = ? AND user_id = ?').run(status, Date.now(), adminId, course, userId).changes > 0
    },
    enrollmentCounts() {
      return db.prepare("SELECT course, COUNT(*) AS count, SUM(status = 'pending') AS pending, SUM(status = 'approved') AS approved, SUM(status = 'rejected') AS rejected FROM course_enrollments GROUP BY course").all()
    },
    enrolledLearners(course, search = '', page = 1, status = 'all') {
      const filter = '%' + search.replace(/[\\%_]/g, value => '\\' + value) + '%'
      const where = "FROM course_enrollments e JOIN users u ON u.id = e.user_id WHERE e.course = ? AND (u.name LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\') AND (? = 'all' OR e.status = ?)"
      const args = [course, filter, filter, status, status]
      const total = db.prepare('SELECT COUNT(*) AS total ' + where).get(...args).total
      const learners = db.prepare(`SELECT u.id, u.name, u.email, e.enrolled_at AS enrolledAt, e.status, e.reviewed_at AS reviewedAt,
        (SELECT MAX(p.updated_at) FROM learning_progress p WHERE p.user_id = u.id AND p.course = e.course) AS lastStudiedAt,
        (SELECT COUNT(*) FROM learning_progress p WHERE p.user_id = u.id AND p.course = e.course AND p.completed = 1) AS completedLessons
        ${where} ORDER BY e.enrolled_at DESC, u.id LIMIT 50 OFFSET ?`).all(...args, (page - 1) * 50)
      return { learners, total, page, pageSize: 50 }
    },
    progress(userId) {
      return db.prepare('SELECT course, lesson, code, completed, updated_at AS updatedAt FROM learning_progress WHERE user_id = ? ORDER BY updated_at DESC').all(userId).map(row => ({ ...row, completed: Boolean(row.completed) }))
    },
    saveProgress(userId, value) {
      db.prepare(`INSERT INTO learning_progress (user_id, course, lesson, code, completed, updated_at, completed_at) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, course, lesson) DO UPDATE SET
        code=COALESCE(excluded.code, learning_progress.code),
        completed=MAX(learning_progress.completed, excluded.completed), updated_at=excluded.updated_at,
        completed_at=COALESCE(learning_progress.completed_at, excluded.completed_at)`).run(userId, value.course, value.lesson, value.code ?? null, value.completed ? 1 : 0, Date.now(), value.completed ? Date.now() : null)
    },
    leaderboard(currentUserId, subject = 'all', period = 'all', now = Date.now()) {
      const { start, end } = rankingPeriod(period, now)
      const rows = db.prepare(`WITH eligible AS (
        SELECT p.* FROM learning_progress p
        JOIN json_each(?) valid ON valid.value = p.course || ':' || p.lesson
        WHERE p.completed = 1 AND p.completed_at >= ? AND p.completed_at < ? AND (? = 'all' OR p.course = 'practice/' || ? OR (? = 'sql' AND p.course = 'practice/sql-advanced') OR (? = 'python' AND p.course IN ('practice/python-data-analyst', 'practice/python-thinking', 'practice/python-visualization')))
      ), scores AS (
        SELECT u.id, u.name, u.image, COUNT(p.lesson) AS completed, COUNT(p.lesson) * 10 AS points,
          SUM(CASE WHEN p.course IN ('practice/sql','practice/sql-advanced') THEN 1 ELSE 0 END) AS sqlCompleted,
          SUM(CASE WHEN p.course IN ('practice/python', 'practice/python-data-analyst', 'practice/python-thinking', 'practice/python-visualization') THEN 1 ELSE 0 END) AS pythonCompleted
        FROM users u LEFT JOIN eligible p ON p.user_id = u.id
        GROUP BY u.id
      ), ranked AS (
        SELECT *, RANK() OVER (ORDER BY points DESC) AS rank,
          ROW_NUMBER() OVER (ORDER BY points DESC, name, id) AS position, COUNT(*) OVER () AS total
        FROM scores
      ) SELECT * FROM ranked WHERE position <= 100 OR id = ? ORDER BY position`).all(JSON.stringify(rankingLessons), start, end, subject, subject, subject, subject, currentUserId)
      const present = row => ({ rank: row.rank, name: row.name, image: row.image?.startsWith('https://') ? row.image : null, points: row.points, completed: row.completed,
        sqlCompleted: row.sqlCompleted, pythonCompleted: row.pythonCompleted, isCurrentUser: row.id === currentUserId })
      return { entries: rows.filter(row => row.position <= 100).map(present),
        currentUser: rows.find(row => row.id === currentUserId) ? present(rows.find(row => row.id === currentUserId)) : null,
        total: rows[0]?.total ?? 0, subject, period, periodStart: start, periodEnd: end, pointsPerLesson: 10 }
    },
    listUsers(search = '', page = 1) {
      const filter = '%' + search.replace(/[\\%_]/g, value => '\\' + value) + '%'
      const where = "WHERE name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\'"
      const total = db.prepare('SELECT COUNT(*) AS total FROM users ' + where).get(filter, filter).total
      const users = db.prepare('SELECT id, name, email, role, disabled, last_login_at FROM users ' + where + ' ORDER BY created_at DESC, id LIMIT 50 OFFSET ?').all(filter, filter, (page - 1) * 50)
      return { users, total, page, pageSize: 50 }
    },
    updateUserRole(id, role) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const target = db.prepare('SELECT id, name, email, role, disabled FROM users WHERE id = ?').get(id)
        if (!target) { db.exec('ROLLBACK'); return { error: 'NOT_FOUND' } }
        if (!target.disabled && target.role === 'admin' && role !== 'admin' && db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND disabled=0").get().count <= 1) {
          db.exec('ROLLBACK'); return { error: 'LAST_ADMIN' }
        }
        db.prepare('UPDATE users SET role = ?, updated_at = ? WHERE id = ?').run(role, Date.now(), id)
        db.exec('COMMIT')
        return { user: { ...target, role } }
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
      if (!['guest', 'student', 'admin'].includes(role)) throw new Error('INVALID_ROLE')
      return db.prepare('UPDATE users SET role = ?, updated_at = ? WHERE lower(email) = lower(?)').run(role, Date.now(), email).changes
    },
    logout(sessionToken) { if (sessionToken) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(sessionToken)) },
    close() { db.close() },
  }
}
