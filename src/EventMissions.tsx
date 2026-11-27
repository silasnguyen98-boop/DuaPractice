import {useState} from 'react'
import {Check,Clock,ExternalLink,Flag,Gift,MessageCircle,Send,Sparkles} from 'lucide-react'
import {useAuth} from './authState'
import {useCommunityMission,ThreadsProof} from './CommunityMissionCard'
import CompanionArt from './CompanionArt'
export default function EventMissions(){
 const {user,requestLogin}=useAuth(),{data,error:loadError,reload}=useCommunityMission()
 const [postUrl,setPostUrl]=useState(''),[accepted,setAccepted]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const claim=data?.claim,canSubmit=data?.status==='active'&&data.remaining>0&&!['student','admin'].includes(user?.role??'')
 async function submit(e:React.FormEvent){
  e.preventDefault();if(busy)return;setBusy(true);setError('')
  try{const response=await fetch('/api/community-missions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({postUrl,accepted})}),body=await response.json();if(!response.ok)throw Error(body.error||'Chưa gửi được bài.');reload();setPostUrl('');setAccepted(false)}catch(e){setError(e instanceof Error?e.message:'Chưa gửi được bài.')}finally{setBusy(false)}
 }
 return <div className="event-shop"><header className="event-hero">
  <div className="event-hero-copy">
   <p className="event-hero-label"><Flag size={16}/> Sự kiện cộng đồng</p>
   <h2>Chia sẻ trải nghiệm trên Threads</h2>
   <p>Kể lại một điều bạn học được cùng DUA Edu. Khi bài viết được duyệt, bạn sẽ nhận 30 ngày Plus.</p>
   <a className="event-hero-ticket" href="#threads-mission"><Gift size={20}/> Tham gia nhận 30 ngày Plus</a>
  </div>
  <div className="event-hero-art" aria-hidden="true">
   <Sparkles className="event-art-star"/><CompanionArt species="data-starter-lime" outfit={{top:'outfit-data-studio'}} animated={false}/>
   <span><MessageCircle size={25}/></span>
  </div>
 </header>
 {loadError&&<div className="event-shop-message" role="alert"><p>{loadError}</p><button className="event-quest-action" onClick={reload}>Thử lại</button></div>}
 {!!data?.previousRecipientCount&&<div className="threads-community-spotlight"><ThreadsProof data={data}/></div>}
 <article className="event-quest threads-quest" id="threads-mission" aria-labelledby="threads-mission-title">
  <div className="event-quest-heading"><h3 id="threads-mission-title">Cách tham gia</h3>{data&&data.status==='active'&&<span>Còn {data.remaining} suất nhận quà</span>}</div>
  <ol className="threads-how-to" aria-label="Cách tham gia nhận Plus"><li><span>1</span><div><h4>Trải nghiệm DUA Edu</h4><p>Học thử một bài hoặc khám phá tính năng bạn thích. Chụp lại màn hình để đưa vào bài chia sẻ.</p></div></li><li><span>2</span><div><h4>Kể lại trải nghiệm trên Threads</h4><p>Viết cảm nhận thật, kèm ảnh bạn đã chụp và nhắc đến DUA Edu. Để bài ở chế độ công khai.</p><a href="https://www.threads.com/" target="_blank" rel="noopener noreferrer">Mở Threads để viết bài<ExternalLink size={14}/></a></div></li><li><span>3</span><div><h4>Gửi link bài viết bên dưới</h4><p>Dứa sẽ kiểm tra và thông báo trên tài khoản khi bạn được nhận quà.</p></div></li></ol>
  <section className="threads-submit-area" aria-label="Gửi bài chia sẻ">
  {!data?<p role="status">{loadError?'Chưa tải được thông tin nhận quà.':'Đang tải thông tin nhận quà…'}</p>:claim&&claim.status!=='rejected'?<div className="event-quest-status"><strong>{claim.status==='approved'?<><Check size={17}/>Bạn đã nhận quà Plus!</>:<><Clock size={17}/>Đã gửi · Chờ duyệt</>}</strong><p>{claim.status==='approved'?'Cảm ơn bạn đã kể câu chuyện học cùng Dứa.':'Dứa đã nhận được bài viết. Bạn sẽ nhận thông báo sau khi bài được kiểm tra.'}</p>{claim.note&&<p>{claim.note}</p>}{claim.expiresAt&&<p>Plus đến {new Date(claim.expiresAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}.</p>}<a href={claim.postUrl} target="_blank" rel="noopener noreferrer">Xem bài đã gửi<ExternalLink size={14}/></a><button type="button" onClick={reload}>Kiểm tra trạng thái</button></div>:!user?<><h4>Bạn đã đăng bài rồi?</h4><p>Đăng nhập DUA Edu để gửi link và nhận quà vào đúng tài khoản của bạn.</p><button className="event-quest-action" onClick={()=>requestLogin()}>Đăng nhập để gửi bài</button></>:!canSubmit?<p className="event-quest-status">{['student','admin'].includes(user.role)?'Bạn đã có quyền lợi của Plus trong gói hiện tại. Bạn vẫn có thể chia sẻ trải nghiệm cùng Dứa nhé!':data.status==='active'?'Quà tặng đợt này đã hết. Cảm ơn bạn đã quan tâm!':data.status==='upcoming'?'Chương trình sắp mở. Hẹn bạn quay lại cùng Dứa!':'Chương trình nhận quà đã kết thúc. Hẹn bạn ở những hoạt động tiếp theo!'}</p>:<form className="threads-mission-form" onSubmit={e=>void submit(e)}><h4>Gửi bài để nhận quà</h4>{claim?.status==='rejected'&&<p className="event-quest-rejected">Bạn bổ sung giúp Dứa nhé: {claim.note}</p>}<label>Link bài Threads<input type="url" required placeholder="Dán link bài Threads của bạn vào đây" value={postUrl} maxLength={500} onChange={e=>setPostUrl(e.target.value)} disabled={busy}/></label><label className="threads-mission-consent"><input type="checkbox" required checked={accepted} onChange={e=>setAccepted(e.target.checked)} disabled={busy}/>Đây là bài chia sẻ công khai của tôi, có ảnh và nhắc đến DUA Edu.</label><button className="event-quest-action" disabled={busy||!accepted||!postUrl.trim()}>{busy?'Đang gửi…':claim?'Gửi lại bài':'Gửi bài nhận Plus'}<Send size={16}/></button><small>Bạn sẽ nhận thông báo khi có kết quả.</small></form>}
  {error&&<p className="event-quest-error" role="alert">{error}</p>}
  </section>
  <details className="threads-gift-terms"><summary>Ai có thể nhận quà?</summary><p>Chương trình dành cho tài khoản Free hoặc Plus chưa từng nhận quà từ sự kiện chia sẻ Threads. Mỗi tài khoản nhận một lần. Bài viết cần là trải nghiệm thật, công khai, có ảnh chụp và nhắc đến DUA Edu.</p><p>Đợt này có 100 phần quà. Bài đã gửi giữ suất trong lúc chờ kiểm tra. Nếu bài cần bổ sung, bạn có thể gửi lại khi còn quà. Quyền Plus vĩnh viễn hoặc quyền Pro hiện có được giữ nguyên.</p></details>
 </article></div>
}
