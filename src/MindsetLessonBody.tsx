import MindsetVisual from './MindsetVisual'
import type {MindsetLesson} from './mindsetLessons'
export default function MindsetLessonBody({lesson}:{lesson:MindsetLesson}){
 return <>
 {lesson.sections.map((section,i)=><section className="ai-doc-section thinking-prose" id={`mindset-section-${i}`} key={i}><h2>{section.title}</h2>{section.text.split('\n\n').map((paragraph,j)=><p key={j}>{paragraph}</p>)}</section>)}
 <section className="ai-doc-section" id="mindset-visual"><h2>Nhìn lại cách lập luận</h2><MindsetVisual key={lesson.id} lesson={lesson} index={Number(lesson.id.slice(-2))-1}/></section>
 {lesson.table&&<section className="ai-doc-section thinking-prose" id="mindset-table"><h2>Số liệu đối chiếu</h2><div className="ai-case-table"><table><caption>{lesson.table.caption}</caption><thead><tr>{lesson.table.columns.map(column=><th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{lesson.table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div><p>Số liệu giả lập phục vụ bài học.</p></section>}
 </>
}
