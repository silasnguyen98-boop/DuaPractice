import {availableInGarden} from './gardenModel'
import {gardenDuration} from './gardenDuration'
import {useEffect,useRef} from 'react'
import {createPortal} from 'react-dom'
import {Coins,LockKeyhole,Sprout,X} from 'lucide-react'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import type {GardenState} from './gardenModel'
import './GardenSeedDialog.css'
export default function GardenSeedDialog({plot,garden,busy,error,onClose,onPlant,onShop,onBuy}:{plot:number;garden:GardenState;busy:boolean;error:string;onClose:()=>void;onShop:()=>void;onPlant:(flower:string)=>void;onBuy:(flower:string)=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const element=dialog.current,previous=document.activeElement as HTMLElement|null
  const originPlot=previous?.closest<HTMLButtonElement>('.garden-tile')??document.querySelector<HTMLButtonElement>(`.garden-tile:nth-child(${plot+1})`)
  const overflow=document.body.style.overflow
  document.body.style.overflow='hidden';element?.showModal()
  return()=>{element?.close();document.body.style.overflow=overflow;if(originPlot?.isConnected&&!originPlot.disabled)originPlot.focus({preventScroll:true});else if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[plot])
 const available=catalog.flowers.filter(item=>availableInGarden(item,garden)).some(f=>(!f.rare||garden.unlocks.includes(f.id))&&(garden.seeds[f.id]??0)>0)
 return createPortal(<dialog ref={dialog} className="garden-seed-dialog" aria-labelledby="garden-seed-title" aria-describedby="garden-seed-description" onCancel={event=>{event.preventDefault();if(!busy)onClose()}} onClick={event=>{if(event.target===event.currentTarget&&!busy)onClose()}}>
  <div className="garden-seed-dialog-body"><button className="garden-seed-close" aria-label="Đóng chọn hạt giống" disabled={busy} onClick={onClose}><X size={19}/></button><span className="garden-seed-kicker"><Sprout size={16}/>GIEO MỘT NIỀM VUI</span><h2 id="garden-seed-title">Chọn hạt cho ô đất {plot+1}</h2><p id="garden-seed-description">Chọn hạt để gieo. Loại hạt vừa gieo sẽ được nhớ để bạn gieo tiếp các ô khác. Hết hạt? Mua và gieo trong một lần bấm.</p>
  <div className="garden-seed-balance"><Coins size={16}/><span>Bạn có <strong>{garden.coins.toLocaleString('vi-VN')} DUA</strong></span></div>
  {error&&<p className="garden-seed-error" role="alert">{error}</p>}
  <div className="garden-seed-options">{catalog.flowers.filter(item=>availableInGarden(item,garden)).map(f=>{const count=garden.seeds[f.id]??0,locked=f.rare&&!garden.unlocks.includes(f.id),buy=count<1&&!locked,shortfall=Math.max(0,f.price-garden.coins);return <button key={f.id} className={`garden-seed-option${locked?' is-locked':''}${buy?' is-buyable':''}`} disabled={busy||locked||(buy&&shortfall>0)} aria-label={buy?`Mua và gieo ${f.name}, ${f.price} DUA${shortfall>0?`, cần thêm ${shortfall} DUA`:''}`:`Gieo ${f.name}, ${count} hạt${locked?', chưa mở khóa':''}`} onClick={()=>buy?onBuy(f.id):onPlant(f.id)}><span className="garden-seed-preview"><GardenFlower flower={f.id} growth={f.growth} max={f.growth}/><span className="garden-seed-count">{locked?<LockKeyhole size={13}/>:`${count} hạt`}</span></span><strong>{f.name}</strong><span className="garden-seed-info">{locked?'Hoàn thành một lớp để mở khóa':`${gardenDuration(f.durationSeconds)} ${f.kind==='crop'?'để thu hoạch':'để nở'}`}</span><span className="garden-seed-yield"><Coins size={12}/>{f.coins} DUA khi thu hoạch</span><span className="garden-seed-action">{locked?'Chưa mở khóa':busy?'Đang xử lý…':buy?shortfall>0?`Cần thêm ${shortfall} DUA`:`Mua và gieo · ${f.price} DUA`:'Gieo hạt này'}</span></button>})}</div>
  <footer>{!available&&<p>Bạn chưa có hạt để gieo. Chọn Mua và gieo ngay trên thẻ cây để trồng vào ô đất này.</p>}<button className="garden-seed-shop-link" disabled={busy} onClick={onShop}>Ghé tiệm hạt giống</button><small>Tưới và bón phân giúp cây lớn nhanh hơn.</small></footer></div>
 </dialog>,document.body)
}
