import {readFileSync, writeFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'

const [databaseFile, catalogFile, backupFile] = process.argv.slice(2)
if (!databaseFile || !catalogFile || process.argv.length > 5) {
  throw new Error('Usage: node replace-cafe-question-bank.mjs DATABASE CATALOG_JSON [BACKUP_JSON]')
}

const difficulties = new Set(['easy', 'medium', 'hard'])
const normalize = value => value.normalize('NFKC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('vi')
const hasText = value => typeof value === 'string' && value.trim().length > 0
const questions = JSON.parse(readFileSync(catalogFile, 'utf8'))
if (!Array.isArray(questions) || questions.length !== 1000) throw new Error('Expected exactly 1,000 questions.')

const prompts = new Set()
const objectives = new Set()
const counts = {easy: 0, medium: 0, hard: 0}
for (const [index, question] of questions.entries()) {
  const {text, choices, answer, explanation, difficulty, objective} = question ?? {}
  if (![text, explanation, objective].every(hasText) ||
      !Array.isArray(choices) || choices.length !== 4 || !choices.every(hasText) ||
      new Set(choices.map(normalize)).size !== 4 ||
      !Number.isInteger(answer) || answer < 0 || answer >= choices.length || !difficulties.has(difficulty)) {
    throw new Error(`Invalid question at row ${index + 1}.`)
  }
  const prompt = normalize(text)
  const objectiveKey = normalize(objective)
  if (prompts.has(prompt) || objectives.has(objectiveKey)) {
    throw new Error(`Duplicate prompt or reasoning objective at row ${index + 1}.`)
  }
  prompts.add(prompt)
  objectives.add(objectiveKey)
  counts[difficulty]++
}
if (Object.values(counts).some(count => count === 0)) throw new Error('The catalog must contain all three difficulties.')

const db = new DatabaseSync(databaseFile, {readOnly: !backupFile, allowExtension: false})
try {
  db.exec('PRAGMA busy_timeout = 5000')
  db.exec(backupFile ? 'BEGIN IMMEDIATE' : 'BEGIN')
  try {
    const rows = db.prepare('SELECT id, text, choices, answer, explanation, difficulty FROM cafe_teacher_questions ORDER BY id').all()
    if (rows.length !== questions.length) throw new Error('The existing bank must have exactly 1,000 question slots.')
    if (backupFile) {
      writeFileSync(backupFile, JSON.stringify(rows, null, 2) + '\n', {flag: 'wx', mode: 0o600})
      const update = db.prepare('UPDATE cafe_teacher_questions SET text = ?, choices = ?, answer = ?, explanation = ?, difficulty = ? WHERE id = ?')
      for (const [index, {text, choices, answer, explanation, difficulty}] of questions.entries()) {
        const result = update.run(text, JSON.stringify(choices), answer, explanation, difficulty, rows[index].id)
        if (result.changes !== 1) throw new Error(`Could not update slot ${rows[index].id}.`)
      }
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  console.log(JSON.stringify({updated: Boolean(backupFile), questions: questions.length, difficulties: counts}))
} finally {
  db.close()
}
