import {useRef,useState} from 'react'
import {Maximize2,Minus,Plus,X} from 'lucide-react'
export default function ExcelFigure({src,caption,sourceUrl,sourceName}:{src:string|undefined;caption:string;sourceUrl?:string;sourceName?:string}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [zoom,setZoom]=useState(1),[naturalWidth,setNaturalWidth]=useState(0)
 const source=sourceUrl&&sourceName
 return <figure className={`excel-source-figure${source?' excel-screenshot-figure':''}`}>
  <button type="button" className="excel-figure-open" aria-label={`Phóng to hình: ${caption}`} onClick={()=>dialog.current?.showModal()}><img src={src} alt={caption} loading="lazy" onLoad={event=>setNaturalWidth(event.currentTarget.naturalWidth)}/><span><Maximize2 size={14}/>Phóng to hình</span></button>
  <figcaption>{caption}</figcaption>
  <dialog ref={dialog} className="excel-image-dialog" aria-label={`Hình minh họa: ${caption}`} onClose={()=>setZoom(1)} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}><header><p>{caption}</p><button type="button" aria-label="Đóng hình phóng to" onClick={()=>dialog.current?.close()}><X size={20}/></button></header><div className="excel-image-toolbar" role="group" aria-label="Độ phóng đại ảnh"><button type="button" aria-label="Thu nhỏ ảnh" disabled={zoom<=0.5} onClick={()=>setZoom(value=>Math.max(0.5,value-0.25))}><Minus size={16}/></button><output aria-label="Tỷ lệ ảnh">{Math.round(zoom*100)}%</output><button type="button" aria-label="Phóng to ảnh" disabled={zoom>=3} onClick={()=>setZoom(value=>Math.min(3,value+0.25))}><Plus size={16}/></button><button type="button" onClick={()=>setZoom(1)}>Cỡ gốc</button></div><div className="excel-image-scroll"><img src={src} alt={caption} loading="lazy" style={naturalWidth?{width:Math.round(naturalWidth*zoom)}:undefined}/></div><p className="excel-image-help">Dùng +/− để chỉnh cỡ ảnh; kéo ngang khi cần đọc phần bên phải. Nhấn Esc hoặc nút đóng để quay lại bài.</p></dialog>
 </figure>
}
