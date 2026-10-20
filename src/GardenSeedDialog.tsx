import {useEffect,useRef} from 'react'
import {createPortal} from 'react-dom'
import {Coins,LockKeyhole,Sprout,X} from 'lucide-react'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import type {GardenState} from './gardenModel'
import './GardenSeedDialog.css'
export default function GardenSeedDialog({plot,garden,busy,error,onClose,onPlant}:{plot:number;garden:GardenState;busy:boolean;error:string;onClose:()=>void;onPlant:(flower:string)=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const element=dialog.current,previous=document.activeElement as HTMLElement|null
  const originPlot=previous?.closest<HTMLElement>('.garden-plot')
  const overflow=document.body.style.overflow
  document.body.style.overflow='hidden';element?.showModal()
  return()=>{element?.close();document.body.style.overflow=overflow;if(previous?.isConnected)previous.focus({preventScroll:true});else if(originPlot?.isConnected)originPlot.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({preventScroll:true})}
 },[])
 const available=catalog.flowers.some(f=>(!f.rare||garden.unlocks.includes(f.id))&&(garden.seeds[f.id]??0)>0)
 return createPortal(<dialog ref={dialog} className="garden-seed-dialog" aria-labelledby="garden-seed-title" aria-describedby="garden-seed-description" onCancel={event=>{event.preventDefault();if(!busy)onClose()}} onClick={event=>{if(event.target===event.currentTarget&&!busy)onClose()}}>
  <div className="garden-seed-dialog-body"><button className="garden-seed-close" aria-label="Đóng chọn hạt giống" disabled={busy} onClick={onClose}><X size={19}/></button><span className="garden-seed-kicker"><Sprout size={16}/>GIEO MỘT NIỀM VUI</span><h2 id="garden-seed-title">Chọn hạt cho ô đất {plot+1}</h2><p id="garden-seed-description">Chọn một hạt trong túi để gieo vào ô đất này.</p>
  {error&&<p className="garden-seed-error" role="alert">{error}</p>}
  <div className="garden-seed-options">{catalog.flowers.map(f=>{const count=garden.seeds[f.id]??0,locked=f.rare&&!garden.unlocks.includes(f.id);return <button key={f.id} className={`garden-seed-option${locked?' is-locked':''}`} disabled={busy||locked||count<1} aria-label={`Gieo ${f.name}, ${count} hạt${locked?', chưa mở khóa':''}`} onClick={()=>onPlant(f.id)}><span className="garden-seed-preview"><GardenFlower flower={f.id} growth={f.growth} max={f.growth}/><span className="garden-seed-count">{locked?<LockKeyhole size={13}/>:`${count} hạt`}</span></span><strong>{f.name}</strong><span className="garden-seed-info">{locked?'Hoàn thành một lớp để mở khóa':`${Math.round(f.durationSeconds/60)} phút để nở`}</span><span className="garden-seed-yield"><Coins size={12}/>{f.coins} DUA khi thu hoạch</span><span className="garden-seed-action">{locked?'Chưa mở khóa':count<1?'Đã hết hạt':busy?'Đang gieo…':'Gieo hạt này'}</span></button>})}</div>
  <footer>{!available&&<p>Bạn chưa có hạt để gieo. Ghé tiệm để mua thêm nhé.</p>}<a href="#garden-shop" onClick={event=>{if(busy)event.preventDefault();else onClose()}} aria-disabled={busy||undefined}>Ghé tiệm hạt giống</a><small>Tưới và bón phân giúp hoa nở nhanh hơn.</small></footer></div>
 </dialog>,document.body)
}
