import ThinkingCourse from './ThinkingCourse'
import ThinkingCharacters from './ThinkingCharacters'
import ThinkingFoundationVisual from './ThinkingFoundationVisual'
import {thinkingFoundationCourse,type ThinkingFoundationSlug,type ThinkingFoundationLesson} from './thinkingFoundationCourses'
import type {LearningRoute} from './routeModel'
function Paragraphs({text}:{text:string}){return <>{text.split('\n\n').filter(Boolean).map((paragraph,i)=><p key={i}>{paragraph}</p>)}</>}
const number=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2})
export function ThinkingFoundationLessonBody({lesson}:{lesson:ThinkingFoundationLesson}){
 const {detail}=lesson
 const csvVersion=(Array.from(JSON.stringify([detail.table.columns,detail.table.rows])).reduce((hash,character)=>(Math.imul(hash,31)+character.charCodeAt(0))|0,0)>>>0).toString(36)
 return <div className="foundation-reading">
 <section className="ai-doc-section thinking-prose" id="lesson-understand"><h2>Bạn đang giải quyết việc gì?</h2><Paragraphs text={lesson.sections[1].text}/><ThinkingCharacters lessonId={lesson.id} story={lesson.story}/></section>
 <section className="ai-doc-section thinking-prose" id="lesson-concept"><h2>{detail.explanation.title}</h2><Paragraphs text={lesson.sections[0].text}/><Paragraphs text={detail.explanation.text}/></section>
 <section className="ai-doc-section thinking-prose" id="lesson-data"><h2>Cùng đọc bảng dữ liệu</h2>{detail.tableGuide&&<Paragraphs text={detail.tableGuide}/>}
 <div className="thinking-data-heading"><p>Bảng dữ liệu · {detail.table.rows.length} dòng</p><a download href={`/datasets/thinking-foundations/${lesson.id}.csv?v=${csvVersion}`}>Tải bảng CSV</a></div>
 <div className="thinking-data-table"><table><caption>{detail.table.caption}</caption><thead><tr>{detail.table.columns.map((column,i)=><th key={i} scope="col">{column}</th>)}</tr></thead><tbody>{detail.table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th key={j} scope="row">{cell}</th>:<td key={j}>{typeof cell==='number'?number.format(cell):cell}</td>)}</tr>)}</tbody></table></div>
 <ThinkingFoundationVisual key={lesson.id} lesson={lesson}/></section>
 <section className="ai-doc-section thinking-prose" id="lesson-analysis"><h2>{detail.worked.title}</h2><Paragraphs text={detail.worked.text}/><aside className="thinking-caution"><h3>Điểm dễ nhầm</h3><p>{detail.pitfall}</p></aside></section>
 <section className="ai-doc-section thinking-prose thinking-case-conclusion" id="lesson-conclusion"><h2>Kết luận từ tình huống</h2><Paragraphs text={detail.conclusion}/></section>
 {detail.application&&<section className="ai-doc-section thinking-prose" id="lesson-application"><h2>Đưa vào công việc</h2><Paragraphs text={detail.application}/></section>}
 {detail.bridge&&<section className="ai-doc-section thinking-prose" id="lesson-connection"><h2>Nối sang bước tiếp theo</h2><Paragraphs text={detail.bridge}/></section>}
 </div>
}
export default function ThinkingFoundationCourse({slug,...navigation}:{slug:ThinkingFoundationSlug;onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const course=thinkingFoundationCourse(slug)
 return <ThinkingCourse key={course.id} {...navigation} language="da101" courseId={course.id} title={course.title} lessons={course.lessons} wideReading renderBody={lesson=><ThinkingFoundationLessonBody lesson={lesson as ThinkingFoundationLesson}/>}/>
}
