import {readFileSync} from 'node:fs'
export const resourceCategories = JSON.parse(readFileSync(new URL('./resource-categories.json', import.meta.url), 'utf8'))

export function validateResource(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Thông tin tài nguyên không hợp lệ.')
  const text = (key, max, required = false) => {
    const labels = {title:'Tên tài nguyên', description:'Mô tả', source:'Nguồn / tác giả', viewUrl:'Link xem', downloadUrl:'Link tải'}
    if (typeof body[key] !== 'string' || body[key].trim().length > max || (required && !body[key].trim())) throw new Error(`${labels[key]} không hợp lệ.`)
    return body[key].trim()
  }
  const title = text('title', 160, true), description = text('description', 2000), source = text('source', 160)
  if (!Object.hasOwn(resourceCategories, body.category)) throw new Error('Loại tài nguyên không hợp lệ.')
  const link = key => {
    const value = text(key, 2048)
    if (!value) return ''
    try {
      const url = new URL(value)
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password || Array.from(value).some(character => character.charCodeAt(0) <= 32)) throw new Error()
      return url.href
    } catch { throw new Error('Link xem và tải phải là URL http hoặc https hợp lệ.') }
  }
  const viewUrl = link('viewUrl'), downloadUrl = link('downloadUrl')
  if (!viewUrl && !downloadUrl) throw new Error('Hãy nhập ít nhất một link xem hoặc link tải.')
  if (typeof body.visible !== 'boolean' || !Number.isSafeInteger(body.sortOrder) || body.sortOrder < 0 || body.sortOrder > 10000) throw new Error('Trạng thái hoặc thứ tự không hợp lệ.')
  return {title, description, source, category: body.category, viewUrl, downloadUrl, visible: body.visible, sortOrder: body.sortOrder}
}
