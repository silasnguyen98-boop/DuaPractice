import {useEffect,useState} from 'react'
import {ArrowRight,Check,Crown,Minus,CheckCircle2,Users} from 'lucide-react'
import AppNavigation from './AppNavigation'
import RouteLink from './RouteLink'
import type {LearningRoute} from './routeModel'
import './UpgradePage.css'
import {membershipBenefits as benefits} from './membershipBenefits'

export default function UpgradePage({language,onLanguage,onSection}:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const [participantMilestone,setParticipantMilestone]=useState<number|null>(null)
 useEffect(()=>{
  const controller=new AbortController()
  void fetch('/api/pro-program/stats',{cache:'no-store',signal:controller.signal}).then(async response=>{
   if(!response.ok)throw new Error('Stats unavailable')
   const data=await response.json()
   if(!controller.signal.aborted)setParticipantMilestone(Number.isSafeInteger(data.participantMilestone)&&data.participantMilestone>=10?data.participantMilestone:null)
  }).catch(()=>{if(!controller.signal.aborted)setParticipantMilestone(null)})
  return()=>controller.abort()
 },[])
 return <div className="app-shell general-shell"><AppNavigation section="upgrade" language={language} onLanguage={onLanguage} onSection={onSection} trail="Nâng cấp"/><main className="upgrade-main">
  <header className="upgrade-heading"><span className="upgrade-crown" aria-hidden="true"><Crown size={27}/></span><h1>Học sâu hơn cùng EduLab Plus và Pro</h1><p>Bắt đầu với Free, mở tất cả các lớp tự học và bài thực hành với Plus, hoặc nhận thêm các quyền lợi mở rộng cùng Pro. Khi tham gia lớp Bình Dân học Data cùng chuyên gia, bạn được tặng tài khoản EduLab Pro trong 1 năm.</p></header>
  <section className="upgrade-plus-offer" aria-labelledby="plus-offer-title"><span className="plus-offer-icon"><img src="/images/profile/pineapple-simple-v2.png" alt="Dứa" width="64" height="64"/></span><div><span className="plus-offer-label">CHIA SẺ TRÊN THREADS · 100 SUẤT MỚI</span><h2 id="plus-offer-title">Chia sẻ trên Threads, nhận 30 ngày Plus</h2><p>100 suất mới cho bài chia sẻ trải nghiệm DUA Edu được duyệt. Người đã nhận đợt trước không nhận trùng.</p></div><a href="/missions?tab=events&mission=threads">Nhận Plus miễn phí<ArrowRight size={19}/></a></section>
  <div className="upgrade-layout"><section className="upgrade-comparison" aria-labelledby="upgrade-compare-title"><h2 id="upgrade-compare-title">Quyền lợi EduLab Free, Plus và Pro</h2><table><caption className="upgrade-sr-only">So sánh quyền lợi giữa EduLab Free, EduLab Plus và EduLab Pro</caption><thead><tr><th scope="col">Quyền lợi</th><th scope="col">Free</th><th scope="col">Plus</th><th scope="col">Pro<Crown size={14} aria-hidden="true"/></th></tr></thead><tbody>{benefits.map(benefit=><tr key={benefit.name}><th scope="row">{benefit.name}</th><td>{benefit.free?<Check size={17} aria-label="Có"/>:<Minus size={15} aria-label="Không bao gồm"/>}</td><td>{benefit.free || benefit.plus?<Check size={17} aria-label="Có"/>:<Minus size={15} aria-label="Không bao gồm"/>}</td><td><Check size={17} aria-label="Có"/></td></tr>)}</tbody></table></section>
  <aside className="upgrade-pro" aria-labelledby="upgrade-pro-title"><div className="upgrade-pro-top"><Crown size={24}/><span>Chương trình tặng tài khoản Pro</span></div><h2 id="upgrade-pro-title">EduLab Pro</h2>{participantMilestone!==null&&<p className="upgrade-pro-participants"><Users size={16} aria-hidden="true"/><span>{participantMilestone.toLocaleString('vi-VN')}+ bạn đã tham gia!</span></p>}<h3>Nhận Pro 1 năm</h3><p className="upgrade-pro-value">Trị giá <strong>2.000.000 VNĐ</strong></p><p>Tham gia lớp <strong>Bình Dân học Data</strong> cùng chuyên gia tại DUA Edu để được tặng tài khoản <strong>EduLab Pro trong 1 năm</strong>. Trong thời hạn này, bạn được sử dụng các quyền lợi Pro để tự học, thực hành và phát triển kỹ năng.</p><ul>{['Nội dung và bài tập Pro','Tham gia các lớp E-learning miễn phí','Workshop, Meetup và Career Talk','Cộng đồng và hoạt động dành cho tài khoản Pro'].map(item=><li key={item}><CheckCircle2 size={17}/><span>{item}</span></li>)}</ul><RouteLink href="/courses" className="upgrade-cta" active={false} onNavigate={()=>onSection('courses')}>Khám phá lớp Bình Dân học Data<ArrowRight size={18}/></RouteLink></aside></div>
 </main></div>
}
