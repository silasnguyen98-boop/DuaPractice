// The identifiers used in these schema migrations are defined here, never supplied by requests.
const migrationSources = [
  ['shop_catalog_updates', 'shop', 'NULL', 'NULL'],
  ['world_event_releases', 'world-events', 'NULL', 'NULL'],
  ['dua_currency_updates', 'dua-currency', 'NULL', 'NULL'],
  ['learning_path_migrations', 'learning-paths', 'NULL', 'NULL'],
  ['course_merge_migrations', 'course-merge', 'applied_at', 'summary'],
  ['course_release_updates', 'course-release', 'applied_at', 'NULL'],
  ['garden_price_correction_runs', 'garden-price-correction', 'applied_at', "json_object('hash',hash,'cutoff',cutoff)"],
]

function migrateTables(db, definition, sources) {
  db.exec('BEGIN IMMEDIATE')
  try {
    db.exec(definition)
    const exists = db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name=?")
    for (const [table, copy] of sources) {
      if (!exists.get(table)) continue
      db.exec(copy)
      db.exec(`DROP TABLE ${table}`)
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

const migrationStatements = new WeakMap()
export function migrationHistory(db, scope) {
  if (!migrationStatements.has(db)) {
    migrateTables(db, `CREATE TABLE IF NOT EXISTS app_migrations (
      scope TEXT NOT NULL, id TEXT NOT NULL, applied_at INTEGER, details TEXT,
      PRIMARY KEY(scope,id)
    )`, migrationSources.map(([table, namespace, time, details]) => [
      table, `INSERT INTO app_migrations SELECT '${namespace}', id, ${time}, ${details} FROM ${table}`,
    ]))
    migrationStatements.set(db, {
      read: db.prepare('SELECT applied_at,details FROM app_migrations WHERE scope=? AND id=?'),
      write: db.prepare('INSERT INTO app_migrations VALUES (?,?,?,?) ON CONFLICT(scope,id) DO NOTHING'),
    })
  }
  const {read, write} = migrationStatements.get(db)
  return {
    get: id => read.get(scope, id),
    record: (id, appliedAt = null, details = null) => write.run(scope, id, appliedAt, details).changes === 1,
  }
}

export function migrateAppClocks(db) {
  migrateTables(db, `CREATE TABLE IF NOT EXISTS app_clocks (
    name TEXT PRIMARY KEY NOT NULL, value INTEGER NOT NULL
  )`, [
    ['notification_clock', "INSERT INTO app_clocks SELECT 'notification',value FROM notification_clock"],
    ['ranking_reward_clock', "INSERT INTO app_clocks SELECT 'ranking-reward',next_start FROM ranking_reward_clock"],
  ])
}

export function migrateShopAppearance(db) {
  migrateTables(db, `CREATE TABLE IF NOT EXISTS shop_appearance (
    user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    frame TEXT, background TEXT
  )`, [
    ['shop_equipped', 'INSERT INTO shop_appearance(user_id,frame) SELECT user_id,frame FROM shop_equipped'],
    ['shop_backgrounds', `INSERT INTO shop_appearance(user_id,background) SELECT user_id,background
      FROM shop_backgrounds WHERE 1 ON CONFLICT(user_id) DO UPDATE SET background=excluded.background`],
  ])
}
