const fields = `course AS id, title, schedule_label AS scheduleLabel, start_date AS startDate,
  time_label AS timeLabel, visible, original_price_vnd AS originalPriceVnd,
  early_price_vnd AS earlyPriceVnd, discount_before AS discountBefore`

export function createClassCohorts(db, seeds) {
  db.exec(`CREATE TABLE IF NOT EXISTS class_cohorts (
    course TEXT PRIMARY KEY REFERENCES course_policies(course),
    title TEXT NOT NULL,
    schedule_label TEXT NOT NULL,
    start_date TEXT NOT NULL,
    time_label TEXT NOT NULL,
    visible INTEGER NOT NULL CHECK(visible IN (0,1)),
    original_price_vnd INTEGER,
    early_price_vnd INTEGER,
    discount_before TEXT
  )`)
  const seed = db.prepare(`INSERT INTO class_cohorts VALUES (?,?,?,?,?,?,?,?,?)
    ON CONFLICT(course) DO NOTHING`)
  const price = db.prepare("UPDATE course_policies SET pricing='paid',price_vnd=? WHERE course=?")
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const course of seeds) {
      const inserted = seed.run(course.id, course.title, course.scheduleLabel, course.startDate, course.timeLabel,
        Number(course.visible !== false), course.originalPriceVnd ?? null, course.earlyPriceVnd ?? null, course.discountBefore ?? null)
      if (inserted.changes && course.id === 'classes/binh-dan-hoc-data-2026-12') price.run(course.priceVnd, course.id)
    }
    db.exec('COMMIT')
  } catch (error) { db.exec('ROLLBACK'); throw error }

  const all = db.prepare(`SELECT ${fields} FROM class_cohorts ORDER BY start_date, course`)
  const byId = db.prepare(`SELECT ${fields} FROM class_cohorts WHERE course=?`)
  const addPolicy = db.prepare("INSERT INTO course_policies (course,mode,pricing,price_vnd) VALUES (?,'approval','paid',?)")
  const update = db.prepare(`UPDATE class_cohorts SET title=?,schedule_label=?,start_date=?,time_label=?,visible=? WHERE course=?`)
  function present(row) {
    return row && { ...row, visible: Boolean(row.visible), kind: 'Học theo lớp', path: '/courses#' + row.id.slice('classes/'.length) }
  }
  return {
    list: () => all.all().map(present),
    get: id => present(byId.get(id)),
    save(cohort, create) {
      const {id, title, scheduleLabel, startDate, timeLabel, visible, priceVnd} = cohort
      db.exec('BEGIN IMMEDIATE')
      try {
        if (Boolean(byId.get(id)) === create) {
          db.exec('ROLLBACK')
          return false
        }
        if (create) {
          addPolicy.run(id, priceVnd)
          seed.run(id, title, scheduleLabel, startDate, timeLabel, Number(visible), null, null, null)
        } else {
          update.run(title, scheduleLabel, startDate, timeLabel, Number(visible), id)
          price.run(priceVnd, id)
        }
        db.exec('COMMIT')
        return true
      } catch (error) { db.exec('ROLLBACK'); throw error }
    },
  }
}

export function parseClassCohort(body) {
  if (!body || typeof body.id !== 'string' || !/^classes\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.id) || body.id.length > 100) return null
  const {id, visible, startDate, priceVnd} = body
  if (typeof visible !== 'boolean' || !Number.isSafeInteger(priceVnd) || priceVnd < 1 || priceVnd > 1_000_000_000 ||
    typeof startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return null
  const date = new Date(startDate)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== startDate) return null
  for (const key of ['title','scheduleLabel','timeLabel']) {
    if (typeof body[key] !== 'string' || !body[key].trim() || body[key].length > 160) return null
  }
  return {id, visible, startDate, priceVnd, title: body.title.trim(), scheduleLabel: body.scheduleLabel.trim(), timeLabel: body.timeLabel.trim()}
}
