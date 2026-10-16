import type { Database, SqlValue } from 'sql.js'

type Token = { text: string; start: number; end: number; depth: number; word: boolean }
// Keep literals, quoted identifiers and comments intact. Only rewrite complete SQL tokens.
function tokensOf(sql: string): Token[] {
  const pattern = /--[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|\[(?:\]\]|[^\]])*\]|`(?:``|[^`])*`|[A-Za-z_][A-Za-z_0-9]*|\d+(?:\.\d+)?|[^\s]/g
  const tokens: Token[] = []
  let depth = 0
  for (const match of sql.matchAll(pattern)) {
    const text = match[0]
    if (text.startsWith('--') || text.startsWith('/*')) continue
    if (text === ')') depth--
    tokens.push({ text, start: match.index, end: match.index + text.length, depth, word: /^[A-Za-z_]/.test(text) })
    if (text === '(') depth++
  }
  return tokens
}
export function normalizePracticeSql(sql: string): string {
  const tokens = tokensOf(sql)
  const edits: { start: number; end: number; text: string }[] = []
  const replacements: Record<string, string> = { LEFT: 'LAB_LEFT', RIGHT: 'LAB_RIGHT', CONCAT: 'LAB_CONCAT', ISNULL: 'LAB_ISNULL' }
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (!token.word) continue
    const word = token.text.toUpperCase()
    if (word === 'N' && tokens[i + 1]?.text.startsWith("'") && token.end === tokens[i + 1].start) edits.push({ start: token.start, end: token.end, text: '' })
    if (tokens[i + 1]?.text === '(' && replacements[word]) edits.push({ start: token.start, end: token.end, text: replacements[word] })
    if ((word === 'DATEADD' || word === 'DATEDIFF') && tokens[i + 1]?.text === '(' && tokens[i + 2]?.word) {
      const part = tokens[i + 2]
      if (!['DAY','MONTH','YEAR'].includes(part.text.toUpperCase())) throw new Error('Lab hỗ trợ DATEADD/DATEDIFF với day, month, year và ngày YYYY-MM-DD.')
      edits.push({ start: part.start, end: part.end, text: `'${part.text.toLowerCase()}'` })
    }
    if (word !== 'SELECT') continue
    let j = i + 1
    if (tokens[j]?.text.toUpperCase() === 'DISTINCT') j++
    if (tokens[j]?.text.toUpperCase() !== 'TOP') continue
    const topStart = tokens[j].start
    j++
    const parenthesized = tokens[j]?.text === '('
    if (parenthesized) j++
    const amount = tokens[j]?.text
    if (!amount || !/^\d+$/.test(amount) || Number(amount) > 100000) throw new Error('Dùng TOP với số nguyên từ 0 đến 100000, ví dụ TOP 5 hoặc TOP (5).')
    let topEnd = tokens[j].end
    if (parenthesized) {
      j++
      if (tokens[j]?.text !== ')') throw new Error('TOP cần dạng TOP (5).')
      topEnd = tokens[j].end
    }
    if (['PERCENT','WITH'].includes(tokens[j + 1]?.text.toUpperCase())) throw new Error('Lab hỗ trợ TOP n; chưa hỗ trợ PERCENT hoặc WITH TIES.')
    let end = tokens.length
    for (let k = j + 1; k < tokens.length; k++) {
      const next = tokens[k]
      if (next.depth < token.depth || (next.depth === token.depth && next.text === ';')) { end = k; break }
      if (next.depth === token.depth && ['UNION','INTERSECT','EXCEPT','LIMIT'].includes(next.text.toUpperCase()) && next.word) throw new Error('Trong lab, dùng TOP trên SELECT đơn hoặc subquery; không kết hợp với LIMIT hay phép UNION/INTERSECT/EXCEPT cùng cấp.')
    }
    const position = end < tokens.length ? tokens[end].start : (tokens.at(-1)?.end ?? sql.length)
    edits.push({ start: topStart, end: topEnd, text: '' }, { start: position, end: position, text: ` LIMIT ${amount} ` })
  }
  for (const edit of edits.sort((a, b) => b.start - a.start)) sql = sql.slice(0, edit.start) + edit.text + sql.slice(edit.end)
  return sql
}
function isoDate(value: SqlValue): Date | null {
  if (value === null) return null
  const text = String(value)
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(text)) throw new Error('Ngày trong lab dùng YYYY-MM-DD, năm 1000–9999.')
  const date = new Date(text + 'T00:00:00.000Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== text) throw new Error('Ngày không hợp lệ.')
  return date
}
function datePart(value: SqlValue): string {
  const part = String(value).toLowerCase()
  if (!['day','month','year'].includes(part)) throw new Error('Phần ngày hỗ trợ: day, month, year.')
  return part
}
export function registerPracticeFunctions(db: Database) {
  db.create_function('LAB_LEFT', (value: SqlValue, count: SqlValue) => {
    if (value === null || count === null) return null
    if (Number(count) < 0) throw new Error('LEFT cần độ dài không âm.')
    return Array.from(String(value)).slice(0, Math.trunc(Number(count))).join('')
  })
  db.create_function('LAB_RIGHT', (value: SqlValue, count: SqlValue) => {
    if (value === null || count === null) return null
    if (Number(count) < 0) throw new Error('RIGHT cần độ dài không âm.')
    const n = Math.trunc(Number(count))
    return n === 0 ? '' : Array.from(String(value)).slice(-n).join('')
  })
  // sql.js uses Function.length as SQLite arity, so register each supported arity.
  for (let arity = 2; arity <= 8; arity++) {
    const concat = (...values: SqlValue[]) => values.map(value => value === null ? '' : String(value)).join('')
    Object.defineProperty(concat, 'length', { value: arity })
    db.create_function('LAB_CONCAT', concat)
  }
  db.create_function('LAB_ISNULL', (value: SqlValue, fallback: SqlValue) => value === null ? fallback : value)
  db.create_function('YEAR', (value: SqlValue) => isoDate(value)?.getUTCFullYear() ?? null)
  db.create_function('MONTH', (value: SqlValue) => { const d = isoDate(value); return d ? d.getUTCMonth() + 1 : null })
  db.create_function('DATEADD', (part: SqlValue, amount: SqlValue, value: SqlValue) => {
    if (part === null || amount === null || value === null) return null
    const d = isoDate(value)!
    const n = Math.trunc(Number(amount))
    if (!Number.isFinite(n)) throw new Error('Khoảng ngày phải là số hữu hạn.')
    const unit = datePart(part)
    if (unit === 'day') d.setUTCDate(d.getUTCDate() + n)
    else {
      const day = d.getUTCDate()
      d.setUTCDate(1)
      if (unit === 'month') d.setUTCMonth(d.getUTCMonth() + n)
      else d.setUTCFullYear(d.getUTCFullYear() + n)
      const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
      d.setUTCDate(Math.min(day, last))
    }
    if (d.getUTCFullYear() < 1000 || d.getUTCFullYear() > 9999) throw new Error('Ngày kết quả vượt phạm vi năm 1000–9999.')
    return d.toISOString().slice(0, 10)
  })
  db.create_function('DATEDIFF', (part: SqlValue, start: SqlValue, end: SqlValue) => {
    if (part === null || start === null || end === null) return null
    const a = isoDate(start)!, b = isoDate(end)!
    const unit = datePart(part)
    if (unit === 'year') return b.getUTCFullYear() - a.getUTCFullYear()
    if (unit === 'month') return (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth()
    return Math.round((b.getTime() - a.getTime()) / 86400000)
  })
}
