import {useState,type ReactNode} from 'react'
import {ArrowDown, ArrowRight} from 'lucide-react'
import ThinkingCourse from './ThinkingCourse'
import ThinkingCharacters from './ThinkingCharacters'
import DatabaseLessonMap, {DatabaseDashboard} from './DatabaseLessonMap'
import {
  databaseFoundationsCourse, databaseFoundationsLessons, databaseFoundationsTitle, joinExample,
  type DatabaseLesson, type DatabaseVisual,
} from './databaseFoundations'
import type {LearningRoute} from './routeModel'
import './DatabaseFoundationsCourse.css'

type ExampleTable = Extract<DatabaseVisual,{kind:'tables'}>['tables'][number]

function LessonHeading({level, number, id, children}: {
  level: 2 | 3; number: string; id?: string; children: ReactNode
}) {
  const Heading = level === 2 ? 'h2' : 'h3'
  return <Heading id={id} className={level === 2 ? 'database-section-heading' : 'database-subheading'}>
    <span className="database-section-number">{number}.</span> {children}
  </Heading>
}

function DataTable({title, columns, rows, emphasis = [], note}: ExampleTable) {
  return <div className="database-table-scroll">
    <table role="table" data-wide={columns.length > 3 || undefined}>
      <caption>{title}</caption>
      <thead role="rowgroup"><tr role="row">{columns.map((column, index) => {
        const [name, constraint] = column.split(' · ', 2)
        return <th role="columnheader" scope="col" key={index} data-emphasis={emphasis.includes(index) || undefined}>
          {/^[a-z][a-z_]*$/.test(name) ? <code>{name}</code> : name}
          {constraint && <small>{constraint}</small>}
        </th>
      })}</tr></thead>
      <tbody role="rowgroup">{rows.map((row, index) => <tr role="row" key={index}>
        {row.map((cell, column) => {
          const Cell = column === 0 ? 'th' : 'td'
          return <Cell key={column} scope={column === 0 ? 'row' : undefined}
            role={column === 0 ? 'rowheader' : 'cell'} data-emphasis={emphasis.includes(column) || undefined}
            data-null={cell === 'NULL' || undefined}>
            <span className="database-cell-label" aria-hidden="true">{columns[column]}</span>
            <span>{cell}</span>
          </Cell>
        })}
      </tr>)}</tbody>
      {note && <tfoot><tr><td colSpan={columns.length}>{note}</td></tr></tfoot>}
    </table>
  </div>
}

function JoinExample() {
  const [mode, setMode] = useState<'INNER JOIN' | 'LEFT JOIN'>('INNER JOIN')
  const {customers, orders} = joinExample
  const results = customers.rows.flatMap(([customerId, name]) => {
    const matches = orders.rows.filter(([,orderCustomerId]) => orderCustomerId === customerId)
    if (!matches.length && mode === 'LEFT JOIN') return [[customerId, name, 'NULL']]
    return matches.map(([orderId]) => [customerId, name, orderId])
  })
  return <>
    <div className="database-panel-grid">
      <DataTable {...customers}/>
      <DataTable {...orders}/>
    </div>
    <div className="database-join-controls">
      <div role="group" aria-label="Kiểu nối bảng">
        {(['INNER JOIN','LEFT JOIN'] as const).map(option =>
          <button key={option} type="button" aria-pressed={mode === option} onClick={() => setMode(option)}>{option}</button>)}
      </div>
      <output aria-live="polite">{results.length} dòng kết quả</output>
    </div>
    <DataTable title={`Kết quả ${mode}`} columns={['customer_id', 'Tên', 'order_id']} rows={results}/>
  </>
}

function OrderStorage({orderId, products}: Extract<DatabaseVisual, {kind: 'order-storage'}>) {
  return <div className="database-storage">
    <section className="database-storage-card">
      <h4>Quan hệ · Hai bảng</h4>
      <div className="database-storage-order">
        <span>Bảng đơn hàng</span><strong>{orderId}</strong>
      </div>
      <div className="database-storage-link"><span aria-hidden="true">↓</span> Nối bằng mã đơn</div>
      <DataTable title="Bảng dòng hàng" columns={['Mã đơn', 'Món']} emphasis={[0]}
        rows={products.map(({id,name}) => [orderId, `${name} · ${id}`])}/>
    </section>
    <section className="database-storage-card">
      <h4>Tài liệu · Một đơn</h4>
      <div className="database-storage-document">
        <div className="database-storage-order">
          <span>Mã đơn</span><strong>{orderId}</strong>
        </div>
        <div className="database-storage-items">
          <strong>Danh sách món trong đơn</strong>
          <ul>{products.map(({id,name}) => <li key={id}>{name} <span>{id}</span></li>)}</ul>
        </div>
      </div>
    </section>
  </div>
}

function LessonVisual({visual}: {visual: DatabaseVisual}) {
  switch (visual.kind) {
    case 'dashboard':
      return <DatabaseDashboard metric={visual.metric} items={visual.items}/>
    case 'join':
      return <JoinExample/>
    case 'tables':
      return <div className="database-panel-grid">{visual.tables.map(table => <DataTable key={table.title} {...table}/>)}</div>
    case 'steps':
      return <ol className="database-flow">
        {visual.steps.map(({title,text}, index) => <li key={index}>
          <div><span className="database-step-number" aria-hidden="true">{index + 1}</span><h3>{title}</h3><p>{text}</p></div>
          {index < visual.steps.length - 1 && <><ArrowRight className="database-flow-arrow" size={17} aria-hidden="true"/><ArrowDown className="database-flow-arrow-mobile" size={17} aria-hidden="true"/></>}
        </li>)}
      </ol>
    case 'compare':
      return <div className="database-compare-grid">{visual.options.map(({title,text}, index) =>
        <div className="database-example-card" key={index}><h4>{title}</h4><p>{text}</p></div>)}</div>
    case 'code':
      return <div className="database-panel-grid">{visual.examples.map(({title,text}, index) =>
        <div className="database-code" key={index}><h3>{title}</h3><pre><code>{text}</code></pre></div>)}</div>
    case 'order-storage':
      return <OrderStorage {...visual}/>
    case 'relationships':
      return <ul className="database-relationships">{visual.links.map(({left,label,right}, index) =>
        <li key={index}><strong>{left}</strong>
          <span>{label.endsWith('→') ? <>{label.slice(0, -1)}<span className="database-relationship-arrow">→</span></> : label}</span>
          <strong>{right}</strong>
        </li>)}</ul>
  }
}

function QuickCheck({check}: {check: DatabaseLesson['check']}) {
  const [selected, setSelected] = useState<number>()
  const correct = selected === check.correctIndex
  return <section className="database-check" aria-labelledby="database-check-heading">
    <LessonHeading level={2} number="3" id="database-check-heading">Câu hỏi nhanh</LessonHeading>
    <p id="database-check-question">{check.question}</p>
    <div className="database-check-options" role="group" aria-labelledby="database-check-question">
      {check.options.map((option, index) => <button key={index} type="button" aria-pressed={selected === index}
        data-result={selected === index ? (correct ? 'correct' : 'retry') : undefined}
        onClick={() => setSelected(index)}>{option}</button>)}
    </div>
    <div className="database-check-feedback" aria-live="polite">
      {selected !== undefined && (correct ? <p><strong>Đúng rồi.</strong> {check.response}</p> : <p>Chưa đúng. Bạn có thể chọn lại.</p>)}
    </div>
  </section>
}

function LessonBody({lesson}: {lesson: DatabaseLesson}) {
  const {reading,guide,illustration,visual} = lesson
  const recap = lesson.recap ?? lesson.sections.map(section => section.text)
  const map = guide.map && <DatabaseLessonMap map={guide.map}/>
  const showExampleFigure = !map || (visual.kind !== 'steps' && visual.kind !== 'compare')
  const exampleFigure = showExampleFigure && <figure className="database-diagram">
    <figcaption>{visual.title}</figcaption>
    <LessonVisual visual={visual}/>
  </figure>
  return <div className="database-lesson">
    <section className="database-theory" aria-labelledby="database-theory-heading">
      <LessonHeading level={2} number="1" id="database-theory-heading">Lý thuyết</LessonHeading>
      <div className="database-subsection">
        <LessonHeading level={3} number="1.1">{reading.heading}</LessonHeading>
        <p>{reading.theory}</p>
      </div>
      <section className="database-subsection" aria-labelledby="database-illustration-heading">
        <LessonHeading level={3} number="1.2" id="database-illustration-heading">{illustration.title}</LessonHeading>
        <div className="database-illustration"><LessonVisual visual={illustration}/></div>
      </section>
    </section>
    <section className="database-example" aria-labelledby="database-example-heading">
      <LessonHeading level={2} number="2" id="database-example-heading">{reading.exampleHeading}</LessonHeading>
      <div className="database-worked-example">
        <p>{reading.example}</p>
        {!guide.mapAfterVisual && map}
        {!guide.optionalCodeExample && exampleFigure}
        {guide.mapAfterVisual && map}
        <p>{reading.walkthrough}</p>
      </div>
      {guide.optionalCodeExample && <details className="database-code-details">
        <summary>Xem dạng bảng và JSON</summary>
        {exampleFigure}
      </details>}
      <div className="database-dialogue">
        <ThinkingCharacters lessonId={lesson.id} story={lesson.dialogue}/>
      </div>
    </section>
    <QuickCheck check={lesson.check}/>
    <details className="database-reading">
      <summary><LessonHeading level={2} number="4">Đọc sâu</LessonHeading></summary>
      <div className="database-reading-content">
        <div className="database-subsection">
          <LessonHeading level={3} number="4.1">Giải thích thêm</LessonHeading>
          {reading.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
        <div className="database-subsection">
          <LessonHeading level={3} number="4.2">Ghi nhớ nhanh</LessonHeading>
          <ul className="database-reading-recap">{recap.map((item, index) => <li key={index}>{item}</li>)}</ul>
        </div>
      </div>
    </details>
    {reading.next && <p className="database-next-lesson">{reading.next}</p>}
  </div>
}

export default function DatabaseFoundationsCourse(navigation: {
  onLanguage: (language: LearningRoute['language']) => void
  onSection: (section: LearningRoute['section']) => void
}) {
  return <ThinkingCourse {...navigation} language="da101" courseId={databaseFoundationsCourse}
    title={databaseFoundationsTitle} lessons={databaseFoundationsLessons} wideReading showGoals={false} numberedTitle
    renderBody={lesson => <LessonBody lesson={lesson}/>}/>
}
