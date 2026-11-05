import {CourseEnrollmentContext} from './courseEnrollmentState'
import {useId,useState,useContext,useEffect} from 'react'
import {Gift,CheckCircle2,ArrowRight,Clock3,Sparkles} from 'lucide-react'
import {useAuth} from './authState'
import './PromoCodes.css'
type Preview={rewardType?:string;rewardLabel?:string;courseId?:string;validUntil?:number|null;code:string;durationLabel:string;remaining:number;expiresAt:number}
type Receipt={coursePath?:string;rewardLabel?:string;rewardType?:string;code:string;durationLabel:string;expiresAt:number;alreadyRedeemed:boolean}
const date=(value:number)=>new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(value)
function GiftArtwork(){
 return <div className="gift-reveal-art" aria-hidden="true"><div className="gift-art-halo"/><Sparkles className="gift-spark gift-spark-one" size={28}/><Sparkles className="gift-spark gift-spark-two" size={18}/><span className="gift-confetti confetti-one"/><span className="gift-confetti confetti-two"/><span className="gift-confetti confetti-three"/><div className="gift-present"><span className="gift-bow bow-left"/><span className="gift-bow bow-right"/><div className="gift-present-body"><span className="gift-ribbon"/><span className="gift-present-tag"><Gift size={18}/></span></div><div className="gift-present-lid"><span className="gift-ribbon"/></div></div><span className="gift-art-shadow"/></div>
}
function PromoRedeemForm(){
 const {user,refresh,requestLogin}=useAuth(),id=useId()
 const [code,setCode]=useState(()=>new URLSearchParams(window.location.search).get('code')?.slice(0,40).toUpperCase()??''),[preview,setPreview]=useState<Preview|null>(null),[receipt,setReceipt]=useState<Receipt|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const [linkCode]=useState(()=>new URLSearchParams(window.location.search).get('code')?.trim().slice(0,40).toUpperCase()??'')
 useEffect(()=>{
  if(!user?.id||!linkCode)return
  const controller=new AbortController();setBusy(true);setError('')
  void fetch('/api/promo-codes/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:linkCode}),signal:controller.signal}).then(async response=>{const data=await response.json();if(!response.ok)throw Error(data.error??'Chưa tải được quà từ liên kết.');if(!controller.signal.aborted)setPreview(data)}).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Chưa tải được quà từ liên kết.')}).finally(()=>{if(!controller.signal.aborted)setBusy(false)})
  return()=>controller.abort()
 },[user?.id,linkCode])
 const enrollmentState=useContext(CourseEnrollmentContext)
 async function submit(claim=false){
  if(busy||!user||(claim&&!preview)||(!claim&&!!preview))return
  setBusy(true);setError('');setReceipt(null)
  try{
   const response=await fetch(`/api/promo-codes/${claim?'redeem':'preview'}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:preview?.code??code.trim()})})
   const data=await response.json();if(!response.ok){if(preview)setPreview(null);throw Error(data.error??'Chưa đổi được mã. Bạn thử lại nhé.')}
   if(claim){setReceipt(data);setPreview(null);setCode('');await refresh();enrollmentState?.reload()}
   else setPreview(data)
  }catch(reason){setError(reason instanceof Error?reason.message:'Mất kết nối. Bạn thử lại nhé.')}
  finally{setBusy(false)}
 }
 const inputFields=<><label htmlFor={`${id}-code`}>Mã quà tặng</label><div className="promo-input-row"><input id={`${id}-code`} value={code} onChange={event=>{setCode(event.target.value.toUpperCase());setPreview(null);setReceipt(null);setError('')}} maxLength={40} required disabled={busy} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="Nhập mã quà tặng của bạn"/><button className="promo-primary" disabled={busy||!code.trim()||!!preview}>{busy?'Đang kiểm tra…':'Kiểm tra mã'}</button></div></>
 return <section id="gift-code" className={`promo-redeem gift-reveal-card${preview?' has-gift':''}${receipt?' is-received':''}`} aria-label="Mã quà tặng">
 {!receipt&&<GiftArtwork/>}
 {!preview&&!receipt&&<div className="promo-redeem-heading"><div><p className="gift-reveal-eyebrow">MỘT MÓN QUÀ TỪ DUA EDU</p><h2 id={`${id}-title`}>{linkCode?'Món quà của bạn đang chờ':'Mở quà, bắt đầu điều mới'}</h2><p>{linkCode?'Thêm một cơ hội để khám phá thế giới dữ liệu cùng DUA.':'Một chút động lực cho hành trình học Data. Nhập mã để khám phá quà của bạn nhé.'}</p></div></div>}
 {!user?<button className="promo-primary promo-claim" onClick={()=>requestLogin()}>Đăng nhập để nhận quà<ArrowRight size={18}/></button>:!receipt&&<form onSubmit={event=>{event.preventDefault();void submit()}}>
 {preview?<><div className="promo-preview" role="status"><p className="gift-reveal-eyebrow"><Sparkles size={14}/> DÀNH CHO HÀNH TRÌNH HỌC CỦA BẠN</p><p className="gift-reward-duration"><Clock3 size={16}/>{preview.durationLabel} {preview.rewardType==='course'?'quyền học':'trải nghiệm'}</p><h2 className="gift-reward-title">{preview.rewardLabel??'Plus'}</h2><p className="gift-reward-message">{preview.rewardType==='course'?'Một lớp học mới, thêm một bước tiến. Món quà này giúp bạn mở khóa lớp và bắt đầu khám phá ngay hôm nay.':'Thêm không gian để học, thực hành và tiến xa hơn với Data. Quà của bạn đã sẵn sàng!'}</p><button className="promo-primary promo-claim" type="button" onClick={()=>void submit(true)} disabled={busy}><Gift size={20}/>{busy?'Đang nhận quà…':'Nhận quà'}<ArrowRight size={18}/></button><p className="gift-claim-reassurance">Kích hoạt khi nhận · Cộng thêm nếu quyền cùng loại còn hạn.</p><div className="gift-availability"><span>Còn <strong>{preview.remaining.toLocaleString('vi-VN')}</strong> lượt nhận</span>{preview.validUntil&&<span>Nhận trước <strong>{date(preview.validUntil)}</strong></span>}</div><details className="gift-benefit-details"><summary>Chi tiết quyền lợi</summary><p>Bạn được tặng {preview.durationLabel} {preview.rewardLabel??'Plus'}.</p><p>{preview.rewardType==='course'?'Quà mở quyền học lớp này, giữ nguyên gói tài khoản của bạn.':'Thời gian được cộng thêm nếu bạn đang có cùng gói có hạn.'}</p><p>Dự kiến có hiệu lực đến <strong>{date(preview.expiresAt)}</strong> (giờ Việt Nam).</p>{preview.validUntil&&<p>Hạn chót nhận quà: <strong>{date(preview.validUntil)}</strong>.</p>}<p>Mỗi tài khoản nhận một lần cho mỗi mã.</p></details></div><details className="promo-code-switch"><summary>Mã quà: <code>{preview.code}</code><span> · Dùng mã khác</span></summary>{inputFields}</details></>:<div className="gift-code-entry">{inputFields}</div>}
 </form>}
 {receipt&&<div className="promo-success" role="status"><span className="gift-success-seal"><CheckCircle2 size={38}/></span><p className="gift-reveal-eyebrow">QUÀ ĐÃ ĐẾN TAY BẠN</p><h2>{receipt.alreadyRedeemed?'Món quà này đã được nhận':'Thêm một bước tiến mới!'}</h2><strong>{receipt.alreadyRedeemed?'Bạn đã nhận quà từ mã này.':`Đã nhận ${receipt.durationLabel} ${receipt.rewardLabel??'Plus'}!`}</strong><p>Quà có hiệu lực đến {date(receipt.expiresAt)}.</p><a className="promo-primary gift-start-learning" href={receipt.coursePath??'/theory'}>{receipt.coursePath?'Vào lớp được tặng':'Khám phá lớp học'}<ArrowRight size={18}/></a><button className="gift-another-code" type="button" onClick={()=>{setReceipt(null);setPreview(null);setCode('')}}>Dùng mã quà khác</button></div>}
 {error&&<p className="promo-error" role="alert">{error}</p>}
 </section>
}

export default function PromoCodeRedeem(){const {user}=useAuth();return <PromoRedeemForm key={user?.id??'anonymous'}/>}
