import {roundDuaText} from './duaCurrency.mjs'
import {monthlyAttendanceReward} from './monthlyAttendanceRewards.mjs'
import {useTeamBattleEngagement} from './teamBattleEngagementState'
import {useEffect,useRef} from 'react'
import {Check,Crown,GraduationCap,Leaf,Sparkles,X} from 'lucide-react'
import {useAuth} from './authState'
import './MonthlyAttendance.css'
export default function MonthlyAttendance({inline=false}:{inline?:boolean}){
 const {ready,suppressAttendance}=useTeamBattleEngagement()
 const {user,refresh}=useAuth(),dialog=useRef<HTMLDialogElement>(null),data=user?.monthlyAttendance
 useEffect(()=>{
  if(inline||!user||!data||!ready||suppressAttendance)return
  const key=`dua-attendance:${user.id}:${data.today}`
  try{if(localStorage.getItem(key))return;dialog.current?.showModal();localStorage.setItem(key,'1')}catch{dialog.current?.showModal()}
 },[user,data,inline,ready,suppressAttendance])
 useEffect(()=>{if(inline||!user)return;const update=()=>{if(!document.hidden)void refresh()};window.addEventListener('focus',update);document.addEventListener('visibilitychange',update);const timer=window.setInterval(update,60000);return()=>{window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update);clearInterval(timer)}},[user,inline,refresh])
 if(!data)return null
 const todayGift=data.gifts.find(g=>g.slot===data.day)
 const content=<><header className="monthly-heading"><div className="monthly-intro"><span className="monthly-eyebrow"><Sparkles size={13}/> MỖI NGÀY MỘT NIỀM VUI</span><h2>Ghé học chăm,<br/>rinh quà <em>xịn!</em></h2><p>28 ngày cùng DUA · Hành trình nhỏ, quà thật to.</p><div className="monthly-today-gift"><span className="monthly-coin" aria-hidden="true">Đ</span><div><small>QUÀ HÔM NAY · NGÀY {data.day}</small><strong>{todayGift?.reward??'Quà đang chờ bạn'}</strong></div><span className="monthly-hero-check"><Check size={13}/>Đã nhận</span></div></div><div className="monthly-mascot"><span>Hôm nay bạn<br/>lại giỏi hơn rồi!</span><img src="/images/garden/dua-keeper-chibi-v4.png" alt="Dứa vui vẻ đồng hành cùng bạn"/><i>✦</i><i>✧</i></div></header><div className="monthly-calendar-title"><h3><Sparkles size={16}/>Lịch quà của bạn</h3><span>Chu kỳ 28 ngày · {data.gifts.length} ngày đã nhận</span></div><div className="monthly-grid">{Array.from({length:28},(_,i)=>{
  const day=i+1,gift=data.gifts.find(g=>g.slot===day),special=day%7===0
  const label=gift?.reward??monthlyAttendanceReward(day)
  return <div key={day} className={`monthly-day ${special?`monthly-special monthly-special-${day}`:''} ${gift?'monthly-received':''} ${day===data.day?'monthly-today':''}`} aria-label={`Ngày ${day}: ${label}, ${gift?'đã nhận':day<data.day?'đã bỏ lỡ':'chưa nhận'}`}><b><span>NGÀY </span>{day}</b><div className="monthly-reward-art" aria-hidden="true">{day===7?<span className="monthly-frame-art"><span><Leaf size={20}/></span><Crown size={20}/></span>:day===21?<span className="monthly-plus-art"><Crown size={24}/><b>PLUS</b><small>1 NGÀY</small></span>:special?<span className="monthly-ticket-art"><GraduationCap size={24}/><b>{day===14?'5%':'10%'}</b></span>:<span className="monthly-coin">Đ</span>}</div><strong>{label}</strong>{[14,28].includes(day)&&<small>Bình dân học Data</small>}{gift?<span className="monthly-tick"><Check size={16}/>Đã nhận</span>:<span className="monthly-empty">{day===data.day?'Hôm nay':day<data.day?'Bỏ lỡ':'○'}</span>}</div>
 })}</div><footer className="monthly-footer"><div><strong>Tiến độ của bạn · {data.gifts.length}/28 ngày</strong><div className="monthly-progress" role="progressbar" aria-label="Tiến độ điểm danh" aria-valuemin={0} aria-valuemax={28} aria-valuenow={data.gifts.length}><span style={{width:`${data.gifts.length/28*100}%`}}/></div><p>Ngày {data.day}/28 · Quà hôm nay đã tự động nhận</p></div><button onClick={()=>inline?dialog.current?.showModal():dialog.current?.close()}>{inline?'Xem quà đã nhận':'Học tiếp, mai nhận quà mới →'}</button></footer><details className="monthly-note"><summary>Cách nhận quà mỗi ngày</summary>6 ngày nhận DUA, ngày thứ 7 nhận quà đặc biệt. Chu kỳ bắt đầu {data.startDay.split('-').reverse().join('/')}, tự làm mới sau 28 ngày. Ngày bỏ lỡ không nhận bù. Tính theo giờ Việt Nam.</details></>
 const vouchers=data.gifts.filter(g=>g.code)
 const rewards=<div className="monthly-vouchers">{vouchers.map(g=><p key={g.slot}><GraduationCap size={18}/><span>{roundDuaText(g.reward)} lớp Bình dân học Data<br/><code>{g.code}</code><br/><small>Gửi mã khi đăng ký lớp để dùng học bổng.</small></span></p>)}</div>
 if(inline)return <section className="monthly-card">{content}<dialog ref={dialog} className="monthly-dialog"><button className="monthly-close" aria-label="Đóng" onClick={()=>dialog.current?.close()}><X/></button><h2>Quà đã nhận</h2>{data.gifts.map(g=><p key={g.slot}>Ngày {g.slot}: {roundDuaText(g.reward)}</p>)}{rewards}</dialog></section>
 return <dialog ref={dialog} className="monthly-dialog" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}><button className="monthly-close" aria-label="Đóng điểm danh" onClick={()=>dialog.current?.close()}><X/></button>{content}{rewards}</dialog>
}
