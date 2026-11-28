import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createAuthServer } from './auth.mjs'
import { createStore } from './store.mjs'
import { createQuiz } from './quiz.mjs'
import { createQuizBank } from './quiz-bank.mjs'
import { stockQuizVersions } from './quiz-knowledge-seed.mjs'
import { gradePersonality, personalityBox, personalityQuestions, presentPersonalityResult } from './quiz-personality.mjs'

const personalityAnswers = sideForAxis => personalityQuestions.map(({ axis, reversed }) =>
  reversed ? 1 - sideForAxis(axis) : sideForAxis(axis))

test('analysis profiles have distinct collectibles and work-style reflections', () => {
  assert.equal(personalityQuestions.length, 48)
  const profiles = Array.from({ length: 16 }, (_, mask) => gradePersonality(personalityAnswers(axis => (mask >> axis) & 1)))
  assert.equal(new Set(profiles.map(profile => profile.profileKey)).size, 16)
  assert.equal(new Set(profiles.map(profile => personalityBox(profile.profileKey).artwork)).size, 16)
  const reflections = new Set()
  for (const result of profiles) {
    const { profile } = presentPersonalityResult(result)
    assert.deepEqual(Object.keys(profile).sort(), ['description', 'reflection', 'title'])
    assert.ok(profile.description)
    assert.equal(profile.reflection.length, 3)
    assert.ok(profile.reflection.every(row => row.situation && row.tendency))
    reflections.add(JSON.stringify(profile.reflection))
  }
  assert.equal(reflections.size, profiles.length)
  const balanced = gradePersonality(Array(48).fill(0))
  assert.equal(balanced.profileKey, 'data-detective')
  assert.deepEqual(personalityBox('ENTP'), personalityBox(balanced.profileKey))
  assert.deepEqual(presentPersonalityResult({ ...balanced, profileKey: undefined, code: 'ENTP', profile: {} }), presentPersonalityResult(balanced))
  assert.deepEqual(personalityBox('dream-moon'), { name: 'Người dẫn đường', artwork: 'quiz-plan' })
})

test('upgrading quiz questions keeps older results and resets only outdated drafts', t => {
  const store = createStore(':memory:')
  t.after(() => store.close())
  const { user } = store.signIn({ sub: 'returning', name: 'Returning', email: 'returning@example.test', email_verified: true }, 60_000)
  store.db.exec(`CREATE TABLE quiz_progress (user_id TEXT NOT NULL, quiz_id TEXT NOT NULL,
    result TEXT NOT NULL, best_score INTEGER, earned INTEGER NOT NULL, PRIMARY KEY(user_id, quiz_id));
    CREATE TABLE quiz_enrollments (user_id TEXT NOT NULL, quiz_id TEXT NOT NULL,
    draft TEXT NOT NULL DEFAULT '[]', revision INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id, quiz_id));`)
  const legacyResult = JSON.stringify({ mode: 'personality', code: 'INFP', traits: [], passed: true })
  store.db.prepare('INSERT INTO quiz_progress VALUES (?, ?, ?, NULL, 1000)').run(user.id, 'personality', legacyResult)
  const enroll = store.db.prepare("INSERT INTO quiz_enrollments VALUES (?, ?, '[1,1]', 5)")
  enroll.run(user.id, 'personality')
  enroll.run(user.id, 'sql-basics')
  enroll.run(user.id, 'da-fit')
  createQuiz(store.db)
  createQuiz(store.db)
  const draft = store.db.prepare('SELECT draft, revision FROM quiz_enrollments WHERE user_id=? AND quiz_id=?')
  assert.deepEqual({ ...draft.get(user.id, 'personality') }, { draft: '[]', revision: 6 })
  assert.deepEqual({ ...draft.get(user.id, 'sql-basics') }, { draft: '[]', revision: 6 })
  assert.deepEqual({ ...draft.get(user.id, 'da-fit') }, { draft: '[1,1]', revision: 5 })
  const progress = store.db.prepare('SELECT result, earned, personality_box_code FROM quiz_progress WHERE user_id=?').get(user.id)
  assert.deepEqual({ ...progress }, { result: legacyResult, earned: 1000, personality_box_code: null })
})

test('revising paired questions upgrades stock editions while preserving saved and edited versions', t => {
  const { db, close } = createStore(':memory:')
  t.after(close)
  const bank = createQuizBank(db)
  const putSet = db.prepare('INSERT INTO quiz_bank_sets VALUES (?, ?, ?, ?, ?, ?)')
  const putVersion = db.prepare('INSERT INTO quiz_bank_versions VALUES (?, ?, ?)')
  const putQuestion = db.prepare('INSERT INTO quiz_bank_questions VALUES (?, ?, ?, ?, ?, ?, ?)')
  const putOption = db.prepare('INSERT INTO quiz_bank_options VALUES (?, ?, ?, ?, ?)')

  function installStock(id) {
    const { title, position, category, icon, level, description, version, questions } = stockQuizVersions.get(id)
    putSet.run(id, position, title, category, icon, description)
    putVersion.run(id, version, level)
    for (const [index, { prompt, explanation, context, correct, options }] of questions.entries()) {
      putQuestion.run(id, version, index, prompt, explanation, context ? JSON.stringify(context) : null, correct)
      options.forEach((option, position) => putOption.run(id, version, index, position, option))
    }
  }
  installStock('biz-sales')
  installStock('biz-finance')
  db.prepare("UPDATE quiz_bank_questions SET explanation = ? WHERE quiz_id = 'biz-finance' AND position = 0").run('Đã chỉnh thủ công.')
  assert.equal(bank.get('biz-sales').questions[0].prompt, bank.get('biz-sales').questions[1].prompt)

  createQuiz(db)
  createQuiz(db)
  assert.equal(bank.get('biz-sales').version, 2)
  assert.deepEqual(bank.get('biz-sales', 1).questions, stockQuizVersions.get('biz-sales').questions)
  assert.equal(bank.get('biz-finance').version, 1)
  assert.equal(bank.get('biz-finance').questions[0].explanation, 'Đã chỉnh thủ công.')
  for (const { id } of bank.list().filter(({ id }) => id !== 'biz-finance')) {
    const { questions } = bank.get(id)
    assert.equal(new Set(questions.map(question => question.prompt)).size, 10, id)
  }

  const duplicate = structuredClone(bank.get('biz-sales'))
  duplicate.version++
  duplicate.questions[1].prompt = '  ' + duplicate.questions[0].prompt.toUpperCase().replaceAll(' ', '  ')
  assert.throws(() => bank.publish([duplicate]), /trùng lời câu hỏi/)
  assert.equal(bank.get('biz-sales').version, 2)
})

test('quiz enrollment and drafts are private, and submissions cannot be changed or repeated', async t => {
  const store = createStore(':memory:')
  const origin = 'http://127.0.0.1:5173'
  const server = createAuthServer({ origin, store, provider: {}, advancedRunner: null })
  t.after(async () => {
    if (server.listening) await new Promise(resolve => server.close(resolve))
    store.close()
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve))

  const signIn = name => store.signIn({ sub: name, name, email: `${name}@example.test`, email_verified: true }, 60_000)
  const learner = signIn('learner')
  const other = signIn('other')
  const url = `http://127.0.0.1:${server.address().port}/api/learning/quiz`
  const cookie = session => `datalab_session=${session.sessionToken}`
  const read = async session => (await fetch(url, { headers: session ? { Cookie: cookie(session) } : {} })).json()
  const readQuestions = (id, session) => fetch(`${url}?id=${encodeURIComponent(id)}`, {
    headers: session ? { Cookie: cookie(session) } : {},
  })
  const submit = (body, session = learner, from = origin) => fetch(url, {
    method: 'POST',
    headers: { ...(session && { Cookie: cookie(session) }), Origin: from, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const ledger = (session = learner) => store.db.prepare("SELECT amount FROM garden_coin_events WHERE user_id=? AND event LIKE 'quiz:%'").all(session.user.id).map(row => row.amount)
  const bank = createQuizBank(store.db)
  const answersWith = (id, correctCount) => bank.get(id).questions.map((question, index) =>
    index < correctCount ? question.correct : (question.correct + 1) % question.options.length)
  const sql = { id: 'sql-basics', answers: answersWith('sql-basics', 5), revision: 0 }
  const { catalog } = await read()
  assert.equal(catalog.length, 58)
  assert.equal(bank.list().length, 56)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS total FROM quiz_bank_questions').get().total, 560)
  assert.equal(store.db.prepare('SELECT COUNT(*) AS total FROM quiz_bank_options').get().total, 2240)
  assert.deepEqual([...new Set(catalog.map(item => item.level))], ['Cơ bản', 'Trung bình', 'Nâng cao'])
  const publicQuiz = catalog.find(item => item.id === sql.id)
  assert.equal(publicQuiz.participantCount, 0)
  for (const quiz of catalog.filter(item => item.mode === 'knowledge')) {
    assert.equal(quiz.questionCount, 10)
    assert.equal(quiz.questions, undefined)
    assert.equal(quiz.giftRange, undefined)
  }
  const guestQuizUrl = `${url}?guest=1`
  const guestQuizResponse = await fetch(`${guestQuizUrl}&id=${sql.id}`)
  assert.equal(guestQuizResponse.status, 200)
  const { quiz: guestQuiz, enrollment: guestEnrollment } = await guestQuizResponse.json()
  assert.deepEqual(Object.keys(guestQuiz.questions[0]).sort(), ['options', 'prompt'])
  assert.equal(guestEnrollment.quizVersion, bank.get(sql.id).version)
  const gradeGuest = (body, from = origin) => fetch(guestQuizUrl, {
    method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  const guestAttempt = { id: sql.id, version: guestEnrollment.quizVersion, answers: sql.answers }
  assert.equal((await gradeGuest(guestAttempt, 'https://outside.example')).status, 403)
  assert.equal((await gradeGuest({ ...guestAttempt, answers: [0] })).status, 400)
  const graded = await gradeGuest(guestAttempt)
  assert.equal(graded.status, 200)
  const guestResult = await graded.json()
  assert.equal(guestResult.progress.result.correct, 5)
  assert.equal(guestResult.progress.result.passed, true)
  assert.equal(guestResult.progress.coinBox, null)
  assert.equal(guestResult.awarded, 0)
  assert.equal((await read()).catalog.find(item => item.id === sql.id).participantCount, 0)
  assert.equal((await readQuestions(sql.id)).status, 401)
  assert.equal((await readQuestions(sql.id, learner)).status, 403)
  assert.equal((await submit(sql, null)).status, 401)
  assert.equal((await submit(sql, learner, 'https://outside.example')).status, 403)
  assert.equal((await submit(sql)).status, 403)
  const enroll = (id, session = learner) => submit({ id, action: 'enroll' }, session)
  const enrollment = { id: sql.id, answers: [], revision: 0 }
  assert.deepEqual(await (await enroll(sql.id)).json(), { enrollment, participantCount: 1 })
  assert.deepEqual(await (await enroll(sql.id)).json(), { enrollment, participantCount: 1 })
  const { quiz: readySql } = await (await readQuestions(sql.id, learner)).json()
  assert.deepEqual(Object.keys(readySql.questions[0]).sort(), ['options', 'prompt'])
  assert.equal((await submit({ ...sql, answers: [1, 2, 0, 3, 1] })).status, 400)
  assert.equal((await submit({ ...sql, answers: [...sql.answers.slice(0, -1), 10] })).status, 400)
  const draft = { ...enrollment, answers: [0, 0], revision: 1 }
  assert.deepEqual((await (await submit({ id: sql.id, action: 'draft', answers: draft.answers, revision: 0 })).json()).enrollment, draft)
  assert.equal((await submit({ id: sql.id, action: 'draft', answers: [1], revision: 0 })).status, 409)
  assert.deepEqual((await read(learner)).enrollments, [draft])
  assert.deepEqual((await read(other)).enrollments, [])

  const failed = await (await submit({ ...sql, answers: answersWith(sql.id, 4), revision: 1 })).json()
  assert.equal(failed.progress.result.percent, 40)
  assert.equal(failed.progress.result.passed, false)
  assert.equal(failed.progress.result.feedback[0].answer, 'WHERE')
  assert.equal(failed.awarded, 0)
  assert.equal(failed.progress.coinBox, null)
  assert.deepEqual(failed.enrollment, { ...enrollment, revision: 2 })
  assert.deepEqual(ledger(), [])

  const blocked = await submit({ ...sql, revision: 2 })
  assert.equal(blocked.status, 409)
  assert.equal((await readQuestions(sql.id, learner)).status, 409)
  assert.match((await blocked.json()).error, /Đã làm/)
  assert.equal((await submit({ id: sql.id, action: 'draft', answers: [], revision: 2 })).status, 409)
  assert.deepEqual((await read(learner)).progress.find(item => item.id === sql.id), failed.progress)
  assert.deepEqual(ledger(), [])
  assert.deepEqual((await read(other)).progress, [])
  assert.equal((await (await enroll(sql.id, other)).json()).participantCount, 2)
  const publicData = await read()
  assert.equal(publicData.catalog.find(item => item.id === sql.id).participantCount, 2)
  assert.deepEqual(publicData.enrollments, [])
  const concurrent = await Promise.all([submit(sql, other), submit(sql, other)])
  assert.deepEqual(concurrent.map(response => response.status).sort(), [200, 409])
  const passed = await concurrent.find(response => response.ok).json()
  assert.equal(passed.progress.result.percent, 50)
  assert.equal(passed.progress.result.passed, true)
  assert.equal(passed.awarded, 0)
  assert.deepEqual(passed.progress.coinBox, { opened: false })
  assert.deepEqual((await read(other)).progress[0].coinBox, { opened: false })
  assert.deepEqual(ledger(other), [])
  assert.equal((await submit({ ...sql, revision: 1 }, other)).status, 409)
  const rankingUrl = `${url}?view=leaderboard`
  const readRanking = async session => (await fetch(rankingUrl, { headers: { Cookie: cookie(session) } })).json()
  assert.equal((await fetch(rankingUrl)).status, 401)
  assert.deepEqual(await readRanking(other), { entries: [], currentUser: null, total: 0 })
  const openBox = (id, session = other) => submit({ id, action: 'open-box' }, session)
  assert.equal((await openBox(sql.id, learner)).status, 404)
  assert.equal((await openBox(sql.id, null)).status, 401)
  const opened = await Promise.all([openBox(sql.id), openBox(sql.id)].map(async request => (await request).json()))
  const { amount } = opened[0].progress.coinBox
  assert.ok(amount >= 50_000 && amount <= 200_000)
  assert.deepEqual(opened.map(receipt => receipt.awarded).sort((a, b) => a - b), [0, amount])
  assert.deepEqual(opened[0].progress.coinBox, { opened: true, amount })
  assert.deepEqual((await read(other)).progress[0].coinBox, opened[0].progress.coinBox)
  assert.deepEqual(ledger(other), [amount])
  const board = await readRanking(other)
  assert.equal(board.entries.length, 1)
  assert.equal(board.currentUser.earned, amount)
  assert.equal(board.currentUser.rank, 1)
  assert.equal(board.currentUser.isCurrentUser, true)
  assert.equal(board.currentUser.email, undefined)
  assert.equal((await readRanking(learner)).currentUser, null)
  for (const [id, factor] of [['logic', 2], ['data-detective', 3]]) {
    await enroll(id, other)
    assert.equal((await submit({ id, answers: answersWith(id, 10), revision: 0 }, other)).status, 200)
    const { awarded } = await (await openBox(id)).json()
    assert.ok(awarded >= 50_000 * factor && awarded <= 200_000 * factor)
    assert.equal(awarded % (10 * factor), 0)
  }

  await enroll('da-fit')
  const { quiz: fitQuiz } = await (await readQuestions('da-fit', learner)).json()
  assert.equal(fitQuiz.questions.length, 20)
  for (const question of fitQuiz.questions) {
    assert.deepEqual(Object.keys(question).sort(), ['options', 'prompt'])
    assert.deepEqual(question.options, [
      'Hoàn toàn không giống mình', 'Ít giống mình', 'Nửa giống, nửa không', 'Khá giống mình', 'Rất giống mình',
    ])
  }
  const submitFit = (answers, session = learner) => submit({ id: 'da-fit', answers, revision: 0 }, session)
  assert.equal((await submitFit(Array(8).fill(3))).status, 400)
  assert.equal((await submitFit([...Array(19).fill(0), 5])).status, 400)
  const neutral = await (await submitFit(Array(20).fill(2))).json()
  assert.equal(neutral.progress.result.percent, 50)
  assert.equal(neutral.progress.result.questionCount, 20)
  assert.equal(neutral.awarded, 1000)
  await enroll('da-fit', other)
  const allAgree = await (await submitFit(Array(20).fill(4), other)).json()
  assert.equal(allAgree.progress.result.percent, 70)
  assert.equal((await submit({ id: 'da-fit', answers: Array(20).fill(4), revision: 1 })).status, 409)
  const reversed = new Set([3, 6, 9, 13, 16, 19])
  for (const [forward, backward, expected] of [[4, 0, 100], [0, 4, 0]]) {
    const session = signIn(`fit-${expected}`)
    await enroll('da-fit', session)
    const answers = fitQuiz.questions.map((_, index) => reversed.has(index + 1) ? backward : forward)
    const result = await (await submitFit(answers, session)).json()
    assert.equal(result.progress.result.percent, expected)
  }
  await enroll('personality')
  const { quiz: personalityQuiz } = await (await readQuestions('personality', learner)).json()
  assert.equal(personalityQuiz.questions.length, 48)
  assert.deepEqual(Object.keys(personalityQuiz.questions[0]).sort(), ['options', 'prompt'])
  assert.equal((await submit({ id: 'personality', answers: Array(12).fill(1), revision: 0 })).status, 400)
  const personality = await (await submit({ id: 'personality', answers: personalityAnswers(() => 1), revision: 0 })).json()
  assert.equal(personality.progress.result.profile.title, 'Người ươm ý tưởng')
  assert.deepEqual(Object.keys(personality.progress.result).sort(), ['mode', 'passed', 'profile'])
  assert.equal(personality.boxAwarded, true)
  assert.equal(personality.awarded, 0)
  assert.deepEqual(personality.progress.box, { name: 'Người ươm ý tưởng', artwork: 'quiz-discovery' })
  assert.equal((await submit({ id: 'personality', answers: personalityAnswers(() => 0), revision: 1 })).status, 409)
  assert.deepEqual((await read(learner)).progress.find(item => item.id === 'personality'), personality.progress)
  assert.equal(personality.progress.boxClaimed, false)
  const claim = { id: 'personality', action: 'claim-personality' }
  assert.equal((await submit(claim, null)).status, 401)
  assert.equal((await submit(claim, other)).status, 400)
  const [firstClaim, secondClaim] = await Promise.all([submit(claim), submit(claim)])
  assert.equal(firstClaim.status, 200)
  assert.equal(secondClaim.status, 200)
  assert.equal((await firstClaim.json()).progress.boxClaimed, true)
  const [mascot] = store.shop.petBankSnapshot(learner.user).pets.filter(pet => pet.species === 'quiz-discovery')
  assert.equal(mascot.name, 'Người ươm ý tưởng')
  assert.equal(mascot.capacity, 30_000_000)
  assert.equal(mascot.ratePerHour, .075)
  assert.equal(mascot.cardIds.length, 1)
  const depositedAt = Date.now()
  store.shop.petBankAct(learner.user, { cardId: mascot.id, action: 'deposit', amount: 1000, requestId: 'quiz-mascot-deposit-001' }, depositedAt)
  const account = store.shop.petBankSnapshot(learner.user, depositedAt + 3_600_000).accounts.find(pet => pet.cardId === mascot.id)
  assert.equal(account.interest, 75)
  assert.equal((await read(learner)).progress.length, 3)

  const guestPersonality = await (await gradeGuest({ id: 'personality', version: 2, answers: personalityAnswers(() => 0) })).json()
  assert.equal(guestPersonality.progress.boxClaimed, false)
  const imported = await submit({ ...claim, version: 2, answers: personalityAnswers(() => 0) }, other)
  assert.equal(imported.status, 200)
  assert.deepEqual((await imported.json()).progress.box, guestPersonality.progress.box)
  assert.equal(store.shop.petBankSnapshot(other.user).pets.some(pet => pet.species === guestPersonality.progress.box.artwork), true)

  const id = 'sql-fundamentals'
  await enroll(id)
  const versionOne = bank.get(id)
  const versionTwo = structuredClone(versionOne)
  versionTwo.version += 1
  versionTwo.level = 'Nâng cao'
  versionTwo.questions[0].prompt = 'Đọc phiên bản mới của câu hỏi.'
  versionTwo.questions[0].correct = (versionOne.questions[0].correct + 1) % 4
  assert.throws(() => bank.publish([versionTwo, { ...bank.get('py-logic') }]), /phiên bản mới/)
  assert.equal(bank.get(id).version, versionOne.version)
  assert.equal(bank.publish([versionTwo]), 1)
  assert.equal((await read()).catalog.find(quiz => quiz.id === id).level, 'Nâng cao')
  await enroll(id, other)
  for (const [session, previous] of [[learner, versionOne], [other, versionTwo]]) {
    const { quiz } = await (await readQuestions(id, session)).json()
    assert.equal(quiz.level, previous.level)
    assert.equal(quiz.questions[0].prompt, previous.questions[0].prompt)
    assert.equal(quiz.questions[0].correct, undefined)
    assert.equal(quiz.questions[0].explanation, undefined)
    assert.deepEqual(quiz.questions[0].context, previous.questions[0].context)
    const response = await submit({ id, answers: previous.questions.map(question => question.correct), revision: 0 }, session)
    const result = (await response.json()).progress.result
    assert.equal(result.percent, 100)
    assert.equal(quiz.giftRange, undefined)
    assert.equal(result.giftRange, undefined)
    assert.deepEqual(result.feedback[0].context, previous.questions[0].context)
  }
  const seedScore = store.db.prepare("INSERT INTO quiz_progress(user_id,quiz_id,result,earned) VALUES(?,'sql-basics','{}',?)")
  for (let index = 0; index < 20; index++) seedScore.run(signIn(`rank-${index}`).user.id, 2_000_000)
  const admin = signIn('ranking-admin')
  store.setRole(admin.user.email, 'admin')
  seedScore.run(admin.user.id, 9_000_000)
  const disabled = signIn('ranking-disabled')
  store.db.prepare('UPDATE users SET disabled=1 WHERE id=?').run(disabled.user.id)
  seedScore.run(disabled.user.id, 9_000_000)
  const outsideTop = await readRanking(learner)
  assert.equal(outsideTop.entries.length, 20)
  assert.ok(outsideTop.entries.every(entry => entry.rank === 1 && entry.earned === 2_000_000))
  assert.ok(outsideTop.currentUser.position > 20)
  assert.equal(outsideTop.currentUser.earned, neutral.awarded)
  createQuiz(store.db)
  assert.equal(bank.get(id).version, versionTwo.version)
})
