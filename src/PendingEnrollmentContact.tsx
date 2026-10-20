import {useEffect,useId,useRef} from 'react'
import {ExternalLink,MessageCircle,X} from 'lucide-react'
import './PendingEnrollmentContact.css'
export const duaEduFacebookUrl = 'https://www.facebook.com/profile.php?id=61568059236647'
export default function PendingEnrollmentContact({autoOpen=false,courseTitle,email,onDismiss}:{autoOpen?:boolean;courseTitle?:string;email?:string;onDismiss?:()=>void}) {
 const dialog=useRef<HTMLDialogElement>(null),title=useId()
 useEffect(()=>{if(autoOpen&&!dialog.current?.open)dialog.current?.showModal()},[autoOpen])
 return <>{!autoOpen&&<button type="button" className="enrollment-pending-help" onClick={()=>dialog.current?.showModal()}><MessageCircle size={15}/>Hướng dẫn duyệt ghi danh</button>}<dialog ref={dialog} className="enrollment-pending-dialog" aria-labelledby={title} onClose={onDismiss} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}><header><h2 id={title}>Đã nhận yêu cầu ghi danh</h2><button type="button" onClick={()=>dialog.current?.close()} aria-label="Đóng hướng dẫn ghi danh"><X size={20}/></button></header><div className="enrollment-pending-contact"><p>Vui lòng liên hệ DUA Edu để được duyệt vào lớp.</p>{courseTitle&&<p><strong>Lớp học:</strong> {courseTitle}</p>}{email&&<p><strong>Email ghi danh:</strong> {email}</p>}<a href={duaEduFacebookUrl} target="_blank" rel="noopener noreferrer">Liên hệ DUA Edu qua Facebook<ExternalLink size={14} aria-hidden="true"/></a><small>Khi nhắn tin, bạn gửi tên lớp và email đã ghi danh để DUA Edu kiểm tra.</small></div></dialog></>
}
