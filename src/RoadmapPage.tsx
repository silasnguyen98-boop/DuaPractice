import CommunityGroupLink from './CommunityGroupLink'
import CourseLearningPaths from './CourseLearningPaths'
import {useLearningProgress} from './LearningProgress'
import {useCourseEnrollment} from './courseEnrollmentState'
import {useId,useRef,useState} from 'react'
import {ArrowDown,ArrowLeft,ArrowRight,BookOpen,Check,Code2,Compass,Flag,GitBranch,X} from 'lucide-react'
import {useAuth} from './authState'
import AppNavigation from './AppNavigation'
import {roadmapExtensions,roadmapStages,type RoadmapStage,type RoadmapTopic} from './roadmapContent'
import {roadmapDomains,type RoadmapPair,type RoadmapResource} from './roadmapLearning'
import {roadmapProgress,roadmapResources,resolveRoadmapResource} from './roadmapResources'
import type {LearningRoute} from './routeModel'
import './RoadmapLearning.css'

const storageKey='duadata-roadmap-progress-v1'
function readProgress(userId:string):string[]{
 try{const value:unknown=JSON.parse(localStorage.getItem(`${storageKey}:${userId}`)??'[]');return Array.isArray(value)?value.filter((id):id is string=>typeof id==='string'&&roadmapStages.some(stage=>stage.id===id)):[]}catch{return []}
}
function DataAnalystRoadmap({language,onLanguage,onSection}:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const {user}=useAuth()
 const {entries}=useLearningProgress()
 const enrollment=useCourseEnrollment()
 const catalog={...enrollment,role:user?.role}
 const userId=user?.id??'guest'
 const [localProgress,setLocalProgress]=useState(()=>({owner:userId,ids:readProgress(userId)}))
 const completed=localProgress.owner===userId?localProgress.ids:readProgress(userId)
 const [selected,setSelected]=useState<{stage:number;topic?:RoadmapTopic}>({stage:0})
 const [saveError,setSaveError]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const headingId=useId(),descriptionId=useId()
 const stage=roadmapStages[selected.stage]
 const count=roadmapStages.filter(item=>completed.includes(item.id)).length
 function open(index:number,topic?:RoadmapTopic){setSelected({stage:index,topic});if(!dialog.current?.open)dialog.current?.showModal();if(dialog.current)dialog.current.scrollTop=0}
 function toggle(id:string){
  const next=completed.includes(id)?completed.filter(item=>item!==id):[...completed,id]
  setLocalProgress({owner:userId,ids:next})
  try{localStorage.setItem(`${storageKey}:${userId}`,JSON.stringify(next));setSaveError(false)}catch{setSaveError(true)}
 }
 function resourceLink(ref:RoadmapResource,key=ref.course+':'+(ref.lesson??'')){
  const r=resolveRoadmapResource(ref,catalog)
  if(!r)return null
  const done=r.lessonIds.filter(id=>entries.some(e=>e.course===r.source.id&&e.lesson===id&&e.completed)).length
  const Icon=r.ref.embedded||r.ref.course.startsWith('practice/')?Code2:BookOpen
  return <a key={key} className="rm-course-link" data-course={r.source.id} href={r.href}><Icon size={16}/><span><strong>{r.title}</strong><small>{r.label}{ref.lesson?` · ${r.courseTitle}`:` · ${r.lessonIds.length} bài`}{user?` · ${done} hoàn thành`:''}</small></span><ArrowRight size={14}/></a>
 }
 function courseProgress(item:RoadmapStage){const p=roadmapProgress(item.learning,entries,catalog);return `${p.done}/${p.total} bài trong chặng hoàn thành`}
 function pairPanel(pair:RoadmapPair){
  if(!roadmapResources([pair],'study',catalog).length&&!roadmapResources([pair],'practice',catalog).length)return null
  return <article className="rm-pair" key={pair.id} data-pair={pair.id}><header><h3>{pair.title}</h3>{pair.note&&<p>{pair.note}</p>}</header><div className="rm-pair-columns"><section aria-label={`Tự học · ${pair.title}`}><h4><BookOpen size={15}/>Tự học</h4>{pair.study.map(r=>resourceLink(r))}</section><ArrowRight className="rm-pair-arrow" size={18}/><section aria-label={`Thực hành · ${pair.title}`}><h4><Code2 size={15}/>Thực hành</h4>{pair.practice.map(r=>resourceLink(r))}</section></div></article>
 }
 const topicStudy=selected.topic?.content?resolveRoadmapResource(selected.topic.content,catalog):undefined
 const topicPractice=selected.topic?.practice?resolveRoadmapResource(selected.topic.practice,catalog):undefined
 return <div className="app-shell general-shell roadmap-shell"><AppNavigation section="roadmap" language={language} onLanguage={onLanguage} onSection={onSection} trail="Lộ trình Data Analyst"/>
  <main className="roadmap-main">
   <div className="roadmap-heading-topline"><a className="rm-back" href="/roadmap"><ArrowLeft size={14}/>Tất cả lộ trình</a><CommunityGroupLink/></div>
   <header className="rm-header"><div><p className="rm-eyebrow"><Compass size={15}/> DUA EDU · LỘ TRÌNH HỌC DATA</p><h1>Từng bước trở thành<br/><span>Data Analyst.</span></h1><p>Bắt đầu từ nền tảng, học công cụ rồi làm dự án đầu tiên. Đi theo 8 chặng ở giữa bản đồ; bấm vào một chặng để xem mục tiêu, lớp nên học và bài thực hành tương ứng.</p><div className="rm-library-links"><a href="/theory">Thư viện Tự học <ArrowRight size={14}/></a><a href="/practice">Thư viện Thực hành <ArrowRight size={14}/></a></div><a className="rm-start" href="#rm-map">Bắt đầu lộ trình <ArrowDown size={16}/></a></div><aside className="rm-progress"><span className="rm-progress-icon"><Flag size={22}/></span><strong>Hành trình của bạn</strong><p><b>{String(count).padStart(2,'0')}</b> / {String(roadmapStages.length).padStart(2,'0')} chặng hoàn thành</p><progress max={roadmapStages.length} value={count} aria-label={`${count} trên ${roadmapStages.length} chặng hoàn thành`}/><small>Tiến độ bài học được đồng bộ theo tài khoản. Bạn tự đánh dấu khi đã đạt mục tiêu của một chặng; dấu này được lưu trên thiết bị đang dùng.</small>{saveError&&<span role="status">Chưa lưu được dấu hoàn thành trên thiết bị này.</span>}</aside></header>
   {enrollment.loading&&<p className="rm-catalog-notice" role="status">Đang đối chiếu danh mục Tự học và Thực hành…</p>}
   {enrollment.error&&<div className="rm-catalog-notice" role="alert"><p>Chưa tải được danh mục lớp học. Các liên kết sẽ xuất hiện sau khi tải lại thành công.</p><button onClick={enrollment.reload}>Tải lại danh mục</button></div>}
   <div className="rm-map-heading"><div><p className="rm-eyebrow">TỪ NỀN TẢNG ĐẾN DỰ ÁN ĐẦU TIÊN</p><h2>8 chặng từ nhập môn đến dự án</h2></div><div className="rm-legend"><span><Compass size={13}/>Chặng học chính</span><span><GitBranch size={13}/>Kỹ năng trong chặng</span><span><Check size={13}/>Đã đánh dấu</span></div></div>
   <p className="rm-map-hint">Đọc từ trên xuống theo số thứ tự. Hai bên là những kỹ năng cần nắm; bấm vào từng kỹ năng để xem giải thích và bài học liên quan. Đã biết phần nào, bạn có thể đi tiếp hoặc quay lại khi cần.</p>
   <section className="rm-map" id="rm-map" aria-label={`Lộ trình ${roadmapStages.length} chặng cho Data Analyst`}>
    <div className="rm-origin"><Compass size={17}/> BẮT ĐẦU TỪ ĐÂY</div>
    {roadmapStages.map((item,index)=><section key={item.id} className={`rm-stage ${completed.includes(item.id)?'rm-stage-done':''}`} aria-labelledby={`rm-stage-${item.id}`}>
     <div className="rm-branch rm-branch-left"><h3>{item.groups[0].title}</h3><div>{item.groups[0].topics.map(topic=><button key={topic.title} onClick={()=>open(index,topic)}>{topic.title}<ArrowRight size={12}/></button>)}</div></div>
     <div className="rm-stage-center"><button className="rm-node" onClick={()=>open(index)} aria-label={`Chặng ${index+1}: ${item.title}${completed.includes(item.id)?', đã hoàn thành':''}`}><span className="rm-node-number">{completed.includes(item.id)?<Check size={18}/>:String(index+1).padStart(2,'0')}</span><span id={`rm-stage-${item.id}`} className="rm-node-title">{item.title}</span><span className="rm-node-subtitle">{item.subtitle}</span>{user&&!enrollment.loading&&!enrollment.error&&<small className="rm-course-progress">{courseProgress(item)}</small>}<span className="rm-node-link">Xem cách học chặng này <ArrowRight size={12}/></span></button></div>
     <div className="rm-branch rm-branch-right"><h3>{item.groups[1].title}</h3><div>{item.groups[1].topics.map(topic=><button key={topic.title} onClick={()=>open(index,topic)}>{topic.title}<ArrowRight size={12}/></button>)}</div></div>
    </section>)}
    <div className="rm-destination"><Flag size={20}/><strong>Làm dự án đầu tiên của bạn</strong><span>Chọn một bài toán, phân tích dữ liệu và trình bày đề xuất. Các hướng bên dưới giúp bạn chọn chủ đề.</span></div>
   </section>
   <section className="rm-domains" aria-labelledby="rm-domains-title"><p className="rm-eyebrow"><GitBranch size={15}/> SAU KHI ĐÃ LUYỆN SQL CƠ BẢN</p><h2 id="rm-domains-title">Chọn một hướng để làm dự án</h2><p>Không cần học hết các hướng dưới đây. Chọn một ngành hoặc công việc bạn quan tâm, học phần nghiệp vụ rồi luyện trên bộ dữ liệu tương ứng.</p>{roadmapDomains.map(pairPanel)}</section>
   <section className="rm-extensions" aria-labelledby="rm-extensions-title"><p className="rm-eyebrow"><GitBranch size={14}/> HỌC THÊM THEO MỤC TIÊU</p><h2 id="rm-extensions-title">Chứng chỉ và hướng mở rộng</h2><div>{roadmapExtensions.map(item=>{
    const refs=item.courses.map(course=>({course})),available=refs.filter(r=>resolveRoadmapResource(r,catalog))
    return available.length?<article key={item.title}><GitBranch size={19}/><h3>{item.title}</h3><p>{item.text}</p>{available.map(ref=>resourceLink(ref))}</article>:null
   })}</div></section>
  </main>
  <dialog className="domain-dialog rm-dialog" ref={dialog} aria-labelledby={headingId} aria-describedby={descriptionId} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}><button className="domain-dialog-close" aria-label="Đóng chi tiết lộ trình" onClick={()=>dialog.current?.close()}><X size={20}/></button><p className="rm-eyebrow">CHẶNG {String(selected.stage+1).padStart(2,'0')} · {stage.title}</p><h2 id={headingId}>{selected.topic?.title??stage.title}</h2><p id={descriptionId}>{selected.topic?.detail??stage.subtitle}</p>
   {selected.topic?<><button className="rm-back" onClick={()=>open(selected.stage)}><ArrowLeft size={14}/>Quay lại chặng</button>{topicStudy||topicPractice?<div className="rm-pair-columns rm-topic-pair"><section aria-label="Tự học theo kỹ năng"><h3>Tự học</h3>{topicStudy&&resourceLink(topicStudy.ref)}</section><ArrowRight className="rm-pair-arrow" size={18}/><section aria-label="Thực hành theo kỹ năng"><h3>Thực hành</h3>{topicPractice?resourceLink(topicPractice.ref):roadmapResources(stage.learning,'practice',catalog).slice(0,2).map(r=>resourceLink(r.ref))}</section></div>:<><p className="rm-topic-guidance">Phần này chưa có bài riêng trong thư viện. Dùng hướng dẫn ở trên để rà soát bài đang làm; các lớp liên quan của chặng nằm bên dưới.</p>{stage.learning.map(pairPanel)}</>}</>:<><div className="rm-dialog-goal"><strong>Mục tiêu của chặng</strong><p>{stage.outcome}</p></div><section className="rm-course-list" aria-label="Tự học và thực hành trong chặng"><h3>Học phần này → luyện phần tương ứng</h3>{stage.learning.map(pairPanel)}</section><div className="rm-dialog-practice"><strong>Sản phẩm cần thử làm</strong><p>{stage.exercise}</p></div><section className="rm-skill-groups" aria-label="Kỹ năng trong chặng">{stage.groups.map(group=><div key={group.title}><h3>{group.title}</h3>{group.topics.map(topic=><button key={topic.title} onClick={()=>open(selected.stage,topic)}>{topic.title}<ArrowRight size={13}/></button>)}</div>)}</section><button className={`rm-complete ${completed.includes(stage.id)?'is-complete':''}`} aria-pressed={completed.includes(stage.id)} onClick={()=>toggle(stage.id)}><Check size={16}/>{completed.includes(stage.id)?'Đã hoàn thành chặng · Bấm để bỏ đánh dấu':'Đánh dấu hoàn thành chặng'}</button></>}
  </dialog>
 </div>
}

export default function RoadmapPage(props:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const track=new URLSearchParams(window.location.search).get('track')
 return track==='data-analyst'?<DataAnalystRoadmap {...props}/>:<CourseLearningPaths {...props} track={track}/>
}
