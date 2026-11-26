import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createStore} from './store.mjs'
import {cafeTeacherRounds,createCafeTeacher} from './cafe-teacher.mjs'
import {cafeTeacherDurations} from './cafe-teacher-catalog.mjs'

test('café SQL round shares a countdown and settles each wallet exactly once in answer order', () => {
  const store = createStore(':memory:')
  let clock = Date.now(), broadcasts = 0
  const deps = {
    now: () => clock,
    fail: (status, message) => { throw Object.assign(Error(message), {status}) },
    broadcast: () => { broadcasts++ },
  }
  const user = name => store.signIn({sub:name, email:`${name}@example.test`,name,email_verified:true}, 86400000).user
  try {
    const [wrong, fastest, second, late] = ['wrong', 'first', 'second', 'late'].map(user)
    let teacher = createCafeTeacher(store.db, deps)
    teacher.advance(false)
    assert.equal(teacher.snapshot(wrong).round, null)
    assert.equal(store.db.prepare('SELECT count(*) AS count FROM cafe_teacher_questions').get().count, 1000)
    teacher.advance(true)
    const state = teacher.snapshot(wrong)
    assert.equal(state.round.choices.length, 4)
    assert.equal(state.round.result, null)
    teacher.advance(true)
    assert.equal(teacher.snapshot(fastest).round.id, state.round.id)
    const answer = (who, choice) => teacher.play(who, {action:'answer', roundId:state.round.id, choice})
    const correct = cafeTeacherRounds[0].answer
    const incorrect = (correct + 1) % 4
    answer(wrong, incorrect)
    const secret = answer(fastest, correct)
    assert.equal(secret.round.result, null)
    assert.equal(secret.round.reward, null)
    assert.equal(answer(fastest, incorrect).round.choice, correct)
    answer(second, correct)
    store.db.prepare("UPDATE cafe_teacher_questions SET answer = ? WHERE id = 0").run(incorrect)
    store.db.prepare("UPDATE cafe_teacher_questions SET text = ? WHERE id = 1").run("Câu cập nhật từ database")
    clock = state.round.closesAt
    teacher = createCafeTeacher(store.db, deps)
    assert.throws(() => answer(late, 1), {status:409})
    teacher.advance(true)
    teacher.advance(true)
    assert.equal(broadcasts, 2)
    assert.equal(teacher.snapshot(wrong).round.reward, 0)
    assert.equal(teacher.snapshot(fastest).round.reward, 250000)
    assert.equal(teacher.snapshot(second).round.reward, 100000)
    assert.equal(teacher.snapshot(late).round.result.winnerName, fastest.name)
    assert.equal(teacher.snapshot(late).round.result.correctCount, 2)
    assert.equal(teacher.snapshot(late).round.result.participantCount, 3)
    assert.equal(teacher.snapshot(fastest).wallet.coins, 250000)
    assert.equal(teacher.snapshot(second).wallet.coins, 100000)
    assert.equal(teacher.snapshot(late).round.id,state.round.id)
    clock = state.round.nextAt
    teacher.advance(false)
    assert.equal(teacher.snapshot(late).round.id,state.round.id)
    teacher.advance(true)
    assert.notEqual(teacher.snapshot(late).round.id,state.round.id)
    assert.equal(teacher.snapshot(late).round.text, "Câu cập nhật từ database")
  } finally { store.close() }
})

test('solo study offers four questions and credits the saved answer once', () => {
  const store = createStore(':memory:')
  try {
    const learner = store.signIn({sub:'learner',email:'learner@example.test',name:'Learner',email_verified:true},86400000).user
    const teacher = createCafeTeacher(store.db, {now:Date.now,broadcast(){},fail(status,message){throw Object.assign(Error(message),{status})}})
    const {lessons} = teacher.lessons(learner)
    assert.equal(lessons.length,4)
    const lesson = lessons[0].id
    assert.equal(teacher.study(learner,{lesson,action:'open'}).result,null)
    const result = teacher.study(learner,{lesson,action:'answer',choice:1})
    assert.equal(result.result.reward,100000)
    assert.equal(result.wallet.coins,100000)
    assert.deepEqual(teacher.study(learner,{lesson,action:'answer',choice:0}),result)
    assert.equal(teacher.lessons(learner).lessons[0].completed,true)
  } finally { store.close() }
})


test('all 1,000 questions are distinct and rotate without repeats across a server restart', () => {
  assert.equal(cafeTeacherRounds.length, 1000)
  assert.equal(new Set(cafeTeacherRounds.map(question => question.pillar)).size, 12)
  const typeLevels = {knowledge: [1, 2], syntax: [1, 2, 3], output: [2, 3, 4, 5], selection: [2, 3, 4], error: [2, 3, 4, 5], comparison: [3, 4, 5], optimization: [4, 5], business: [3, 4, 5]}
  assert.deepEqual(new Set(cafeTeacherRounds.map(question => question.type)), new Set(Object.keys(typeLevels)))
  const levelsByPillar = [[1], [1], [1, 2], [2, 3], [2, 3, 4], [2, 3], [3, 4], [3, 4, 5], [2, 3, 4], [3, 4], [3, 4, 5], [4, 5]]
  for (const [index, question] of cafeTeacherRounds.entries()) {
    assert.ok(levelsByPillar[question.pillar - 1].includes(question.level))
    assert.ok(typeLevels[question.type].includes(question.level))
    for (const distance of [1, 2]) {
      const neighbor = cafeTeacherRounds[(index + distance) % cafeTeacherRounds.length]
      assert.notEqual(question.level, neighbor.level)
      assert.notEqual(question.type, neighbor.type)
    }
    assert.equal(question.choices.length, 4)
    assert.equal(new Set(question.choices).size, 4, question.text)
    assert.ok(question.choices[question.answer] && question.explanation, question.text)
  }

  const store = createStore(':memory:')
  try {
    let clock = Date.now()
    const deps = {now: () => clock, broadcast() {}, fail(status, message) { throw Object.assign(Error(message), {status}) }}
    const user = store.signIn({sub:'catalogue', email:'catalogue@example.test', name:'Catalogue', email_verified:true}, 86400000).user
    let teacher = createCafeTeacher(store.db, deps)
    const seen = new Set()
    const difficulties = new Set()
    for (let i = 0; i < cafeTeacherRounds.length; i++) {
      if (i === 500) teacher = createCafeTeacher(store.db, deps)
      teacher.advance(true)
      const {round} = teacher.snapshot(user)
      assert.equal(round.id, i + 1)
      assert.ok(!seen.has(round.text), round.text)
      seen.add(round.text)
      difficulties.add(round.level)
      assert.equal(round.closesAt - clock, cafeTeacherDurations[round.level])
      clock = round.closesAt
      teacher.advance(true)
      clock = teacher.snapshot(user).round.nextAt
    }

    assert.deepEqual(difficulties, new Set([1, 2, 3, 4, 5]))
    assert.equal(seen.size, 1000)
    teacher.advance(true)
    assert.equal(teacher.snapshot(user).round.text, cafeTeacherRounds[0].text)
  } finally { store.close() }
})

test('replacing an old bank removes custom questions and preserves the open round', () => {
  const store = createStore(':memory:')
  try {
    let clock = Date.now()
    const deps = {now: () => clock, broadcast() {}, fail(status, message) { throw Object.assign(Error(message), {status}) }}
    const user = store.signIn({sub:'reader', email:'reader@example.test', name:'Reader', email_verified:true}, 86400000).user
    let teacher = createCafeTeacher(store.db, deps)
    const oldQuestion = {
      text: 'Muốn biết số đơn ở từng trạng thái, cần nhóm theo cột nào?',
      choices: ['status', 'order_id', 'created_at', 'amount'],
      answer: 0,
      explanation: 'GROUP BY status gom các đơn cùng trạng thái để COUNT(*) đếm từng nhóm.',
    }
    const update = store.db.prepare('UPDATE cafe_teacher_questions SET text = ?, choices = ?, answer = ?, explanation = ? WHERE id = ?')
    update.run(oldQuestion.text, JSON.stringify(oldQuestion.choices), oldQuestion.answer, oldQuestion.explanation, 2)
    update.run('Câu do quản trị viên chỉnh', JSON.stringify(oldQuestion.choices), 0, 'Giải thích riêng', 5)

    for (let id = 0; id < 2; id++) {
      teacher.advance(true)
      clock = teacher.snapshot(user).round.closesAt
      teacher.advance(true)
      clock = teacher.snapshot(user).round.nextAt
    }
    teacher.advance(true)
    assert.equal(teacher.snapshot(user).round.text, oldQuestion.text)

    store.db.exec('DROP TABLE cafe_teacher_bank_revision')
    store.db.exec('ALTER TABLE cafe_teacher_questions DROP COLUMN level')
    teacher = createCafeTeacher(store.db, deps)
    const saved = store.db.prepare('SELECT text FROM cafe_teacher_questions WHERE id = ?')
    assert.equal(saved.get(2).text, cafeTeacherRounds[2].text)
    assert.equal(saved.get(5).text, cafeTeacherRounds[5].text)
    assert.equal(teacher.snapshot(user).round.text, oldQuestion.text)
  } finally { store.close() }
})
