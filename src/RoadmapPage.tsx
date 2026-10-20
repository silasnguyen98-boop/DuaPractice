import { useLearningProgress } from './LearningProgress'
import { learningCourses } from './learningCourses'
import { useId, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, BookOpen, Check, Compass, Flag, GitBranch, X } from 'lucide-react'
import { useAuth } from './authState'
import AppNavigation from './AppNavigation'
import { roadmapExtensions, roadmapStages, type RoadmapStage, type RoadmapTopic } from './roadmapContent'
import type { LearningRoute } from './routeModel'

const storageKey = 'duadata-roadmap-progress-v1'
function readProgress(userId: string): string[] {
  try { const value: unknown = JSON.parse(localStorage.getItem(`${storageKey}:${userId}`) ?? '[]'); return Array.isArray(value) ? value.filter((id): id is string=> typeof id === 'string' && roadmapStages.some(stage=>stage.id===id)) : [] } catch { return [] }
}
export default function RoadmapPage({ language, onLanguage, onSection }: { language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { user } = useAuth()
  const { entries } = useLearningProgress()
  function stageCourses(stage: RoadmapStage) {
    return stage.courses.flatMap(id => {
      const course = learningCourses.find(item => item.id === id)
      return course ? [course] : []
    })
  }
  function courseProgress(stage: RoadmapStage) {
    const courses = stageCourses(stage)
    const total = courses.reduce((sum, course) => sum + course.lessons.length, 0)
    const done = courses.reduce((sum, course) => sum + course.lessons.filter(lesson => entries.some(entry => entry.course === course.id && entry.lesson === lesson.id && entry.completed)).length, 0)
    return `${done}/${total} bài trong chặng hoàn thành`
  }
  const userId = user?.id || 'guest'
  const [completed, setCompleted] = useState(() => readProgress(userId))
  const [selected, setSelected] = useState<{ stage: number; topic?: RoadmapTopic }>({ stage: 0 })
  const [saveError, setSaveError] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const descriptionId = useId()
  const stage = roadmapStages[selected.stage]
  const topicContent = selected.topic?.content
  const topicCourse = topicContent ? learningCourses.find(course => course.id === topicContent.course) : undefined
  const topicLesson = topicCourse?.lessons.find(lesson => lesson.id === topicContent?.lesson)
  const count = roadmapStages.filter(item=>completed.includes(item.id)).length
  function open(stageIndex: number, topic?: RoadmapTopic) { setSelected({ stage: stageIndex, topic }); dialog.current?.showModal() }
  function toggle(id: string) {
    const next = completed.includes(id) ? completed.filter(item=>item!==id) : [...completed,id]
    setCompleted(next)
    try { localStorage.setItem(`${storageKey}:${userId}`,JSON.stringify(next)); setSaveError(false) } catch { setSaveError(true) }
  }
  return <div className="app-shell general-shell roadmap-shell"><AppNavigation section="roadmap" language={language} onLanguage={onLanguage} onSection={onSection} trail="Lộ trình Data Analyst"/>
    <main className="roadmap-main">
      <header className="rm-header"><div><p className="rm-eyebrow"><Compass size={15}/> DỨA DATA · LEARNING ROADMAP</p><h1>Từng bước trở thành<br/><span>Data Analyst.</span></h1><p>Một bản đồ để biết mình đang ở đâu, cần học gì tiếp theo và khi nào nên bắt tay vào một dự án thực tế.</p><a className="rm-start" href="#rm-map">Khám phá lộ trình <ArrowDown size={16}/></a></div><aside className="rm-progress"><span className="rm-progress-icon"><Flag size={22}/></span><strong>Hành trình của bạn</strong><p><b>{count.toString().padStart(2,'0')}</b> / 08 chặng hoàn thành</p><progress max={8} value={count} aria-label={`${count} trên 8 chặng hoàn thành`}/><small>Các chặng do bạn tự đánh dấu trên thiết bị này. Tiến độ bài học theo tài khoản được hiển thị bên dưới mỗi chặng.</small>{saveError&&<span role="status">Chưa lưu được tiến độ trên thiết bị này.</span>}</aside></header>
      <div className="rm-map-heading"><div><p className="rm-eyebrow">TỪ NỀN TẢNG ĐẾN DỰ ÁN ĐẦU TIÊN</p><h2>Bản đồ kỹ năng</h2></div><div className="rm-legend"><span><i/>Chặng chính</span><span><i/>Kỹ năng liên quan</span><span><Check size={13}/>Đã hoàn thành</span></div></div>
      <p className="rm-map-hint">Đi theo trục giữa, khám phá các nhánh hai bên. Bạn có thể học song song hoặc quay lại chặng cần củng cố.</p>
      <section className="rm-map" id="rm-map" aria-label="Lộ trình 8 chặng cho Data Analyst">
        <div className="rm-origin"><Compass size={17}/> BẮT ĐẦU TỪ ĐÂY</div>
        {roadmapStages.map((item,index)=><section key={item.id} className={`rm-stage ${completed.includes(item.id)?'rm-stage-done':''}`} aria-labelledby={`rm-stage-${item.id}`}>
          <div className="rm-branch rm-branch-left"><h3>{item.groups[0].title}</h3><div>{item.groups[0].topics.map(topic=><button key={topic.title} onClick={()=>open(index,topic)}>{topic.title}<ArrowRight size={12}/></button>)}</div></div>
          <div className="rm-stage-center"><button className="rm-node" onClick={()=>open(index)} aria-label={`Chặng ${index+1}: ${item.title}${completed.includes(item.id)?', đã hoàn thành':''}`}><span className="rm-node-number">{completed.includes(item.id)?<Check size={18}/>:String(index+1).padStart(2,'0')}</span><span id={`rm-stage-${item.id}`} className="rm-node-title">{item.title}</span><span className="rm-node-subtitle">{item.subtitle}</span>{user && <small className="rm-course-progress">{courseProgress(item)}</small>}<span className="rm-node-link">Xem mục tiêu & {item.courses.length} lớp học <ArrowRight size={12}/></span></button></div>
          <div className="rm-branch rm-branch-right"><h3>{item.groups[1].title}</h3><div>{item.groups[1].topics.map(topic=><button key={topic.title} onClick={()=>open(index,topic)}>{topic.title}<ArrowRight size={12}/></button>)}</div></div>
        </section>)}
        <div className="rm-destination"><Flag size={20}/><strong>Sẵn sàng với dự án DA của riêng bạn</strong><span>Tiếp tục luyện tập, nhận phản hồi và cải thiện.</span></div>
      </section>
      <section className="rm-extensions" aria-labelledby="rm-extensions-title"><p className="rm-eyebrow"><GitBranch size={14}/> CHỌN THEO ĐỊNH HƯỚNG CÔNG VIỆC</p><h2 id="rm-extensions-title">Những nhánh có thể đi tiếp</h2><p>Sau khi vững nền tảng, chọn một hướng phù hợp với bài toán bạn muốn giải quyết.</p><div>{roadmapExtensions.map(item=><article key={item.title}><GitBranch size={19}/><h3>{item.title}</h3><p>{item.text}</p>{item.href&&<a href={item.href}>Khám phá bài học <ArrowRight size={14}/></a>}</article>)}</div></section>
    </main>
    <dialog className="domain-dialog rm-dialog" ref={dialog} aria-labelledby={headingId} aria-describedby={descriptionId} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}><button className="domain-dialog-close" aria-label="Đóng chi tiết lộ trình" onClick={()=>dialog.current?.close()}><X size={20}/></button><p className="rm-eyebrow">CHẶNG {String(selected.stage+1).padStart(2,'0')} · {stage.title}</p><h2 id={headingId}>{selected.topic?.title??stage.title}</h2><p id={descriptionId}>{selected.topic?.detail??stage.subtitle}</p>{selected.topic ? topicCourse && topicLesson ? <section className="rm-course-list" aria-label="Bài học liên quan"><h3>Bài học liên quan</h3><a className="rm-course-link" href={`${topicCourse.path ?? `/${topicCourse.id}`}?lesson=${encodeURIComponent(topicLesson.id)}`}><BookOpen size={16}/><span><strong>{topicLesson.title}</strong><small>{topicCourse.title}</small></span><ArrowRight size={16}/></a></section> : <div className="rm-topic-updating" role="status"><strong>Đang cập nhật</strong><p>Bài học cho nội dung này đang được bổ sung.</p></div> : <><div className="rm-dialog-goal"><strong>Mục tiêu của chặng</strong><p>{stage.outcome}</p></div><div className="rm-dialog-practice"><strong>Thử sức với một bài thực hành</strong><p>{stage.exercise}</p></div><section className="rm-course-list" aria-label="Lớp học trong chặng"><h3>Lớp học trong chặng</h3><p>Học theo thứ tự dưới đây, kết hợp bài học với thực hành.</p>{stageCourses(stage).map((course, index) => <a key={course.id} className="rm-course-link" href={course.path ?? `/${course.id}`}><BookOpen size={16}/><span><strong>{index + 1}. {course.title}</strong><small>{course.kind} · {course.lessons.length} bài{user ? ` · ${course.lessons.filter(lesson => entries.some(entry => entry.course === course.id && entry.lesson === lesson.id && entry.completed)).length} hoàn thành` : ''}</small></span><ArrowRight size={16}/></a>)}</section><button className={`rm-complete ${completed.includes(stage.id)?'is-complete':''}`} aria-pressed={completed.includes(stage.id)} onClick={()=>toggle(stage.id)}><Check size={16}/>{completed.includes(stage.id)?'Đã hoàn thành chặng · Bấm để bỏ đánh dấu':'Đánh dấu hoàn thành chặng'}</button></>}</dialog>
  </div>
}
