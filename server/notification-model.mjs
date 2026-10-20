export function validateNotification(body) {
  if (!body || typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 160 || typeof body.body !== 'string' || !body.body.trim() || body.body.trim().length > 5000 || typeof body.link !== 'string' || body.link.trim().length > 2048) throw new Error('Hãy nhập tiêu đề và nội dung hợp lệ (tối đa 160 và 5.000 ký tự).')
  if (body.ctaLabel !== undefined && (typeof body.ctaLabel !== 'string' || body.ctaLabel.trim().length > 60)) throw new Error('Nội dung nút CTA tối đa 60 ký tự.')
  const ctaLabel = body.ctaLabel?.trim() || 'Xem thêm'
  const audience = body.audience ?? 'all'
  if (!['all','free','vip','pro','admin'].includes(audience)) throw new Error('Nhóm người nhận không hợp lệ.')
  let link = body.link.trim()
  if (link) {
    try {
      const url = new URL(link)
      if (!['http:','https:'].includes(url.protocol) || !url.hostname || url.username || url.password || Array.from(link).some(character => character.charCodeAt(0) <= 32)) throw new Error()
      link = url.href
    } catch {throw new Error('Liên kết phải là URL http hoặc https hợp lệ.')}
  }
  return {ctaLabel, audience, title:body.title.trim(), body:body.body.trim(), link}
}
