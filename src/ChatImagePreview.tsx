import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {X} from 'lucide-react'
import './ChatImagePreview.css'
function ImagePopup({src,alt,onClose}:{src:string;alt:string;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const element=dialog.current!,previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow
  element.showModal();document.body.style.overflow='hidden'
  return()=>{element.close();document.body.style.overflow=overflow;previous?.focus({preventScroll:true})}
 },[])
 return createPortal(<dialog ref={dialog} className="chat-image-popup" aria-label="Xem ảnh" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}}><div className="chat-image-popup-content"><button type="button" className="chat-image-popup-close" aria-label="Đóng ảnh" onClick={onClose}><X size={24}/></button><img src={src} alt={alt}/></div></dialog>,document.body)
}
export default function ChatImagePreview({src,name,className,onLoad}:{src:string;name:string;className:string;onLoad?:()=>void}){
 const [open,setOpen]=useState(false),alt=`Ảnh do ${name} gửi`
 return <><button type="button" className={`${className} chat-image-thumbnail`} aria-label={`Mở ảnh của ${name}`} onClick={()=>setOpen(true)}><img src={src} alt={alt} loading="lazy" onLoad={onLoad}/></button>{open&&<ImagePopup src={src} alt={alt} onClose={()=>setOpen(false)}/>}</>
}
