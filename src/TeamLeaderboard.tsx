import {nextRankingUpdate} from '../shared/ranking-schedule.mjs'
import TeamJoinButton from './TeamJoinButton'
import RankChange,{type RankMovement} from './RankChange'
import RankingSnapshotNote,{type SnapshotTiming} from './RankingSnapshotNote'
import {teamRewardSummary,teamRewardAllocation} from './teamRewardRules'
import {formatDua} from './duaCurrency.mjs'
import {useEffect,useId,useState} from 'react'
import {ArrowRight,BarChart3,Gift,RefreshCw,Swords,Trophy} from 'lucide-react'
import {useAuth} from './authState'
import {battleAverage,battleDate,battleMascot,battleNumber,type Battle,type BattleData,type BattleTeam} from './teamBattleModel'
import './TeamLeaderboard.css'
type RankedTeam=RankMovement&BattleTeam&{averageXp:number;activeMembers?:number;members?:number;eligible?:number;distributed:number;rank:number|null}
type Standings=SnapshotTiming&Omit<BattleData,'battle'>&{battle:(Omit<Battle,'teams'>&{teams:RankedTeam[]})|null}
function TeamMembers({team, finished, minXp, admin = false}: {team: RankedTeam; finished: boolean; minXp: number; admin?: boolean}) {
 const rows=admin?team.roster:team.contributors
 return <section className="team-contributors" aria-label={`Thành viên đội ${team.name}`}>
  <h3>Thành viên đội {team.name}{admin&&<small className="team-admin-count">{battleNumber(team.members??0)} thành viên</small>}</h3>
  {rows?.length ? <div className="team-contributors-scroll">
   <table aria-label={`Xếp hạng thành viên đội ${team.name}`}>
    <thead><tr><th scope="col">Hạng</th><th scope="col">Thành viên</th><th scope="col">XP</th><th scope="col">Thưởng DUA</th></tr></thead>
    <tbody>{rows.map((member,index)=><tr key={index} className={member.isMe?'is-me':''}>
     <td>{member.rank==null?'—':`#${member.rank}`}{(member.rankChange||member.isNew)?<RankChange entry={member}/>:null}</td>
     <th scope="row">{member.name}{member.isMe&&<small> · Bạn</small>}</th>
     <td>{battleNumber(member.xp)}</td>
     <td>{finished?`${formatDua(member.reward)} DUA`:member.xp<minXp?'Chưa đủ XP':'Chờ chốt'}</td>
    </tr>)}</tbody>
   </table>
  </div> : <p>{admin?'Đội chưa có thành viên.':'Chưa có đồng đội đóng góp XP trong trận này.'}</p>}
 </section>
}

export default function TeamLeaderboard({personal=false}:{personal?:boolean}){
 const {user}=useAuth(),roundSelectId=useId()
 const [round,setRound]=useState(()=>personal?'':new URLSearchParams(location.search).get('round')??'')
 const [refresh,setRefresh]=useState(0)
 const key=`${user?.id??'visitor'}:${round}`
 const [result,setResult]=useState<{key:string;data?:Standings;error?:string}>({key:''})
 const data=result.key===key?result.data:undefined,error=result.key===key?result.error:undefined
 useEffect(()=>{
  const controller=new AbortController()
  void fetch(`/api/team-battles/standings${round?`?round=${encodeURIComponent(round)}`:''}`,{cache:'no-store',signal:controller.signal}).then(async response=>{
   const body=await response.json()
   if(!response.ok)throw Error(body.error||'Chưa tải được BXH đội.')
   return body as Standings
  }).then(data=>{if(!controller.signal.aborted)setResult({key,data})}).catch(e=>{if(!controller.signal.aborted)setResult(previous=>({key,data:previous.data,error:e instanceof Error?e.message:'Chưa tải được BXH đội.'}))})
  return()=>controller.abort()
 },[key,refresh,round])
 useEffect(()=>{
  const now=Date.now(),next=nextRankingUpdate(now)
  const timer=setTimeout(()=>setRefresh(n=>n+1),next-now+1000)
  return()=>clearTimeout(timer)
 },[refresh])

 const battle=data?.battle
 const rankedPlayer=user?.role!=='admin'
 const myTeam=rankedPlayer?battle?.teams.find(team=>team.key===battle.me?.team):undefined
 const tied=Boolean(battle&&battle.teams.every(t=>t.rank===battle.teams[0].rank)),leader=battle?.teams.find(t=>t.rank===1)
 const scoreTitle=!battle?'':battle.status==='registration'?'Chờ giờ xuất phát':battle.status==='finished'?battle.winner==='tie'?'HÒA ĐIỂM':`ĐỘI ${battle.teams.find(t=>t.key===battle.winner)?.name.toLocaleUpperCase('vi-VN')} THẮNG`:battle.teams.every(t=>t.averageXp===0)?'CHƯA CÓ ĐIỂM':tied?'HAI ĐỘI ĐANG HÒA':`ĐỘI ${leader?.name.toLocaleUpperCase('vi-VN')} ĐANG DẪN`
 const history=data?.rounds.filter(round=>round.settledAt!=null)??[]
 const current=battle&&data&&battle.endsAt>data.serverTime?battle:null
 const viewingResult=!personal&&Boolean(round)&&battle?.status==='finished'
 const myRank=myTeam?.contributors?.find(member=>member.isMe)?.rank
 const heading=personal?'Chiến binh':'BXH đội'
 return <section className={personal?"team-leaderboard":"team-leaderboard team-arena-board"} aria-label={heading}>
  {personal&&<header className="team-board-heading"><div><h2><Swords size={24}/> {heading}</h2></div>
   {!!result.data?.rounds.some(match=>match.settledAt!=null)&&<div>
    <label htmlFor={roundSelectId}>Trận đấu</label>
    <select id={roundSelectId} value={round} onChange={event=>setRound(event.target.value)}>
     <option value="">Trận mới nhất</option>
     {result.data.rounds.filter(match=>match.settledAt!=null).map(match=><option key={match.id} value={match.id}>{match.title}</option>)}
    </select>
   </div>}
  </header>}
  {error?<div className="leaderboard-empty" role="alert"><p>{error}</p><button className="leaderboard-rules-button" onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={15}/>Thử lại</button></div>:!data?<p role="status">Đang tải bảng xếp hạng…</p>:!battle?<div className="leaderboard-empty"><Trophy size={32}/><h3>Chưa có trận đấu đội</h3><p>BXH sẽ xuất hiện khi DUA Edu mở trận đầu tiên.</p></div>:personal?<>
   <section className="team-contribution" aria-label="Đóng góp của bạn">
    <div><h3>Đóng góp của bạn</h3><p>{battle.title}</p><p>{myTeam?`Đội ${myTeam.name}`:rankedPlayer?'Bạn chưa tham gia đội trong trận này.':'Bạn đang theo dõi trận đấu.'}</p></div>
    {battle.me&&myTeam&&<div className="team-contribution-total">
     <strong>{battleNumber(battle.me.xp??0)} XP</strong>
     {myRank!=null&&<small>Hạng {myRank} trong đội</small>}
     <small>{battle.status==='finished'?`Đã nhận ${formatDua(battle.me.reward)} DUA`:'Thưởng DUA chốt cuối trận'}</small>
    </div>}
   <a className="team-score-link" href={`/team-battle?round=${encodeURIComponent(battle.id)}`}>
    {current&&!myTeam&&rankedPlayer?'Tham gia đội':'Xem trận'}<ArrowRight size={16}/>
   </a>
   </section>
   {myTeam&&<TeamMembers team={myTeam} finished={battle.status==='finished'} minXp={battle.minXp}/>}
   <RankingSnapshotNote board={data} compact/>
  </>:!current&&!viewingResult?<p>Hiện chưa có trận đang mở.</p>:<>
   <section className="team-score-arena team-match-stage" aria-label="So sánh hai đội">
    <header className="team-match-header">
     <div className="team-match-title"><Trophy size={25} aria-hidden="true"/><div><h2>{battle.title}</h2><p>{battleDate(battle.startsAt)} – {battleDate(battle.endsAt)}</p></div></div>
     <div className="team-match-state">
      <span className="team-match-status">{viewingResult?'Đã chốt kết quả':battle.status==='registration'?'Đang chọn đội':'Đang thi đấu'}</span>
      {battle.status!=='registration'&&<strong>{scoreTitle}</strong>}
     </div>
    </header>
    <div className="team-board-grid">
     <span className="team-score-vs" aria-hidden="true"><b>VS</b></span>
     {[...battle.teams].sort((a,b)=>a.key.localeCompare(b.key)).map(team=><article key={team.key} className={`team-board-card team-${team.key}`} aria-label={`Đội ${team.name}`}>
    <div className="team-board-rank">{team.rank===null?'Chưa xếp hạng':<b className="team-rank-place"><Trophy size={15}/>{tied?'Đồng hạng':`Hạng ${team.rank}`}{(team.rankChange||team.isNew)?<RankChange entry={team}/>:null}</b>}{battle.me?.team===team.key&&<span>Đội của bạn</span>}</div>
    <div className="team-score-character">
     <div className="team-mascot-platform"><img src={battleMascot(team.key)} alt={`Linh vật đội ${team.name}`} width="184" height="184"/></div>
     <h3>{team.name}</h3>
    </div>
    {user?.role==='admin'&&<p className="team-admin-card-count">{battleNumber(team.members??0)} thành viên tham gia</p>}
    <strong className="team-board-xp">{battleAverage(team.averageXp)}<small>XP/người</small></strong>
    {battle.status==='finished'&&<p className="team-board-outcome">{battle.winner==='tie'?'Hòa điểm':battle.winner===team.key?'Đội chiến thắng':'Đã kết thúc'} · Đã chia {formatDua(team.distributed)} DUA</p>}
   </article>)}</div>
   <footer className="team-match-footer">
    <div className="team-score-prize"><Gift size={21} aria-hidden="true"/><strong>Quỹ thưởng {formatDua(battle.prizePool)} DUA</strong></div>
    {viewingResult?<a className="team-score-link" href="/leaderboard?board=teams">Về trận hiện tại<ArrowRight size={16}/></a>:<>
     <RankingSnapshotNote board={data} compact/>
     <TeamJoinButton key={`${key}:${battle.id}`} roundId={battle.id} onJoined={()=>setRefresh(value=>value+1)}/>
    </>}
   </footer>
   </section>
   <section className="team-standings" aria-label="Bảng xếp hạng đội">
    <h3><BarChart3 size={19} aria-hidden="true"/>Bảng xếp hạng đội</h3>
    <table aria-label="Điểm của hai đội">
     <thead><tr><th scope="col">Hạng</th><th scope="col">Đội</th><th scope="col">XP/người</th>
      {battle.status==='finished'&&<><th scope="col">Tổng XP</th><th scope="col">DUA đã chia</th></>}
     </tr></thead>
     <tbody>{[...battle.teams].sort((a,b)=>(a.rank??0)-(b.rank??0)||a.key.localeCompare(b.key)).map(team=>
      <tr key={team.key} className={battle.me?.team===team.key?'is-my-team':undefined}>
       <td>{team.rank??'—'}{(team.rankChange||team.isNew)?<RankChange entry={team}/>:null}</td>
       <th scope="row"><span>{team.name}</span>{battle.me?.team===team.key&&<small>Đội của bạn</small>}</th>
       <td>{battleAverage(team.averageXp)}</td>
       {battle.status==='finished'&&<><td>{battleNumber(team.xp??0)}</td><td>{formatDua(team.distributed)}</td></>}
      </tr>)}</tbody>
    </table>
   </section>
   {(user?.role==='admin'||myTeam)&&<details className="team-board-rosters" open>
    <summary>Thành viên và phần thưởng</summary>
    {(user?.role==='admin'?battle.teams:myTeam?[myTeam]:[]).map(team=>
     <TeamMembers key={team.key} team={team} finished={battle.status==='finished'} minXp={battle.minXp} admin={user?.role==='admin'}/>)}
   </details>}
   <details className="team-board-rules">
    <summary>Cách tính điểm và chia thưởng</summary>
    <div className="team-rule-columns">
     <section>
      <h3>Cách tính XP</h3>
      <p>Bài tự học +10 XP, bài thực hành +20 XP. Chỉ tính lần hoàn thành đầu tiên trong thời gian trận và sau khi vào đội. Điểm danh và nhận DUA không cộng XP.</p>
      <p>Điểm đội là XP trung bình của thành viên có XP. BXH dùng điểm chính xác để xếp hạng. XP/người hiển thị làm tròn đến số nguyên khi trận đang diễn ra và tối đa hai chữ số thập phân sau khi chốt.</p>
     </section>
     <section>
      <h3>Chia thưởng</h3>
      <p>Cần ít nhất {battleNumber(battle.minXp)} XP để đủ điều kiện. {teamRewardSummary} {teamRewardAllocation}</p>
      <p>Đồng XP xếp theo tên rồi mã tài khoản. Khi hòa, mỗi đội chia {formatDua(battle.prizePool/2)} DUA. Thưởng tự cộng vào ví sau khi chốt.</p>
     </section>
    </div>
   </details>
  </>}
  {!personal&&data&&<section className="team-history" aria-label="Lịch sử trận đấu">
   <h3>Lịch sử trận đấu</h3>
   {history.length ? <ul>{history.map(round=><li key={round.id}>
    <a href={`/leaderboard?board=teams&round=${encodeURIComponent(round.id)}`} aria-current={battle?.id===round.id&&viewingResult?'page':undefined}>
     <div><strong>{round.title}</strong><small>Kết thúc {battleDate(round.endsAt)}</small></div>
     <span>{round.winner==='tie'?'Hòa':round.winner?`Đội ${round.winner==='a'?round.teamA:round.teamB} thắng`:'Đã kết thúc'} <ArrowRight size={15} aria-hidden="true"/></span>
    </a>
   </li>)}</ul> : <p>Chưa có trận nào kết thúc.</p>}
  </section>}
 </section>
}
