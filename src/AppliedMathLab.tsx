import AnswerReveal from './AnswerReveal'
import {mathEditableLessons} from './mathEditableLessons'
import useEditableLessons from './useEditableLessons'
import {useRef,useState} from 'react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import {initialLesson,TheoryProgress,useLearningProgress} from './LearningProgress'
import {appliedMathCurriculum,appliedMathTitle,appliedMathIntroduction} from './appliedMathCurriculum'
import {appliedMathCourseLessons} from './appliedMathLessons'
import AppliedMathIntroduction from './AppliedMathIntroduction'
import ThinkingCharacters from './ThinkingCharacters'
import './AppliedMathReading.css'
import type {LearningRoute} from './routeModel'
export default function AppliedMathLab({onLanguage,onSection}:{onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}) {
 const editedMathLessons=useEditableLessons('theory/applied-math',mathEditableLessons)
 const editedCourseLessons=useEditableLessons('theory/applied-math',appliedMathCourseLessons)
 const {entries,update,status}=useLearningProgress()
 const [active,setActive]=useState(()=>initialLesson('theory/applied-math',editedCourseLessons,entries))
 const [answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(''),[show,setShow]=useState(false)
 const [caseAnswer,setCaseAnswer]=useState(''),[choice,setChoice]=useState<number | null>(null),[caseFeedback,setCaseFeedback]=useState('')
 const [foundationPassed,setFoundationPassed]=useState(false),[casePassed,setCasePassed]=useState(false)
 const isIntroduction=active===appliedMathIntroduction.id
 const index=Math.max(0,editedMathLessons.findIndex(item=>item.id===active))
 const selected=editedCourseLessons.find(item=>item.id===active) ?? appliedMathIntroduction
 const lesson=editedMathLessons[index]
 const depth=lesson.depth
 const reading=lesson.reading
 const latestLesson=useRef(lesson.id)
 latestLesson.current=lesson.id
 const [checking,setChecking]=useState(false)
 const hasCase=index%3===2
 const isScaleComparison=lesson.id==='math-12-3'
 const answerCorrect=feedback.startsWith('Chính xác')
 function complete(){update({course:'theory/applied-math',lesson:lesson.id,completed:true})}
 async function checkCase(){
  if(checking)return
  const value=caseAnswer.trim().replace(',','.')
  if(!value || !Number.isFinite(Number(value)) || choice===null){setCaseFeedback('Nhập kết quả và chọn một kết luận trước khi kiểm tra.');return}
  const result=await checkOnServer('case',value,choice);if(!result)return
  const {correct,numericCorrect}=result
  setCaseFeedback(correct?'Chính xác. Bạn đã giải đúng cả phép tính và cách đọc kết quả.':numericCorrect?'Phép tính đúng. Hãy xem lại kết luận: dữ liệu cho phép khẳng định đến đâu?':'Kết quả tính chưa đúng. Hãy kiểm tra phạm vi, mẫu số và các bước trung gian.')
  if(correct){setCasePassed(true);if(foundationPassed)complete()}
 }
 async function checkOnServer(stage:'foundation'|'case',value:string,choice?:number|null){
  const id=lesson.id;setChecking(true)
  try{
   const r=await fetch('/api/learning/answer-check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({course:'theory/applied-math',lesson:id,stage,value,choice})}),data=await r.json()
   if(!r.ok)throw Error(data.error||'Chưa kiểm tra được bài. Bạn thử lại nhé.')
   if(latestLesson.current!==id)return null
   return data as {correct:boolean;numericCorrect?:boolean}
  }catch(e){if(latestLesson.current===id)(stage==='case'?setCaseFeedback:setFeedback)(e instanceof Error?e.message:'Chưa kiểm tra được bài.');return null}
  finally{if(latestLesson.current===id)setChecking(false)}
 }
 function select(id:string){latestLesson.current=id;setChecking(false);setCaseAnswer('');setChoice(null);setCaseFeedback('');setFoundationPassed(false);setCasePassed(false);setActive(id);setAnswer('');setFeedback('');setShow(false);const url=new URL(location.href);url.searchParams.set('lesson',id);history.replaceState(null,'',url.pathname+url.search);window.scrollTo({top:0,behavior:'instant'})}
 async function check(){
  if(checking)return
  const normalized=answer.trim().replace(',','.')
  if(!normalized){setFeedback('Hãy nhập kết quả trước khi kiểm tra.');return}
  if(!Number.isFinite(Number(normalized))){setFeedback('Nhập một số, dùng dấu phẩy hoặc dấu chấm cho phần thập phân.');return}
  const result=await checkOnServer('foundation',normalized);if(!result)return
  const {correct}=result
  setFeedback(isScaleComparison?(correct?'Chính xác! Nhóm B có 6 sự cố trên 1.000 lượt, thấp hơn nhóm A.':'Thử xem lại: Nhóm B có 12 sự cố trên 2.000 lượt. Bạn cần quy đổi về 1.000 lượt.'):correct?(hasCase?'Chính xác phần nền tảng. Hoàn thành tình huống cuối nhóm để kết thúc bài.':'Chính xác! Bạn đã hoàn thành bài này.'):'Chưa đúng. Kiểm tra lại đơn vị và số được dùng làm mốc nhé.')
  if(correct){setFoundationPassed(true);if(!hasCase || casePassed)complete()}
 }
 return <div className="app-shell ai-shell ai-docs-shell applied-math-shell"><aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>TOÁN ỨNG DỤNG</span><span>{isIntroduction?1:index+2}/37</span></div><KnowledgeTopicNav topics={editedCourseLessons} selected={selected} onSelect={select}/></aside><main className="main-area"><AppNavigation language="statistics" section="knowledge" onLanguage={onLanguage} onSection={onSection} theoryTitle={appliedMathTitle} trail={appliedMathTitle}/><div className="ai-mobile-lesson-picker"><label htmlFor="math-lesson">Chọn bài · Giới thiệu và 36 bài</label><select id="math-lesson" value={active} onChange={e=>select(e.target.value)}><option value={appliedMathIntroduction.id}>{appliedMathIntroduction.title}</option>{appliedMathCurriculum.map(group=><optgroup key={group.id} label={group.title}>{editedMathLessons.filter(item=>item.category===group.title).map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>)}</select></div><article className="applied-math-main">{isIntroduction?<><header><p className="eyebrow">Trước khi bắt đầu · Bài giới thiệu</p><h1>{appliedMathIntroduction.title}</h1><p className="math-lesson-meta">Một vài lời trước khi cùng nhau học toán ứng dụng</p></header><AppliedMathIntroduction/><TheoryProgress course="theory/applied-math" lesson={appliedMathIntroduction.id} onComplete={()=>select(editedMathLessons[0].id)}/><nav className="math-pagination" aria-label="Điều hướng bài"><span>Giới thiệu · 1 / 37</span><button onClick={()=>select(editedMathLessons[0].id)}>Bắt đầu bài đầu tiên →</button></nav></>:<><header><p className="eyebrow">{lesson.category} · Bài {index+1}/36</p><h1>{lesson.title}</h1>{isScaleComparison && <p className="math-subtitle">Tại sao đơn vị có nhiều sự cố hơn chưa chắc hoạt động kém hơn?</p>}<p className="math-lesson-meta">Nhóm {Math.floor(index/3)+1}/12 · Có bài tự tính{hasCase?' và tình huống cuối nhóm':''}</p></header><section className="math-application math-reading"><h2>Một tình huống trong công việc</h2><ThinkingCharacters lessonId={lesson.id} story={reading}/><p>{lesson.application.context}</p>{isScaleComparison && <table className="math-comparison-table"><caption>Số liệu giả lập của hai nhóm vận hành</caption><thead><tr><th scope="col">Chỉ số</th><th scope="col">Nhóm A</th><th scope="col">Nhóm B</th></tr></thead><tbody><tr><th scope="row">Số sự cố</th><td>10</td><td>12</td></tr><tr><th scope="row">Số lượt hoạt động</th><td>1.000</td><td>2.000</td></tr><tr><th scope="row">Sự cố/1.000 lượt</th><td>10</td><td>{answerCorrect || show?'6':'?'}</td></tr></tbody></table>}</section><section className="math-concept math-reading"><h2>Hiểu phép tính trước khi áp dụng</h2><p>{lesson.concept.definition}</p>{isScaleComparison?<div className="math-scale-formula"><p>Tần suất quy đổi</p><div className="math-scale-expression" role="math" aria-label="Tần suất quy đổi bằng số sự cố chia tổng số lượt nhân 1.000"><span className="math-fraction"><span>Số sự cố</span><span>Tổng số lượt</span></span><span>× 1.000</span></div><p>Đơn vị: sự cố / 1.000 lượt</p></div>:<p className="math-concept-formula">{lesson.concept.formula}</p>}{reading.paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}</section><section className="math-practice" aria-label="Bài tập thực hành"><h2 className="math-exercise-heading">Đến lượt bạn!</h2><span className="math-practice-tag">Thực hành</span><p className="math-question">{lesson.question}</p><form className="math-answer" onSubmit={e=>{e.preventDefault();check()}}><label htmlFor="math-answer">Kết quả của bạn{lesson.unit && ` (${lesson.unit})`}</label><div><input id="math-answer" inputMode="decimal" autoComplete="off" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Nhập số, không kèm đơn vị"/><button type="submit" disabled={checking}>{checking?'Đang kiểm tra…':'Kiểm tra'}</button></div><p>Không dùng dấu phân cách hàng nghìn. Các số liệu là ví dụ giả lập.</p>{feedback && <div className={answerCorrect?'math-feedback is-correct':'math-feedback'}><p role="status">{feedback}</p>{isScaleComparison && answerCorrect && <p>Tần suất sự cố thấp hơn chưa đủ để kết luận toàn diện rằng nhóm B an toàn hơn. Cần xem thêm mức độ nghiêm trọng, điều kiện hoạt động và cách ghi nhận sự cố.</p>}{hasCase && answerCorrect && <p>Tiếp tục tình huống cuối nhóm bên dưới để hoàn thành bài.</p>}</div>}</form><AnswerReveal<{formula:string;note:string;application:{interpretation:string}}> course="theory/applied-math" lesson={lesson.id} label="Xem cách tính và lời giải" onOpenChange={setShow}>{content=><section className="math-solution"><h2>Cách tính</h2><p className="math-formula">{content.formula}{lesson.unit&&` ${lesson.unit}`}</p><p>{content.note}</p><h2>Đọc kết quả để làm gì?</h2><p>{content.application.interpretation}</p></section>}</AnswerReveal></section>{hasCase && <section className="math-case" aria-labelledby="math-case-title"><p className="math-case-kicker">Tình huống cuối nhóm · Vận dụng</p><h2 id="math-case-title">{depth.title}</h2><p>{depth.scenario}</p><form onSubmit={e=>{e.preventDefault();checkCase()}}><label htmlFor="math-case-answer">{depth.question}</label><input id="math-case-answer" inputMode="decimal" autoComplete="off" value={caseAnswer} onChange={e=>setCaseAnswer(e.target.value)} placeholder={depth.unit || 'Nhập số thập phân'}/><p className="math-case-hint">{depth.precision>0?`Làm tròn đến ${depth.precision} chữ số thập phân.`:'Nhập kết quả nguyên.'} Các số liệu là giả lập.</p><fieldset><legend>{depth.conclusion}</legend>{depth.choices.map((text,i)=><label className="math-case-choice" key={text}><input type="radio" name="math-conclusion" checked={choice===i} onChange={()=>setChoice(i)}/><span>{text}</span></label>)}</fieldset><button className="math-case-submit" type="submit" disabled={checking}>Kiểm tra tình huống</button>{caseFeedback && <p role="status">{caseFeedback}</p>}</form><AnswerReveal<{depth:typeof depth}> course="theory/applied-math" lesson={lesson.id} label="Xem phân tích từng bước">{content=><div className="math-case-solution"><h3>Lập luận và cách tính</h3><ol>{content.depth.steps.map(step=><li key={step}>{step}</li>)}</ol><p><strong>Kết luận: </strong>{content.depth.choices[content.depth.correctChoice]}</p><h3>Giới hạn của kết luận</h3><p>{content.depth.limitation}</p></div>}</AnswerReveal></section>}<nav className="math-pagination" aria-label="Điều hướng bài"><button onClick={()=>select(index===0?appliedMathIntroduction.id:editedMathLessons[index-1].id)}>← Bài trước</button><span>{entries.some(item=>item.course==='theory/applied-math' && item.lesson===active && item.completed)?'Đã hoàn thành':`${index+1} / 36`}</span><button disabled={index===35} onClick={()=>select(editedMathLessons[index+1].id)}>Bài tiếp →</button></nav></>}<p className="learning-explanation">{status}</p><details className="math-program"><summary>Chương trình lớp học · 1 bài giới thiệu và 36 bài học</summary><ol>{appliedMathCurriculum.map(group=><li key={group.id}><strong>{group.title}</strong><p>{group.topics}</p></li>)}</ol></details></article></main></div>
}
