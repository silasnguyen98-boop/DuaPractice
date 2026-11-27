const levels = ['Cơ bản', 'Trung bình', 'Nâng cao']
const icons = ['brain', 'briefcase', 'chart', 'compass', 'database', 'fingerprint', 'sparkles', 'table']
const text = value => typeof value === 'string' && value.trim().length > 0
const normalizePrompt = prompt => prompt.trim().normalize().toLowerCase().replace(/\s+/g, ' ')
const validScalar = value => text(value) || Number.isFinite(value)
const validTable = value => value && (value.title == null || text(value.title)) &&
  Array.isArray(value.columns) && value.columns.length >= 1 && value.columns.every(text) &&
  Array.isArray(value.rows) && value.rows.length >= 1 && value.rows.every(row =>
    Array.isArray(row) && row.length === value.columns.length && row.every(validScalar))
const validContext = value => {
  if (value == null) return true
  if (value.type === 'code') return text(value.text) && value.text.length <= 1800 &&
    (value.tables == null || Array.isArray(value.tables) && value.tables.every(validTable))
  if (value.type === 'chart') return text(value.title) && Array.isArray(value.points) && value.points.length >= 2 &&
    value.points.every(point => point && text(point.label) && Number.isFinite(point.value) && point.value >= 0)
  return value.type === 'table' && validTable(value)
}

function validate(quiz) {
  if (!quiz || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(quiz.id ?? '') || ['da-fit', 'personality'].includes(quiz.id) ||
    ![quiz.title, quiz.category, quiz.description].every(text) || !levels.includes(quiz.level) || !icons.includes(quiz.icon) ||
    !Number.isSafeInteger(quiz.version) || quiz.version < 1 || !Number.isSafeInteger(quiz.position) || quiz.position < 0) {
    throw new Error(`Thông tin bộ quiz không hợp lệ: ${quiz?.id ?? 'thiếu mã'}`)
  }
  if (!Array.isArray(quiz.questions) || quiz.questions.length !== 10) throw new Error(`${quiz.id} cần đúng 10 câu.`)
  const prompts = new Set()
  for (const [index, item] of quiz.questions.entries()) {
    if (!item || !text(item.prompt) || !text(item.explanation) || !Array.isArray(item.options) || item.options.length !== 4 ||
      !item.options.every(text) || new Set(item.options.map(option => option.trim().normalize())).size !== 4 ||
      !Number.isInteger(item.correct) || item.correct < 0 || item.correct > 3 || !validContext(item.context) ||
      prompts.has(normalizePrompt(item.prompt))) throw new Error(`${quiz.id}: câu ${index + 1} không hợp lệ hoặc trùng lời câu hỏi.`)
    prompts.add(normalizePrompt(item.prompt))
  }
}

function sameEdition(first, second) {
  if (!first || !second) return false
  const fields = ['id', 'version', 'position', 'title', 'level', 'category', 'icon', 'description']
  if (!fields.every(field => first[field] === second[field])) return false
  const content = quiz => quiz.questions.map(({ prompt, explanation, context, correct, options }) =>
    [prompt, explanation, context, correct, options])
  return JSON.stringify(content(first)) === JSON.stringify(content(second))
}

export function createQuizBank(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS quiz_bank_sets (
    id TEXT PRIMARY KEY, position INTEGER NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL,
    icon TEXT NOT NULL, description TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS quiz_bank_versions (
    quiz_id TEXT NOT NULL REFERENCES quiz_bank_sets(id) ON DELETE RESTRICT,
    version INTEGER NOT NULL CHECK(version > 0), level TEXT NOT NULL CHECK(level IN ('Cơ bản','Trung bình','Nâng cao')),
    PRIMARY KEY(quiz_id, version)
  );
  CREATE TABLE IF NOT EXISTS quiz_bank_questions (
    quiz_id TEXT NOT NULL, version INTEGER NOT NULL, position INTEGER NOT NULL CHECK(position BETWEEN 0 AND 9),
    prompt TEXT NOT NULL, explanation TEXT NOT NULL, context TEXT CHECK(context IS NULL OR json_valid(context)),
    correct INTEGER NOT NULL CHECK(correct BETWEEN 0 AND 3),
    PRIMARY KEY(quiz_id, version, position),
    FOREIGN KEY(quiz_id, version) REFERENCES quiz_bank_versions(quiz_id, version) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS quiz_bank_options (
    quiz_id TEXT NOT NULL, version INTEGER NOT NULL, question_position INTEGER NOT NULL,
    position INTEGER NOT NULL CHECK(position BETWEEN 0 AND 3), text TEXT NOT NULL,
    PRIMARY KEY(quiz_id, version, question_position, position),
    FOREIGN KEY(quiz_id, version, question_position) REFERENCES quiz_bank_questions(quiz_id, version, position) ON DELETE CASCADE
  );`)
  const metadata = `SELECT s.*, v.version, v.level FROM quiz_bank_sets s
    JOIN quiz_bank_versions v ON v.quiz_id=s.id
    AND v.version=(SELECT MAX(version) FROM quiz_bank_versions WHERE quiz_id=s.id)`
  const list = db.prepare(metadata + ' ORDER BY s.position,s.id')
  const info = db.prepare(metadata + ' WHERE s.id=?')
  const revision = db.prepare('SELECT level FROM quiz_bank_versions WHERE quiz_id=? AND version=?')
  const questions = db.prepare('SELECT position,prompt,explanation,context,correct FROM quiz_bank_questions WHERE quiz_id=? AND version=? ORDER BY position')
  const options = db.prepare('SELECT question_position,text FROM quiz_bank_options WHERE quiz_id=? AND version=? ORDER BY question_position,position')
  const putSet = db.prepare(`INSERT INTO quiz_bank_sets (id,position,title,category,icon,description) VALUES (?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET position=excluded.position,title=excluded.title,category=excluded.category,
    icon=excluded.icon,description=excluded.description`)
  const putVersion = db.prepare('INSERT INTO quiz_bank_versions VALUES (?,?,?)')
  const putQuestion = db.prepare('INSERT INTO quiz_bank_questions VALUES (?,?,?,?,?,?,?)')
  const putOption = db.prepare('INSERT INTO quiz_bank_options VALUES (?,?,?,?,?)')

  function get(id, requestedVersion) {
    const set = info.get(id)
    if (!set) return null
    const version = requestedVersion ?? set.version
    const items = questions.all(id, version).map(({ prompt, explanation, context, correct }) => ({
      prompt, explanation, ...(context && { context: JSON.parse(context) }), correct, options: [],
    }))
    if (items.length !== 10) return null
    for (const option of options.all(id, version)) items[option.question_position].options.push(option.text)
    return { ...set, version, level: revision.get(id, version).level, mode: 'knowledge', questions: items }
  }

  function publish(batch, { seed = false, replaceStock = new Map() } = {}) {
    if (!Array.isArray(batch) || !batch.length || new Set(batch.map(quiz => quiz?.id)).size !== batch.length) {
      throw new Error('Cần danh sách bộ quiz có mã duy nhất.')
    }
    for (const quiz of batch) validate(quiz)
    db.exec('BEGIN IMMEDIATE')
    let count = 0
    try {
      for (const quiz of batch) {
        const { id, position, title, category, level, icon, description, version } = quiz
        const current = info.get(id)
        if (seed && current) {
          const previous = replaceStock.get(id)
          if (current.version !== previous?.version || !sameEdition(get(id, current.version), previous)) continue
        }
        if (current && version <= current.version) throw new Error(`${id}: phiên bản mới phải lớn hơn ${current.version}.`)
        putSet.run(id, position, title, category, icon, description)
        putVersion.run(id, version, level)
        quiz.questions.forEach((item, i) => {
          putQuestion.run(id, version, i, item.prompt, item.explanation, item.context == null ? null : JSON.stringify(item.context), item.correct)
          item.options.forEach((option, j) => putOption.run(id, version, i, j, option))
        })
        count++
      }
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
    return count
  }
  const asQuiz = set => set && { ...set, mode: 'knowledge', questionCount: 10 }
  return { list: () => list.all().map(asQuiz), info: id => asQuiz(info.get(id)), get, publish }
}
