import {formatDua} from './duaCurrency.mjs'
import {ArrowLeft,ArrowRight,Check,Coins,Flame,Users,Trophy} from 'lucide-react'
import {battleAverage,battleMascot,battleNumber,type Battle,type BattleTeam} from './teamBattleModel'
import './BattlePopup.css'
type Props={battle:Battle;titleId:string;result?:boolean;confirm:BattleTeam|null;busy:boolean;onPick:(team:BattleTeam)=>void;onBack:()=>void;onConfirm:()=>void;onLater:()=>void;onView?:()=>void}
export default function BattlePopupContent({battle,titleId,result=false,confirm,busy,onPick,onBack,onConfirm,onLater,onView}:Props){
 const winner=battle.teams.find(t=>t.key===battle.winner),won=battle.me?.team===battle.winner,tie=battle.winner==='tie'
 if(result)return <div className={`battle-popup-result${won?' is-victory':''}`}>
  <div className="battle-popup-confetti" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} style={{'--piece':i} as import('react').CSSProperties}/>)}</div>
  <header className="battle-popup-heading"><h2 id={titleId}>{tie?'HÒA ĐIỂM!':won?'CHIẾN THẮNG!':'TRẬN ĐÃ KẾT THÚC'}</h2><p>{battle.title}</p></header>
  <div className="battle-result-stage" aria-hidden="true"><span className="battle-result-rays"/>{tie?<div className="battle-result-duo">{battle.teams.map(t=><img key={t.key} src={battleMascot(t.key)} alt="" width="150" height="150"/>)}</div>:<img src={battleMascot(winner?.key??'a')} alt="" width="180" height="180"/>}<span className="battle-result-ribbon"><Trophy size={16}/>{tie?'HÒA':`${winner?.name.toLocaleUpperCase('vi-VN')} THẮNG`}</span></div>
  <div className="battle-result-scores">{battle.teams.map(t=><div key={t.key} className={`team-${t.key}${t.key===battle.me?.team?' is-mine':''}`}><span>{t.name}{t.key===battle.me?.team&&<small>Bạn</small>}</span><strong>{battleAverage(t.averageXp??0)} <small>XP/người</small></strong></div>)}</div>
  <div className={`battle-result-reward${battle.me?.reward?' has-reward':''}`}><Coins size={30}/><div><span>{battle.me?.reward?'THƯỞNG':'BẠN ĐÓNG GÓP'}</span><strong>{battle.me?.reward?<>+{formatDua(battle.me.reward)} <small>DUA</small></>:<>{battleNumber(battle.me?.xp??0)} <small>XP</small></>}</strong><p>{battle.me?.reward?'Đã cộng vào ví.':!battle.me?.eligible?`Cần ${battleNumber(battle.minXp)} XP để nhận thưởng.`:'Hẹn trận sau!'}</p></div>{battle.me?.reward&&<Check size={20}/>}</div>
  <div className="battle-popup-actions"><button className="battle-popup-secondary" disabled={busy} onClick={onLater}>Đóng</button><button className="battle-popup-primary" disabled={busy} onClick={onView}>Xem kết quả<ArrowRight size={17}/></button></div>
 </div>
 if(confirm)return <div className={`battle-popup-confirm team-${confirm.key}`}><h2 id={titleId}>Về đội {confirm.name} nhé?</h2><div className="battle-confirm-art"><span/><img src={battleMascot(confirm.key)} alt={`Linh vật đội ${confirm.name}`} width="190" height="190"/></div><p>Không đổi đội sau khi xác nhận.</p><div className="battle-popup-actions"><button className="battle-popup-secondary" disabled={busy} onClick={onBack}><ArrowLeft size={16}/>Chọn lại</button><button className="battle-popup-primary" disabled={busy} onClick={onConfirm}>{busy?'Đang vào…':'Vào đội thôi!'}<Flame size={17}/></button></div></div>
 return <>
  <header className="battle-pick-top">
   <h2 id={titleId}>Chọn đội</h2>
   <div className="battle-popup-prize"><Trophy size={20} aria-hidden="true"/><div><span>Quỹ thưởng chung</span><strong>{formatDua(battle.prizePool)} <small>DUA</small></strong></div></div>
  </header>
  <div className="battle-choice-grid">
   <span className="battle-pick-vs" aria-hidden="true">VS</span>
   {battle.teams.map(team=><button type="button" key={team.key} className={`battle-choice-card team-${team.key}`}
    aria-label={`Chọn đội ${team.name}`} disabled={busy||!team.canJoin} onClick={()=>onPick(team)}>
    <strong>{team.name}</strong>
    <div className="battle-choice-art"><span/><img src={battleMascot(team.key)} alt="" width="190" height="190"/></div>
    <span className="battle-choice-cta">{team.canJoin?<>Chọn {team.name}<ArrowRight size={16} aria-hidden="true"/></>:<><Users size={14} aria-hidden="true"/>Đội tạm đầy</>}</span>
   </button>)}
  </div>
  <ul className="battle-pick-notes">
   <li><Flame size={15} aria-hidden="true"/>Bài tự học +10 XP, bài thực hành +20 XP sau khi vào đội.</li>
   <li><Trophy size={15} aria-hidden="true"/>Đội có XP/người cao hơn thắng. Cần {battleNumber(battle.minXp)} XP để đủ điều kiện nhận thưởng.</li>
  </ul>
  <footer className="battle-popup-footer"><span>Mỗi trận chỉ chọn đội một lần.</span><button type="button" disabled={busy} onClick={onLater}>Để sau</button></footer>
 </>
}
