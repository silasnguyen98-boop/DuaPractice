import AnswerReveal from './AnswerReveal'
import {courseForPath} from './courseAccess'
import {useState} from 'react'
import {Download} from 'lucide-react'
import ThinkingCharacters from './ThinkingCharacters'
import type {ThinkingCharacterScene} from './thinkingCharactersContent'
import './ThinkingVisual.css'
import './MarketingLessonBody.css'

type ChartView = {label:string;unit:string;values:number[];note:string}
type Visual = {title:string;note:string} & ({kind:'flow';steps:string[]}|{kind:'bars'|'funnel';labels:string[];values:number[];unit:string;views?:ChartView[]})
export type MarketingLesson = {
 id:string;title:string;category?:string;heading:string;intro:string;sections:{title:string;text:string}[]
 learningSupport?:{terms:{term:string;meaning:string}[];explanation:string;question:string;hint:string;answer:string}
 goals?:string[]
 story?:{scene:ThinkingCharacterScene;question:string;answer:string;description:string}
 table?:{caption:string;columns:string[];rows:(string|number)[][]}
 visual?:Visual
 pitfall?:string
}
const format=(value:number)=>value.toLocaleString('vi-VN',{maximumFractionDigits:2})
function Paragraphs({text}:{text:string}) {return text.split('\n\n').map((paragraph,i)=><p key={i}>{paragraph}</p>)}
function MarketingVisual({visual}:{visual:Visual}) {
 const [view,setView]=useState(0)
 const selected=visual.kind==='bars'?visual.views?.[view]:undefined
 const values=visual.kind==='flow'?[]:selected?.values??visual.values
 const max=Math.max(1,...values)
 const unit=visual.kind==='flow'?'':selected?.unit??visual.unit
 return <figure className="thinking-figure thinking-growth marketing-visual" aria-label={visual.title}>
  <figcaption><h3>{visual.title}</h3></figcaption>
  {visual.kind==='flow'?<ol className="marketing-flow">{visual.steps.map((step,i)=><li key={step}><span aria-hidden="true">{i+1}</span>{step}</li>)}</ol>:<>
   {visual.kind==='bars'&&visual.views&&<div className="thinking-chart-controls" aria-label="Chọn chỉ số minh họa">{visual.views.map((option,i)=><button key={option.label} aria-pressed={view===i} onClick={()=>setView(i)}>{option.label}</button>)}</div>}
   <p className="thinking-chart-unit">Đơn vị: {unit} · Mốc bắt đầu: 0</p>
   <div className={visual.kind==='funnel'?'thinking-true-funnel':'thinking-bar-chart'}>{visual.labels.map((label,i)=><div className="marketing-bar-row" key={label}>
    <div className="thinking-funnel-heading"><span>{label}</span><strong>{format(values[i])} {unit}</strong></div>
    <div className="thinking-funnel-track"><div style={{width:`${values[i]/max*100}%`}}/></div>
    {visual.kind==='funnel'&&i>0&&values[i-1]>0&&<small>{format(values[i]/values[i-1]*100)}% từ bước trước</small>}
   </div>)}</div>
  </>}
  <p aria-live="polite">{selected?.note??visual.note}</p>
  <p className="thinking-figure-source">Số liệu và câu chuyện giả lập để học cách phân tích, không phải kết quả doanh nghiệp thực tế.</p>
 </figure>
}
function downloadTable(lesson:MarketingLesson) {
 if(!lesson.table)return
 const csv=[lesson.table.columns,...lesson.table.rows].map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}))
 const link=document.createElement('a');link.href=url;link.download=`${lesson.id}.csv`;link.click()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export default function MarketingLessonBody({lesson}:{lesson:MarketingLesson}) {
 const support=lesson.learningSupport
 return <>{support&&<aside className="marketing-terms" aria-label="Thuật ngữ trong bài"><h2>Hiểu nhanh trước khi bắt đầu</h2><dl>{support.terms.map(item=><div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>)}</dl></aside>}{lesson.sections.map((section,index)=><section className={`ai-doc-section thinking-prose${index===3?' thinking-case-conclusion':''}`} key={section.title}>
  <h2>{section.title}</h2>
  {index===1&&lesson.story&&<ThinkingCharacters lessonId={lesson.id} story={lesson.story}/>}
  <Paragraphs text={section.text}/>
  {index===0&&support&&<Paragraphs text={support.explanation}/>}
  {index===1&&lesson.table&&<>
   <div className="thinking-data-heading"><p>Số liệu giả lập · {lesson.table.rows.length} dòng</p><button className="marketing-download" onClick={()=>downloadTable(lesson)}><Download size={14} aria-hidden="true"/>Tải bảng CSV</button></div>
   <div className="thinking-data-table"><table><caption>{lesson.table.caption}</caption><thead><tr>{lesson.table.columns.map(column=><th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{lesson.table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{typeof cell==='number'?format(cell):cell}</td>)}</tr>)}</tbody></table></div>
  </>}
  {index===1&&lesson.visual&&<MarketingVisual key={lesson.id} visual={lesson.visual}/>}
  {index===2&&lesson.pitfall&&<aside className="thinking-caution"><h3>Điểm dễ nhầm</h3><p>{lesson.pitfall}</p></aside>}
 </section>)}{support&&<section className="marketing-self-check" aria-labelledby={`${lesson.id}-self-check`}><h2 id={`${lesson.id}-self-check`}>Dừng lại và thử tự giải</h2><p>{support.question}</p><details><summary>Xem gợi ý</summary><p>{support.hint}</p></details><AnswerReveal<MarketingLesson> course={courseForPath(location.pathname)?.id??'theory/domain-knowledge'} lesson={lesson.id} label="Xem lời giải và cách hiểu">{content=><p>{content.learningSupport?.answer}</p>}</AnswerReveal></section>}</>
}
