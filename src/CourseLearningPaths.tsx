import CommunityGroupLink from './CommunityGroupLink'
import {useEffect,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Check,Code2,Compass,Flag,Award,Flame} from 'lucide-react'
import AppNavigation from './AppNavigation'
import CourseCoverGraphic from './CourseCoverGraphic'
import CourseParticipants from './CourseParticipants'
import {useAuth} from './authState'
import {useCourseEnrollment} from './courseEnrollmentState'
import {useLearningProgress} from './LearningProgress'
import {memberCourseLabel} from './courseAccess'
import {resolveCourseLearningPath} from './resolveCourseLearningPath'
import type {LearningPathDefinition} from '../shared/learning-paths'
import type {LearningRoute} from './routeModel'
import type {GraphicKind} from './CourseCoverGraphic'
import './CourseLearningPaths.css'
export type LearningPathPageProps={language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}
const kindLabel={study:'Tự học',practice:'Thực hành',certificate:'Thi chứng chỉ'}
export default function CourseLearningPaths({track,embedded=false,...navigation}:LearningPathPageProps&{track?:string|null;embedded?:boolean}){
 const {user}=useAuth(),enrollment=useCourseEnrollment(),{entries,status,retry}=useLearningProgress()
 const [definitions,setDefinitions]=useState<LearningPathDefinition[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[version,setVersion]=useState(0)
 useEffect(()=>{const controller=new AbortController();setLoading(true);setError('');setDefinitions([]);fetch('/api/learning/paths',{cache:'no-store',signal:controller.signal}).then(async r=>{const value=await r.json();if(!r.ok||!Array.isArray(value.paths))throw Error(value.error??'Chưa tải được lộ trình.');return value.paths as LearningPathDefinition[]}).then(value=>{if(!controller.signal.aborted)setDefinitions(value)}).catch(e=>{if(!controller.signal.aborted)setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)});return()=>controller.abort()},[user?.id,version])
 const paths=definitions.map(path=>resolveCourseLearningPath(path,{...enrollment,role:user?.role},entries)),selected=paths.find(path=>path.id===track)
 const next=selected?.levels.flatMap(l=>l.nodes).find(n=>!n.complete)??selected?.levels[0]?.nodes[0]
 const failed=error||enrollment.error,pending=loading||enrollment.loading
 function href(node:NonNullable<typeof next>){
  if(enrollment.enrollments.some(e=>e.course===node.source.id&&e.status==='approved')&&!node.complete){const url=new URL(node.href,location.origin);url.searchParams.set('lesson',node.nextLesson);return url.pathname+url.search}
  return node.href
 }
 const reload=()=>{setVersion(v=>v+1);enrollment.reload()}
 function cover(course:string):GraphicKind{return course.includes('sql')?'sql':course.includes('python')?'python':course.includes('excel')?'sheets':'foundation'}
 const Content=embedded?'div':'main'
 const content=<Content className="learning-path-main">{selected&&<div className="learning-path-detail-toolbar"><a className="learning-path-back" href="/roadmap"><ArrowLeft size={15}/>Tất cả lộ trình</a></div>}
  <header className={`learning-path-heading${selected?' is-detail':''}`}><div>{!selected&&<div className="learning-path-heading-topline"><span className="learning-path-kicker"><Compass size={15}/>TIỆM DỨA · GÓC TỰ HỌC</span></div>}<div className="learning-path-title-row"><h1>{selected?selected.title:<>Học theo <em>lộ trình.</em></>}</h1><CommunityGroupLink/></div><p>{selected?selected.description:'Chọn điều bạn muốn giỏi hơn. Dứa sắp sẵn các lớp, bạn cứ từng bước tiến lên.'}</p>{selected&&!!selected.levels.length&&<div className="learning-path-detail-meta"><span><Flag size={15}/>{selected.levels.length} level</span><span>{selected.nodeCount} lớp &amp; bộ ôn tập</span>{typeof selected.participantCount==='number'&&<CourseParticipants policy={{id:`learning-path/${selected.id}`,participantCount:selected.participantCount,participantAvatars:selected.participantAvatars}} label="bạn đã tham gia" title="Số người đã ghi danh ít nhất một lớp trong lộ trình; mỗi người được đếm một lần."/>}</div>}</div>
  </header>
  {selected&&!pending&&!failed&&!!selected.levels.length&&<aside className="learning-path-summary learning-path-progress-strip"><div className="learning-path-progress-copy"><span>TIẾN ĐỘ CỦA BẠN</span><p>{selected.done}/{selected.total} bài đã hoàn thành</p></div><div className="learning-path-progress-meter"><progress value={selected.done} max={Math.max(1,selected.total)} aria-label="Tiến độ lộ trình"/><strong>{selected.total?(Math.round(selected.done/selected.total*1000)/10).toLocaleString('vi-VN'):0}%</strong></div>{next&&<a href={href(next)}>{selected.completedLevels===selected.levels.length?'Ôn lại lộ trình':selected.done?'Tiếp tục học':'Bắt đầu học'}<ArrowRight size={16}/></a>}</aside>}

  {failed?<div className="learning-path-notice" role="alert"><p>Chưa tải được lộ trình và danh sách lớp học.</p><button onClick={reload}>Thử lại</button></div>:pending?<p className="learning-path-notice" role="status">Đang tải các chặng học…</p>:selected?<>
   <nav className="learning-path-switch" aria-label="Chọn lộ trình">{paths.map(path=><a key={path.id} href={`/roadmap?track=${encodeURIComponent(path.id)}`} aria-current={path.id===selected.id?'page':undefined}>{path.name}</a>)}</nav>
   <ol className="learning-path-stage-list" aria-label={`Các level ${selected.name}`}>{selected.levels.map(level=><li className={`learning-path-stage${level.complete?' is-complete':''}`} key={level.id} data-level={level.id}><header><span className="learning-path-stage-badge">{level.complete?<Check size={19}/>:<>LV<strong>{level.level}</strong></>}</span><div><h2>{level.title}</h2>{level.description&&<p>{level.description}</p>}</div><span className="learning-path-stage-progress">{level.nodes.filter(n=>n.complete).length}/{level.nodes.length} ô đã học xong</span></header><ol className="learning-path-chain" aria-label={`Các lớp trong ${level.title}`}>{level.nodes.map((node,index)=>{
    const policy=enrollment.courses.find(c=>c.id===node.source.id),enrolled=enrollment.enrollments.some(e=>e.course===node.source.id&&e.status==='approved')
    const access=policy?.pricing==='members'?memberCourseLabel(node.source.id):policy?.mode==='approval'?'Cần ghi danh':policy?.pricing==='free'?'Miễn phí':kindLabel[node.kind]
    return <li key={node.id} className="learning-path-chain-item"><article className={`learning-path-course node-${node.kind}${node.complete?' is-complete':''}`} data-course={node.source.id}>
     <div className="path-tile-labels"><span className="path-tile-kind">{policy?.isPopular?<><Flame size={13}/>Phổ biến</>:<>{node.kind==='certificate'?<Award size={13}/>:node.kind==='practice'?<Code2 size={13}/>:<BookOpen size={13}/>} {kindLabel[node.kind]}</>}</span><span className="learning-path-access">{access}</span></div>
     <div className="path-tile-content"><div className="learning-path-course-art"><CourseCoverGraphic kind={(node.graphic as GraphicKind)||cover(node.source.id)} certification={node.kind==='certificate'}/></div><div className="learning-path-course-body"><h3>{node.courseTitle}</h3>{node.description&&<p className="path-tile-description">{node.description}</p>}<p className="path-tile-meta">{node.total} {node.kind==='certificate'?'bài ôn tập':'bài học'}{node.level&&` · ${node.level}`}</p>{user&&node.done>0&&<div className="path-tile-progress"><progress value={node.done} max={Math.max(1,node.total)} aria-label={`Tiến độ ${node.courseTitle}`}/><span>{node.done}/{node.total} hoàn thành</span></div>}</div></div>
     <footer className="path-tile-footer"><CourseParticipants policy={policy}/><a href={href(node)}>{node.kind==='certificate'?'Ôn & xem cách thi':node.complete?'Ôn lại lớp':enrolled?node.done?'Tiếp tục học':'Vào học':'Xem lớp học'}<ArrowRight size={16}/></a></footer>
    </article>{index<level.nodes.length-1&&<span className="learning-path-connector" aria-hidden="true"><ArrowRight size={22}/></span>}</li>
   })}</ol></li>)}</ol><p className="learning-path-note">Đi theo mũi tên hoặc chọn lớp phù hợp với bạn. Tiến độ chứng chỉ thể hiện phần ôn tập, kết quả thi được ghi nhận tại đơn vị tổ chức.</p>
  </>:<>
   {!!track&&<p className="learning-path-notice">Lộ trình này hiện chưa được mở. Bạn có thể chọn một lộ trình bên dưới.</p>}
   <section className="learning-path-cards" aria-label="Các lộ trình học">{paths.map(path=><article key={path.id} className={`learning-path-card path-${path.id}`}>
    <div className="path-tile-labels"><span className="path-tile-kind"><Flag size={13}/>{path.levels.length} LEVEL · {path.nodeCount} LỚP &amp; BỘ ÔN TẬP</span><span className="learning-path-access">Lộ trình {path.name}</span></div>
    <a className="path-tile-content path-tile-main-link" href={`/roadmap?track=${encodeURIComponent(path.id)}`}><div className="learning-path-card-art" aria-hidden="true"><CourseCoverGraphic kind={cover(path.id)}/><span className="learning-path-cover-route"><i/><b/><i/><b/><i/></span></div><div className="learning-path-card-copy"><h2>{path.title}</h2><p className="path-tile-description">{path.description}</p>{!!path.done&&<div className="path-tile-progress"><progress value={path.done} max={Math.max(1,path.total)} aria-label={`Tiến độ ${path.name}`}/><span>{path.done}/{path.total} hoàn thành</span></div>}</div></a>
    <footer className="path-tile-footer"><span className="learning-path-participants"><CourseParticipants policy={{id:`learning-path/${path.id}`,participantCount:path.participantCount,participantAvatars:path.participantAvatars}} label="bạn đã tham gia" title="Số người đã ghi danh ít nhất một lớp trong lộ trình; mỗi người được đếm một lần."/></span><a href={`/roadmap?track=${encodeURIComponent(path.id)}`}>{path.done?'Tiếp tục học':'Khám phá lộ trình'}<ArrowRight size={16}/></a></footer>
   </article>)}</section>
   {!paths.length&&<p className="learning-path-notice">Dứa đang chuẩn bị các lộ trình mới. Bạn có thể khám phá thư viện trong lúc chờ nhé.</p>}

  </>}
  {status.startsWith('Chưa')&&<p role="status" className="learning-path-notice">{status}<button onClick={retry}>Thử đồng bộ lại</button></p>}
  <a className="learning-path-library" href="/theory">Xem tất cả lớp tự học<ArrowRight size={15}/></a>
 </Content>
 return embedded?<div className="learning-path-shell learning-path-embedded">{content}</div>:
  <div className="app-shell general-shell learning-path-shell"><AppNavigation {...navigation} section="roadmap" trail="Học theo lộ trình"/>{content}</div>
}
