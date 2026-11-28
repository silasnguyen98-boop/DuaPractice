import { randomInt } from 'node:crypto'
import { fitFeedback } from '../shared/quiz-fit-feedback.mjs'
import { grantPersonalityMascot, personalityMascotRequest } from './blind-box.mjs'
import { duaScale, formatDua } from '../src/duaCurrency.mjs'
import { creditGardenCoins } from './garden.mjs'
import { createDailyMissionActivity } from './daily-mission-activity.mjs'
import { assessments } from './quiz-catalog.mjs'
import { createQuizBank } from './quiz-bank.mjs'
import { legacyKnowledge } from './quiz-knowledge-legacy.mjs'
import { newKnowledge, stockQuizVersions } from './quiz-knowledge-seed.mjs'
import { gradePersonality, personalityBox, presentPersonalityResult } from './quiz-personality.mjs'

const passPercent = 50
const baseGift = { min: 5000, max: 20000 }
const levelMultipliers = { 'Cơ bản': 1, 'Trung bình': 2, 'Nâng cao': 3 }
const levelRank = { 'Cơ bản': 0, 'Trung bình': 1, 'Nâng cao': 2 }
const publicQuiz = ({ questions, version: _version, position: _position, ...quiz }) => ({
  ...quiz,
  questionCount: questions?.length ?? quiz.questionCount,
})

const quizWithQuestions = quiz => ({
  ...publicQuiz(quiz),
  questions: quiz.questions.map(({ prompt, options, context }) => ({ prompt, options, ...(context && { context }) })),
})

const validAnswers = (quiz, answers) => Array.isArray(answers) && answers.length <= quiz.questions.length &&
  answers.every((answer, index) => Number.isInteger(answer) && answer >= 0 && answer < quiz.questions[index].options.length)

const fail = (status, message) => { throw Object.assign(new Error(message), { status }) }
const percentage = (score, total) => Math.round(score * 100 / total)
function presentResult({ giftRange: _giftRange, ...result }) {
  if (result.mode === 'personality') return presentPersonalityResult(result)
  if (result.mode === 'fit') return { ...result, advice: fitFeedback(result.percent) }
  return result
}

function grade(quiz, answers) {
  if (quiz.mode === 'personality') return gradePersonality(answers)
  if (quiz.mode === 'fit') {
    const score = quiz.questions.reduce((sum, question, index) => {
      const max = question.options.length - 1
      return sum + (question.reverse ? max - answers[index] : answers[index])
    }, 0)
    const maxScore = quiz.questions.reduce((sum, question) => sum + question.options.length - 1, 0)
    const percent = percentage(score, maxScore)
    return { mode: quiz.mode, percent, questionCount: quiz.questions.length, passed: true }
  }
  const feedback = quiz.questions.map(({ prompt, options, correct, explanation, context }, index) => ({
    prompt,
    ...(context && { context }),
    selected: options[answers[index]],
    answer: options[correct],
    explanation,
    correct: answers[index] === correct,
  }))
  const correct = feedback.filter(item => item.correct).length
  return {
    mode: quiz.mode, correct, total: feedback.length,
    percent: percentage(correct, feedback.length), passed: correct * 100 >= feedback.length * passPercent,
    passPercent, feedback,
  }
}

export function createQuiz(db) {
  const dailyActivity = createDailyMissionActivity(db)
  const bank = createQuizBank(db)
  const seeds = [...legacyKnowledge.map((quiz, index) => ({ ...quiz, position: index })), ...newKnowledge]
  const installed = new Map(bank.list().map(({ id, version }) => [id, version]))
  const pending = seeds.filter(({ id }) => !installed.has(id) || installed.get(id) === stockQuizVersions.get(id)?.version)
  if (pending.length) bank.publish(pending, { seed: true, replaceStock: stockQuizVersions })
  db.exec(`CREATE TABLE IF NOT EXISTS quiz_progress (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_id TEXT NOT NULL,
    result TEXT NOT NULL,
    best_score INTEGER,
    earned INTEGER NOT NULL,
    personality_box_code TEXT,
    PRIMARY KEY(user_id, quiz_id)
  );
  CREATE TABLE IF NOT EXISTS quiz_enrollments (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_id TEXT NOT NULL,
    draft TEXT NOT NULL DEFAULT '[]',
    revision INTEGER NOT NULL DEFAULT 0,
    quiz_version INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY(user_id, quiz_id)
  );
  CREATE TABLE IF NOT EXISTS quiz_coin_boxes (
    user_id TEXT NOT NULL,
    quiz_id TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK (amount > 0),
    opened_at INTEGER,
    PRIMARY KEY(user_id, quiz_id),
    FOREIGN KEY(user_id, quiz_id) REFERENCES quiz_progress(user_id, quiz_id) ON DELETE CASCADE
  );
  CREATE INDEX IF NOT EXISTS quiz_enrollments_by_quiz ON quiz_enrollments (quiz_id);`)
  db.exec('BEGIN IMMEDIATE')
  try {
    if (!db.prepare('PRAGMA table_info(quiz_progress)').all().some(column => column.name === 'personality_box_code')) {
      db.exec('ALTER TABLE quiz_progress ADD COLUMN personality_box_code TEXT')
    }
    if (!db.prepare('PRAGMA table_info(quiz_enrollments)').all().some(column => column.name === 'quiz_version')) {
      db.exec('ALTER TABLE quiz_enrollments ADD COLUMN quiz_version INTEGER NOT NULL DEFAULT 1')
    }
    db.exec('INSERT OR IGNORE INTO quiz_enrollments (user_id, quiz_id) SELECT user_id, quiz_id FROM quiz_progress')
    const resetOutdatedDrafts = db.prepare("UPDATE quiz_enrollments SET draft='[]', revision=revision+1, quiz_version=? WHERE quiz_id=? AND quiz_version<?")
    for (const { id, version } of [...assessments, ...legacyKnowledge]) if (version) resetOutdatedDrafts.run(version, id, version)
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
  const progressQuery = `SELECT p.quiz_id, p.result, p.best_score, p.earned, p.personality_box_code, b.amount, b.opened_at,
    CASE WHEN p.quiz_id='personality' THEN EXISTS(SELECT 1 FROM blind_box_pulls owned WHERE owned.user_id=p.user_id AND owned.request_id='${personalityMascotRequest}') END AS box_claimed
    FROM quiz_progress p LEFT JOIN quiz_coin_boxes b ON b.user_id=p.user_id AND b.quiz_id=p.quiz_id WHERE p.user_id=?`
  const rows = db.prepare(progressQuery)
  const progressFor = db.prepare(progressQuery + ' AND p.quiz_id=?')
  const progressView = row => {
    const result = JSON.parse(row.result)
    return {
      id: row.quiz_id, result: presentResult(result), bestScore: row.best_score, earned: row.earned,
      box: personalityBox(row.personality_box_code ?? result.profileKey ?? result.code),
      ...(result.mode === 'personality' && { boxClaimed: Boolean(row.box_claimed) }),
      coinBox: row.amount === null ? null : row.opened_at === null ? { opened: false } : { opened: true, amount: row.amount },
    }
  }
  const submitted = db.prepare('SELECT 1 FROM quiz_progress WHERE user_id = ? AND quiz_id = ?')
  const save = db.prepare(`INSERT INTO quiz_progress (user_id, quiz_id, result, best_score, earned, personality_box_code)
    VALUES (?, ?, ?, ?, ?, ?)`)
  const addCoinBox = db.prepare('INSERT INTO quiz_coin_boxes (user_id, quiz_id, amount) VALUES (?, ?, ?)')
  const openCoinBox = db.prepare('UPDATE quiz_coin_boxes SET opened_at = ? WHERE user_id = ? AND quiz_id = ?')
  const saveBoxEarnings = db.prepare('UPDATE quiz_progress SET earned = earned + ? WHERE user_id = ? AND quiz_id = ?')
  const enroll = db.prepare('INSERT OR IGNORE INTO quiz_enrollments (user_id, quiz_id, quiz_version) VALUES (?, ?, ?)')
  const enrolled = db.prepare('SELECT quiz_id, draft, revision, quiz_version FROM quiz_enrollments WHERE user_id = ? AND quiz_id = ?')
  const enrollments = db.prepare('SELECT quiz_id, draft, revision FROM quiz_enrollments WHERE user_id = ?')
  const counts = db.prepare('SELECT quiz_id, COUNT(*) AS count FROM quiz_enrollments GROUP BY quiz_id')
  const completedQuizIds = db.prepare('SELECT quiz_id FROM quiz_progress WHERE user_id=?')
  const count = db.prepare('SELECT COUNT(*) AS count FROM quiz_enrollments WHERE quiz_id = ?')
  const updateDraft = db.prepare(`UPDATE quiz_enrollments SET draft = ?, revision = revision + 1
    WHERE user_id = ? AND quiz_id = ? AND revision = ? AND NOT EXISTS (
      SELECT 1 FROM quiz_progress WHERE user_id = quiz_enrollments.user_id AND quiz_id = quiz_enrollments.quiz_id
    )`)
  const enrollmentView = row => ({ id: row.quiz_id, answers: JSON.parse(row.draft), revision: row.revision })

  const catalogItems = () => [...assessments, ...bank.list()]
  function summary(userId) {
    const catalog = catalogItems()
    const ids = new Set(catalog.map(item => item.id))
    const completed = new Set(completedQuizIds.all(userId).map(row => row.quiz_id).filter(id => ids.has(id)))
    const active = enrollments.all(userId).filter(row => ids.has(row.quiz_id) && !completed.has(row.quiz_id)).length
    return {completed:completed.size,total:catalog.length,active}
  }

  const rankedEarners = db.prepare(`WITH earnings AS (
    SELECT user_id, SUM(earned) AS earned
    FROM quiz_progress GROUP BY user_id HAVING SUM(earned) > 0
  ), ranked AS (
    SELECT u.id, COALESCE(NULLIF(TRIM(u.display_name),''), u.name) AS name, u.image, e.earned,
      RANK() OVER (ORDER BY e.earned DESC) AS rank,
      ROW_NUMBER() OVER (ORDER BY e.earned DESC, u.name, u.id) AS position,
      COUNT(*) OVER () AS total
    FROM earnings e JOIN users u ON u.id=e.user_id
    WHERE u.disabled=0 AND u.role<>'admin'
  ) SELECT * FROM ranked WHERE position<=20 OR id=? ORDER BY position`)

  function leaderboard(userId) {
    const entries = rankedEarners.all(userId)
    const present = ({id,name,image,earned,rank,position}) => ({
      name, image: image?.startsWith('https://') ? image : null, earned, rank, position,
      isCurrentUser: id === userId,
    })
    const current = entries.find(row => row.id === userId)
    return {
      entries: entries.filter(row => row.position <= 20).map(present),
      currentUser: current ? present(current) : null,
      total: entries[0]?.total ?? 0,
    }
  }

  async function handleGuest({ request, url, origin, readJson }, reply) {
    const isRead = request.method === 'GET'
    if (!isRead && request.method !== 'POST') return reply(405, { error: 'Phương thức không hợp lệ.' })
    let payload
    if (isRead) {
      payload = { id: url.searchParams.get('id'), version: url.searchParams.has('version') ? Number(url.searchParams.get('version')) : undefined }
    } else {
      if (request.headers.origin !== origin || !['same-origin', 'none', undefined].includes(request.headers['sec-fetch-site'])) {
        return reply(403, { error: 'Yêu cầu không hợp lệ.' })
      }
      try { payload = await readJson(request, 2000) }
      catch { return reply(400, { error: 'Dữ liệu bài làm không hợp lệ.' }) }
    }
    const { id, version, answers } = payload ?? {}
    if ((!isRead || version !== undefined) && (!Number.isSafeInteger(version) || version < 1)) {
      return reply(400, { error: 'Phiên bản bài làm không hợp lệ.' })
    }
    const assessment = assessments.find(item => item.id === id)
    const quiz = assessment ?? (typeof id === 'string' ? bank.get(id, version) : null)
    if (!quiz) return reply(404, { error: 'Không tìm thấy bài quiz.' })
    const quizVersion = quiz.version ?? 1
    if (version !== undefined && version !== quizVersion) return reply(409, { error: 'Phiên bản bài quiz đã thay đổi.' })
    if (isRead) return reply(200, { quiz: quizWithQuestions(quiz), enrollment: { id, answers: [], revision: 0, quizVersion } })
    if (!validAnswers(quiz, answers) || answers.length !== quiz.questions.length) {
      return reply(400, { error: 'Hãy trả lời tất cả câu hỏi trước khi nộp bài.' })
    }
    const result = grade(quiz, answers)
    const progress = {
      id, result: presentResult(result), bestScore: result.mode === 'knowledge' ? result.percent : null,
      earned: 0, box: personalityBox(result.profileKey), coinBox: null,
      ...(result.mode === 'personality' && { boxClaimed: false }),
    }
    return reply(200, { progress, enrollment: { id, answers: [], revision: 0, quizVersion }, awarded: 0, boxAwarded: false })
  }

  async function handle({ request, response, url, user, origin, json, readJson }) {
    const reply = (status, body) => json(response, status, body)
    if (url.searchParams.get('view') === 'leaderboard') {
      if (request.method !== 'GET') return reply(405, { error: 'Phương thức không hợp lệ.' })
      if (!user) return reply(401, { error: 'Đăng nhập để xem bảng xếp hạng Quiz nhanh.' })
      return reply(200, leaderboard(user.id))
    }
    if (url.searchParams.get('guest') === '1') return handleGuest({ request, url, origin, readJson }, reply)
    if (request.method === 'GET') {
      const id = url.searchParams.get('id')
      if (id !== null) {
        if (!user) return reply(401, { error: 'Vui lòng đăng nhập để làm quiz.' })
        const entry = enrolled.get(user.id, id)
        if (!entry) return reply(403, { error: 'Hãy ghi danh trước khi làm bài.' })
        if (submitted.get(user.id, id)) return reply(409, { error: 'Bạn đã nộp bài này. Mở mục Đã làm để xem lại kết quả.' })
        const quiz = assessments.find(item => item.id === id) ?? bank.get(id, entry.quiz_version)
        if (!quiz) return reply(404, { error: 'Không tìm thấy phiên bản bài quiz.' })
        return reply(200, { quiz: quizWithQuestions(quiz), enrollment: enrollmentView(entry) })
      }
      const countByQuiz = new Map(counts.all().map(row => [row.quiz_id, row.count]))
      const progress = user ? rows.all(user.id).map(progressView) : []
      const catalog = catalogItems().sort((a, b) => levelRank[a.level] - levelRank[b.level])
      return reply(200, {
        catalog: catalog.map(quiz => ({ ...publicQuiz(quiz), participantCount: countByQuiz.get(quiz.id) ?? 0 })),
        progress, enrollments: user ? enrollments.all(user.id).map(enrollmentView) : [],
      })
    }
    if (request.method !== 'POST') return reply(405, { error: 'Phương thức không hợp lệ.' })
    if (!user) return reply(401, { error: 'Vui lòng đăng nhập để ghi danh và làm quiz.' })
    if (request.headers.origin !== origin || !['same-origin', 'none', undefined].includes(request.headers['sec-fetch-site'])) {
      return reply(403, { error: 'Yêu cầu không hợp lệ.' })
    }

    let payload
    try { payload = await readJson(request, 2000) }
    catch { return reply(400, { error: 'Dữ liệu bài làm không hợp lệ.' }) }

    try {
      const assessment = assessments.find(item => item.id === payload?.id)
      const quizInfo = assessment ?? (typeof payload?.id === 'string' ? bank.info(payload.id) : null)
      if (!quizInfo) fail(404, 'Không tìm thấy bài quiz.')
      const id = quizInfo.id
      const action = payload.action ?? 'submit'
      if (action === 'enroll') {
        enroll.run(user.id, id, quizInfo.version ?? 1)
        return reply(200, { enrollment: enrollmentView(enrolled.get(user.id, id)), participantCount: count.get(id).count })
      }
      if (action === 'claim-personality' && assessment?.mode === 'personality') {
        db.exec('BEGIN IMMEDIATE')
        let progress
        try {
          let row = progressFor.get(user.id, id)
          if (!row) {
            if (payload.version !== assessment.version || !validAnswers(assessment, payload.answers) ||
                payload.answers.length !== assessment.questions.length) fail(400, 'Hoàn thành bài khám phá phong cách để nhận mascot.')
            const result = gradePersonality(payload.answers)
            enroll.run(user.id, id, assessment.version)
            save.run(user.id, id, JSON.stringify(result), null, 0, result.profileKey)
            row = progressFor.get(user.id, id)
          }
          const box = progressView(row).box
          if (!box) fail(404, 'Chưa tìm thấy mascot cho kết quả này.')
          grantPersonalityMascot(db, user.id, box.artwork)
          progress = progressView(progressFor.get(user.id, id))
          db.exec('COMMIT')
        } catch (error) {
          db.exec('ROLLBACK')
          throw error
        }
        return reply(200, { progress, awarded: 0 })
      }
      if (action === 'open-box') {
        db.exec('BEGIN IMMEDIATE')
        let responseData
        try {
          const row = progressFor.get(user.id, id)
          if (!row?.amount) fail(404, 'Bạn chưa có hộp quà cho bài này.')
          let awarded = 0
          if (row.opened_at === null) {
            const now = Date.now()
            if (creditGardenCoins(db, user.id, {
              event: `quiz:${id}:coin-box`, amount: row.amount,
              label: `Hộp quà Quiz nhanh · ${quizInfo.title} · +${formatDua(row.amount)} DUA`,
            }, now)) awarded = row.amount
            openCoinBox.run(now, user.id, id)
            saveBoxEarnings.run(row.amount, user.id, id)
          }
          responseData = { progress: progressView(progressFor.get(user.id, id)), awarded }
          db.exec('COMMIT')
        } catch (error) {
          db.exec('ROLLBACK')
          throw error
        }
        return reply(200, responseData)
      }
      if (action !== 'draft' && action !== 'submit') fail(400, 'Thao tác quiz không hợp lệ.')
      const entry = enrolled.get(user.id, id)
      if (!entry) fail(403, 'Hãy ghi danh trước khi làm bài.')
      const quiz = assessment ?? bank.get(id, entry.quiz_version)
      if (!quiz) fail(404, 'Không tìm thấy phiên bản bài quiz.')
      const alreadySubmitted = () => submitted.get(user.id, id)
      const closedMessage = 'Bạn đã nộp bài này. Mở mục Đã làm để xem lại kết quả.'
      if (alreadySubmitted()) fail(409, closedMessage)
      if (!Number.isSafeInteger(payload.revision) || payload.revision < 0) fail(400, 'Phiên bản bài làm không hợp lệ.')
      const answers = payload?.answers
      if (!validAnswers(quiz, answers)) fail(400, 'Hãy chọn một đáp án hợp lệ cho mỗi câu hỏi.')

      const writeDraft = draft => {
        if (!updateDraft.run(JSON.stringify(draft), user.id, quiz.id, payload.revision).changes) {
          if (alreadySubmitted()) fail(409, closedMessage)
          fail(409, 'Bài làm đã thay đổi. Hãy quay lại kho thử thách để mở bản mới nhất.')
        }
        return { id: quiz.id, answers: draft, revision: payload.revision + 1 }
      }
      if (action === 'draft') return reply(200, { enrollment: writeDraft(answers) })
      if (answers.length !== quiz.questions.length) fail(400, 'Hãy trả lời tất cả câu hỏi trước khi nộp bài.')
      const result = grade(quiz, answers)
      db.exec('BEGIN IMMEDIATE')
      try {
        const enrollment = writeDraft([])
        let earned = 0
        let awarded = 0
        if (result.passed && quiz.reward > 0) {
          if (creditGardenCoins(db, user.id, {
            event: `quiz:${quiz.id}`, amount: quiz.reward,
            label: `Quiz nhanh · ${quiz.title} · +${formatDua(quiz.reward)} DUA`,
          })) awarded = quiz.reward
          earned = quiz.reward
        }
        const bestScore = quiz.mode === 'knowledge' ? result.percent : null
        const boxAwarded = result.mode === 'personality'
        const boxCode = boxAwarded ? result.profileKey : null
        save.run(user.id, quiz.id, JSON.stringify(result), bestScore, earned, boxCode)
        if (result.mode === 'knowledge') dailyActivity.record(user.id, 'quiz', Date.now())
        if (result.mode === 'knowledge' && result.passed) {
          const amount = randomInt(baseGift.min, baseGift.max + 1) * levelMultipliers[quiz.level] * duaScale
          addCoinBox.run(user.id, quiz.id, amount)
        }
        const progress = progressView(progressFor.get(user.id, quiz.id))
        db.exec('COMMIT')
        return reply(200, { progress, enrollment, awarded, boxAwarded })
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    } catch (error) {
      if (error.status) return reply(error.status, { error: error.message })
      throw error
    }
  }
  return {handle,summary}
}
