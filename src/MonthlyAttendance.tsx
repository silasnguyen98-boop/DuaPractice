import {roundDuaText} from './duaCurrency.mjs'
import {monthlyAttendanceChest,monthlyAttendanceReward} from './monthlyAttendanceRewards.mjs'
import {useTeamBattleEngagement} from './teamBattleEngagementState'
import {useEffect,useId,useRef,useState} from 'react'
import {Check,Crown,Flame,Flag,GraduationCap,Sparkles,Sprout,X} from 'lucide-react'
import {useAuth} from './authState'
import CompanionArt from './CompanionArt'
import ChestArt from './RewardChest'
import './MonthlyAttendance.css'

const chestNames={wood:'Rương gỗ',gold:'Rương vàng',diamond:'Rương kim cương'} as const
const grassOutfit={top:'outfit-data-field',accessory:'outfit-data-cap'} as const

function AttendanceRewardArt({day,received=false}:{day:number;received?:boolean}){
 const tier=monthlyAttendanceChest(day)
 if(tier)return <ChestArt tier={tier} open={received}/>
 if(day===21)return <span className="monthly-plus-art" aria-hidden="true"><Crown size={16}/><b>PLUS</b></span>
 return <span className="monthly-ticket-art" aria-hidden="true"><GraduationCap size={17}/><b>{day===14?'5%':'10%'}</b></span>
}

export default function MonthlyAttendance({inline=false}:{inline?:boolean}){
 const {ready,suppressAttendance}=useTeamBattleEngagement()
 const {user,refresh}=useAuth()
 const dialog=useRef<HTMLDialogElement>(null)
 const titleId=useId(),detailId=useId()
 const data=user?.monthlyAttendance
 const [selected,setSelected]=useState<{date:string;day:number}|null>(null)
 useEffect(()=>{
  if(inline||!user||!data||!ready||suppressAttendance)return
  const key=`dua-attendance:${user.id}:${data.today}`
  try{if(localStorage.getItem(key))return;dialog.current?.showModal();localStorage.setItem(key,'1')}catch{dialog.current?.showModal()}
 },[user,data,inline,ready,suppressAttendance])
 useEffect(()=>{
  if(inline||!user)return
  const update=()=>{if(!document.hidden)void refresh()}
  window.addEventListener('focus',update)
  document.addEventListener('visibilitychange',update)
  const timer=setInterval(update,60000)
  return()=>{window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update);clearInterval(timer)}
 },[user,inline,refresh])
 if(!data)return null

 const gifts=new Map(data.gifts.map(gift=>[gift.slot,gift]))
 const selectedDay=selected?.date===data.today?selected.day:data.day
 const selectedGift=gifts.get(selectedDay)
 const selectedTier=monthlyAttendanceChest(selectedDay)
 const selectedReward=selectedGift?.reward??monthlyAttendanceReward(selectedDay)
 const vouchers=data.gifts.filter(gift=>gift.code)
 const close=()=>dialog.current?.close()

 const content=<>
  <header className="monthly-heading">
   <div className="monthly-heading-copy">
    <h2 id={titleId}>Hành trình 28 ngày</h2>
    <p>Điểm danh mỗi ngày để giữ chuỗi và mở khóa phần thưởng.</p>
   </div>
   <div className="monthly-streak"><Flame size={29} aria-hidden="true"/><span>Chuỗi hiện tại<strong>{user.attendance?.current??0} ngày</strong></span></div>
  </header>
  <section className="monthly-route" aria-label="Bản đồ phần thưởng">
   <div className="monthly-explorer" aria-hidden="true"><Sparkles size={25}/><CompanionArt species="data-starter-lime" outfit={grassOutfit} mood="happy"/></div>
   <div className="monthly-board">
    {Array.from({length:4},(_,row)=><ol className="monthly-lane" start={row*7+1} key={row}>
     {Array.from({length:7},(_,index)=>{
      const day=row*7+index+1
      const tier=monthlyAttendanceChest(day),gift=gifts.get(day)
      const state=gift?'received':day<data.day?'missed':'pending'
      return <li key={day}>
       <button type="button" className="monthly-stop" data-day={day} data-tier={tier??'special'} data-state={state}
        aria-pressed={selectedDay===day} aria-current={day===data.day?'date':undefined} aria-controls={detailId}
        aria-label={`Ngày ${day}, ${tier?chestNames[tier]:monthlyAttendanceReward(day)}, ${gift?'đã nhận':state==='missed'?'đã bỏ lỡ':'chưa nhận'}`}
        onClick={()=>setSelected({date:data.today,day})}>
        <span className="monthly-stop-art"><AttendanceRewardArt day={day} received={!!gift}/></span>
        <span className="monthly-stop-number">{day}{gift&&<Check size={12}/>}</span>
       </button>
      </li>
     })}
    </ol>)}
    <Flag className="monthly-finish" size={28} aria-hidden="true"/>
   </div>
  </section>
  <section className="monthly-selection" id={detailId} aria-live="polite">
   <div className="monthly-selection-art"><AttendanceRewardArt day={selectedDay} received={!!selectedGift}/></div>
   <div className="monthly-selection-copy">
    <span>Ngày {selectedDay}{selectedDay===data.day?' · Hôm nay':''}</span>
    <h3>{selectedTier?chestNames[selectedTier]:selectedReward}</h3>
    {selectedTier&&<p>{selectedReward}</p>}
   </div>
   <strong className="monthly-state" data-received={selectedGift?true:undefined}>
    {selectedGift?<><Check size={14} aria-hidden="true"/> Đã nhận</>:selectedDay<data.day?'Đã bỏ lỡ':'Chưa nhận'}
   </strong>
  </section>
  <footer className="monthly-footer">
   <ul className="monthly-legend" aria-label="Các loại rương">
    {(Object.keys(chestNames) as (keyof typeof chestNames)[]).map(tier=><li key={tier}><ChestArt tier={tier}/>{chestNames[tier]}</li>)}
   </ul>
   <div className="monthly-progress-copy"><Sprout size={17} aria-hidden="true"/> {data.gifts.length}/28 ngày đã nhận quà</div>
  </footer>
  <details className="monthly-note">
   <summary>Cách nhận quà</summary>
   <p>Quà tự động vào tài khoản khi bạn điểm danh. Chu kỳ này bắt đầu {data.startDay.split('-').reverse().join('/')} và làm mới sau 28 ngày theo giờ Việt Nam. Ngày bỏ lỡ không nhận bù.</p>
  </details>
 </>
 const rewards=vouchers.length>0&&<div className="monthly-vouchers">{vouchers.map(gift=><p key={gift.slot}><GraduationCap size={18}/><span>{roundDuaText(gift.reward)} lớp Bình dân học Data<br/><code>{gift.code}</code><br/><small>Gửi mã khi đăng ký lớp để dùng học bổng.</small></span></p>)}</div>
 if(inline)return <section className="monthly-card" aria-labelledby={titleId}>{content}{rewards}</section>
 return <dialog ref={dialog} className="monthly-dialog" aria-labelledby={titleId} onClick={event=>{if(event.target===event.currentTarget)close()}}>
  <button type="button" className="monthly-close" aria-label="Đóng điểm danh" onClick={close}><X size={21}/></button>
  {content}{rewards}
 </dialog>
}
