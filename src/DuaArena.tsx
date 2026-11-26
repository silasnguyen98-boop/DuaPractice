import {formatDua} from './duaCurrency.mjs'
import ArenaLobbyLeaderboard from './ArenaLobbyLeaderboard'
import ArenaHostControls from './ArenaHostControls'
import ArenaRoomCreator from './ArenaRoomCreator'
import ArenaWaiting from './ArenaWaiting'
import ArenaRoomSidebar from './ArenaRoomSidebar'
import arenaTiming from '../server/arena-timing.json'
import ArenaTeacher, {teacherImage} from './ArenaTeacher'
import ArenaRoomArt from './ArenaRoomArt'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Coins, Radio, Share2, ShieldCheck, Swords, Shuffle, Trophy, Users, WifiOff } from 'lucide-react'
import AppNavigation from './AppNavigation'
import type useLearningRoute from './useLearningRoute'
import { useAuth } from './authState'
import type { ArenaLobby, ArenaRoomId, ArenaState } from './arenaModel'
import './DuaArena.css'
import './ArenaArcade.css'

const timeUntil = (milliseconds: number) => { const seconds = Math.max(0, Math.ceil(milliseconds / 1000)); const minutes = Math.floor(seconds / 60); return minutes ? `${minutes} phút${seconds % 60 ? ` ${seconds % 60} giây` : ''}` : `${seconds} giây` }
async function arenaPost(path: string, body: object = {}, signal?: AbortSignal): Promise<ArenaState> {
  const response = await fetch(`/api/arena/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal })
  const data = await response.json()
  if (!response.ok) throw Object.assign(new Error(data.error || 'Không thể kết nối đấu trường.'),{status:response.status})
  return data
}
export default function DuaArena({ route }: { route: ReturnType<typeof useLearningRoute> }) {
  const { user } = useAuth()
  return <ArenaSession key={user?.id ?? 'visitor'} route={route}/>
}
function ArenaSession({ route }: { route: ReturnType<typeof useLearningRoute> }) {
  const { user, requestLogin } = useAuth()
  const userId = user?.id
  const [roomId, setRoomId] = useState<string | null>(() => { const id = new URLSearchParams(window.location.search).get('room'); return id && /^(math|sql|python|logic|powerbi|excel|technology|strategy|friend-[a-f0-9]{24})$/.test(id) ? id : null })
  const [lobby, setLobby] = useState<ArenaLobby | null>(null)
  const [state, setState] = useState<ArenaState | null>(null)
  const [draft, setDraft] = useState<{ key: string; choice: number } | null>(null)
  const [connected, setConnected] = useState(false)
  const [mode, setMode] = useState<'public' | 'friends'>(() => new URLSearchParams(window.location.search).get('mode') === 'friends' || new URLSearchParams(window.location.search).get('room')?.startsWith('friend-') ? 'friends' : 'public')
  const [boardOpen,setBoardOpen]=useState(false)
  const [creator,setCreator]=useState<'room'|'sets'|null>(null)
  const [randomMessage,setRandomMessage]=useState('')
  const [shareMessage, setShareMessage] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const pendingLeave = useRef<{roomId:string;userId:string;timer:number}|null>(null)
  const offset = useRef(0)
  const reconnectMatch = useRef('')
  const key = state ? `${state.matchId}:${state.index}` : ''
  const selected = state?.phase === 'reveal' ? state.choice : state?.choice ?? (draft?.key === key ? draft.choice : null)
  const seconds = Math.max(0, Math.ceil(((state?.endsAt ?? 0) - now) / 1000))
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now() + offset.current), 100); return () => clearInterval(timer) }, [])
  useEffect(() => {
    if (roomId) return
    let disposed = false
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/arena', { signal: controller.signal })
        if (!response.ok) throw new Error('Không tải được đấu trường. Vui lòng thử lại.')
        const data: ArenaLobby = await response.json()
        if (!disposed) { offset.current = data.serverTime - Date.now(); setLobby(data); setConnected(true); setError('') }
      } catch (e) { if (!disposed) { setConnected(false); setError(e instanceof Error ? e.message : 'Mất kết nối đấu trường.') } }
    }
    void load(); const timer = window.setInterval(load, 5000)
    return () => { disposed = true; controller.abort(); clearInterval(timer) }
  }, [roomId, retry])
  useEffect(() => {
    if (!roomId || !userId) return
    let disposed = false, stream: EventSource | undefined, polling = false
    let lastStreamAt = Date.now(), lastStateAt = Date.now(), latestServerTime = 0
    let snapshotController: AbortController | undefined
    const controller = new AbortController()
    const receive = (data: ArenaState) => {
      if (disposed || data.serverTime < latestServerTime) return
      latestServerTime = data.serverTime
      lastStateAt = Date.now()
      offset.current = data.serverTime - Date.now()
      setState(previous => previous && previous.serverTime > data.serverTime ? previous : data)
      setConnected(true)
      // Also enroll returning tabs that missed the waiting period.
      if (data.phase !== 'results' && (!data.joined || !data.eligible) && reconnectMatch.current !== data.matchId) {
        reconnectMatch.current = data.matchId
        void arenaPost(`${roomId}/join`, {}, controller.signal).then(receive).catch(e => { if (!disposed) setError(e.message) })
      }
    }
    const roomClosed=()=>{disposed=true;controller.abort();stream?.close();setRoomId(null);setState(null);setMode('friends');setError('');setConnected(false);setRandomMessage('Phòng không còn tồn tại hoặc đã đóng vì không còn người tham gia.');window.history.replaceState(null,'','/arena')}
    reconnectMatch.current = ''
    void arenaPost(`${roomId}/join`, {}, controller.signal).then(data => {
      if (disposed) return
      receive(data)
      stream = new EventSource(`/api/arena/${roomId}/stream`)
      stream.onmessage = event => { try { lastStreamAt = Date.now(); receive(JSON.parse(event.data)) } catch { setError('Không đọc được trạng thái phòng. Đang kết nối lại…'); setConnected(false) } }
      stream.onerror = () => { if (!disposed && Date.now() - lastStateAt > 2500) setConnected(false) }
    }).catch(e => { if (!disposed) {if(e.status===404)roomClosed();else setError(e.message)} })
    const sync = async () => {
      if (disposed || polling || Date.now() - lastStreamAt < 2500) return
      polling = true
      snapshotController = new AbortController()
      const timeout = window.setTimeout(() => snapshotController?.abort(), 5000)
      try {
        const response = await fetch(`/api/arena/${roomId}/state`, { cache:'no-store', signal:snapshotController.signal })
        if(response.status===404){roomClosed();return}
        if (!response.ok) throw new Error('Không đồng bộ được phòng.')
        receive(await response.json())
      } catch { if (!disposed && Date.now() - lastStateAt > 5000) setConnected(false) }
      finally { clearTimeout(timeout); polling = false }
    }
    const pollTimer = window.setInterval(sync, 1000)
    const onFocus = () => { lastStreamAt = 0; void sync() }
    window.addEventListener('focus', onFocus)
    return () => { disposed = true; controller.abort(); snapshotController?.abort(); stream?.close(); clearInterval(pollTimer); window.removeEventListener('focus',onFocus) }
  }, [roomId, userId, retry])
  async function enterRandom(){
    if(!user){requestLogin();return}
    if(busy)return
    setBusy(true);setRandomMessage('');setError('')
    try{const data=await arenaPost('random/join');setMode('public');enter(data.room.id)}
    catch(e){setRandomMessage(e instanceof Error?e.message:'Hiện không có phòng nào phù hợp với bạn!')}
    finally{setBusy(false)}
  }
  useEffect(()=>{
    if(!roomId||!userId)return
    if(pendingLeave.current?.roomId===roomId&&pendingLeave.current.userId===userId){window.clearTimeout(pendingLeave.current.timer);pendingLeave.current=null}
    let unloading=false
    const pagehide=()=>{unloading=true}
    window.addEventListener('pagehide',pagehide)
    return()=>{window.removeEventListener('pagehide',pagehide);if(!unloading){const timer=window.setTimeout(()=>{void fetch(`/api/arena/${roomId}/leave`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',keepalive:true}).catch(()=>{})},0);pendingLeave.current={roomId,userId,timer}}}
  },[roomId,userId])
  function leaveRoom() {
    setRoomId(null); setState(null); setError(''); setShareMessage(''); setShareUrl('')
    window.history.replaceState(null, '', '/arena')
  }
  async function share(id?: string) {
    const url = new URL('/arena', window.location.origin)
    if (id) url.searchParams.set('room', id)
    else if (mode === 'friends') url.searchParams.set('mode', 'friends')
    setShareMessage(''); setShareUrl('')
    try {
      await navigator.clipboard.writeText(url.href)
      setShareMessage('Đã sao chép liên kết. Dán vào thanh địa chỉ để mở phòng!')
    } catch {
      setShareUrl(url.href); setShareMessage('Sao chép liên kết bên dưới để mời bạn bè.')
    }
  }
  async function chooseTopic(id: ArenaRoomId) {
    if (mode === 'public') { enter(id); return }
    if (busy) return
    setBusy(true); setError('')
    try { const data = await arenaPost('friends/join', {topicId:id}); enter(data.room.id) }
    catch (error) { setError(error instanceof Error ? error.message : 'Không tạo được phòng bạn bè.') }
    finally { setBusy(false) }
  }
  function enter(id: string) {
    setRandomMessage('')
    if (!user) { requestLogin(); return }
    setState(null); setConnected(false); setRoomId(id); setError(''); setShareMessage(''); setShareUrl('')
    window.history.replaceState(null, '', `/arena?room=${encodeURIComponent(id)}`)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  async function hostAction(action:'start'|'configure',source?:string){
    if(!state||busy||!connected)return
    setBusy(true);setError('')
    try{const data=await arenaPost(`${roomId}/${action}`,{matchId:state.matchId,...(source?(source.startsWith('set:')?{setId:source.slice(4)}:{topicId:source}):{})});setState(previous=>previous&&previous.serverTime>data.serverTime?previous:data)}
    catch(e){setError(e instanceof Error?e.message:'Không thực hiện được thao tác.')}finally{setBusy(false)}
  }
  async function confirm() {
    if (!state || selected === null || busy || !connected || seconds <= 0 || state.choice !== null) return
    setBusy(true); setError('')
    try {
      const data = await arenaPost(`${roomId}/answer`, { matchId: state.matchId, index: state.index, choice: selected })
      setState(previous => previous && previous.serverTime > data.serverTime ? previous : data)
    } catch (e) { setError(e instanceof Error ? e.message : 'Không gửi được đáp án.') }
    finally { setBusy(false) }
  }
  useEffect(() => {
    if(state?.reward?.earned)window.dispatchEvent(new Event('datalab-garden-changed'))
  },[state?.matchId,state?.reward?.earned])
  const publicRooms=[...(lobby?.rooms??[])].sort((a,b)=>(b.activeCount??0)-(a.activeCount??0))
  const popularRooms=[...publicRooms,...(lobby?.communityRooms??[]).filter(room=>!room.private)].sort((a,b)=>(b.activeCount??0)-(a.activeCount??0)).filter(room=>(room.activeCount??0)>0).slice(0,3)
  const canAnswer = connected && state?.eligible && state.phase === 'question' && seconds > 0 && state.choice === null && !busy
  return <div className="app-shell general-shell dua-arena-shell">
    <AppNavigation language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail="DUA Arena" />
    <main className={`dua-arena-main${roomId?' arena-in-room':''}`}>
      <div className="arena-topline"><button className="arena-back" onClick={() => { if (roomId) { leaveRoom() } else route.setSection('world') }}><ArrowLeft size={16}/>{roomId ? 'Chọn đấu trường' : 'Bản đồ tri thức'}</button><span className={`arena-live${connected ? '' : ' is-offline'}`}>{connected ? <Radio size={14}/> : <WifiOff size={14}/>} {connected ? 'Trực tuyến' : 'Đang kết nối…'}</span></div>
      {error && <div className="arena-error" role="alert">{error}<button onClick={() => { setConnected(false); setError(''); setRetry(value => value + 1) }}>Kết nối lại</button></div>}
      {shareMessage && <div className="arena-share-message" role="status">{shareMessage}{shareUrl && <input aria-label="Liên kết mời chơi" readOnly value={shareUrl} onFocus={event => event.target.select()}/>}</div>}
      {!roomId ? <>
        <section className="arena-hero arena-hero-welcome" aria-labelledby="arena-title"><div className="arena-hero-copy"><span className="arena-lobby-kicker"><Swords size={16}/>ĐẤU TRƯỜNG TRẮC NGHIỆM</span><h1 id="arena-title">DUA <span>Arena</span></h1><p>Cùng Dứa thử sức. Chọn phòng và vào trận!</p><div className="arena-game-rules"><span><Clock3 size={14}/>{arenaTiming.questionCount} câu / trận</span><span>{arenaTiming.answerMs/1000} giây / câu</span><span><Coins size={14}/>Đúng +{formatDua(arenaTiming.coinsPerCorrect)} DUA</span></div><div className="arena-lobby-actions"><button type="button" onClick={()=>setCreator('sets')}>Bộ câu hỏi</button><button type="button" className="arena-primary" onClick={()=>setCreator('room')}>+ Tạo phòng</button></div></div><div className="arena-hero-art"><img src={teacherImage} alt="Cô giáo Dứa, người dẫn đấu trường"/><span>Cô giáo Dứa</span></div></section>
        <div className="arena-lobby-layout arena-integrated-layout"><section className="arena-room-selection" aria-label="Chọn phòng đấu">
        <div className="arena-selection-tools"><div className="arena-random-room"><button type="button" onClick={()=>void enterRandom()} disabled={busy||!connected}><Shuffle size={19}/>{busy?'Đang tìm phòng…':'Chọn phòng ngẫu nhiên'}</button><p>{lobby?.participants?.count??0} người đang chơi</p></div></div>
        {randomMessage&&<p className="arena-random-message" role="status">{randomMessage}</p>}
        {popularRooms.length>0&&<section className="arena-popular-rooms" aria-label="Phòng đang đông người"><div>{popularRooms.map(room=><button key={room.id} type="button" disabled={busy||!connected} onClick={()=>enter(room.id)}><Users size={16}/><span><strong>{room.title}</strong><small>{room.activeCount} người đang chơi</small></span><ArrowRight size={16}/></button>)}</div></section>}
        <div className="arena-selection-tabs"><div className="arena-modes arena-compact-tabs" aria-label="Loại phòng"><button aria-pressed={mode==='public'} onClick={()=>setMode('public')}>Phòng hệ thống <small>{lobby?.rooms.length??8}</small></button><button aria-pressed={mode==='friends'} onClick={()=>setMode('friends')}>Phòng cộng đồng <small>{lobby?.communityRooms?.length??0}</small></button></div><button type="button" className="arena-open-board" aria-haspopup="dialog" onClick={()=>setBoardOpen(true)}><Trophy size={16}/><span>BXH</span></button></div>
        <section className="arena-room-grid arena-illustrated-grid" aria-label={mode==='public'?'Phòng hệ thống':'Phòng cộng đồng'}>
        {mode==='public'?publicRooms.map((room,index)=>{const topicId=room.id as ArenaRoomId;return <button key={room.id} className={`arena-room arena-illustrated-room arena-${room.id}`} disabled={busy||!connected} onClick={()=>void chooseTopic(topicId)}><div className="arena-card-scene"><span className="arena-stage-number">{String(index+1).padStart(2,'0')}</span><ArenaRoomArt room={topicId}/><span className={`arena-card-status${room.phase==='question'||room.phase==='reveal'?' is-playing':''}`}>{room.phase==='waiting'?'CHỜ BẮT ĐẦU':room.phase==='results'?'KẾT QUẢ':'ĐANG CHƠI'}</span></div><span className="arena-room-top"><span className="arena-room-count"><Users size={12}/>{room.activeCount??0} đang chơi</span></span><h3>{room.title}</h3><p>{room.description}</p><span className="arena-room-bottom"><span className="arena-bank-size">{room.questionCount} câu / trận</span><span className="arena-enter">Vào trận<ArrowRight size={14}/></span></span></button>}):lobby?.communityRooms?.length?lobby.communityRooms.map(room=><button key={room.id} className="arena-room arena-illustrated-room arena-community-room" disabled={busy||!connected} onClick={()=>enter(room.id)}><div className="arena-card-scene"><Users size={58}/><span className="arena-card-status">{room.private?'PHÒNG MỜI RIÊNG':'PHÒNG CỘNG ĐỒNG'}</span></div><span className="arena-room-top"><span className="arena-room-count"><Users size={12}/>{room.activeCount??0} đang chơi</span></span><h3>{room.title}</h3><p>{room.questionSetTitle?`Bộ câu hỏi: ${room.questionSetTitle}`:room.custom?'Bộ câu hỏi do người chơi tạo':'Bộ câu hỏi hệ thống'}</p><span className="arena-room-bottom"><span className="arena-bank-size">{room.questionCount} câu / trận</span><span className="arena-enter">Vào chơi<ArrowRight size={14}/></span></span></button>):<div className="arena-community-empty"><Users size={25}/><p>Chưa có phòng cộng đồng đang mở.</p><button type="button" onClick={()=>setCreator('room')}>Tạo phòng đầu tiên</button></div>}

        </section></section><ArenaLobbyLeaderboard lobby={lobby} open={boardOpen} onClose={()=>setBoardOpen(false)}/></div>
        {!lobby&&!error&&<p role="status">Đang tải phòng…</p>}
        {creator&&<ArenaRoomCreator topics={lobby?.rooms??[]} initialTab={creator} onClose={()=>setCreator(null)} onEnter={id=>{setCreator(null);enter(id)}}/>}
      </> : !state ? <section className="arena-loading" role="status">Đang kết nối phòng đấu…</section> : <>
        <div className="arena-mode-toolbar"><p>{state.room.hosted?(state.room.private?'Phòng riêng tư · Chỉ vào qua liên kết mời.':'Phòng công khai · Ai cũng có thể vào chơi.'):state.room.private ? 'Phòng bạn bè · Chỉ người có liên kết mời mới vào được.' : 'Đấu cộng đồng · Mời mọi người vào cùng phòng.'}</p><button className="arena-share" onClick={() => void share(roomId)}><Share2 size={16}/>Chia sẻ phòng</button></div><header className="arena-match-title"><div><span className="arena-eyebrow">DUA ARENA / {state.room.title.toUpperCase()}</span><h1>{state.phase === 'waiting' ? 'Phòng chờ' : state.phase === 'results' ? 'Kết quả trận đấu' : 'Đang thi đấu'}</h1>{state.room.hosted&&<p className="arena-room-question-source">Bộ câu hỏi: {state.room.questionSetTitle}</p>}</div><span className="arena-tag"><Users size={16}/>{state.room.count} người thi đấu</span></header>
        <div className="arena-battle-layout"><section className="arena-battle-panel">
          {state.phase === 'waiting' ? <><ArenaWaiting key={`${state.matchId}:${state.previousReview?.matchId??''}`} state={state} now={now} connected={connected}/>{state.room.hosted&&state.room.isOwner&&<ArenaHostControls key={`${state.matchId}:${state.room.selectedSource}`} state={state} busy={busy} connected={connected} onConfigure={source=>void hostAction('configure',source)} onStart={()=>void hostAction('start')}/>}</> : state.phase === 'results' ? <div className="arena-result"><ArenaTeacher state={state} seconds={seconds} connected={connected}/><Trophy size={56}/><span className="arena-eyebrow">TRẬN ĐẤU KẾT THÚC</span><h2>{state.eligible ? 'Bạn đã hoàn thành trận đấu!' : 'Hẹn bạn ở trận tiếp theo!'}</h2>{state.me && <><strong>{state.me.score}<small> / {state.room.questionCount}</small></strong><p>Hạng #{state.me.rank} · {state.room.count} người thi đấu</p><p className="arena-coin-reward"><Coins size={19}/>Đã nhận <b>{formatDua(state.reward?.earned??0)} DUA</b> trong trận này</p></>}<p>{state.manualStart?'Trận đã kết thúc. Chủ phòng sẽ bắt đầu trận tiếp theo khi đủ người và sẵn sàng.':`Trận tiếp theo bắt đầu sau ${timeUntil(state.nextStartsAt-now)}.`}</p><button className="arena-primary" onClick={leaveRoom}>Khám phá đấu trường<ArrowRight size={17}/></button></div> : <>
            <div className="arena-quiz-header"><span className="arena-tag">CÂU {state.index + 1}<small> / {state.room.questionCount}</small></span><span className={`arena-timer${seconds <= 5 ? ' arena-timer-urgent' : ''}`} role="timer"><Clock3 size={18}/>{seconds}s <small>{state.phase === 'reveal' ? 'chuyển câu' : 'trả lời'}</small></span></div><div className="arena-time-track"><span style={{ width: `${Math.min(100, seconds / (state.phase === 'question' ? arenaTiming.answerMs / 1000 : arenaTiming.revealMs / 1000) * 100)}%` }}/></div>
            <ArenaTeacher state={state} seconds={seconds} connected={connected}/>
            <h2 className="arena-question">{state.question?.text}</h2>
            <div className="arena-answers" role="group" aria-label="Chọn đáp án">{state.question?.options.map((option, i) => <button key={`${key}-${i}`} disabled={!canAnswer} aria-pressed={selected === i} className={`arena-answer${selected === i ? ' is-selected' : ''}${state.phase === 'reveal' && i === state.question?.answer ? ' is-correct' : ''}${state.phase === 'reveal' && selected === i && i !== state.question?.answer ? ' is-wrong' : ''}`} onClick={() => setDraft({ key, choice: i })}><span>{'ABCD'[i]}</span>{option}{state.phase === 'reveal' && i === state.question?.answer && <CheckCircle2 size={20}/>}</button>)}</div>
            {state.phase === 'reveal' ? <div className="arena-feedback" role="status"><strong>{state.choice === null ? 'Đáp án đúng: ' : state.choice === state.question?.answer ? `Chính xác! +1 điểm.${state.reward?.roundEarned ? ` +${formatDua(state.reward.roundEarned)} DUA.` : ''} ` : 'Chưa chính xác. '}</strong>{state.question?.explanation}{state.everyoneAnswered && <small>Tất cả người chơi đã trả lời.</small>}<small>Cả phòng sẽ {state.index === state.room.questionCount - 1 ? 'xem kết quả' : 'chuyển câu'} sau {seconds}s.</small></div> : <div className="arena-quiz-actions">{!state.eligible ? <p>Đang tham gia trận đấu…</p> : state.choice !== null ? <div className="arena-answer-saved" role="status"><Check size={19}/><span>Đã chốt đáp án { 'ABCD'[state.choice] }. <small>Chờ mọi người trả lời hoặc hết giờ.</small></span></div> : <><span>Chọn một đáp án để chốt</span><button className="arena-primary" disabled={!canAnswer || selected === null} onClick={confirm}>{busy ? 'Đang gửi…' : 'Chốt đáp án'}<ShieldCheck size={17}/></button></>}</div>}
          </>}
          {!connected && <div className="arena-connection-warning" role="status"><WifiOff size={17}/>Đang kết nối lại. Tạm khóa trả lời để đồng bộ thời gian.</div>}
        </section><ArenaRoomSidebar key={roomId} roomId={roomId} messages={state.chat??[]} connected={connected} rank={state.me?.rank}><aside className="arena-ranking"><header><Trophy size={19}/><h2>Bảng xếp hạng</h2><span>LIVE</span></header><p>Điểm cập nhật khi công bố đáp án.</p>{state.leaderboard.length ? <ol>{state.leaderboard.map(player => <li className={player.isYou ? 'is-you' : ''} key={player.key}><span className={`arena-rank rank-${player.rank}`}>{player.rank <= 3 ? <Trophy size={16}/> : player.rank}</span><span className="arena-player-initial">{player.name.slice(0,1).toUpperCase()}</span><strong>{player.name}{player.isYou && <small>Bạn</small>}</strong><span className="arena-player-score">{player.score}<small>điểm</small></span></li>)}</ol> : <div className="arena-empty-players"><Users size={28}/><p>Hãy là người đầu tiên vào trận!</p></div>}<footer><ShieldCheck size={15}/>Đồng hạng khi cùng số câu đúng.</footer></aside></ArenaRoomSidebar></div>
      </>}
    </main>
  </div>
}
