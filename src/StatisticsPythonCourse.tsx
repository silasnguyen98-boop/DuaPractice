import {lazy, Suspense} from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import ThinkingCourse from './ThinkingCourse'
import LoadingScreen from './LoadingScreen'
import StatisticsPythonVisual from './StatisticsPythonVisual'
import {statisticsPythonCourse, statisticsPythonTitle} from './statisticsPythonCatalog'
import {statisticsPythonLessons} from './statisticsPythonLessons'
import {statisticsPythonSetup} from './statisticsPythonData'
import type {StatisticsPythonFormula} from './statisticsPythonLessonTypes'
import type {LearningRoute} from './routeModel'
import './StatisticsPythonCourse.css'

const TheoryPlayground = lazy(() => import('./TheoryPlayground'))

type Lesson = (typeof statisticsPythonLessons)[number]

const datasets = [
  ['orders', '10 đơn minh họa trong hai tháng. Giá trị đơn tính bằng nghìn đồng.'],
  ['survey', '500 người phản hồi. Giá trị 1 nghĩa là hài lòng, 0 là còn lại.'],
  ['deliveries', '180 đơn giao qua ba kênh. Thời gian giao tính bằng ngày.'],
  ['daily', '84 ngày bán hàng. Chi quảng cáo và doanh thu tính bằng triệu đồng.'],
  ['visits', '4.000 người thử trang thanh toán A/B. Mỗi người có một dòng.'],
]

function LessonOpening({lesson}: {lesson: Lesson}) {
  const targets = ['statpy-worked', 'statpy-formulas', 'statpy-python']
  return <div className="statpy-opening">
    <dl>
      <div><dt>Đó là gì?</dt><dd>{lesson.overview.concept}</dd></div>
      <div><dt>Vì sao nên học?</dt><dd>{lesson.overview.why}</dd></div>
    </dl>
    <nav className="statpy-outline" aria-label="Trong bài này">
      <strong>Trong bài này</strong>
      <ol role="list">{lesson.overview.steps.map((text, index) =>
        <li key={targets[index]}><a href={`#${targets[index]}`}>
          <span className="statpy-outline-index" aria-hidden="true">{index + 1}</span>
          <span>{text}</span>
        </a></li>)}</ol>
    </nav>
  </div>
}

function Formula({title, latex, explanation, optional}: StatisticsPythonFormula) {
  const body = <div className="statpy-formula-body">
    <div className="statpy-equation" dangerouslySetInnerHTML={{__html: katex.renderToString(latex, {
      displayMode: true, throwOnError: false, output: 'htmlAndMathml',
    })}}/>
    <p>{explanation}</p>
  </div>
  return optional
    ? <details className="statpy-formula"><summary>{title}</summary>{body}</details>
    : <div className="statpy-formula"><h3>{title}</h3>{body}</div>
}

function LessonBody({lesson}: {lesson: Lesson}) {
  return <div className="statpy-lesson">
    <div className="statpy-case">
      <p><strong>Bài toán</strong> {lesson.intro}</p>
      <StatisticsPythonVisual key={lesson.id} lessonId={lesson.id}/>
    </div>
    <section className="statpy-section statpy-worked" aria-labelledby="statpy-worked">
      <h2 id="statpy-worked">{lesson.worked.title}</h2>
      <ol>{lesson.worked.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <p className="statpy-interpretation">{lesson.worked.conclusion}</p>
    </section>
    <section className="statpy-section" aria-labelledby="statpy-concepts">
      <h2 id="statpy-concepts">Vì sao kết quả lại như vậy?</h2>
      {lesson.sections.map(({title, text}) => <div className="statpy-topic" key={title}>
        <h3>{title}</h3><p>{text}</p>
      </div>)}
    </section>
    <section className="statpy-section" aria-labelledby="statpy-formulas">
      <h2 id="statpy-formulas">Công thức và cách đọc</h2>
      {lesson.formulas.map(formula => <Formula key={formula.title} {...formula}/>)}
    </section>
    <section className="statpy-section statpy-code" aria-label="Thực hành Python" id="statpy-python">
      <details className="statpy-source">
        <summary>Dữ liệu giả lập Dưa Home dùng trong Python</summary>
        <dl>{datasets.map(([name, description]) => <div key={name}>
          <dt><code>{name}</code></dt><dd>{description}</dd>
        </div>)}</dl>
        <details>
          <summary>Xem mã tạo dữ liệu</summary>
          <pre><code>{statisticsPythonSetup}</code></pre>
        </details>
      </details>
      <Suspense fallback={<LoadingScreen compact message="Đang tải trình soạn thảo Python…"/>}>
        <TheoryPlayground topic={{id: lesson.id, language: 'python', example: lesson.example}} pythonSetup={statisticsPythonSetup}/>
      </Suspense>
    </section>
    {lesson.next && <p className="statpy-next">{lesson.next}</p>}
  </div>
}

export default function StatisticsPythonCourse(navigation: {
  onLanguage: (language: LearningRoute['language']) => void
  onSection: (section: LearningRoute['section']) => void
}) {
  return <ThinkingCourse {...navigation} language="statistics" courseId={statisticsPythonCourse}
    title={statisticsPythonTitle} lessons={statisticsPythonLessons} wideReading showGoals={false} numberedTitle
    renderLead={lesson => <LessonOpening lesson={lesson}/>}
    renderBody={lesson => <LessonBody lesson={lesson}/>}/>
}
