import { DatabaseSync } from 'node:sqlite'
import { existsSync, readFileSync } from 'node:fs'
import { createQuizBank } from './quiz-bank.mjs'

const [command, database, input] = process.argv.slice(2)
if (!['export', 'import'].includes(command) || !database || !input) {
  throw new Error('Dùng node server/quiz-bank-cli.mjs export <tệp SQLite> <mã quiz> hoặc import <tệp SQLite> <tệp JSON>')
}
if (!existsSync(database)) throw new Error('Không tìm thấy tệp SQLite của auth service.')
const db = new DatabaseSync(database)
try {
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000')
  const bank = createQuizBank(db)
  if (command === 'export') {
    const quiz = bank.get(input)
    if (!quiz) throw new Error('Không tìm thấy bộ quiz.')
    console.log(JSON.stringify(quiz, null, 2))
  } else {
    const source = JSON.parse(readFileSync(input, 'utf8'))
    const count = bank.publish(Array.isArray(source) ? source : [source])
    console.log(`Đã cập nhật ${count} bộ quiz.`)
  }
} finally {
  db.close()
}
