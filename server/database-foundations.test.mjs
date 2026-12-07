import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createStore} from './store.mjs'

const courseId = 'theory/database-foundations'
const read = filename => JSON.parse(readFileSync(new URL(filename, import.meta.url), 'utf8'))

test('the database course is available in Học tư duy with 32 registered lessons', t => {
  const store = createStore(':memory:')
  t.after(() => store.close())
  const course = store.theoryCourses().find(card => card.course === courseId)
  assert.equal(course.title, 'Nền tảng cơ sở dữ liệu')
  assert.equal(course.group, 'mindset')
  assert.equal(course.visible, true)
  const policy = store.coursePolicies().find(course => course.id === courseId)
  assert.equal(policy.mode, 'open')
  assert.equal(policy.pricing, 'free')

  const lessons = read('./lesson-content-catalog.json').find(course => course.id === courseId).lessons
  assert.equal(lessons.length, 32)
  assert.deepEqual(lessons.map(lesson => lesson.id), read('./ranking-catalog.json')[courseId])
  const chapters = Object.groupBy(lessons, lesson => lesson.category)
  assert.deepEqual(Object.values(chapters).map(chapter => chapter.length), [5, 7, 8, 6, 6])
  assert.equal(lessons[21].visual.kind, 'join')
  assert.ok(!JSON.stringify(lessons).includes('–'))
  for (const {id, reading, dialogue, illustration, visual, sections, recap = sections.map(section => section.text), check} of lessons) {
    assert.ok(reading.heading && reading.exampleHeading && reading.example && reading.walkthrough, id)
    assert.equal(reading.paragraphs.length, 2, id)
    assert.ok(reading.paragraphs.every(paragraph => paragraph.length > 100), id)
    assert.ok(reading.theory.length > 100, id)
    assert.ok(reading.theory.split(/\s+/).length <= 80, id)
    assert.ok(recap.length > 0 && recap.every(Boolean), id)
    assert.equal(new Set(check.options).size, 3, id)
    assert.ok(check.question && check.response && check.options[check.correctIndex], id)
    assert.ok(visual.title, id)
    assert.ok(illustration.title.startsWith('Hình dung'), id)
    assert.ok(dialogue.description && dialogue.question && dialogue.answer, id)
    assert.ok(['question','team','decision'].includes(dialogue.scene), id)
  }
  assert.ok(lessons.slice(0, -1).every(lesson => lesson.reading.next?.trim()))
  assert.equal(lessons.at(-1).reading.next, undefined)
  assert.equal(lessons.filter(lesson => lesson.guide.map).length, 29)
  assert.equal(new Set(lessons.map(lesson => lesson.illustration.title)).size, lessons.length)
  const illustrationBodies = lessons.map(({illustration: {title: _title, ...body}}) => JSON.stringify(body))
  assert.equal(new Set(illustrationBodies).size, lessons.length)
  assert.equal(new Set(lessons.flatMap(lesson => lesson.guide.map ? [lesson.guide.map.kind] : [])).size, 5)
  assert.equal(lessons.at(-1).visual.items.reduce((sum, item) => sum + item.amount, 0), 320000)

  const {user} = store.signIn({sub:'database-reader',email:'database-reader@test.example',name:'An',email_verified:true}, 60000)
  assert.equal(store.enroll(user.id, courseId).status, 'approved')
  assert.equal(store.hasCourseAccess(user, courseId), true)
  for (const lesson of lessons) store.saveProgress(user.id, {course:courseId,lesson:lesson.id,completed:true})
  assert.equal(store.progress(user.id).filter(row => row.course === courseId && row.completed).length, 32)
})
