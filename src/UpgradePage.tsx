import {useEffect,useState} from 'react'
import {ArrowRight,Check,Crown,Minus,CheckCircle2,Users} from 'lucide-react'
import AppNavigation from './AppNavigation'
import RouteLink from './RouteLink'
import type {LearningRoute} from './routeModel'
import './UpgradePage.css'
const benefits=[
 {name:'Học các lớp tự học miễn phí',free:true},
 {name:'Theo dõi tiến độ học tập',free:true},
 {name:'Điểm danh, XP, bảng xếp hạng',free:true},
 {name:'Tham gia cộng đồng chung',free:true},
 {name:'Lớp học và bài tập Pro',free:false},
 {name:'Tham gia các lớp E-learning miễn phí',free:false},
 {name:'Workshop chuyên đề',free:false},
 {name:'Meetup & Networking',free:false},
 {name:'Career Talk',free:false},
 {name:'Study Group',free:false},
 {name:'Challenge dành cho tài khoản Pro',free:false},
 {name:'Tài nguyên dành riêng cho tài khoản Pro',free:false},
 {name:'Tư vấn định hướng học tập',free:false},
]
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
  <header className="upgrade-heading"><span className="upgrade-crown" aria-hidden="true"><Crown size={27}/></span><h1>Học sâu hơn cùng EduLab Pro</h1><p>Bạn có thể bắt đầu với các lớp học miễn phí trên EduLab. Khi tham gia lớp Bình Dân học Data cùng chuyên gia, bạn được tặng tài khoản EduLab Pro trong 1 năm.</p></header>
  <div className="upgrade-layout"><section className="upgrade-comparison" aria-labelledby="upgrade-compare-title"><h2 id="upgrade-compare-title">Quyền lợi EduLab Free và Pro</h2><table><caption className="upgrade-sr-only">So sánh quyền lợi giữa EduLab Free và EduLab Pro</caption><thead><tr><th scope="col">Quyền lợi</th><th scope="col">Free</th><th scope="col">Pro<Crown size={14} aria-hidden="true"/></th></tr></thead><tbody>{benefits.map(benefit=><tr key={benefit.name}><th scope="row">{benefit.name}</th><td>{benefit.free?<Check size={17} aria-label="Có"/>:<Minus size={15} aria-label="Không bao gồm"/>}</td><td><Check size={17} aria-label="Có"/></td></tr>)}</tbody></table></section>
  <aside className="upgrade-pro" aria-labelledby="upgrade-pro-title"><div className="upgrade-pro-top"><Crown size={24}/><span>Chương trình tặng tài khoản Pro</span></div><h2 id="upgrade-pro-title">EduLab Pro</h2>{participantMilestone!==null&&<p className="upgrade-pro-participants"><Users size={16} aria-hidden="true"/><span>{participantMilestone.toLocaleString('vi-VN')}+ bạn đã tham gia!</span></p>}<h3>Nhận Pro 1 năm</h3><p className="upgrade-pro-value">Trị giá <strong>2.000.000 VNĐ</strong></p><p>Tham gia lớp <strong>Bình Dân học Data</strong> cùng chuyên gia tại DUA Edu để được tặng tài khoản <strong>EduLab Pro trong 1 năm</strong>. Trong thời hạn này, bạn được sử dụng các quyền lợi Pro để tự học, thực hành và phát triển kỹ năng.</p><ul>{['Nội dung và bài tập Pro','Tham gia các lớp E-learning miễn phí','Workshop, Meetup và Career Talk','Cộng đồng và hoạt động dành cho tài khoản Pro'].map(item=><li key={item}><CheckCircle2 size={17}/><span>{item}</span></li>)}</ul><RouteLink href="/courses" className="upgrade-cta" active={false} onNavigate={()=>onSection('courses')}>Khám phá lớp Bình Dân học Data<ArrowRight size={18}/></RouteLink></aside></div>
 </main></div>
}
