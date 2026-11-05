import {useState} from 'react'
import {ChevronLeft,ChevronRight,Flame,CalendarDays,ArrowUpRight,CheckCircle2} from 'lucide-react'
import type {ProgressEntry} from './LearningProgress'
import {learningCalendarSummary,vietnamDay} from './learningCalendarModel.mjs'
import courses from './courseSummaries.json'
import './LearningCalendar.css'
const lessonCatalog=new Map(courses.flatMap(course=>course.lessons.map(lesson=>[`${course.id}:${lesson.id}`,{title:lesson.title,course:course.title,path:`${course.path}?lesson=${encodeURIComponent(lesson.id)}`} ] as const)))
export default function LearningCalendar({entries}:{entries:ProgressEntry[]}) {
 const [today]=useState(()=>vietnamDay(Date.now())), [month,setMonth]=useState(today.slice(0,7)), [selected,setSelected]=useState(today)
 const {counts,streak,longest}=learningCalendarSummary(entries,today)
 const selectedLessons=entries.filter(entry=>entry.completed&&Number.isFinite(entry.completedAt)&&entry.completedAt!>0&&vietnamDay(entry.completedAt!)===selected).filter((entry,index,all)=>all.findIndex(other=>other.course===entry.course&&other.lesson===entry.lesson)===index).sort((a,b)=>b.completedAt!-a.completedAt!)
 const start=new Date(`${month}-01T00:00:00Z`), offset=(start.getUTCDay()+6)%7
 const length=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()
 const total=Object.entries(counts).filter(([day])=>day.startsWith(month)).reduce((sum,[,count])=>sum+count,0)
 function move(delta:number){const date=new Date(start);date.setUTCMonth(date.getUTCMonth()+delta);const next=date.toISOString().slice(0,7);setMonth(next);setSelected(next===today.slice(0,7)?today:`${next}-01`)}
 return <section className="profile-panel learning-calendar" aria-labelledby="learning-calendar-title">
  <h2 id="learning-calendar-title"><CalendarDays size={22}/> Lịch học tập</h2>
  <div className="learning-calendar-stats"><span><Flame size={20}/><b>{streak} ngày</b> liên tiếp</span><span>Kỷ lục: <b>{longest} ngày</b></span><span>Tháng này: <b>{total} bài</b></span></div>
  <div className="learning-calendar-nav"><button aria-label="Tháng trước" onClick={()=>move(-1)}><ChevronLeft size={20}/></button><strong>Tháng {start.getUTCMonth()+1}/{start.getUTCFullYear()}</strong><button aria-label="Tháng sau" disabled={month>=today.slice(0,7)} onClick={()=>move(1)}><ChevronRight size={20}/></button></div>
  <div className="learning-calendar-grid">{['T2','T3','T4','T5','T6','T7','CN'].map(label=><span className="learning-calendar-weekday" key={label}>{label}</span>)}{Array.from({length:offset},(_,i)=><span key={`blank-${i}`}/>)}{Array.from({length},(_,i)=>{
   const day=`${month}-${String(i+1).padStart(2,'0')}`,count=counts[day]??0, intensity=count===0?0:count<3?1:count<6?2:3
   return <button key={day} data-intensity={intensity} className={`${day===today?'calendar-today ':''}${day===selected?'calendar-selected':''}`} disabled={day>today} aria-pressed={day===selected} aria-label={`${day}: ${count} bài hoàn thành${day===today?', hôm nay':''}`} onClick={()=>setSelected(day)}><b>{i+1}</b><small>{count>0?`${count} bài`:'—'}</small></button>
  })}</div>
  <p className="learning-calendar-detail" role="status">{selected.split('-').reverse().join('/')}: <b>{counts[selected]??0} bài hoàn thành</b></p>
  <div className="learning-calendar-lessons" aria-label={`Bài đã học ngày ${selected.split('-').reverse().join('/')}`}>
   {selectedLessons.length===0?<p className="learning-calendar-empty">Chưa có bài nào hoàn thành trong ngày này.</p>:<ul>{selectedLessons.map(entry=>{
    const lesson=lessonCatalog.get(`${entry.course}:${entry.lesson}`)
    return <li key={`${entry.course}:${entry.lesson}`}><CheckCircle2 size={18} aria-hidden="true"/><div><strong>{lesson?.title??entry.lesson}</strong><small>{lesson?.course??entry.course}</small></div>{lesson&&<a href={lesson.path} aria-label={`Mở lại bài: ${lesson.title}`}>Mở bài <ArrowUpRight size={15} aria-hidden="true"/></a>}</li>
   })}</ul>}
  </div>
  <div className="learning-calendar-legend">Số bài/ngày {['0','1–2','3–5','6+'].map((label,i)=><span key={label}><i data-intensity={i}/>{label}</span>)}</div>
  <p className="learning-calendar-note">Mỗi bài được tính một lần vào ngày hoàn thành đầu tiên, theo giờ Việt Nam (UTC+7). Hoàn thành ít nhất 1 bài/ngày để giữ streak. Chuỗi hôm qua vẫn được giữ trong hôm nay; bỏ lỡ một ngày sẽ bắt đầu lại.</p>
 </section>
}
