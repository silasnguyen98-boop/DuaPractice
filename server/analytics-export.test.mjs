import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, readFileSync, readdirSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {test} from 'node:test'
import {createStore} from './store.mjs'

test('analytics export joins de-identified facts and preserves the read-only source', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dua-analytics-'))
  const sourcePath = join(dir, 'source.sqlite')
  const folder = join(dir, 'output')
  const secondFolder = join(dir, 'second')
  const start = Date.parse('2026-11-10T00:00:00+07:00')
  const at = start + 60_000
  const store = createStore(sourcePath)
  const {user} = store.signIn({sub:'internal-google',name:'PRIVATE NAME',email:'private-user@example.test',email_verified:true},60_000)
  const {user:admin} = store.signIn({sub:'admin',name:'Admin',email:'admin@example.test',email_verified:true},60_000)
  store.setRole(admin.email,'admin')
  const catalog = JSON.parse(readFileSync(new URL('./ranking-catalog.json', import.meta.url), 'utf8'))
  const course = 'theory/sql'
  const lesson = catalog[course][0]
  store.db.prepare('UPDATE users SET created_at=?').run(start - 86_400_000)
  store.db.prepare('INSERT INTO learning_progress(user_id,course,lesson,code,completed,updated_at,completed_at) VALUES(?,?,?,?,1,?,?)').run(user.id,course,lesson,'PRIVATE CODE',at,at)
  store.db.prepare("INSERT INTO course_enrollments(user_id,course,enrolled_at,status,zalo_phone) VALUES(?,?,?,'pending',?)").run(user.id,course,at,'0981234567')
  for (const id of [user.id, admin.id]) store.db.prepare('INSERT INTO daily_attendance VALUES(?,?)').run(id,'2026-11-10')
  store.db.prepare("INSERT INTO daily_mission_activity VALUES(?,'2026-11-10','quiz')").run(user.id)
  store.db.prepare("INSERT INTO garden_coin_events VALUES(?,'pet-bank:interest-all:private-event',120,?)").run(user.id,at)
  store.db.prepare("INSERT INTO blind_box_pulls(id,user_id,request_id,species,price,created_at,product_id) VALUES('private-pull',?,'private-request','rabbit',250000,?,'mystery-egg')").run(user.id,at)
  store.close()

  const run = dest => spawnSync(process.execPath, [
    'scripts/export-analytics.mjs', sourcePath, dest, '--from', '2026-11-10', '--to', '2026-11-10',
  ], {encoding:'utf8', env:{...process.env,DUA_ANALYTICS_HMAC_KEY:'local-fixture-key-not-a-production-secret-32'}})
  try {
    const exported = run(folder)
    assert.equal(exported.status,0,exported.stderr)
    const sqlite = new DatabaseSync(join(folder,'analytics.sqlite'),{readOnly:true})
    try {
      assert.equal(sqlite.prepare('PRAGMA foreign_key_check').all().length,0)
      assert.deepEqual(sqlite.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all().map(row=>row.name),
        ['dim_activity','dim_date','dim_user','fact_leaderboard_day','fact_user_activity_day'])
      const attendee = sqlite.prepare(`SELECT u.user_key AS key, d.day AS day
        FROM dim_user u JOIN fact_user_activity_day q USING (user_key)
        JOIN fact_user_activity_day b USING (user_key,day) JOIN dim_date d USING(day)
        JOIN fact_user_activity_day l USING(user_key,day)
        JOIN dim_activity lesson ON lesson.activity_key=l.activity_key
        JOIN dim_activity course ON course.activity_key=lesson.parent_key
        WHERE q.activity_key='quiz-knowledge' AND b.activity_key='box:mystery-egg'
          AND lesson.counts_for_xp=1 AND course.source_code='theory/sql'`).get()
      assert.equal(attendee.day,'2026-11-10')
      assert.match(attendee.key,/^[a-f0-9]{64}$/)
      assert.notEqual(attendee.key,user.id)
      assert.equal(sqlite.prepare("SELECT count(*) AS n FROM fact_user_activity_day WHERE activity_key='attendance'").get().n,1)
      assert.equal(sqlite.prepare("SELECT participants FROM fact_leaderboard_day WHERE board_key='wealth'").get().participants,1)
      assert.equal(sqlite.prepare("SELECT credited_tenths FROM fact_user_activity_day WHERE activity_key='wallet:claimed_interest'").get().credited_tenths,120)
      assert.equal(sqlite.prepare("SELECT enrollment_status FROM fact_user_activity_day WHERE activity_key='course:theory/sql'").get().enrollment_status,'pending')
      assert.equal(sqlite.prepare("SELECT box_cost_tenths FROM fact_user_activity_day WHERE activity_key='box:mystery-egg'").get().box_cost_tenths,250000)
      assert.equal(sqlite.prepare('SELECT count(*) AS n FROM dim_user').get().n,1)
      for (const filename of readdirSync(folder).filter(name => name.endsWith('.csv'))) {
        const csv = readFileSync(join(folder,filename),'utf8')
        assert.doesNotMatch(csv,/"null"/)
        for (const privateValue of [user.id,'private-user@example.test','internal-google','PRIVATE NAME','PRIVATE CODE','0981234567','private-request','private-event']) {
          assert.ok(!csv.includes(privateValue),filename)
        }
      }
      assert.match(readFileSync(join(folder,'load-postgres.sql'),'utf8'),/\\copy fact_user_activity_day/)
      assert.match(readFileSync(join(folder,'load-postgres.sql'),'utf8'),/\\copy fact_leaderboard_day/)
      const repeated = run(secondFolder)
      assert.equal(repeated.status,0,repeated.stderr)
      assert.equal(readFileSync(join(folder,'dim_user.csv'),'utf8'),readFileSync(join(secondFolder,'dim_user.csv'),'utf8'))
      assert.notEqual(run(folder).status,0)
    } finally { sqlite.close() }

    const original = new DatabaseSync(sourcePath,{readOnly:true})
    try {
      assert.equal(original.prepare('SELECT code FROM learning_progress WHERE user_id=?').get(user.id).code,'PRIVATE CODE')
      assert.equal(original.prepare("SELECT count(*) n FROM sqlite_schema WHERE name='dim_user'").get().n,0)
    } finally { original.close() }
  } finally { rmSync(dir,{recursive:true,force:true}) }
})
