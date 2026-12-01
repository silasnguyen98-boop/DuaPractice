const initial = {
 enabled: true,
 message: 'Góp ý trải nghiệm, nhận quà bí mật từ team Dứa.',
 linkLabel: 'Xem chi tiết',
 href: '/community/feedback',
 revision: 0,
}

function validLink(href) {
 if (/[\\\u0000-\u0020\u007f]/u.test(href)) return false
 if (href.startsWith('/') && !href.startsWith('//')) return true
 try {
  const url = new URL(href)
  return href.startsWith('https://') && url.protocol === 'https:' && !url.username && !url.password
 } catch { return false }
}

export function createSiteAnnouncement(db) {
 db.exec(`CREATE TABLE IF NOT EXISTS site_announcement (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  enabled INTEGER NOT NULL,
  message TEXT NOT NULL,
  link_label TEXT NOT NULL,
  href TEXT NOT NULL,
  revision INTEGER NOT NULL
 )`)
 db.prepare('INSERT OR IGNORE INTO site_announcement VALUES (1,?,?,?,?,?)').run(Number(initial.enabled),initial.message,initial.linkLabel,initial.href,initial.revision)
 function current() {
  const row = db.prepare('SELECT enabled,message,link_label AS linkLabel,href,revision FROM site_announcement WHERE id=1').get()
  return {...row,enabled: Boolean(row.enabled)}
 }
 return async function handle({request,response,admin,user,origin,json,readJson}) {
  if (admin && !user) return json(response,401,{error:'Vui lòng đăng nhập.'})
  if (admin && user.role !== 'admin') return json(response,403,{error:'Chỉ quản trị viên mới được quản lý banner.'})
  if (request.method === 'GET') {
   const banner = current()
   return json(response,200,{banner:admin || banner.enabled ? banner : null})
  }
  if (!admin || request.method !== 'PUT') return json(response,405,{error:'Phương thức không hỗ trợ.'})
  if (request.headers.origin !== origin || !['same-origin','none',undefined].includes(request.headers['sec-fetch-site'])) {
   return json(response,403,{error:'Nguồn yêu cầu không hợp lệ.'})
  }
  let body
  try { body = await readJson(request,4096) }
  catch { return json(response,400,{error:'Dữ liệu không hợp lệ.'}) }
  const {enabled,revision} = body ?? {}
  const message = typeof body?.message === 'string' ? body.message.trim() : ''
  const linkLabel = typeof body?.linkLabel === 'string' ? body.linkLabel.trim() : ''
  const href = typeof body?.href === 'string' ? body.href.trim() : ''
  if (typeof enabled !== 'boolean' || !Number.isSafeInteger(revision) || revision < 0 ||
      !message || message.length > 140 || !linkLabel || linkLabel.length > 28 || href.length > 400 || !validLink(href)) {
   return json(response,400,{error:'Kiểm tra nội dung, nhãn nút và đường dẫn nội bộ hoặc HTTPS.'})
  }
  const saved = db.prepare(`UPDATE site_announcement SET enabled=?,message=?,link_label=?,href=?,revision=revision+1
   WHERE id=1 AND revision=? RETURNING revision`).get(Number(enabled),message,linkLabel,href,revision)
  if (!saved) return json(response,409,{error:'Banner vừa thay đổi. Tải lại trước khi lưu.'})
  return json(response,200,{banner:{enabled,message,linkLabel,href,revision:saved.revision}})
 }
}
