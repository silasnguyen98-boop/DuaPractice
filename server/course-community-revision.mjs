// Only changes that affect public participant counts/photos invalidate the cache.
// A DB revision also covers writes from other connections and admin tooling.
export function createCommunityStatisticsRevision(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS course_community_revision (
    id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL
  ); INSERT OR IGNORE INTO course_community_revision VALUES(1,0);
  CREATE INDEX IF NOT EXISTS course_enrollments_pending_course_user
    ON course_enrollments(course,user_id) WHERE status='pending';
  CREATE INDEX IF NOT EXISTS course_enrollments_approved_recent
    ON course_enrollments(course,enrolled_at DESC,user_id) WHERE status='approved';`)
  for (const [table, columns] of [
    ['course_enrollments', ['user_id', 'course', 'status', 'enrolled_at']],
    ['promo_course_grants', ['user_id', 'course', 'expires_at', 'granted_at']],
  ]) {
    for (const event of ['INSERT', 'DELETE']) db.exec(`CREATE TRIGGER IF NOT EXISTS community_${table}_${event.toLowerCase()}
      AFTER ${event} ON ${table} BEGIN UPDATE course_community_revision SET revision=revision+1 WHERE id=1; END;`)
    db.exec(`CREATE TRIGGER IF NOT EXISTS community_${table}_update
      AFTER UPDATE OF ${columns.join(',')} ON ${table}
      WHEN ${columns.map(c => `OLD.${c} IS NOT NEW.${c}`).join(' OR ')}
      BEGIN UPDATE course_community_revision SET revision=revision+1 WHERE id=1; END;`)
  }
  db.exec(`CREATE TRIGGER IF NOT EXISTS community_users_image_update
    AFTER UPDATE OF image ON users WHEN OLD.image IS NOT NEW.image
    BEGIN UPDATE course_community_revision SET revision=revision+1 WHERE id=1; END;`)
  const read = db.prepare('SELECT revision FROM course_community_revision WHERE id=1')
  return () => read.get().revision
}
