import pythonAnalystExamples from './pythonAnalystExamples.json'
import pythonFoundationExamples from './pythonFoundationExamples.json'
import AnswerReveal from './AnswerReveal'
import {courseForPath} from './courseAccess'
import { Database } from 'lucide-react'
import type { KnowledgeTopic } from './knowledgeTopics'
import { pythonWorkedExamples } from './pythonWorkedExamples'

import {examples,type Example} from './workedExampleData'
function ExampleTable({ columns, rows, tableName, result = false }: { columns: string[]; rows: Example['input']; tableName?: string; result?: boolean }) {
  return <div className="knowledge-table"><h3 className="data-table-title"><Database size={15} aria-hidden="true" /><span className="data-table-kind">{result ? 'Kết quả' : tableName ? 'Bảng' : 'Dữ liệu đầu vào'}</span>{tableName && <code>{tableName}</code>}<span className="data-table-count">{rows.length} dòng</span></h3><table><thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, cell) => <td key={cell} className={typeof value === 'number' ? 'data-number' : undefined}>{value === 'NULL' ? <em>NULL</em> : <span className="worked-cell">{value}</span>}</td>)}</tr>)}</tbody></table></div>
}

export default function WorkedExample({ topic }: { topic: KnowledgeTopic }) {
  const example = (pythonAnalystExamples as Record<string, Example>)[topic.id] ?? (pythonFoundationExamples as Record<string, Example>)[topic.id] ?? pythonWorkedExamples[topic.id] ?? examples[topic.id]
  if (!example) return null
  const tableName = topic.language === 'sql' ? (topic.id === 'sql-cleaning' ? 'customers' : topic.id === 'sql-union' ? 'web_orders / app_orders' : 'orders') : topic.id.startsWith('pandas') ? 'df' : undefined
  return <section className="worked-example" aria-label="Ví dụ với dữ liệu cụ thể">
    <h2>{example.question}</h2>
    <ExampleTable columns={example.columns} rows={example.input} tableName={tableName} />
    <p className="knowledge-caption">Thử dự đoán kết quả trước khi mở đáp án.</p>
    <AnswerReveal<{workedExample:Example}> course={courseForPath(location.pathname)?.id??`theory/${topic.language}`} lesson={topic.id} label="Xem kết quả và giải thích">{content=><div className="worked-answer"><ExampleTable columns={content.workedExample.outputColumns??content.workedExample.columns} rows={content.workedExample.output} result/><p className="worked-reason">{content.workedExample.explanation}</p>{content.workedExample.note&&<p className="worked-note">{content.workedExample.note}</p>}</div>}</AnswerReveal>
  </section>
}
