import {ArrowUpRight,CheckCircle2,ClipboardList,Plus,RotateCcw,Send,Trash2,Trophy} from 'lucide-react'
import {useEffect,useState,type FormEvent} from 'react'
import LoadingScreen from './LoadingScreen'
import {
  adminChallengesApi, challengeDateInput, challengeNumber, challengeRequest, challengeStatuses,
  formatChallengeDate, formatChallengeNumber, formatChallengeRate, maxDomainLength, maxRewardLength, nextChallengeUpdate, postChallenge, rubric,
  type AdminChallenge, type AdminChallengeEntry, type AdminChallengeSummary, type ChallengeSettings,
} from './dataChallengeModel'
import './DataChallenges.css'

const blank:ChallengeSettings = {
  title:'',summary:'',level:'',briefUrl:'',datasetUrl:'',submissionGuideUrl:'',domain:'',reward:'',startsAt:0,endsAt:0,resultsAt:0,
}
const dateFields = [['startsAt','Mở đăng ký'],['endsAt','Hạn nộp'],['resultsAt','Công bố dự kiến']] as const

function ChallengeEditor({data,busy,onSave}:{data:AdminChallenge|null;busy:boolean;onSave:(fields:ChallengeSettings)=>void}) {
  const item = data ?? blank
  const locked = data?.status === 'finished' || data?.status === 'deleted'
  function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const read = (name:string) => String(form.get(name) ?? '')
    const date = (name:typeof dateFields[number][0]) => {
      const input = read(name)
      // A datetime-local field displays minutes. Preserve the stored value if the field was left untouched.
      return input === challengeDateInput(item[name]) ? item[name] : Date.parse(`${input}:00+07:00`)
    }
    onSave({
      title:read('title'),summary:read('summary'),level:read('level'),domain:read('domain'),reward:read('reward'),
      briefUrl:read('briefUrl'),datasetUrl:read('datasetUrl'),submissionGuideUrl:read('submissionGuideUrl'),
      startsAt:date('startsAt'),endsAt:date('endsAt'),resultsAt:date('resultsAt'),
    })
  }
  return <form className="challenge-form" onSubmit={save}>
    <fieldset disabled={busy || locked}>
      <label>Tiêu đề<input name="title" required maxLength={140} defaultValue={item.title}/></label>
      <label>Giới thiệu ngắn<textarea name="summary" rows={3} required maxLength={600} defaultValue={item.summary}/></label>
      <div className="challenge-admin-form-row">
        <label>Cấp độ<input name="level" required maxLength={60} defaultValue={item.level} placeholder="Junior – Intermediate"/></label>
        <label>Lĩnh vực (Domain)<input name="domain" maxLength={maxDomainLength} defaultValue={item.domain} placeholder="Bán lẻ, Tài chính, Marketing…"/><small>Hiển thị trong danh sách và trang chi tiết.</small></label>
      </div>
      <div className="challenge-admin-form-row">
        <label>Link đề bài<input name="briefUrl" type="url" maxLength={2048} placeholder="https://…" defaultValue={item.briefUrl}/></label>
        <label>Link Google Sheet hoặc dataset<input name="datasetUrl" type="url" maxLength={2048} placeholder="https://…" defaultValue={item.datasetUrl}/></label>
      </div>
      <label>Link hướng dẫn nộp bài<input name="submissionGuideUrl" type="url" maxLength={2048} placeholder="https://…" defaultValue={item.submissionGuideUrl}/></label>
      <p className="challenge-note">Cấp quyền xem tài liệu cho học viên. Link đề bài và link dataset là hai mục bắt buộc khi công bố.</p>
      <label>Phần thưởng (nếu có)
        <textarea name="reward" rows={6} maxLength={maxRewardLength} defaultValue={item.reward} placeholder="Ví dụ, ghi giải nhất, giải nhì và điều kiện nhận giải trên từng dòng."/>
        <small>Tối đa {formatChallengeNumber(maxRewardLength)} ký tự. Các đoạn xuống dòng sẽ được giữ khi hiển thị.</small>
      </label>
      <div className="challenge-admin-dates">
        {dateFields.map(([key,label])=><label key={key}>{label}<input name={key} type="datetime-local" required
          readOnly={key==='startsAt' ? data?.status==='open'||data?.status==='grading' : key==='endsAt' && data?.status==='grading'}
          defaultValue={challengeDateInput(item[key])}/></label>)}
      </div>
      <p className="challenge-note">Mọi mốc giờ dùng giờ Việt Nam (UTC+7).</p>
      {!locked && <button className="challenge-button is-primary">{data ? 'Lưu thay đổi' : 'Tạo bản nháp'}</button>}
    </fieldset>
  </form>
}

function AdminMetrics({stats}:{stats:AdminChallengeSummary['stats']}) {
  const metrics = [
    ['Lượt xem đề',formatChallengeNumber(stats.views)],
    ['Người xem đã đăng nhập',formatChallengeNumber(stats.viewers)],
    ['Đã đăng ký',formatChallengeNumber(stats.joined)],
    ['Đã nộp bài',formatChallengeNumber(stats.submitted)],
    ['Tỷ lệ đăng ký',formatChallengeRate(stats.participationRate)],
    ['Tỷ lệ hoàn thành',formatChallengeRate(stats.completionRate)],
    ['Điểm trung bình',formatChallengeNumber(stats.average)],
    ['Tỷ lệ quay lại',formatChallengeRate(stats.repeatRate)],
    ['Tỷ lệ gửi góp ý',formatChallengeRate(stats.feedbackRate)],
  ]
  return <>
    <dl className="challenge-stats challenge-admin-stats">{metrics.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <details className="challenge-rubric">
      <summary>Cách tính chỉ số</summary>
      <ul><li>Tỷ lệ đăng ký = số người đăng ký / số người xem đã đăng nhập.</li>
        <li>Tỷ lệ hoàn thành = số người nộp bài / số người đăng ký.</li>
        <li>Tỷ lệ quay lại = số người đăng ký cả hai Challenge / số người đăng ký Challenge liền trước.</li>
        <li>Tỷ lệ gửi góp ý = số người gửi góp ý / số người đăng ký.</li></ul>
    </details>
  </>
}

function GradeEntry({entry,disabled,onGrade}:{entry:AdminChallengeEntry;disabled:boolean;onGrade:(scores:Record<string,number>,comment:string)=>void}) {
  function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onGrade(Object.fromEntries(rubric.map(({id})=>[id,Number(form.get(id))])),String(form.get('comment')??''))
  }
  return <form className="challenge-form challenge-grading-form" onSubmit={save}>
    <fieldset disabled={disabled}>
      <div className="challenge-admin-dates">
        {rubric.map(({id,label,max})=><label key={id}>{label} / {max}
          <input name={id} type="number" min={0} max={max} step={1} required defaultValue={entry.scores?.[id]}/>
        </label>)}
      </div>
      <label>Nhận xét và điểm cần cải thiện<textarea name="comment" required maxLength={4000} rows={4} defaultValue={entry.comment??''}/></label>
      <button className="challenge-button is-primary">Lưu điểm</button>
    </fieldset>
  </form>
}

function AdminWorkspace({selected,reload,onSaved}:{selected:number|null;reload:number;onSaved:(value:AdminChallenge)=>void}) {
  const [data,setData] = useState<AdminChallenge|null>(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const [phaseVersion,setPhaseVersion] = useState(0)
  const base = selected ? `${adminChallengesApi}/${selected}` : adminChallengesApi
  useEffect(()=>{
    if (!selected) return
    const controller = new AbortController()
    void challengeRequest<AdminChallenge>(base,{signal:controller.signal}).then(value=>{
      if (!controller.signal.aborted) {setData(value);setError('')}
    }).catch(err=>{if(!controller.signal.aborted)setError(err.message)})
    return ()=>controller.abort()
  },[base,reload,selected,phaseVersion])
  useEffect(()=>{
    const delay = data && nextChallengeUpdate(data)
    if (delay == null) return
    const timer = window.setTimeout(()=>setPhaseVersion(value=>value+1),delay)
    return ()=>clearTimeout(timer)
  },[data])

  async function write(path:string, body?:unknown, success = 'Đã lưu.') {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const value = await postChallenge<AdminChallenge>(`${base}${path}`,body)
      setData(value)
      onSaved(value)
      setNotice(success)
    } catch(err) {setError((err as Error).message)}
    finally {setBusy(false)}
  }
  const submissions = data?.entries.filter(entry=>entry.submittedAt !== null) ?? []
  return <div className="challenge-admin-workspace">
    {error && <p className="challenge-error" role="alert">{error}</p>}
    {notice && <p className="challenge-result-note" role="status"><CheckCircle2 size={18}/>{notice}</p>}
    {selected && !data ? !error && <LoadingScreen compact message="Đang tải Challenge…"/> : <>
      <section className="challenge-panel">
        <header className="challenge-admin-heading"><h2>{data ? `Challenge ${challengeNumber(data.id)}` : 'Tạo Challenge'}</h2>
          {data && <span className={`challenge-status is-${data.status}`}>{challengeStatuses[data.status]}</span>}
        </header>
        <ChallengeEditor key={data?.revision??'new'} data={data} busy={busy}
          onSave={fields=>void write(selected?'/save':'',{...fields,revision:data?.revision})}/>
        {data && <div className="challenge-admin-actions">
          {data.status === 'deleted' ? <>
            <button className="challenge-button" disabled={busy} onClick={()=>void write('/restore',{revision:data.revision},'Đã khôi phục Challenge.')}>
              <RotateCcw size={17}/>Khôi phục Challenge
            </button>
            <p className="challenge-note">Challenge đang ẩn với học viên. Bài nộp và điểm vẫn được lưu.</p>
          </> : <>
            {data.status === 'draft' ? <button className="challenge-button" disabled={busy||!data.briefUrl||!data.datasetUrl}
              onClick={()=>void write('/publish',undefined,'Đã công bố Challenge.')}>
              <Send size={17}/>Công bố Challenge
            </button> : <a className="challenge-button" href={`/data-challenges/${data.id}`} target="_blank" rel="noopener noreferrer">Mở trang học viên<ArrowUpRight size={16}/></a>}
            <button className="challenge-button is-danger" disabled={busy} onClick={()=>{
              if (window.confirm(`Xóa Challenge ${challengeNumber(data.id)}? Học viên sẽ không thấy Challenge. BTC vẫn có thể khôi phục cùng bài nộp và điểm.`)) {
                void write('/delete',{revision:data.revision},'Đã xóa Challenge. Bạn có thể khôi phục tại đây.')
              }
            }}><Trash2 size={17}/>Xóa Challenge</button>
          </>}
        </div>}
      </section>
      {data && <>
        <section className="challenge-panel"><h2>Hoạt động tham gia</h2><AdminMetrics stats={data.stats}/></section>
        <section className="challenge-panel">
          <div className="challenge-admin-heading"><h2>Bài nộp</h2>
            <span><ClipboardList size={17}/>{data.stats.graded}/{data.stats.submitted} bài đã chấm</span>
          </div>
          {data.status === 'open' && <p className="challenge-note">Có thể xem trước bài. Chấm điểm bắt đầu sau hạn nộp.</p>}
          {!submissions.length && <p className="challenge-empty">Chưa có bài nộp.</p>}
          {submissions.map(entry=><details className="challenge-admin-entry" key={entry.id}>
            <summary><strong>{entry.name}</strong><span>{entry.total === null ? 'Chưa chấm' : `${entry.total}/100 điểm`}</span></summary>
            <div className="challenge-meta">
              <span>Nộp lúc {formatChallengeDate(entry.submittedAt!)}</span>
              {entry.url && <a href={entry.url} target="_blank" rel="noopener noreferrer">Mở bài nộp <ArrowUpRight size={16}/></a>}
            </div>
            {data.status === 'grading' && <GradeEntry key={entry.revision} entry={entry} disabled={busy}
              onGrade={(scores,comment)=>void write(`/entries/${entry.id}/grade`,{scores,comment,revision:entry.revision},'Đã lưu điểm và nhận xét.')}/>}
            {(data.status === 'finished'||data.status === 'deleted') && entry.total !== null && <>
              <table className="challenge-table"><tbody>{rubric.map(({id,label,max})=><tr key={id}><th scope="row">{label}</th><td>{entry.scores?.[id]} / {max}</td></tr>)}</tbody></table>
              <p className="challenge-multiline">{entry.comment}</p>
            </>}
          </details>)}
          {data.status === 'grading' && <div className="challenge-admin-actions">
            <button className="challenge-button is-primary" disabled={busy||!data.canPublishResults}
              onClick={()=>void write('/results',undefined,'Đã công bố kết quả và bảng xếp hạng.')}>
              <Trophy size={18}/>Công bố kết quả và bảng xếp hạng
            </button>
            <p className="challenge-note">Có thể công bố từ {formatChallengeDate(data.resultsAt)} sau khi chấm tất cả bài. Điểm và nhận xét sẽ được khóa.</p>
          </div>}
        </section>
        {data.entries.some(entry=>entry.feedback) && <section className="challenge-panel">
          <h2>Góp ý của học viên</h2>
          {data.entries.filter(entry=>entry.feedback).map(entry=><article className="challenge-feedback-entry" key={entry.id}>
            <strong>{entry.name}</strong><p className="challenge-multiline">{entry.feedback}</p>
          </article>)}
        </section>}
      </>}
    </>}
  </div>
}

export default function AdminDataChallenges({reload}:{reload:number}) {
  const [items,setItems] = useState<AdminChallengeSummary[]|null>(null)
  const [selected,setSelected] = useState<number|null>(null)
  const [error,setError] = useState('')
  useEffect(()=>{
    const controller = new AbortController()
    void challengeRequest<{challenges:AdminChallengeSummary[]}>(adminChallengesApi,{signal:controller.signal}).then(data=>{
      if (controller.signal.aborted) return
      setItems(data.challenges)
      setError('')
    }).catch(err=>{if(!controller.signal.aborted)setError(err.message)})
    return ()=>controller.abort()
  },[reload])

  function saved(item:AdminChallenge) {
    setItems(current=>[item,...(current??[]).filter(old=>old.id!==item.id)].sort((a,b)=>b.startsAt-a.startsAt||b.id-a.id))
    if (selected === null) setSelected(item.id)
  }
  if (error) return <p className="challenge-error" role="alert">{error}</p>
  if (!items) return <LoadingScreen compact message="Đang tải danh sách Challenge…"/>
  return <div className="challenge-admin">
    <div className="challenge-admin-select">
      <label>Challenge<select value={selected??''} onChange={event=>setSelected(event.target.value?Number(event.target.value):null)}>
        <option value="">Tạo Challenge mới</option>
        {items.map(item=><option key={item.id} value={item.id}>{challengeNumber(item.id)} · {item.title} · {challengeStatuses[item.status]}</option>)}
      </select></label>
      <button className="challenge-button" onClick={()=>setSelected(null)}><Plus size={17}/>Tạo mới</button>
    </div>
    <AdminWorkspace key={selected??'new'} selected={selected} reload={reload} onSaved={saved}/>
  </div>
}
