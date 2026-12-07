import {randomUUID} from 'node:crypto'
import {threadsPost} from './community-missions.mjs'
import {dayAt} from './garden-progression.mjs'

const fail = (status, message) => { throw Object.assign(new Error(message), {status}) }

export function createDailyThreadMissions(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS daily_thread_missions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    post_url TEXT NOT NULL,
    post_key TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
    requested_at INTEGER NOT NULL,
    reviewed_at INTEGER,
    note TEXT NOT NULL DEFAULT '',
    UNIQUE(user_id,day)
  );
  CREATE INDEX IF NOT EXISTS daily_thread_review_queue ON daily_thread_missions(status,requested_at);`)
  const fields = 'c.id,c.user_id AS userId,c.day,c.post_url AS postUrl,c.status,c.requested_at AS requestedAt,c.reviewed_at AS reviewedAt,c.note'
  const get = db.prepare(`SELECT ${fields} FROM daily_thread_missions c WHERE c.user_id=? AND c.day=?`)
  const byId = db.prepare(`SELECT ${fields} FROM daily_thread_missions c WHERE c.id=?`)
  const duplicate = db.prepare('SELECT 1 FROM daily_thread_missions WHERE post_key=? AND id<>?')
  const save = db.prepare(`INSERT INTO daily_thread_missions (id,user_id,day,post_url,post_key,status,requested_at)
    VALUES(?,?,?,?,?,'pending',?) ON CONFLICT(user_id,day) DO UPDATE SET
    post_url=excluded.post_url,post_key=excluded.post_key,status='pending',requested_at=excluded.requested_at,reviewed_at=NULL,note=''`)
  const count = db.prepare('SELECT COUNT(*) AS total FROM daily_thread_missions WHERE status=?')
  const queue = db.prepare(`SELECT ${fields},u.name,u.email,u.disabled FROM daily_thread_missions c
    JOIN users u ON u.id=c.user_id WHERE c.status=? ORDER BY c.requested_at,c.id LIMIT 50 OFFSET ?`)
  const stat = db.prepare('UPDATE daily_thread_missions SET status=?,reviewed_at=?,note=? WHERE id=?')
  const account = db.prepare('SELECT role,disabled FROM users WHERE id=?')
  const lateDays = db.prepare(`SELECT day FROM daily_thread_missions WHERE user_id=? AND status='approved'
    AND day < ? AND reviewed_at >= (unixepoch(day || 'T00:00:00+07:00') + 86400) * 1000 ORDER BY day DESC`)
  const clock = db.prepare("UPDATE app_clocks SET value=MAX(value+1,?) WHERE name='notification' RETURNING value")
  const send = db.prepare(`INSERT INTO notifications(id,title,body,link,cta_label,audience,recipient_user_id,published_at,created_at,updated_at)
    VALUES(?,?,?,?,?,'all',?,?,?,?)`)

  function transaction(operation) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = operation()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  return {
    get: (userId, day) => get.get(userId, day) ?? null,
    lateDays: (userId, day) => lateDays.all(userId, day).map(row => row.day),
    list: (status, page) => ({claims:queue.all(status,(page-1)*50), total:count.get(status).total, pageSize:50}),
    submit(userId, input, now) {
      if (input?.accepted !== true) fail(400, 'Xác nhận đây là bài Threads công khai của bạn.')
      const day = dayAt(now)
      if (input.day !== day) fail(409, 'Đã sang ngày mới. Hãy tải lại nhiệm vụ.')
      let postUrl
      try { postUrl = threadsPost(input.postUrl) } catch { fail(400, 'Dán liên kết trực tiếp tới bài viết công khai trên Threads.') }
      const postKey = /\/@[^/]+\/post\/([^/]+)$/.exec(postUrl)?.[1]
      if (!postKey) fail(400, 'Hãy mở bài viết và sao chép liên kết trực tiếp dạng /@ten/post/…')
      return transaction(() => {
        const user = account.get(userId)
        if (!user || user.disabled || user.role === 'admin') fail(403, 'Tài khoản không thể gửi nhiệm vụ.')
        const previous = get.get(userId, day)
        if (previous && previous.status !== 'rejected') return previous
        const id = previous?.id ?? randomUUID()
        if (duplicate.get(postKey, id)) fail(409, 'Link này đã được dùng cho một nhiệm vụ hằng ngày.')
        save.run(id, userId, day, postUrl, postKey, Math.max(now, (previous?.requestedAt ?? 0)+1))
        return get.get(userId, day)
      })
    },
    review(actorId, id, {status, requestedAt, note = ''}, now) {
      if (!['approved','rejected'].includes(status) || !Number.isSafeInteger(requestedAt) || typeof note !== 'string' || note.length > 500 || (status === 'rejected' && !note.trim())) fail(400, 'Chọn trạng thái hợp lệ và ghi lý do khi yêu cầu bổ sung.')
      return transaction(() => {
        const actor = account.get(actorId)
        if (actor?.role !== 'admin' || actor.disabled) fail(403, 'Bạn không có quyền duyệt bài.')
        const submission = byId.get(id)
        if (!submission) fail(404, 'Không tìm thấy bài chia sẻ.')
        if (submission.requestedAt !== requestedAt || (submission.status !== 'pending' && submission.status !== status)) fail(409, 'Bài chia sẻ đã thay đổi. Hãy tải lại danh sách.')
        if (submission.status === status) return submission
        if (account.get(submission.userId)?.disabled) fail(409, 'Tài khoản hiện không khả dụng.')
        stat.run(status, now, note.trim(), id)
        const approved = status === 'approved'
        const title = approved ? 'Rương vàng Threads đã mở khóa' : 'Bài Threads cần bổ sung'
        const message = approved ? 'Bài chia sẻ đã được duyệt. Ghé bảng nhiệm vụ để mở rương vàng của bạn.' : note.trim()
        const target = approved && submission.day !== dayAt(now) ? 'daily-threads-carryover' : 'daily-threads'
        send.run(randomUUID(), title, message, `/missions?tab=daily#${target}`, 'Xem nhiệm vụ', submission.userId, clock.get(now).value, now, now)
        db.prepare('INSERT INTO admin_events(actor_id,action,target,detail,created_at) VALUES(?,?,?,?,?)')
          .run(actorId, 'daily-thread.review', submission.userId, JSON.stringify({id,status}), now)
        return byId.get(id)
      })
    },
  }
}
