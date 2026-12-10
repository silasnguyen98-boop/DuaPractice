import {ArrowLeft,ArrowRight,ArrowUpRight,BarChart3,CalendarDays,Check,CheckCircle2,ClipboardList,Clock3,Database,FileText,Gift,Layers3,Search,Send,Trophy,Users,type LucideIcon} from 'lucide-react'
import {useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react'
import AppNavigation from './AppNavigation'
import CompanionArt from './CompanionArt'
import LoadingScreen from './LoadingScreen'
import RouteLink from './RouteLink'
import {useAuth} from './authState'
import type useLearningRoute from './useLearningRoute'
import {
  challengeNumber, challengeRequest, challengeStatuses, challengesApi, formatChallengeDate, formatChallengeDates,
  formatChallengeNumber, formatChallengeRate, learnerStatuses, nextChallengeUpdate, postChallenge, rubric,
  type ChallengeGrade, type ChallengeStatus, type ChallengeSummary, type LearnerChallenge,
} from './dataChallengeModel'
import './DataChallenges.css'

type Route = ReturnType<typeof useLearningRoute>
const filters = [
  ['all','Tất cả'],['open','Đang diễn ra'],['upcoming','Sắp diễn ra'],['grading','Đang chấm điểm'],['finished','Đã kết thúc'],
] as const
const tabs = [['overview','Tổng quan'],['submission','Bài nộp'],['leaderboard','Bảng xếp hạng']] as const
type Tab = typeof tabs[number][0]

function Status({status}:{status:ChallengeStatus}) {
  return <span className={`challenge-status is-${status}`}>{challengeStatuses[status]}</span>
}

function ChallengeStats({items}:{items:[string,string|number,LucideIcon?][]}) {
  return <dl className="challenge-stats">{items.map(([label,value,Icon])=><div key={label}>
    {Icon && <span aria-hidden="true"><Icon size={20}/></span>}
    <dt>{label}</dt><dd>{value}</dd>
  </div>)}</dl>
}

function ChallengeCountdown({item,serverTime}:{item:ChallengeSummary;serverTime:number}) {
  const milestone = item.status==='upcoming' ? [item.startsAt,'Mở đăng ký sau'] as const
    : item.status==='open' ? [item.endsAt,'Hạn nộp còn'] as const
    : item.status==='grading' ? [item.resultsAt,'Dự kiến công bố sau'] as const : null
  const target = milestone?.[0]
  const [time,setTime] = useState(serverTime)
  useEffect(()=>{
    if (target === undefined || target <= serverTime) return
    const arrivedAt = Date.now()
    const timer = window.setInterval(()=>{
      const updated = serverTime+Date.now()-arrivedAt
      setTime(updated)
      if (updated >= target) window.clearInterval(timer)
    },1000)
    return ()=>window.clearInterval(timer)
  },[target,serverTime])

  if (!milestone) return null
  const [deadline,label] = milestone
  const seconds = Math.max(0,Math.ceil((deadline-Math.max(serverTime,time))/1000))
  const duration = [
    ['ngày',Math.floor(seconds/86400)],['giờ',Math.floor(seconds/3600)%24],
    ['phút',Math.floor(seconds/60)%60],['giây',seconds%60],
  ] as const
  if (!seconds && item.status === 'grading') return null
  return <div className="challenge-countdown" role="timer" aria-label={label}>
    <p><Clock3 size={15} aria-hidden="true"/>{label}</p>
    <dl>{duration.map(([unit,value])=><div key={unit}><dt>{unit}</dt><dd>{String(value).padStart(2,'0')}</dd></div>)}</dl>
  </div>
}

function ChallengeMascot() {
  return <div className="challenge-hero-art" aria-hidden="true">
    <div className="challenge-mascot"><CompanionArt species="data-detective"/></div>
    <span className="challenge-mascot-medal"><Trophy size={21} strokeWidth={1.9}/></span>
  </div>
}

function ParticipantCount({count}:{count:number}) {
  return <div className="challenge-participant-count"><Users size={19} aria-hidden="true"/>
    <span><strong>{formatChallengeNumber(count)}</strong> người tham gia</span>
  </div>
}

function ChallengeJourney({data}:{data:LearnerChallenge}) {
  const completed = data.own?.grade ? 3 : data.own?.submittedAt ? 2 : data.own ? 1 : 0
  const canAdvance = data.status === 'open' || (completed === 2 && data.status === 'grading')
  return <ol className="challenge-journey" aria-label="Tiến độ của bạn">
    {['Tham gia','Nộp bài','Kết quả'].map((label,index)=>{
      const done = index < completed
      return <li key={label} className={done?'is-complete':undefined} aria-current={index===completed&&canAdvance?'step':undefined}>
        <span aria-hidden="true">{done?<Check size={14}/>:index+1}</span>{label}{done&&<span className="challenge-sr-only"> · Đã xong</span>}
      </li>
    })}
  </ol>
}

function ChallengeList({route}:{route:Route}) {
  const [feed,setFeed] = useState<{challenges:ChallengeSummary[];serverTime:number}|null>(null)
  const [error,setError] = useState('')
  const [retry,setRetry] = useState(0)
  const [filter,setFilter] = useState<typeof filters[number][0]>('all')
  const [search,setSearch] = useState('')
  useEffect(()=>{
    const controller = new AbortController()
    void challengeRequest<{challenges:ChallengeSummary[];serverTime:number}>(challengesApi,{signal:controller.signal}).then(data=>{
      if (controller.signal.aborted) return
      setFeed({...data,serverTime:data.serverTime??Date.now()})
      setError('')
    }).catch(err=>{if(!controller.signal.aborted)setError(err.message)})
    return ()=>controller.abort()
  },[retry])
  useEffect(()=>{
    if (!feed) return
    const next = Math.min(...feed.challenges.map(item=>nextChallengeUpdate({...item,serverTime:feed.serverTime})??Infinity))
    if (!Number.isFinite(next)) return
    const timer = window.setTimeout(()=>setRetry(value=>value+1),next)
    return ()=>window.clearTimeout(timer)
  },[feed])

  const items = feed?.challenges
  const featured = items?.filter(item=>item.status==='open').reduce<ChallengeSummary|undefined>(
    (first,item)=>!first||item.endsAt<first.endsAt?item:first,undefined)
    ?? items?.findLast(item=>item.status==='upcoming')
  const query = search.trim().toLocaleLowerCase('vi-VN')
  const shown = items?.filter(item => (filter === 'all' || item.status === filter) &&
    `${item.title} ${item.level} ${item.domain??''} ${challengeNumber(item.id)}`.toLocaleLowerCase('vi-VN').includes(query))
  return <>
    <header className="challenge-hero">
      <div><span className="challenge-hero-mark"><Trophy size={23}/></span><h1>Data Challenge</h1>
        <p>Giải bài toán kinh doanh, nhận điểm từ ban tổ chức và tranh hạng cùng cộng đồng DUA Edu.</p>
        {featured && <RouteLink href={`/data-challenges/${featured.id}`} className="challenge-button is-primary" active={false} onNavigate={()=>route.setChallenge(featured.id)}>
          {featured.status==='open'?'Vào Challenge':'Xem Challenge sắp mở'} <ArrowRight size={17}/>
        </RouteLink>}
      </div>
      <ChallengeMascot/>
      {featured && feed && <div className="challenge-hero-board">
        <div className="challenge-meta"><Status status={featured.status}/><span>Challenge {challengeNumber(featured.id)}</span></div>
        <ChallengeCountdown key={featured.id} item={featured} serverTime={feed.serverTime}/>
        <ParticipantCount count={featured.stats.joined}/>
      </div>}
    </header>
    {error ? <div className="challenge-panel"><p role="alert">{error}</p><button className="challenge-button" onClick={()=>setRetry(value=>value+1)}>Thử lại</button></div>
      : !items ? <LoadingScreen compact message="Đang tải Challenge…"/>
      : <>
        <ChallengeStats items={[
          ['Challenge đã công bố',formatChallengeNumber(items.length),ClipboardList],
          ['Lượt tham gia',formatChallengeNumber(items.reduce((sum,item)=>sum+item.stats.joined,0)),Users],
          ['Bài đã nộp',formatChallengeNumber(items.reduce((sum,item)=>sum+item.stats.submitted,0)),CheckCircle2],
        ]}/>
        <div className="challenge-filter">
          <div className="challenge-tabs" role="group" aria-label="Lọc theo trạng thái">
            {filters.map(([value,label])=><button key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}</button>)}
          </div>
          <label className="challenge-search"><Search size={17}/><input type="search" placeholder="Tìm Challenge…" aria-label="Tìm Challenge" value={search} onChange={event=>setSearch(event.target.value)}/></label>
        </div>
        <div className="challenge-list">
          {shown?.map(item=><article className={`challenge-card is-${item.status}`} key={item.id}>
            <div className="challenge-card-icon" aria-hidden="true"><Trophy size={26}/></div>
            <div className="challenge-card-copy">
              <div className="challenge-meta"><Status status={item.status}/><span>Challenge {challengeNumber(item.id)}</span></div>
              <h2><RouteLink href={`/data-challenges/${item.id}`} className="challenge-card-title" active={false} onNavigate={()=>route.setChallenge(item.id)}>{item.title}</RouteLink></h2>
              <p>{item.summary}</p>
              <div className="challenge-meta"><span><CalendarDays size={16}/>{formatChallengeDates(item.startsAt,item.endsAt)}</span><span><BarChart3 size={16}/>{item.level}</span>
                {item.domain && <span className="challenge-domain"><Layers3 size={15}/>{item.domain}</span>}
                {item.reward && <span className="challenge-reward-tag"><Gift size={15}/>Có phần thưởng</span>}
              </div>
            </div>
            <div className="challenge-card-actions">
              <ParticipantCount count={item.stats.joined}/>
              {item.stats.completionRate !== null && <div className="challenge-completion">
                <label htmlFor={`challenge-completion-${item.id}`}><span>{formatChallengeNumber(item.stats.submitted)} đã nộp</span><span>{formatChallengeRate(item.stats.completionRate)} hoàn thành</span></label>
                <progress id={`challenge-completion-${item.id}`} max={1} value={item.stats.completionRate}/>
              </div>}
              <RouteLink href={`/data-challenges/${item.id}`} className="challenge-button" active={false} onNavigate={()=>route.setChallenge(item.id)}>{item.status==='finished'?'Xem kết quả':'Xem chi tiết'} <ArrowRight size={17}/></RouteLink>
            </div>
          </article>)}
          {!shown?.length && <p className="challenge-empty">{items.length ? 'Không có Challenge phù hợp với bộ lọc.' : 'Các Challenge sẽ xuất hiện tại đây khi BTC công bố đề.'}</p>}
        </div>
      </>}
  </>
}

function ExternalLink({href,children,className}:{href:string; children:ReactNode; className?:string}) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={16} aria-hidden="true"/></a>
}

function PublishedLeaderboard({data}:{data:LearnerChallenge}) {
  const {entries,current,total} = data.leaderboard
  if (data.status !== 'finished') return <p className="challenge-empty">Bảng xếp hạng sẽ mở khi BTC công bố kết quả.</p>
  if (!entries.length) return <p className="challenge-empty">Challenge này không có bài được chấm.</p>
  return <>
    <div className="challenge-podium">{entries.slice(0,3).map((entry,index)=><div key={index} className={`is-rank-${entry.rank}`}>
      <span><Trophy size={17} aria-hidden="true"/> Hạng {entry.rank}</span><strong>{entry.name}</strong>
      <b>{entry.score}<small> điểm</small></b>
    </div>)}</div>
    {entries.length > 3 && <table className="challenge-table">
      <thead><tr><th scope="col">Hạng</th><th scope="col">Người tham gia</th><th scope="col">Điểm</th></tr></thead>
      <tbody>{entries.slice(3).map((entry,index)=><tr key={index}><td>{entry.rank}</td><td>{entry.name}</td><td>{entry.score}</td></tr>)}</tbody>
    </table>}
    {total > entries.length && <p className="challenge-note">Đang hiển thị {entries.length} trong {total} bài được chấm.</p>}
    {current && <p className="challenge-result-note"><strong>Hạng của bạn {current.rank}/{total}</strong><span>{current.score} điểm</span></p>}
  </>
}

function GradeDetails({grade}:{grade:ChallengeGrade}) {
  return <section className="challenge-grade">
    <div className="challenge-result-note"><strong>Kết quả của bạn</strong><span><b>{grade.total}</b> / 100 điểm</span></div>
    <h3>Điểm theo tiêu chí</h3>
    <table className="challenge-table"><tbody>{rubric.map(({id,label,max})=><tr key={id}><th scope="row">{label}</th><td>{grade.scores[id]} / {max}</td></tr>)}</tbody></table>
    <h3>Nhận xét từ BTC</h3><p className="challenge-multiline">{grade.comment}</p>
  </section>
}

function Submission({data,busy,saved,onSubmit,onFeedback}:{data:LearnerChallenge;busy:boolean;saved:string;
  onSubmit:(url:string)=>void;onFeedback:(text:string)=>void}) {
  const [url,setUrl] = useState(data.own?.url??'')
  const [feedback,setFeedback] = useState(data.own?.feedback ?? '')
  const own = data.own
  const guide = data.submissionGuideUrl && <ExternalLink className="challenge-guide-link" href={data.submissionGuideUrl}>Mở hướng dẫn nộp bài</ExternalLink>
  if (!own) return <><p className="challenge-empty">Bạn cần đăng ký Challenge để nộp bài.</p>{guide}</>
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(url)
  }
  return <>
    <div className="challenge-submission-state"><span className="challenge-status is-open">{learnerStatuses[own.status]}</span>
      {own.submittedAt && <span>Nộp lúc {formatChallengeDate(own.submittedAt)}</span>}
      {own.url && <ExternalLink href={own.url}>Mở bài đã nộp</ExternalLink>}
    </div>
    {data.status === 'open' && <form className="challenge-form" onSubmit={submit}>
      {guide}
      <label>Link bài làm<input type="url" required maxLength={2048} value={url} onChange={event=>setUrl(event.target.value)} placeholder="https://…"/>
        <small>Nộp một link duy nhất và cấp quyền xem cho BTC. {own.submittedAt && 'Link mới sẽ thay thế link hiện tại.'}</small>
      </label>
      <button className="challenge-button is-primary" disabled={busy}><Send size={17}/>{busy ? 'Đang gửi…' : own.submittedAt ? 'Cập nhật link bài nộp' : 'Nộp bài'}</button>
    </form>}
    {own.grade && <GradeDetails grade={own.grade}/>}
    {data.status === 'finished' && <form className="challenge-form challenge-feedback" onSubmit={event=>{event.preventDefault();onFeedback(feedback)}}>
      <label>Góp ý về Challenge<textarea rows={3} required maxLength={2000} value={feedback} onChange={event=>setFeedback(event.target.value)}/></label>
      <button className="challenge-button" disabled={busy}>Gửi góp ý</button>
    </form>}
    {saved && <p className="challenge-note" role="status">{saved}</p>}
  </>
}

function ChallengeDetail({id,route}:{id:string;route:Route}) {
  const {user,loading,requestLogin} = useAuth()
  const [data,setData] = useState<LearnerChallenge|null>(null)
  const [tab,setTab] = useState<Tab>('overview')
  const [error,setError] = useState('')
  const [actionError,setActionError] = useState('')
  const [saved,setSaved] = useState('')
  const [busy,setBusy] = useState(false)
  const [retry,setRetry] = useState(0)
  const viewed = useRef(false)
  const contentPanel = useRef<HTMLElement>(null)
  const endpoint = `${challengesApi}/${id}`
  useEffect(()=>{
    const controller = new AbortController()
    void challengeRequest<LearnerChallenge>(endpoint,{signal:controller.signal}).then(detail=>{
      if (controller.signal.aborted) return
      setData(detail)
      setError('')
      if (!viewed.current && !loading) {
        viewed.current = true
        void fetch(`${endpoint}/view`,{method:'POST',credentials:'same-origin'}).catch(()=>{})
      }
    }).catch(err=>{if(!controller.signal.aborted)setError(err.message)})
    return ()=>controller.abort()
  },[endpoint,loading,retry])
  useEffect(()=>{
    const delay = data && nextChallengeUpdate(data)
    if (delay == null) return
    const timer = window.setTimeout(()=>setRetry(value=>value+1),delay)
    return ()=>clearTimeout(timer)
  },[data])

  function selectTab(next:Tab) {
    setTab(next)
    setActionError('')
    setSaved('')
  }

  function openContent(next:Tab) {
    selectTab(next)
    contentPanel.current?.scrollIntoView({block:'start',behavior:'instant'})
  }

  async function mutate(action:'join'|'submission'|'feedback', body?:unknown) {
    if (!user) {requestLogin();return}
    setBusy(true)
    setActionError('')
    setSaved('')
    try {
      const url = `${endpoint}/${action}`
      const next = await postChallenge<LearnerChallenge>(url,body)
      setData(next)
      if (action === 'submission') setSaved('Đã lưu bài nộp.')
      if (action === 'feedback') setSaved('Đã lưu góp ý.')
    } catch(err) {setActionError((err as Error).message)}
    finally {setBusy(false)}
  }

  return <>
    <RouteLink href="/data-challenges" active={false} onNavigate={()=>route.setChallenge()} className="challenge-back"><ArrowLeft size={17}/>Data Challenge</RouteLink>
    {error ? <div className="challenge-panel"><p role="alert">{error}</p><button className="challenge-button" onClick={()=>setRetry(value=>value+1)}>Thử lại</button></div>
      : !data ? <LoadingScreen compact message="Đang mở Challenge…"/>
      : <>
        <header className="challenge-detail-hero">
          <div className="challenge-detail-copy">
            <div className="challenge-meta"><Status status={data.status}/><span>Challenge {challengeNumber(data.id)}</span></div>
            <h1>{data.title}</h1><p>{data.summary}</p>
            <div className="challenge-meta"><span><BarChart3 size={17}/>{data.level}</span>
              {data.domain && <span className="challenge-domain"><Layers3 size={16}/>{data.domain}</span>}
              {data.reward && <a className="challenge-reward-tag" href="#challenge-reward"><Gift size={16}/>Xem phần thưởng</a>}
            </div>
            <ChallengeJourney data={data}/>
          </div>
          <div className="challenge-hero-board">
            <ParticipantCount count={data.stats.joined}/>
            <ChallengeCountdown item={data} serverTime={data.serverTime}/>
            {data.own && <p className="challenge-status is-open">{learnerStatuses[data.own.status]}</p>}
            {data.status === 'open' && !data.own && <button className="challenge-button is-primary" disabled={busy||loading} onClick={()=>void mutate('join')}>
              {busy ? 'Đang đăng ký…' : 'Tham gia Challenge'} <ArrowRight size={17}/>
            </button>}
            {data.own && tab !== 'submission' && <button className="challenge-button is-primary" onClick={()=>openContent('submission')}>
              {data.own.grade ? 'Xem điểm và nhận xét' : data.status === 'open' && !data.own.submittedAt ? 'Nộp bài' : 'Xem bài nộp'} <ArrowRight size={17}/>
            </button>}
            {data.status === 'finished' && !data.own && tab !== 'leaderboard' && <button className="challenge-button is-primary" onClick={()=>openContent('leaderboard')}>Xem bảng xếp hạng <Trophy size={17}/></button>}
          </div>
        </header>
        <div className="challenge-detail-grid">
          <section className="challenge-panel challenge-content-panel" ref={contentPanel}>
            <div className="challenge-tabs challenge-detail-tabs" role="group" aria-label="Nội dung Challenge">
              {tabs.map(([value,label])=><button key={value} aria-pressed={tab===value} onClick={()=>selectTab(value)}>{label}</button>)}
            </div>
            {actionError && <p className="challenge-error" role="alert">{actionError}</p>}
            {tab === 'overview' && <>
              <h2>Tài liệu Challenge</h2>
              <div className="challenge-link-list">
                <ExternalLink className="challenge-doc-link" href={data.briefUrl}><FileText size={22}/><span><strong>Mở đề bài</strong><small>Bối cảnh, câu hỏi phân tích và yêu cầu nộp bài</small></span></ExternalLink>
                {data.submissionGuideUrl && <ExternalLink className="challenge-doc-link" href={data.submissionGuideUrl}><ClipboardList size={22}/><span><strong>Hướng dẫn nộp bài</strong><small>Cách chuẩn bị, chia sẻ và gửi link bài làm</small></span></ExternalLink>}
                {data.datasetUrl
                  ? <ExternalLink className="challenge-doc-link" href={data.datasetUrl}><Database size={22}/><span><strong>Mở bộ dữ liệu</strong><small>Xem hoặc tải từ nguồn do BTC cung cấp</small></span></ExternalLink>
                  : data.hasDataset && <div className="challenge-doc-link"><Database size={22}/><span><strong>Bộ dữ liệu</strong>
                    <small>{data.status==='open'||data.status==='upcoming' ? 'Link mở sau khi bạn đăng ký Challenge.' : 'Link dành cho học viên đã đăng ký.'}</small>
                  </span></div>}
              </div>
              <details className="challenge-rubric"><summary>Tiêu chí chấm điểm · 100 điểm</summary>
                <table className="challenge-table"><tbody>{rubric.map(({id,label,max})=><tr key={id}><th scope="row">{label}</th><td>{max} điểm</td></tr>)}</tbody></table>
              </details>
            </>}
            {tab === 'submission' && <><h2>Bài nộp của bạn</h2><Submission data={data} busy={busy} saved={saved}
              onSubmit={url=>void mutate('submission',{url})} onFeedback={feedback=>void mutate('feedback',{feedback})}/></>}
            {tab === 'leaderboard' && <><h2>Bảng xếp hạng</h2><PublishedLeaderboard data={data}/></>}
          </section>
          <aside className="challenge-detail-sidebar">
            {data.reward && <section className="challenge-panel challenge-reward" id="challenge-reward"><h2><Gift size={20}/>Phần thưởng</h2><p className="challenge-multiline">{data.reward}</p></section>}
            <section className="challenge-panel challenge-timeline">
              <h2>Lịch Challenge</h2>
              <dl><div><dt>Mở đăng ký</dt><dd>{formatChallengeDate(data.startsAt)}</dd></div>
                <div><dt>Hạn nộp bài</dt><dd>{formatChallengeDate(data.endsAt)}</dd></div>
                <div><dt>Công bố dự kiến</dt><dd>{formatChallengeDate(data.resultsAt)}</dd></div></dl>
              <small>Giờ Việt Nam (UTC+7)</small>
            </section>
          </aside>
        </div>
      </>}
  </>
}

export default function DataChallenges({route}:{route:Route}) {
  const {user} = useAuth()
  useEffect(()=>{
    const previous = document.title
    document.title = 'Data Challenge · DUA Edu'
    return ()=>{document.title = previous}
  },[])
  return <div className="app-shell general-shell challenge-shell">
    <AppNavigation language={route.language} section="data-challenges" trail="Data Challenge" onLanguage={route.setLanguage} onSection={route.setSection}/>
    <main className="challenge-page">
      {route.challengeId ? <ChallengeDetail key={`${route.challengeId}:${user?.id??'anonymous'}`} id={route.challengeId} route={route}/> : <ChallengeList route={route}/>}
    </main>
  </div>
}
