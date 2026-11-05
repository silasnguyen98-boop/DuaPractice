import MindsetVisual from './MindsetVisual'
import ThinkingVisual from './ThinkingVisual'
import {thinkingLessonDetails} from './thinkingLessonDetails'
import type {MindsetLesson} from './mindsetLessons'

type ReadingLesson = {
 id:string
 title:string
 sections:{title:string;text:string}[]
 table?:MindsetLesson['table']
 flow?:MindsetLesson['flow']
}

export default function ThinkingEditorialBody({lesson,conclusion}:{lesson:ReadingLesson;conclusion:string}) {
 const mindset=lesson.id.startsWith('mindset-')
 const table=mindset?lesson.table:thinkingLessonDetails[lesson.id]?.table
 return <>
  {lesson.sections.map((section,index)=><section className="ai-doc-section thinking-prose" id={mindset?`mindset-section-${index}`:['lesson-understand','lesson-data','lesson-analysis'][index]} key={index}>
   <h2>{section.title}</h2>
   {section.text.split('\n\n').map((paragraph,i)=><p key={i}>{paragraph}</p>)}
   {index===1&&<>
    {table&&<div className="thinking-data-table"><table><caption>{table.caption} · Số liệu giả lập</caption><thead><tr>{table.columns.map(column=><th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>}
    {!mindset&&<><p><a download href={`/datasets/thinking/${lesson.id}.csv`}>Tải bảng CSV của ví dụ</a></p><ThinkingVisual key={lesson.id} lessonId={lesson.id}/></>}
    {mindset&&lesson.flow&&<div id="mindset-visual"><MindsetVisual key={lesson.id} lesson={{...lesson,flow:lesson.flow.map(step=>({title:step.title.replaceAll('Paid','đã thanh toán'),detail:step.detail.replaceAll('Paid','đã thanh toán').replaceAll('funnel','các bước mua').replaceAll('Pilot','Thử nhỏ').replaceAll('metric','chỉ số')}))} as MindsetLesson} index={Number(lesson.id.slice(-2))-1}/></div>}
   </>}
  </section>)}
  <section className="ai-doc-section thinking-prose thinking-case-conclusion" id="lesson-conclusion"><h2>Điều cần nhớ và dùng vào công việc</h2><p>{conclusion}</p></section>
 </>
}
