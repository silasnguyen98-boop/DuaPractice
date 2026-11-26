import {teamRewardSummary,teamRewardAllocation} from './teamRewardRules'
import {formatDua} from './duaCurrency.mjs'
import BattlePopupContent from './BattlePopupContent'
import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Check,Clock3,Coins,LockKeyhole,RefreshCw,Swords,Trophy,Users,X,Zap} from 'lucide-react'
import AppNavigation from './AppNavigation'
import LoadingScreen from './LoadingScreen'
import {useAuth} from './authState'
import type useLearningRoute from './useLearningRoute'
import {battleNumber as number,battleDate as date,battleMascot as mascot,type BattleData,type BattleTeam} from './teamBattleModel'
import './TeamBattle.css'

function countdown(ms:number){
 const s=Math.max(0,Math.floor(ms/1000)),days=Math.floor(s/86400),hours=Math.floor(s%86400/3600),minutes=Math.floor(s%3600/60)
 return `${days?`${days} ngày `:''}${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
}
export default function TeamBattle({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user,requestLogin,loading:authLoading}=useAuth()
 const [data,setData]=useState<BattleData|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const [selected,setSelected]=useState(()=>new URLSearchParams(location.search).get('round')||'')
 const [busy,setBusy]=useState(false),[confirm,setConfirm]=useState<BattleTeam|null>(null),[now,setNow]=useState(Date.now()),[offset,setOffset]=useState(0)
 const [pickerOpen,setPickerOpen]=useState(false),[pickerError,setPickerError]=useState('')
 const requestId=useRef(0),dialog=useRef<HTMLDialogElement>(null)
 const load=useCallback(async(signal?:AbortSignal)=>{
  const version=++requestId.current
  try{
   const r=await fetch(`/api/team-battles${selected?`?round=${encodeURIComponent(selected)}`:''}`,{cache:'no-store',signal}),d=await r.json()
   if(!r.ok)throw Error(d.error||'Chưa tải được trận đấu.')
   if(version===requestId.current&&!signal?.aborted){setData(d);setError('');setOffset(d.serverTime-Date.now());setNow(d.serverTime)}
  }catch(e){if(version===requestId.current&&!signal?.aborted)setError(e instanceof Error?e.message:'Chưa kết nối được trận đấu.')}
 },[selected])
 useEffect(()=>{const c=new AbortController();const update=()=>{if(document.visibilityState==='visible')void load(c.signal)};void load(c.signal);window.addEventListener('datalab-battle-changed',update);const timer=setInterval(update,15000);return()=>{c.abort();clearInterval(timer);window.removeEventListener('datalab-battle-changed',update)}},[load,user?.id])
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()+offset),1000);return()=>clearInterval(timer)},[offset])
 useEffect(()=>{if(pickerOpen&&!dialog.current?.open)dialog.current?.showModal();if(!pickerOpen&&dialog.current?.open)dialog.current?.close()},[pickerOpen])
 useEffect(()=>{document.title='Đấu đội Dưa & Dừa · DUA Edu'},[])
 const battle=data?.battle
 const status=battle?.status==='registration'&&now>=battle.startsAt?'live':battle?.status
 const prizePool=battle?.prizePool??10000000
 const joiningOpen=Boolean(battle&&status!=='finished'&&now<battle.endsAt)
 async function join(){
  if(!confirm||!battle||busy)return
  setBusy(true);setError('')
  try{
   const r=await fetch(`/api/team-battles/${battle.id}/join`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:confirm.key})}),d=await r.json()
   if(!r.ok)throw Error(d.error||'Chưa chọn được đội.')
   ++requestId.current;setData(d);setNotice(`Bạn đã gia nhập đội ${confirm.name}. Cùng đồng đội kiếm XP nhé!`);setConfirm(null);setPickerOpen(false);window.dispatchEvent(new Event('datalab-battle-changed'))
  }catch(e){setPickerError(e instanceof Error?e.message:'Chưa chọn được đội.');setConfirm(null);void load()}
  finally{setBusy(false)}
 }
 function closePicker(){if(!busy){setPickerOpen(false);setConfirm(null);setPickerError('')}}
 useEffect(()=>{setPickerOpen(false);setConfirm(null)},[selected,user?.id])
 useEffect(()=>{if(!joiningOpen||battle?.me){setPickerOpen(false);setConfirm(null);setPickerError('')}},[joiningOpen,battle?.me?.team])
 return <div className="app-shell general-shell battle-shell"><AppNavigation language={route.language} section="events" trail="Đấu đội Dưa & Dừa" onLanguage={route.setLanguage} onSection={route.setSection}/><main className="battle-main">
  <div className="battle-topline"><a href="/events"><ArrowLeft size={15}/> Sự kiện</a><a href="/leaderboard?board=teams"><Trophy size={15}/>BXH đội</a><span><Swords size={15}/> DUA EDU · TEAM BATTLE</span>{user?.role==='admin'&&<a href="/admin?tab=team-battles">Quản lý trận đấu <ArrowRight size={14}/></a>}</div>
  <header className="battle-heading"><div><p className="battle-eyebrow">HỌC CÙNG NHAU. THẮNG CÙNG NHAU.</p><h1>Dưa hay Dừa?<br/><span>Chọn đội, cùng bứt phá.</span></h1><p>Mỗi bài học thêm một chút XP. Mỗi người thêm một phần sức mạnh.<br/>Cùng đồng đội chinh phục quỹ thưởng <strong>{formatDua(prizePool)} DUA.</strong></p></div><div className="battle-prize"><Trophy size={27}/><span>QUỸ THƯỞNG MỖI TRẬN</span><strong>{formatDua(prizePool)} <small>DUA</small></strong><p>Chia theo hạng XP cho thành viên đội thắng đủ điều kiện</p></div></header>
  {error&&<div className="battle-error" role="alert">{error}<button onClick={()=>void load()}><RefreshCw size={14}/>Thử lại</button></div>}
  {notice&&<p className="battle-notice" role="status"><Check size={17}/>{notice}</p>}
  {!data&&!error&&<LoadingScreen compact message="Đang mở sân đấu…"/>}
  {data&&!battle&&<section className="battle-empty"><Swords size={40}/><h2>Sân đấu đang chờ hai đội!</h2><p>Trận đấu mới sẽ xuất hiện tại đây khi DUA Edu mở đăng ký.</p>{user?.role==='admin'?<a className="battle-button" href="/admin?tab=team-battles">Tạo trận đầu tiên<ArrowRight size={16}/></a>:<a className="battle-button" href="/theory">Học trong lúc chờ<BookOpen size={16}/></a>}</section>}
  {battle&&<>
   <section className="battle-arena" aria-label="Cuộc đua Dưa và Dừa"><div className="battle-round-bar"><div><span className={`battle-status is-${status}`}><i/>{status==='registration'?'Đang chọn đội':status==='live'&&now<battle.endsAt?'Đang thi đấu':status==='finished'?'Đã kết thúc':'Đang chốt kết quả'}</span><h2>{battle.title}</h2></div><label><span className="sr-only">Chọn trận đấu</span><select value={battle.id} onChange={e=>{setSelected(e.target.value);setNotice('');window.history.replaceState(null,'',`/team-battle?round=${e.target.value}`)}}>{data.rounds.map(r=><option key={r.id} value={r.id}>{r.title}</option>)}</select></label></div>
    <div className="battle-scoreboard battle-matchup">{battle.teams.map((team,i)=><div className={`battle-side team-${team.key}`} key={team.key}><div className="battle-mascot-wrap"><span className="battle-mascot-halo"/><img src={mascot(team.key)} alt={`Linh vật chibi đội ${team.name}`} width="260" height="260"/><span className="battle-team-ribbon">ĐỘI {team.name.toLocaleUpperCase('vi-VN')}</span>{battle.me?.team===team.key&&<span className="battle-my-team"><Check size={13}/>Đội của bạn</span>}{battle.winner&&(battle.winner==='tie'||battle.winner===team.key)&&<span className="battle-winner"><Trophy size={15}/>{battle.winner==='tie'?'HÒA ĐIỂM':'CHIẾN THẮNG'}</span>}</div>{i===0&&<div className="battle-versus" aria-hidden="true">VS</div>}</div>)}</div>
    <footer className="battle-arena-footer"><div><Clock3 size={17}/><span>{status==='registration'?'Bắt đầu thi đấu sau':status==='finished'?'Đã chốt kết quả':'Kết thúc sau'}</span><strong>{status==='finished'?date(battle.endsAt):countdown((status==='registration'?battle.startsAt:battle.endsAt)-now)}</strong></div><span>{date(battle.startsAt)} — {date(battle.endsAt)} · Giờ Việt Nam</span></footer>
   </section>
   {battle.me?<section className={`battle-personal team-${battle.me.team}`}><img src={mascot(battle.me.team)} alt="" width="76" height="76"/><div><span>BẠN THUỘC ĐỘI {battle.teams.find(t=>t.key===battle.me?.team)?.name.toLocaleUpperCase('vi-VN')}</span><h2>{status==='finished'?battle.me.reward?`Bạn đã nhận ${formatDua(battle.me.reward)} DUA!`:'Cảm ơn bạn đã cùng đội thi đấu!':status==='registration'?'Đã vào đội. Chờ giờ xuất phát thôi!':'Cùng đồng đội tiến về phía trước!'}</h2><p>{status==='finished'?battle.me.reward?'Phần thưởng đã được cộng vào ví DUA của bạn.':'Hẹn gặp bạn ở cuộc đua tiếp theo.':status==='registration'?'Lựa chọn đã được lưu. Bạn sẽ đồng hành cùng đội đến hết trận.':'Tiếp tục học và thực hành để tiếp sức cho đội của bạn nhé.'}</p></div><a className="battle-button" href={status==='finished'&&battle.me.reward?'/shop':'/theory'}>{status==='finished'&&battle.me.reward?'Xem ví DUA':'Học cùng đồng đội'}<ArrowRight size={16}/></a></section>:joiningOpen?<section className="battle-enlist"><span className="battle-rule-icon"><Swords size={24}/></span><div><p className="battle-eyebrow">MỘT LỰA CHỌN. MỘT ĐỒNG ĐỘI.</p><h2>Hành trình này, bạn về đội nào?</h2><p>Chọn Dưa hoặc Dừa và cùng nhau chinh phục cuộc đua.</p></div><button className="battle-button" disabled={authLoading||user?.role==='admin'} onClick={()=>{if(!user){requestLogin();return}setError('');setPickerError('');setPickerOpen(true)}}>{user?.role==='admin'?'Bạn đang theo dõi':'Chọn đội của bạn'}<ArrowRight size={16}/></button></section>:<section className="battle-spectator"><LockKeyhole size={23}/><div><h2>{status==='finished'?'Trận đấu đã khép lại':'Hai đội đã sẵn sàng thi đấu'}</h2><p>{status==='finished'?'Cảm ơn hai đội đã cùng tham gia cuộc đua. Hẹn gặp bạn ở trận tiếp theo!':'Đã khóa chọn đội. Bạn có thể tham gia cuộc đua tiếp theo.'}</p></div></section>}
   <section className="battle-rules" aria-labelledby="battle-rules-title"><div><span className="battle-rule-icon"><Swords size={24}/></span><p className="battle-eyebrow">CHƠI VUI, LUẬT RÕ RÀNG</p><h2 id="battle-rules-title">Cùng học để<br/>cùng chiến thắng.</h2><p>Đội thua không mất DUA.<br/>Phần thưởng do DUA Edu tài trợ.</p></div><ol><li><span><Users size={19}/></span><div><h3>Chọn Dưa hoặc Dừa</h3><p>Bạn có thể chọn đội trước hoặc trong khi trận đang diễn ra; hết trận sẽ đóng đăng ký. {battle.capacity===0?'Không giới hạn số thành viên mỗi đội.':`Tối đa ${number(battle.capacity)} người mỗi đội.`} Quân số đăng ký lệch tối đa 1 người. Admin chỉ theo dõi.</p></div></li><li><span><Zap size={19}/></span><div><h3>Học thật, cộng XP thật</h3><p>Hoàn thành bài tự học: +10 XP; bài thực hành: +20 XP. Chỉ tính lần hoàn thành đầu tiên trong thời gian trận và sau khi bạn vào đội. Bài đã xong trước trận không được tính lại.</p></div></li><li><span><Coins size={19}/></span><div><h3>Đóng góp nhiều, nhận thưởng nhiều</h3><p>Đội có XP trung bình cao hơn thắng (tổng XP chia số người có XP lớn hơn 0; không tính người 0 XP). Quỹ {formatDua(battle.prizePool)} DUA chia theo hạng XP cho thành viên đội thắng đạt ít nhất {number(battle.minXp)} XP. {teamRewardSummary} {teamRewardAllocation} Hòa điểm: mỗi đội có quỹ {formatDua(battle.prizePool/2)} DUA. Thưởng tự cộng vào ví và có thông báo trong chuông.</p></div></li></ol><p className="battle-fine-print">DUA được chia theo số nguyên. Mốc không có người hoặc vượt mức thưởng mốc trên sẽ chuyển phần dư lên Top 10, bảo đảm người ít XP không nhận nhiều hơn người nhiều XP. Nếu đội không có ai đạt mức XP tối thiểu, phần quỹ của đội đó không được chia. Tài khoản bị khóa không được tính điểm hoặc nhận thưởng.</p></section>
  </>}
  <dialog ref={dialog} className="battle-dialog battle-popup" aria-labelledby="battle-team-picker-title" onCancel={event=>{event.preventDefault();closePicker()}} onClose={closePicker}><button type="button" className="battle-picker-close" aria-label="Đóng chọn đội" disabled={busy} onClick={closePicker}><X size={19}/></button>{battle&&<BattlePopupContent battle={battle} titleId="battle-team-picker-title" confirm={confirm} busy={busy} onPick={team=>{setPickerError('');setConfirm(team)}} onBack={()=>setConfirm(null)} onConfirm={()=>void join()} onLater={closePicker}/> }{pickerError&&<p className="battle-error" role="alert">{pickerError}</p>}</dialog>
 </main></div>
}
