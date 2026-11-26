import {formatDua} from './duaCurrency.mjs'
import {availableInGarden,seedHarvestCoins} from './gardenModel'
import {gardenDuration} from './gardenDuration'
import {useEffect,useRef} from 'react'
import {createPortal} from 'react-dom'
import {Coins,LockKeyhole,ShoppingBag,Sprout,X} from 'lucide-react'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import type {GardenState} from './gardenModel'
import './GardenSeedDialog.css'

export default function GardenSeedDialog({plot,garden,busy,error,onClose,onPlant,onShop,onBuy}:{plot:number;garden:GardenState;busy:boolean;error:string;onClose:()=>void;onPlant:(flower:string)=>void;onShop:()=>void;onBuy:(flower:string)=>void}){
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
  <div className="garden-seed-balance"><Coins size={16}/><span>Bạn có <strong>{formatDua(garden.coins)} DUA</strong></span></div>

  {error&&<p className="garden-seed-error" role="alert">{error}</p>}
  <div className="garden-seed-options">{catalog.flowers.filter(item=>availableInGarden(item,garden)).map(f=>{const count=garden.seeds[f.id]??0,locked=f.rare&&!garden.unlocks.includes(f.id),shortfall=Math.max(0,f.price-garden.coins);const harvestValue=count>0?seedHarvestCoins(garden,f):f.coins;return <article className={`garden-seed-option${locked?' is-locked':''}${count>0?' is-owned':''}`} key={f.id}><div className="garden-seed-preview"><GardenFlower flower={f.id} growth={f.growth} max={f.growth}/></div><div className="garden-seed-copy"><h3>{f.name}{f.rare&&<span>Hiếm</span>}</h3><p>{gardenDuration(f.durationSeconds)} · Thu hoạch {formatDua(harvestValue)} DUA</p>{locked?<small>Hoàn thành một lớp để mở khóa</small>:count>0?<small>Bạn có {count} hạt</small>:<small>Giá {formatDua(f.price)} DUA</small>}</div>{locked?<button className="garden-seed-action" type="button" disabled><LockKeyhole size={14}/>Mở khóa</button>:count>0?<button className="garden-seed-action" type="button" onClick={()=>onPlant(f.id)} aria-label={`Gieo ${f.name}`}><Sprout size={14}/>Gieo</button>:<button className="garden-seed-action" type="button" onClick={()=>onBuy(f.id)} aria-label={`Mua hạt ${f.name}`} disabled={garden.coins<shortfall||shortfall>0}><Coins size={14}/>{garden.coins>=f.price?`Mua ${formatDua(f.price)}`:`Cần ${formatDua(f.price-garden.coins)}`}</button>}</article>})}</div>
  {(available||garden.seeds&&Object.values(garden.seeds).some(n=>n>0))&&<button className="garden-seed-shop" type="button" onClick={onShop}><ShoppingBag size={15}/>Mở tiệm vườn</button>}
  <footer><small>Số DUA trên thẻ là tiền thu hoạch của hạt sẽ gieo tiếp. Thu hoạch tất cả trừ phí 5%.</small></footer></div></dialog>,document.body)
}
