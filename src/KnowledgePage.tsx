import useEditableLessons from './useEditableLessons'
const SqlBasicVisual=lazy(()=>import('./SqlBasicVisual'))
const SqlAdvancedVisual=lazy(()=>import('./SqlAdvancedVisual'))
import SqlLessonText from './SqlLessonText'
import PythonLessonText from './PythonLessonText'
import { useLearningProgress, initialLesson, TheoryProgress } from './LearningProgress'
import {useState,lazy,Suspense} from 'react'
import { BookOpen } from 'lucide-react'
import type { LearningRoute } from './routeModel'
import AuthGate from './AuthGate'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import SqlCourseButton from './SqlCourseButton'
const TheoryPlayground=lazy(()=>import('./TheoryPlayground'))
import { knowledgeTopics, type KnowledgeTopic } from './knowledgeTopics'
import JoinDemo from './JoinDemo'
import { joinQuery, type JoinKind } from './joinModel'
import CteDemo from './CteDemo'
import WindowDemo from './WindowDemo'
import WorkedExample from './WorkedExample'
const PythonAnalystVisual=lazy(()=>import('./PythonAnalystVisual'))
const PythonFoundationVisual=lazy(()=>import('./PythonFoundationVisual'))
import { AggregationAnimation, SortingAnimation, LagAnimation, UnionAnimation, ExistsAnimation, QualityAnimation } from './SqlAnimations'

export default function KnowledgePage({ language, onLanguage, onSection, courseTopics, courseId, courseTitle }: { courseTopics?: KnowledgeTopic[]; courseId?: string; courseTitle?: string; language: 'python' | 'sql' | 'statistics'; onLanguage: (language: LearningRoute['language']) => void; onPractice: () => void; onSection: (section: LearningRoute['section']) => void }) {
  const { entries } = useLearningProgress()
  const course = courseId ?? `theory/${language}`
  const availableTopics = useEditableLessons(course, courseTopics ?? knowledgeTopics)
  const [selected, setSelected] = useState(() => initialLesson(course, availableTopics.filter(topic => topic.language === language && !topic.id.startsWith('statistics-')), entries))
  const [joinKinds, setJoinKinds] = useState<Partial<Record<string, JoinKind>>>({})
  const [demoQueries, setDemoQueries] = useState<Record<string, string>>({})
  const topics = availableTopics.filter((topic) => language === 'statistics' ? topic.id.startsWith('statistics-') : topic.language === language && !topic.id.startsWith('statistics-'))
  const topic = topics.find((item) => item.id === selected) ?? topics[0]
  const basicSql = topic.language === 'sql' && !topic.sqlServerLessonId
  const advancedSql = Boolean(topic.sqlServerLessonId)
  const joinLesson = basicSql && (topic.id === 'join' || topic.id === 'sql-inner-join')
  const joinKind = joinKinds[topic.id] ?? (topic.id === 'sql-inner-join' ? 'INNER' : 'LEFT')
  const setJoinKind = (kind: JoinKind) => setJoinKinds(current => ({ ...current, [topic.id]: kind }))
  const focusedLesson = basicSql || advancedSql || topic.id.startsWith('py-zero-') || topic.id.startsWith('py-da-basic-') || topic.id.startsWith('py-intermediate-') || topic.id.startsWith('py-da-intermediate-') || topic.id.startsWith('py-da-advanced-')
  const beginnerPython = topic.id.startsWith('py-zero-')
  const compactPython = beginnerPython || topic.id.startsWith('py-da-basic-')
  const topicIndex = topics.findIndex(item => item.id === topic.id)
  const goToLesson = (id: string) => { setSelected(id); window.scrollTo({ top: 0, behavior: 'instant' }) }
  const example = joinLesson ? joinQuery(joinKind) : basicSql ? topic.example : topic.id === 'join' ? joinQuery(joinKind) : demoQueries[topic.id] ?? topic.example
  const updateDemoQuery = (query: string) => setDemoQueries(current => current[topic.id] === query ? current : { ...current, [topic.id]: query })
  return <div className="app-shell knowledge-shell"><aside className="sidebar"><a className="brand" href="#home" aria-label="DataLab, trang chủ"><span className="brand-mark"><BookOpen size={19} /></span><span className="brand-name">data<span>lab</span></span></a><KnowledgeTopicNav key={language} topics={topics} selected={topic} onSelect={setSelected} /><div className="sidebar-bottom sql-course-sidebar"><SqlCourseButton compact /></div></aside><main className="main-area"><AppNavigation language={language} section="knowledge" theoryTitle={courseTitle} onLanguage={(next) => { onLanguage(next); setSelected(next === 'sql' ? 'sql-intro' : 'python-intro') }} onSection={onSection} trail={topic.category} /><div className="knowledge-main"><nav className="knowledge-mobile-topics" aria-label="Chọn chủ đề">{topics.map((item) => <button key={item.id} className={topic.id === item.id ? 'selected' : ''} onClick={() => setSelected(item.id)}>{item.title}</button>)}</nav><article className={`knowledge-article${focusedLesson ? ' python-focused-article' : ''}${compactPython || advancedSql ? ' python-basic-article' : ''}${advancedSql ? ' sql-advanced-article' : ''}${basicSql ? ' sql-basic-article' : ''}`} key={`${language}-${topic.id}`}><p className="knowledge-category">{topic.category}</p><h1>{topic.title}</h1>{!advancedSql && <p className="knowledge-intro">{topic.intro}{topic.id === 'py-da-basic-01-01' && <> <a href="/theory/python">Ôn lại Python cơ bản</a>.</>}</p>}<nav className="article-navigation" aria-label="Mục lục bài kiến thức" onClick={(event) => {
    const link = (event.target as HTMLElement).closest('a')
    const target = link?.getAttribute('href')
    if (target) {
      const section = document.getElementById(target.slice(1))
      if (section instanceof HTMLDetailsElement) section.open = true
      let parent = section?.parentElement
      while (parent) {
        if (parent instanceof HTMLDetailsElement) parent.open = true
        parent = parent.parentElement
      }
    }
  }}>{advancedSql && <><a href="#knowledge-case">Tình huống</a><a href="#knowledge-concepts">Nội dung</a></>}{!compactPython && !advancedSql && <a href="#knowledge-concepts">{basicSql ? 'Bài học' : 'Giải thích'}</a>}{(basicSql || advancedSql || !focusedLesson || topic.id.startsWith('py-zero-') || topic.id.startsWith('py-da-basic-')) && <a href="#knowledge-demo">Minh họa</a>}{topic.id.startsWith('py-da-basic-') && <a href="#knowledge-cheatsheet">Cheatsheet</a>}<a href="#knowledge-example">Chạy thử</a>{advancedSql && <a href="#knowledge-reading">Đọc ví dụ</a>}<a href="#knowledge-notes">Lưu ý</a></nav>{advancedSql && topic.businessCase && <section className="sql-business-case" id="knowledge-case" aria-label="Tình huống thực tế"><span className="sql-business-case-label">Tình huống thực tế</span><h2>{topic.businessCase.title}</h2><p><SqlLessonText text={topic.businessCase.context} /></p><p><SqlLessonText text={topic.businessCase.approach} /></p><p className="sql-business-case-outcome"><strong>Đầu ra cần có: </strong><SqlLessonText text={topic.businessCase.outcome} /></p></section>}{basicSql&&<a className="sql-basic-editor-link" href="#knowledge-example">Mở trình chạy SQL ↓</a>}<div className="knowledge-text-sections" id="knowledge-concepts">{compactPython || advancedSql || basicSql ? <section className="python-lesson-explanation">{topic.sections[0].text.split('\n\n').map((paragraph, index) => <p key={index}>{advancedSql || basicSql ? <SqlLessonText text={paragraph} /> : <PythonLessonText text={paragraph} example={example} />}</p>)}</section> : topic.sections.map((section) => <section key={section.title}><h2>{section.title}</h2>{section.text.split('\n\n').map((paragraph, index) => <p key={index}>{basicSql ? <SqlLessonText text={paragraph} /> : paragraph}</p>)}{section.code && <pre className="python-lesson-output"><code>{section.code}</code></pre>}</section>)}</div>{!focusedLesson && !basicSql && <div id="knowledge-demo"><AuthGate action="view-result" inline>{topic.id === 'join' ? <JoinDemo kind={joinKind} onKindChange={setJoinKind} /> : topic.id === 'cte' ? <CteDemo onQueryChange={updateDemoQuery} /> : topic.id === 'window' ? <WindowDemo onQueryChange={updateDemoQuery} /> : topic.id === 'aggregation' ? <AggregationAnimation /> : topic.id === 'sorting' ? <SortingAnimation onQueryChange={updateDemoQuery} /> : topic.id === 'sql-lag' ? <LagAnimation onQueryChange={updateDemoQuery} /> : topic.id === 'sql-union' ? <UnionAnimation onQueryChange={updateDemoQuery} /> : topic.id === 'sql-exists' ? <ExistsAnimation onQueryChange={updateDemoQuery} /> : topic.id === 'sql-quality' ? <QualityAnimation onQueryChange={updateDemoQuery} /> : <WorkedExample topic={topic} />}</AuthGate></div>}{joinLesson ? <div id="knowledge-demo"><JoinDemo key={topic.id} kind={joinKind} onKindChange={setJoinKind} /></div> : basicSql && <Suspense fallback={<p role="status">Đang tải phần tương tác…</p>}><SqlBasicVisual key={topic.id} topicId={topic.id} /></Suspense>}{advancedSql && <Suspense fallback={<p role="status">Đang tải phần tương tác…</p>}><SqlAdvancedVisual key={topic.id} topicId={topic.id} /></Suspense>}<Suspense fallback={<p role="status">Đang tải phần tương tác…</p>}><TheoryPlayground key={`${topic.id}-${example}`} topic={{ ...topic, example }} /></Suspense>{advancedSql && topic.walkthrough && <section className="sql-lesson-reading" id="knowledge-reading"><h2>Đọc ví dụ và kiểm chứng</h2>{topic.walkthrough.map((paragraph, index) => <p key={index}><SqlLessonText text={paragraph} /></p>)}{topic.exercise && <p className="sql-lesson-exercise"><strong>Tự kiểm tra: </strong><SqlLessonText text={topic.exercise} /></p>}</section>}{compactPython && <details className="python-lesson-reference" id="knowledge-demo"><summary>{beginnerPython ? 'Xem hướng dẫn từng bước' : 'Xem minh họa từng bước'}</summary>{topic.id.startsWith('py-zero-') && <Suspense fallback={<p role="status">Đang tải phần tương tác…</p>}><PythonFoundationVisual key={topic.id} topicId={topic.id} /></Suspense>}{topic.id.startsWith('py-da-basic-') && <Suspense fallback={<p role="status">Đang tải phần tương tác…</p>}><PythonAnalystVisual key={topic.id} topicId={topic.id} /></Suspense>}</details>}<section className="knowledge-notes" id="knowledge-notes"><h2>{compactPython || advancedSql || basicSql ? 'Cần nhớ' : 'Những điều cần nhớ'}</h2><ul>{(compactPython ? [topic.sections.find(section => section.title === 'Lỗi dễ gặp và cách tránh' || section.title === 'Đọc kết quả và tránh nhầm')?.text ?? topic.notes[0]].filter(Boolean) : topic.notes).map((note) => <li key={note}>{compactPython ? <PythonLessonText text={note} example={example} /> : advancedSql || basicSql ? <SqlLessonText text={note} /> : note}</li>)}</ul></section>{!compactPython && !advancedSql && !basicSql && <div className="knowledge-course-offer"><SqlCourseButton /></div>}<div className={compactPython || advancedSql || basicSql ? 'python-lesson-footer' : undefined}><TheoryProgress course={course} lesson={topic.id} compact={compactPython || advancedSql || basicSql} onComplete={() => { const next = topics[topicIndex + 1]; if (next) goToLesson(next.id) }} />{focusedLesson && <nav className="python-lesson-paging" aria-label="Điều hướng bài học"><button disabled={topicIndex === 0} onClick={() => goToLesson(topics[topicIndex - 1].id)}><span>Bài trước</span>{topics[topicIndex - 1]?.title ?? 'Đầu lớp học'}</button><span>{topicIndex + 1} / {topics.length}</span><button disabled={topicIndex === topics.length - 1} onClick={() => goToLesson(topics[topicIndex + 1].id)}><span>Bài tiếp theo</span>{topics[topicIndex + 1]?.title ?? 'Cuối lớp học'}</button></nav>}</div></article></div></main></div>
}
