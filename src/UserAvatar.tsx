import AvatarFrameArt from './AvatarFrameArt'
import {useState} from 'react'
import './UserAvatar.css'
export const defaultAvatar='/images/profile/default-avatar-v1.png'
export default function UserAvatar({image,name,className='',fallbackImage=defaultAvatar,frame}:{image?:string|null;name:string;className?:string;fallbackImage?:string;frame?:string|null}){
 const [failed,setFailed]=useState<string|null>(null)
 const selectedFrame=frame==='frame-hoc-gioi'||frame==='frame-leaf'||frame==='frame-sun'||frame==='frame-sky'||frame==='frame-champion-level'||frame==='frame-champion-wealth'?frame:null
 const source=typeof image==='string'&&image.startsWith('https://')&&image!==failed?image:fallbackImage
 return <span className={`user-avatar ${className}${selectedFrame?` avatar-${selectedFrame}`:''}`}><img src={source} alt={`Ảnh đại diện của ${name}`} referrerPolicy="no-referrer" decoding="async" onError={()=>{if(source!==fallbackImage)setFailed(source)}}/>{selectedFrame&&<AvatarFrameArt frame={selectedFrame}/>}</span>
}
