import {CAFE_TEACHER_RESULT_MS} from '../shared/pet-cafe.mjs'
import {generatedCafeTeacherQuestions} from './cafe-teacher-questions.mjs'
import {cafeTeacherBankRevision, cafeTeacherDurations, cafeTeacherRounds} from './cafe-teacher-catalog.mjs'
import {creditGardenCoins} from './garden.mjs'
import {duaMinor, formatDua} from '../src/duaCurrency.mjs'

export {cafeTeacherRounds}

const correctReward = duaMinor(10000)
const fastestReward = duaMinor(25000)
const legacyLevels = {easy: 1, medium: 2, hard: 3}
const compatibilityDifficulty = level => level === 1 ? 'easy' : level <= 3 ? 'medium' : 'hard'
const resultDuration = Object.values(CAFE_TEACHER_RESULT_MS).reduce((total, duration) => total + duration, 0)

const lessons = [
  ['select', '1 · SELECT', 'Chọn đúng cột cần xem', 'Câu lệnh nào chỉ lấy cột name từ bảng students?', ['SELECT * FROM students', 'SELECT name FROM students', 'SELECT students FROM name', 'SELECT name WHERE students'], 1, 'SELECT chỉ định cột cần lấy, còn FROM chỉ định bảng chứa cột đó.'],
  ['where', '2 · WHERE', 'Lọc dòng theo điều kiện', 'Viết điều kiện nào để giữ các đơn có amount từ 100 trở lên?', ['WHERE amount > 100', 'WHERE amount = 100', 'WHERE amount >= 100', 'WHERE amount <= 100'], 2, 'Dấu >= giữ cả đơn có amount đúng bằng 100 và các đơn lớn hơn 100.'],
  ['sort', '3 · ORDER BY', 'Sắp xếp kết quả', 'Cần sắp xếp điểm cao nhất trước. Chọn mệnh đề đúng.', ['ORDER BY score DESC', 'ORDER BY score ASC', 'GROUP BY score DESC', 'ORDER score BY DESC'], 0, 'DESC sắp theo thứ tự giảm dần. ASC sắp theo chiều ngược lại.'],
  ['count', '4 · COUNT', 'Đếm số dòng trong bảng', 'Hàm nào đếm tất cả dòng, kể cả dòng có email là NULL?', ['COUNT(email)', 'SUM(email)', 'COUNT(DISTINCT email)', 'COUNT(*)'], 3, 'COUNT(*) đếm dòng. COUNT(email) chỉ đếm dòng có giá trị email khác NULL.'],
].map(([id, title, topic, text, choices, answer, explanation]) => ({id, title, topic, text, choices, answer, explanation}))

const originalRounds = [
  ['Chọn điều kiện tìm những dòng chưa có ngày giao hàng.', ['WHERE shipped_at = NULL', 'WHERE shipped_at IS NULL', "WHERE shipped_at = ''", 'WHERE shipped_at <> NULL'], 1, 'Dùng IS NULL để kiểm tra giá trị thiếu. So sánh với NULL bằng dấu = không cho kết quả TRUE.'],
  ['Hàm nào tính điểm trung bình của cột score?', ['SUM(score)', 'COUNT(score)', 'AVG(score)', 'MAX(score)'], 2, 'AVG tính trung bình của các giá trị khác NULL trong cột.'],
  ['Muốn biết số đơn ở từng trạng thái, cần nhóm theo cột nào?', ['status', 'order_id', 'created_at', 'amount'], 0, 'GROUP BY status gom các đơn cùng trạng thái để COUNT(*) đếm từng nhóm.'],
  ['Mệnh đề nào lọc các nhóm có COUNT(*) lớn hơn 5?', ['WHERE COUNT(*) > 5', 'ORDER BY COUNT(*) > 5', 'GROUP BY COUNT(*) > 5', 'HAVING COUNT(*) > 5'], 3, 'HAVING lọc sau bước gom nhóm nên có thể sử dụng kết quả của COUNT(*).'],
  ['Muốn giữ mọi khách hàng, kể cả khách chưa có đơn, nên chọn JOIN nào khi customers nằm bên trái?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'RIGHT JOIN'], 1, 'LEFT JOIN giữ mọi dòng của bảng bên trái. Khách chưa có đơn nhận NULL ở các cột của bảng đơn hàng.'],
  ['Từ khóa nào giúp lấy danh sách city với mỗi giá trị chỉ xuất hiện một lần?', ['AS', 'DESC', 'DISTINCT', 'HAVING'], 2, 'SELECT DISTINCT city loại các giá trị city trùng trong tập kết quả.'],
  ['Điều kiện nào tìm các tên bắt đầu bằng chữ A?', ["WHERE name LIKE 'A%'", "WHERE name LIKE '%A'", "WHERE name = 'A%'", "WHERE name LIKE '_A'"], 0, 'Trong LIKE, % đại diện cho một chuỗi ký tự bất kỳ, kể cả chuỗi rỗng.'],
  ['Câu lệnh nào cộng tổng amount của các đơn?', ['SELECT AVG(amount) FROM orders', 'SELECT MAX(amount) FROM orders', 'SELECT COUNT(amount) FROM orders', 'SELECT SUM(amount) FROM orders'], 3, 'SUM cộng các giá trị số khác NULL của cột amount.'],
  ['Điều kiện score BETWEEN 7 AND 9 có giữ điểm 7 và 9 không?', ['Chỉ giữ 7', 'Giữ cả 7 và 9', 'Chỉ giữ 9', 'Bỏ cả hai'], 1, 'BETWEEN gồm cả hai đầu mút, tương đương score >= 7 AND score <= 9.'],
  ['Từ khóa nào đặt tên total cho cột kết quả SUM(amount)?', ['ON', 'FROM', 'AS', 'IN'], 2, 'Viết SUM(amount) AS total để đặt bí danh cho cột kết quả.'],
  ['Trong SQL, toán tử nào yêu cầu cả hai điều kiện đều đúng?', ['AND', 'OR', 'IN', 'LIKE'], 0, 'AND chỉ cho kết quả đúng khi cả hai điều kiện đều đúng.'],
  ['UNION ALL khác UNION ở điểm nào?', ['Chỉ giữ dòng giống nhau', 'Chỉ lấy cột đầu tiên', 'Tự sắp xếp kết quả', 'Giữ cả các dòng trùng'], 3, 'UNION ALL ghép hai tập kết quả và giữ cả dòng trùng. UNION loại dòng trùng.'],
].map(([text, choices, answer, explanation]) => ({text, choices, answer, explanation}))

const previousCafeTeacherRounds = [
  ...originalRounds.map(question => ({...question, difficulty: 'easy'})),
  ...generatedCafeTeacherQuestions,
]
const visibleQuestion = ({text, choices}) => ({text, choices})
const note = ({answer, explanation}) => ({answer, explanation})

export function createCafeTeacher(db, {now, fail, broadcast}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS cafe_teacher_rounds (
      id INTEGER PRIMARY KEY, question INTEGER NOT NULL, closes_at INTEGER NOT NULL,
      settled_at INTEGER, winner_name TEXT, correct_count INTEGER
    );
    CREATE TABLE IF NOT EXISTS cafe_teacher_answers (
      round_id INTEGER NOT NULL REFERENCES cafe_teacher_rounds(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL, choice INTEGER NOT NULL, reward INTEGER,
      PRIMARY KEY (round_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS cafe_teacher_lessons (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson TEXT NOT NULL, choice INTEGER NOT NULL, reward INTEGER NOT NULL,
      PRIMARY KEY (user_id, lesson)
    );
  `)

  const latest = db.prepare('SELECT * FROM cafe_teacher_rounds ORDER BY id DESC LIMIT 1')
  const ownAnswer = db.prepare('SELECT choice, reward FROM cafe_teacher_answers WHERE round_id = ? AND user_id = ?')
  const answerCount = db.prepare('SELECT COUNT(*) AS total FROM cafe_teacher_answers WHERE round_id = ?')
  const ownLesson = db.prepare('SELECT choice, reward FROM cafe_teacher_lessons WHERE user_id = ? AND lesson = ?')
  const wallet = db.prepare('SELECT state FROM gardens WHERE user_id = ?')

  function transaction(run) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const value = run()
      db.exec('COMMIT')
      return value
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  transaction(() => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS cafe_teacher_questions (
        id INTEGER PRIMARY KEY,
        text TEXT NOT NULL CHECK (length(trim(text)) > 0),
        choices TEXT NOT NULL CHECK (json_valid(choices) AND json_type(choices) = 'array' AND json_array_length(choices) = 4),
        answer INTEGER NOT NULL CHECK (typeof(answer) = 'integer' AND answer BETWEEN 0 AND 3),
        explanation TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS cafe_teacher_bank_revision (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        revision TEXT NOT NULL
      );
    `)
    if (!db.prepare('PRAGMA table_info(cafe_teacher_rounds)').all().some(column => column.name === 'question_snapshot')) {
      db.exec('ALTER TABLE cafe_teacher_rounds ADD COLUMN question_snapshot TEXT')
    }
    const current = latest.get()
    if (current && current.question_snapshot === null) {
      // Snapshot the old question before replacing the bank so an open round stays payable.
      const question = previousCafeTeacherRounds[current.question]
      const stored = db.prepare('SELECT text, choices, answer, explanation FROM cafe_teacher_questions WHERE id = ?').get(current.question)
      const snapshot = stored ? {...stored, choices: JSON.parse(stored.choices)} : question
      if (!snapshot) throw new Error('Cannot recover the open Café question')
      db.prepare('UPDATE cafe_teacher_rounds SET question_snapshot = ? WHERE id = ?')
        .run(JSON.stringify(snapshot), current.id)
    }

    const revision = db.prepare('SELECT revision FROM cafe_teacher_bank_revision WHERE id = 1').get()
    if (revision?.revision === cafeTeacherBankRevision) return

    const columns = new Set(db.prepare('PRAGMA table_info(cafe_teacher_questions)').all().map(column => column.name))
    if (!columns.has('difficulty')) db.exec("ALTER TABLE cafe_teacher_questions ADD COLUMN difficulty TEXT NOT NULL DEFAULT 'easy'")
    if (!columns.has('level')) db.exec('ALTER TABLE cafe_teacher_questions ADD COLUMN level INTEGER CHECK (level BETWEEN 1 AND 5)')
    if (!columns.has('pillar')) db.exec('ALTER TABLE cafe_teacher_questions ADD COLUMN pillar INTEGER CHECK (pillar BETWEEN 1 AND 12)')
    if (!columns.has('type')) db.exec('ALTER TABLE cafe_teacher_questions ADD COLUMN type TEXT')
    db.exec('DELETE FROM cafe_teacher_questions')
    const insert = db.prepare(`
      INSERT INTO cafe_teacher_questions (id, text, choices, answer, explanation, difficulty, level, pillar, type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const [id, {text, choices, answer, explanation, level, pillar, type}] of cafeTeacherRounds.entries()) {
      insert.run(id, text, JSON.stringify(choices), answer, explanation, compatibilityDifficulty(level), level, pillar, type)
    }
    db.prepare(`
      INSERT INTO cafe_teacher_bank_revision (id, revision) VALUES (1, ?)
      ON CONFLICT (id) DO UPDATE SET revision = excluded.revision
    `).run(cafeTeacherBankRevision)
  })

  const firstQuestion = db.prepare('SELECT * FROM cafe_teacher_questions ORDER BY id LIMIT 1')
  const nextQuestion = db.prepare('SELECT * FROM cafe_teacher_questions WHERE id > ? ORDER BY id LIMIT 1')
  const insertRound = db.prepare('INSERT INTO cafe_teacher_rounds (question, closes_at, question_snapshot) VALUES (?, ?, ?)')

  function credit(userId, key, amount, at) {
    creditGardenCoins(db, userId, {
      event: `arena:cafe-teacher:${key}`,
      amount,
      label: `Cô Dứa · +${formatDua(amount)} DUA`,
    }, at)
  }

  function balance(userId) {
    const state = wallet.get(userId)?.state
    if (!state) return null
    const {coins, version} = JSON.parse(state)
    return {coins, version}
  }

  function settle(at) {
    const pending = latest.get()
    if (!pending || pending.settled_at !== null || pending.closes_at > at) return
    const settled = transaction(() => {
      const round = latest.get()
      if (round.id !== pending.id || round.settled_at !== null) return false
      const answers = db.prepare('SELECT * FROM cafe_teacher_answers WHERE round_id = ? ORDER BY rowid').all(round.id)
      const correct = JSON.parse(round.question_snapshot).answer
      let winner = null, count = 0
      for (const entry of answers) {
        let reward = 0
        if (entry.choice === correct) {
          reward = count === 0 ? fastestReward : correctReward
          if (count === 0) winner = entry.name
          count++
          credit(entry.user_id, `round:${round.id}`, reward, at)
        }
        db.prepare('UPDATE cafe_teacher_answers SET reward = ? WHERE round_id = ? AND user_id = ?')
          .run(reward, round.id, entry.user_id)
      }
      db.prepare('UPDATE cafe_teacher_rounds SET settled_at = ?, winner_name = ?, correct_count = ? WHERE id = ?')
        .run(at, winner, count, round.id)
      return true
    })
    if (settled) broadcast()
  }

  function snapshot(user) {
    const round = latest.get()
    if (!round) return {serverNow: now(), round: null}
    const question = JSON.parse(round.question_snapshot)
    const answer = ownAnswer.get(round.id, user.id)
    const result = round.settled_at === null ? null : {
      ...note(question), winnerName: round.winner_name, correctCount: round.correct_count,
      participantCount: answerCount.get(round.id).total,
    }
    return {serverNow: now(), round: {
      id: round.id, closesAt: round.closes_at, nextAt: (round.settled_at ?? round.closes_at) + resultDuration,
      ...visibleQuestion(question), difficulty: question.difficulty ?? 'easy',
      level: question.level,
      choice: answer?.choice ?? null, reward: answer?.reward ?? null,
      result,
    }, wallet: answer?.reward ? balance(user.id) : null}
  }

  return {
    advance(hasPlayers) {
      const at = now()
      settle(at)
      if (!hasPlayers) return
      const current = latest.get()
      if (current && (current.settled_at === null || current.settled_at + resultDuration > at)) return
      const opened = transaction(() => {
        const round = latest.get()
        if (round && (round.settled_at === null || round.settled_at + resultDuration > at)) return false
        const entry = (round && nextQuestion.get(round.question)) || firstQuestion.get()
        if (!entry) return false
        const {id, text, choices, answer, explanation, difficulty, level, pillar, type} = entry
        const duration = cafeTeacherDurations[level ?? legacyLevels[difficulty]]
        insertRound.run(id, at + duration, JSON.stringify({text, choices: JSON.parse(choices), answer, explanation, difficulty, level, pillar, type}))
        return true
      })
      if (opened) broadcast()
    },
    snapshot,
    play(user, body, recordAnswer) {
      const at = now()
      settle(at)
      if (body?.action !== 'answer' || !Number.isInteger(body.choice) || body.choice < 0 || body.choice > 3 || !Number.isSafeInteger(body.roundId)) {
        fail(400, 'Chọn một trong bốn đáp án nhé.')
      }
      transaction(() => {
        const round = latest.get()
        if (!round || round.id !== body.roundId) fail(409, 'Câu hỏi này đã đổi. Bạn thử câu mới nhé.')
        if (ownAnswer.get(round.id, user.id)) return
        if (round.settled_at !== null || round.closes_at <= at) fail(409, 'Đã hết giờ trả lời.')
        db.prepare('INSERT INTO cafe_teacher_answers (round_id, user_id, name, choice) VALUES (?, ?, ?, ?)')
          .run(round.id, user.id, user.name, body.choice)
        if (recordAnswer) {
          const {choices} = JSON.parse(round.question_snapshot)
          recordAnswer(body.choice, choices[body.choice], at)
        }
      })
      return snapshot(user)
    },
    lessons(user) {
      return {lessons: lessons.map(({id, title, topic}) => ({id, title, topic, completed: !!ownLesson.get(user.id, id)}))}
    },
    study(user, body) {
      const question = lessons.find(item => item.id === body?.lesson)
      if (!question) fail(404, 'Không tìm thấy câu hỏi này.')
      if (body.action === 'answer') {
        if (!Number.isInteger(body.choice) || body.choice < 0 || body.choice > 3) fail(400, 'Chọn một đáp án nhé.')
        transaction(() => {
          if (ownLesson.get(user.id, question.id)) return
          const reward = body.choice === question.answer ? correctReward : 0
          db.prepare('INSERT INTO cafe_teacher_lessons VALUES (?, ?, ?, ?)').run(user.id, question.id, body.choice, reward)
          if (reward) credit(user.id, `lesson:${question.id}`, reward, now())
        })
      } else if (body.action !== 'open') {
        fail(400, 'Thao tác học SQL không hợp lệ.')
      }
      const answer = ownLesson.get(user.id, question.id)
      return {id: question.id, title: question.title, ...visibleQuestion(question),
        result: answer ? {...answer, ...note(question)} : null,
        wallet: answer?.reward ? balance(user.id) : null}
    },
  }
}
