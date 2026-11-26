import AnswerReveal from './AnswerReveal'
import ExcelFigure from './ExcelFigure'
import {useState} from 'react'
import {ArrowLeft,ArrowRight,Download,FileSpreadsheet} from 'lucide-react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import {initialLesson,TheoryProgress,useLearningProgress} from './LearningProgress'
import useEditableLessons from './useEditableLessons'
import type {LearningRoute} from './routeModel'
import {excelCourse,excelLessons,excelTitle,type ExcelBlock} from './excelLessons'
import './ExcelLab.css'

function Blocks({blocks}:{blocks:ExcelBlock[]}){
 const nodes=[]
 for(let i=0;i<blocks.length;i++){
  const block=blocks[i]
  if(block.kind==='item'||block.kind==='step'){
   const kind=block.kind,items=[block.text]
   while(blocks[i+1]?.kind===kind)items.push(blocks[++i].text)
   const content=items.map((text,j)=><li key={j}>{text}</li>)
   nodes.push(kind==='step'?<ol className="excel-action-steps" key={i}>{content}</ol>:<ul key={i}>{content}</ul>)
  }else if(block.kind==='image')nodes.push(<ExcelFigure key={i} src={block.src} caption={block.text} sourceUrl={block.url} sourceName={block.source}/>)
  else if(block.kind==='heading')nodes.push(<h3 key={i}>{block.text}</h3>)
  else if(block.kind==='code')nodes.push(<pre className="excel-formula" key={i}><code>{block.text}</code></pre>)
  else nodes.push(<div className="excel-copy" key={i}>{block.text.split(/\n\s*\n/).map((paragraph,j)=><p key={j}>{paragraph}</p>)}</div>)
 }
 return nodes
}
function FractionDemo(){
 const [value,setValue]=useState('0.75'),[format,setFormat]=useState('fraction')
 const number=Number(value.replace(',','.')),valid=value.trim()!==''&&Number.isFinite(number)&&Math.abs(number)<=1000000
 let numerator=0,denominator=1,error=Infinity
 if(valid)for(let d=1;d<=99;d++){const n=Math.round(Math.abs(number)%1*d),diff=Math.abs(Math.abs(number)%1-n/d);if(diff<error){error=diff;numerator=n;denominator=d}}
 const whole=Math.floor(Math.abs(number))+(numerator===denominator?1:0)
 const fraction=numerator===0||numerator===denominator?'':`${numerator}/${denominator}`
 const display=!valid?'—':format==='number'?number.toLocaleString('vi-VN',{maximumFractionDigits:6}):format==='percent'?number.toLocaleString('vi-VN',{style:'percent',maximumFractionDigits:2}):`${number<0?'-':''}${whole?whole:''}${whole&&fraction?' ':''}${fraction}${!whole&&!fraction?'0':''}`
 return <section className="excel-demo" aria-label="Thử định dạng phân số"><div><span className="excel-demo-label">THỬ TRỰC TIẾP</span><h2>Cùng một giá trị, ba cách hiển thị</h2><p>Đổi định dạng rồi so sánh ô tính và giá trị dùng cho phép nhân.</p></div><div className="excel-demo-controls"><label>Giá trị số<input aria-label="Giá trị số" inputMode="decimal" value={value} onChange={e=>setValue(e.target.value)}/></label><label>Định dạng<select aria-label="Định dạng" value={format} onChange={e=>setFormat(e.target.value)}><option value="fraction">Fraction · tối đa 2 chữ số</option><option value="number">Number</option><option value="percent">Percentage</option></select></label></div><div className="excel-demo-result" role="status"><span><small>Ô A2 hiển thị</small><strong>{display}</strong></span><span><small>=A2*4</small><strong>{valid?(number*4).toLocaleString('vi-VN',{maximumFractionDigits:6}):'—'}</strong></span></div><p className="excel-demo-caption">Minh họa định dạng số; nhập từ −1.000.000 đến 1.000.000. Phân số hiển thị có thể xấp xỉ, phép nhân vẫn dùng giá trị nhập ban đầu.</p></section>
}
const monthly:Record<string,number[]>={P01:[100,150,120],P02:[200,180,240],P03:[300,250,350]}
function DashboardDemo(){
 const [product,setProduct]=useState('P01')
 return <section className="excel-demo" aria-label="Thử dashboard động"><span className="excel-demo-label">THỬ TRỰC TIẾP</span><h2>Chọn sản phẩm, xem biểu đồ thay đổi</h2><label className="excel-product-picker">Sản phẩm<select aria-label="Sản phẩm" value={product} onChange={e=>setProduct(e.target.value)}>{Object.keys(monthly).map(id=><option key={id}>{id}</option>)}</select></label><pre className="excel-formula"><code>=VLOOKUP($F$2,$A$2:$D$4,2,FALSE)</code></pre><div className="excel-mini-chart" role="img" aria-label={`Doanh thu ${product}: ${monthly[product].join(', ')} VND`}>
 {monthly[product].map((value,i)=><div key={i}><strong>{value}</strong><span style={{height:`${value/350*125}px`}}/><small>Tháng {i+1}</small></div>)}
 </div><p className="excel-demo-caption">Dữ liệu minh họa cùng sheet Monthly trong file thực hành. Tại Excel, danh sách chọn nằm ở F2; ba cột kết quả lần lượt dùng chỉ số cột 2, 3, 4.</p></section>
}
export default function ExcelLab({onLanguage,onSection}:{onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const lessons=useEditableLessons(excelCourse,excelLessons),{entries}=useLearningProgress()
 const [activeId,setActiveId]=useState(()=>initialLesson(excelCourse,lessons,entries))
 const index=Math.max(0,lessons.findIndex(item=>item.id===activeId)),lesson=lessons[index]
 const groups=[...new Set(lessons.map(item=>item.category))]
 function select(id:string){setActiveId(id);window.scrollTo({top:0,behavior:'instant'})}
 return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell excel-shell">
  <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>{excelTitle}</span><span>{index+1}/{lessons.length}</span></div><KnowledgeTopicNav topics={lessons} selected={lesson} onSelect={select}/></aside>
  <main className="main-area"><AppNavigation language="excel" section="knowledge" onLanguage={onLanguage} onSection={onSection} trail={lesson.category}/>
   <div className="ai-mobile-lesson-picker"><label htmlFor="excel-lesson">Excel · Chọn bài</label><select id="excel-lesson" value={lesson.id} onChange={e=>select(e.target.value)}>{groups.map(group=><optgroup key={group} label={group}>{lessons.filter(item=>item.category===group).map(item=><option key={item.id} value={item.id}>{item.id.slice(-2)} · {item.title}</option>)}</optgroup>)}</select></div>
   <div className="ai-docs-layout"><article className="ai-doc-article excel-article" key={lesson.id}>
    <header className="ai-doc-header"><p className="ai-doc-breadcrumb">{excelTitle} <span>/</span> {lesson.category}</p><p className="ai-doc-kicker">BÀI {String(index+1).padStart(2,'0')} · {lessons.length} BÀI HỌC · {groups.length} CHUYÊN MỤC</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p></header>
    {lesson.goals&&<section className="excel-learning-goals" aria-label="Mục tiêu bài Excel"><h2>Sau bài này, bạn sẽ làm được</h2><ul>{lesson.goals.map(goal=><li key={goal}>{goal}</li>)}</ul></section>}
    <div className="excel-course-material"><FileSpreadsheet size={25}/><div><strong>File thực hành dùng cùng series</strong><span>Bảng tính, dữ liệu mẫu và kết quả để đối chiếu</span></div><a href="/downloads/excel-data-analyst-practice.xlsx" download><Download size={16}/>Tải Excel</a>{lesson.id==='excel-23'&&<a href="/downloads/excel-data-analyst.db" download><Download size={16}/>Tải SQLite</a>}</div>
    <details className="excel-lesson-outline" open><summary>Nội dung bài học</summary><nav aria-label="Mục lục bài Excel">{lesson.sections.map(section=><a key={section.id} href={`#excel-${section.id}`}>{section.title}</a>)}<a href="#excel-exercise">Đến lượt bạn</a></nav></details>
    {lesson.id==='excel-04'&&<FractionDemo/>}{lesson.id==='excel-21'&&<DashboardDemo/>}
    {lesson.sections.map(section=><section className="ai-doc-section" id={`excel-${section.id}`} key={section.id}><h2>{section.title}</h2><Blocks blocks={section.blocks}/></section>)}
    <section className="ai-doc-section" id="excel-exercise"><p className="excel-demo-label">ĐẾN LƯỢT BẠN</p><p>{lesson.exercise}</p><AnswerReveal<{answer:string}> course={excelCourse} lesson={lesson.id} label="Xem gợi ý và kết quả đối chiếu">{content=><p>{content.answer}</p>}</AnswerReveal><aside className="ai-doc-note"><strong>Ghi nhớ khi làm bài</strong><ul>{lesson.notes.map(note=><li key={note}>{note}</li>)}</ul></aside></section>
    <nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button disabled={index===0} onClick={()=>select(lessons[index-1].id)}><ArrowLeft size={16}/><span><small>Bài trước</small>{lessons[index-1]?.title??'Bắt đầu series'}</span></button><button disabled={index===lessons.length-1} onClick={()=>select(lessons[index+1].id)}><span><small>Bài tiếp</small>{lessons[index+1]?.title??'Hoàn thành series'}</span><ArrowRight size={16}/></button></nav>
    <TheoryProgress course={excelCourse} lesson={lesson.id} onComplete={()=>{if(lessons[index+1])select(lessons[index+1].id)}}/>
   </article></div>
  </main>
 </div>
}
