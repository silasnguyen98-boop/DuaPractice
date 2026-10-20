import {useEffect,useRef,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {X} from 'lucide-react'
export default function GardenPanel({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const element=dialog.current,previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow
  document.body.style.overflow='hidden';element?.showModal()
  return()=>{element?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[])
 return createPortal(<dialog ref={dialog} className="garden-overlay-panel" aria-labelledby="garden-overlay-title" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}}><header><h2 id="garden-overlay-title">{title}</h2><button aria-label={`Đóng ${title}`} onClick={onClose}><X size={20}/></button></header><div className="garden-overlay-content">{children}</div></dialog>,document.body)
}
