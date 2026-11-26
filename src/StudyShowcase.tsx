import {useId, useRef, useState} from 'react'
import {Flame, Trophy, X, Zap} from 'lucide-react'
import type {CompanionOutfit} from '../shared/data-outfits.mjs'
import CompanionArt from './CompanionArt'
import UserAvatar from './UserAvatar'
import RankChange, {type RankMovement} from './RankChange'
import {levelFromXP, levelProgress} from './experienceCurve.mjs'
import {useTeamBattleEngagement, ownTeam} from './teamBattleEngagementState'
import './StudyShowcase.css'

type Person = {
  name: string
  memberId?: string
  image?: string | null
  avatarFrame?: string | null
  dua?: {species: string; outfit?: CompanionOutfit}
}
export type StudyEntry = Person & RankMovement & {
  rank: number
  points: number
  level?: number
  isCurrentUser: boolean
  team?: {key: 'a' | 'b'; name: string}
}
export type StudyOverview = {
  xp?: number
  streak: number
  days: {date: string; completed: boolean; lessons?: {course: string; lesson: string; courseTitle: string; title: string}[]}[]
  honors: (Person & {label: string})[]
}
const xp = (n: number) => `${n.toLocaleString('vi-VN')} XP`
function Portrait({person, podium = false}: {person: Person; podium?: boolean}) {
  return <div className={podium ? `ranking-showcase-portrait${person.dua ? " has-dua" : ""}` : "study-showcase-portrait"}>
    {person.dua
      ? <CompanionArt species={person.dua.species} outfit={person.dua.outfit} animated={podium}/>
      : <UserAvatar image={person.image} name={person.name} frame={person.avatarFrame}/>}
  </div>
}
function EntryLevel({entry}: {entry: StudyEntry}) {
  return <span className="study-entry-level">Level <strong>{entry.level??levelFromXP(entry.points)}</strong></span>
}

function Movement({entry}: {entry: StudyEntry}) {
  return entry.isNew||entry.rankChange ? <RankChange entry={entry}/> : null
}

function Name({person}: {person: Person}) {
  return person.memberId ? <a href={`/members/${encodeURIComponent(person.memberId)}`}>{person.name}</a> : <>{person.name}</>
}

function StudyCalendar({days}: {days: StudyOverview['days']}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [selectedDate, setSelectedDate] = useState('')
  const selected = days.find(day=>day.date===selectedDate) ?? [...days].reverse().find(day=>day.completed) ?? days.at(-1)
  const courses = new Map<string, NonNullable<StudyOverview['days'][number]['lessons']>>()
  for (const lesson of selected?.lessons ?? []) {
    const group = courses.get(lesson.course) ?? []
    group.push(lesson)
    courses.set(lesson.course, group)
  }
  const dateLabel = new Intl.DateTimeFormat('vi-VN', {weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'UTC'})
  return <section>
    <div className="study-calendar-heading">
      <h3><Flame size={16} aria-hidden="true"/>Lịch học 14 ngày</h3>
      <button type="button" onClick={()=>dialog.current?.showModal()}>Xem chi tiết</button>
    </div>
    <div className="study-calendar">{days.map(day=><span key={day.date} className={day.completed?'is-complete':''}
      aria-label={`${day.date}: ${day.completed?'Đã hoàn thành bài':'Chưa hoàn thành bài'}`} title={day.date}/>)}</div>
    <dialog ref={dialog} className="study-calendar-dialog" aria-labelledby={titleId}
      onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}>
      <header>
        <h2 id={titleId}>Lịch học 14 ngày</h2>
        <button type="button" aria-label="Đóng lịch học" onClick={()=>dialog.current?.close()}><X size={20} aria-hidden="true"/></button>
      </header>
      <div className="study-calendar-picker" role="group" aria-label="Chọn ngày học">
        {days.map(day=><button key={day.date} type="button" aria-pressed={day.date===selected?.date}
          aria-label={`${dateLabel.format(new Date(`${day.date}T00:00:00Z`))}, ${day.completed?'có bài hoàn thành':'chưa có bài hoàn thành'}`}
          onClick={()=>setSelectedDate(day.date)}>
          <time dateTime={day.date}>{day.date.slice(8)}/{day.date.slice(5,7)}</time>
          <span className={day.completed?'is-complete':''} aria-hidden="true"/>
        </button>)}
      </div>
      {selected&&<section className="study-calendar-detail" aria-live="polite">
        <h3>{dateLabel.format(new Date(`${selected.date}T00:00:00Z`))}{!!selected.lessons?.length&&<small>{selected.lessons.length} bài hoàn thành</small>}</h3>
        {courses.size ? [...courses].map(([id, lessons])=><div className="study-calendar-course" key={id}>
          <h4>{lessons[0].courseTitle}</h4>
          <ul>{lessons.map(lesson=><li key={lesson.lesson}>
            <a href={`/${lesson.course}?lesson=${encodeURIComponent(lesson.lesson)}`}>{lesson.title}</a>
          </li>)}</ul>
        </div>) : <p>{selected.completed?'Đã hoàn thành bài':'Chưa có bài hoàn thành'}</p>}
      </section>}
    </dialog>
  </section>
}

export default function StudyShowcase({entries,current,overview,viewer,liveXP,showPosition}: {
  entries: StudyEntry[]; current: StudyEntry | null; overview?: StudyOverview; viewer: Person; liveXP?: number; showPosition: boolean
}) {
  const [limit,setLimit]=useState(10)
  const {data}=useTeamBattleEngagement(),battle=data?.battle
  const team=current?.team?.name??(battle?ownTeam(battle)?.name:undefined)
  const progress=levelProgress(overview?.xp??liveXP??current?.points)
  const person=current??viewer
  return <div className="study-showcase has-sidebar">
    <div className="study-showcase-main">
      {!!entries.length&&<ol className="study-showcase-podium ranking-showcase-podium" aria-label="Top 3 Học bá">
        {entries.slice(0,3).map((entry,index)=><li key={entry.memberId??index} className={`ranking-showcase-card ranking-showcase-place-${index+1}`}>
          <Portrait person={entry} podium/>
          <div className="ranking-showcase-plinth">
            <span className="ranking-showcase-rank-label"><span>Hạng</span><strong>{entry.rank}</strong></span>
            <h3><Name person={entry}/></h3>
            <div className="study-podium-stats"><EntryLevel entry={entry}/><span className="ranking-showcase-amount"><Zap size={13} aria-hidden="true"/><strong>{entry.points.toLocaleString('vi-VN')}</strong><small>XP</small></span></div>
            <Movement entry={entry}/>
          </div>
        </li>)}
      </ol>}
      {entries.length>3&&<div className="study-showcase-list">
        <ol start={4} aria-label="Các vị trí tiếp theo">{entries.slice(3,limit).map((entry,index)=><li key={entry.memberId??index} className={entry.isCurrentUser?'is-current':''}>
          <span className="study-list-rank ranking-showcase-rank">{entry.rank}</span><Portrait person={entry}/>
          <span className="study-row-name"><Name person={entry}/><EntryLevel entry={entry}/><Movement entry={entry}/></span>
          {entry.team&&<span className={`study-team-chip team-${entry.team.key}`}>Đội {entry.team.name}</span>}
          <strong>{xp(entry.points)}</strong>
        </li>)}</ol>
        {entries.length>limit&&<button type="button" onClick={()=>setLimit(limit+10)}>Xem thêm {Math.min(10,entries.length-limit)} hạng tiếp theo</button>}
      </div>}
      {!entries.length&&<p>Hoàn thành bài học hoặc bài thực hành để nhận XP đầu tiên.</p>}
      {showPosition&&<div className="study-showcase-your-rank" aria-label="Vị trí của bạn">
        <span className="ranking-showcase-rank">{current?`#${current.rank}`:'—'}</span><Portrait person={person}/>
        <div><strong>Bạn</strong><small>{current?<EntryLevel entry={current}/>: 'Chưa xếp hạng trong kỳ này'}</small></div>
        <strong>{xp(current?.points??0)}</strong>
      </div>}
    </div>
    <aside className="study-showcase-sidebar" aria-label="Tiến độ học tập của bạn">
      <h3 className="study-sidebar-heading">Hành trình của bạn</h3>
      <section>
        <div className="study-sidebar-profile"><Portrait person={person}/><div><h3>Bạn</h3><span>Level {progress.level}{team?` · Đội ${team}`:''}</span></div></div>
        <progress value={progress.current} max={progress.required} aria-label="Tiến độ lên cấp"/>
        <p>Còn {xp(progress.remaining)} đến Level {progress.level+1}</p>
        <div className="study-sidebar-stats"><span><strong>{overview?.streak??'—'}</strong>ngày streak</span>{showPosition&&<span><strong>{current?`#${current.rank}`:'—'}</strong>hạng trong kỳ</span>}</div>
      </section>
      {overview&&<StudyCalendar days={overview.days}/>}
      {!!overview?.honors.length&&<section><h3><Trophy size={16}/>Vinh danh tuần trước</h3><ul className="study-honors">
        {overview.honors.map(award=><li key={award.label}><Portrait person={award}/><div><Name person={award}/><small>{award.label}</small></div></li>)}
      </ul></section>}
    </aside>
  </div>
}
