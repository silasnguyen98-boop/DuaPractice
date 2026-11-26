import {getBankingCourse} from './sqlBankingCourses'
import { normalizePracticeSql, registerPracticeFunctions } from './sqlCompatibility'
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { type SqlLesson, type SqlTable } from './sqlLessons'
import { getSqlFixtures } from './sqlDatasets'

export type SqlResult = { columns: string[]; values: (string | number | null)[][] }
let runtime: Promise<SqlJsStatic> | undefined
function getRuntime() {
  runtime ??= initSqlJs({ locateFile: () => wasmUrl }).catch((error: unknown) => { runtime = undefined; throw error })
  return runtime
}
function createDatabase(SQL: SqlJsStatic, tables: SqlTable[]) {
  const db = new SQL.Database()
  registerPracticeFunctions(db)
  for (const table of tables) db.run(`CREATE TABLE "${table.name}" (${table.columns.map((column, index) => {
    const samples = table.rows.map(row => row[index]).filter(value => value !== null)
    return `"${column}" ${samples.length && samples.every(value => typeof value === 'number') ? 'REAL' : 'TEXT'}`
  }).join(',')})`)
  for (const table of tables) for (const row of table.rows) db.run(`INSERT INTO ${table.name} VALUES (${table.columns.map(() => '?').join(',')})`, row)
  db.run('PRAGMA query_only = ON')
  return db
}
export function queryDatabase(db: Database, code: string): SqlResult {
  code = normalizePracticeSql(code)
  let count = 0
  for (const statement of db.iterateStatements(code)) { void statement; count++ }
  if (count !== 1) throw new Error('Viết đúng một truy vấn trả kết quả cho mỗi bài.')
  const statement = db.prepare(code)
  try {
    const columns = statement.getColumnNames()
    if (!columns.length) throw new Error('Bài này cần một truy vấn SELECT trả về bảng kết quả.')
    const values: SqlResult['values'] = []
    while (statement.step()) values.push(statement.get() as SqlResult['values'][number])
    return { columns, values }
  } finally { statement.free() }
}
function sameResult(actual: SqlResult, expected: SqlResult, ordered: boolean) {
  const rows = (result: SqlResult) => ordered ? result.values : result.values.map((row) => JSON.stringify(row)).sort()
  return JSON.stringify(actual.columns) === JSON.stringify(expected.columns) && JSON.stringify(rows(actual)) === JSON.stringify(rows(expected))
}
export async function executeSql(code: string, lesson: SqlLesson, check: boolean): Promise<{ result: SqlResult; tests: { label: string; passed: boolean; error?: string }[] | null; plans?: string[]; messages?: string[] }> {
  if (lesson.engine === 'sqlserver') return executeSqlServerExample(code, lesson.id, check,getBankingCourse(lesson.datasetId)?.id??(lesson.datasetId==='credit'?'sql-credit':lesson.datasetId==='retail-banking'?'sql-retail-banking':lesson.datasetId==='product'?'sql-product':lesson.datasetId==='marketing'?'sql-marketing':'sql-advanced'))
  const sqlFixtures = getSqlFixtures(lesson)
  const SQL = await getRuntime()
  const db = createDatabase(SQL, sqlFixtures[0].tables)
  let result: SqlResult
  try { result = queryDatabase(db, code) } finally { db.close() }
  const tests = check ? sqlFixtures.map((fixture,fixtureIndex) => {
    const actualDb = createDatabase(SQL, fixture.tables)
    const expectedDb = createDatabase(SQL, fixture.tables)
    try {
      const actual = queryDatabase(actualDb, code)
      const expected = lesson.expectedResults?.[fixtureIndex] ?? queryDatabase(expectedDb, lesson.answer)
      const passed=sameResult(actual,expected,Boolean(lesson.ordered))
      const feedback=passed?undefined:JSON.stringify(actual.columns)!==JSON.stringify(expected.columns)?`Cần các cột theo thứ tự: ${expected.columns.join(', ')}. Bạn đang trả về: ${actual.columns.join(', ')}.`:actual.values.length!==expected.values.length?`Kết quả cần ${expected.values.length} dòng trên bộ dữ liệu này; truy vấn của bạn trả ${actual.values.length} dòng. Kiểm tra điều kiện lọc và cách nối hoặc nhóm dữ liệu.`:lesson.ordered?'Số cột và số dòng đã khớp. Kiểm tra giá trị và thứ tự sắp xếp theo đề.':'Số cột và số dòng đã khớp, nhưng dữ liệu bên trong chưa đúng. Kiểm tra điều kiện lọc và phép tính.'
      return {label:fixture.label,passed,...(feedback?{error:feedback}:{})}
    } catch (error) {
      return { label: fixture.label, passed: false, error: error instanceof Error ? error.message : String(error) }
    } finally { actualDb.close(); expectedDb.close() }
  }) : null
  return { result, tests }
}

export async function executeSqlExample(code: string, tables: SqlTable[]): Promise<SqlResult[]> {
  const SQL = await getRuntime()
  const db = createDatabase(SQL, tables)
  try {
    const results: SqlResult[] = []
    for (const statement of db.iterateStatements(code)) {
      const columns = statement.getColumnNames()
      if (!columns.length) throw new Error('Ô chạy thử dùng để đọc dữ liệu. Hãy viết truy vấn SELECT.')
      const values: SqlResult['values'] = []
      while (statement.step()) values.push(statement.get() as SqlResult['values'][number])
      results.push({ columns, values })
    }
    if (!results.length) throw new Error('Nhập code SQL trước khi chạy thử.')
    return results
  } finally { db.close() }
}

export async function executeSqlServerExample(code: string, lessonId: string, check = false,course='sql-advanced'): Promise<{ result: SqlResult; tests: { label: string; passed: boolean; error?: string }[] | null; plans?: string[]; messages?: string[] }> {
  const response = await fetch(`/api/practice/${course}/execute`, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lessonId, code, check }) })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'SQL Server lab tạm thời gián đoạn.')
  return data
}
