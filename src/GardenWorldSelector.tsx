import {formatDua} from './duaCurrency.mjs'
import {Coins,LockKeyhole,Check,ArrowRight} from 'lucide-react'
import catalog from './gardenCatalog.json'
import type {GardenState} from './gardenModel'
export default function GardenWorldSelector({garden,busy,onSelect}:{garden:GardenState;busy:boolean;onSelect:(id:string,buy:boolean)=>void}){
 const active=garden.activeGarden??'meadow'
 return <section className="garden-world-selector" aria-label="Danh sách khu vườn"><p>Mỗi miền đất, một hành trình mới. Cây và vật nuôi vẫn lớn khi bạn ghé vườn khác.</p><div>{catalog.gardens.map(world=>{
 const previous=catalog.gardens.find(item=>item.id===world.previousGarden),previousState=active===world.previousGarden?garden:garden.gardenPlots?.[world.previousGarden],plots=previousState?.plots.length??0,complete=plots>=catalog.settings.maxPlots
 const owned=world.id==='meadow'||Boolean(garden.gardenPlots?.[world.id]),selected=active===world.id,shortfall=Math.max(0,world.price-garden.coins)
 return <article key={world.id} className={selected?'is-current':''}><img src={world.image} alt=""/><div><span>{selected?'ĐANG GHÉ THĂM':owned?'VƯỜN CỦA BẠN':'MIỀN ĐẤT MỚI'}</span><h3>{world.name}</h3><p>{world.description}</p>{!owned&&<><p><LockKeyhole size={14}/>{complete?`Đã mở đủ đất ${previous?.name}`:`Mở đủ đất ${previous?.name} · ${plots}/${catalog.settings.maxPlots} ô`}</p><strong><Coins size={16}/>{formatDua(world.price)} DUA</strong>{shortfall>0&&<small>Cần thêm {formatDua(shortfall)} DUA</small>}</>}<button disabled={busy||selected||(!owned&&(!complete||shortfall>0))} onClick={()=>onSelect(world.id,!owned)}>{selected?<><Check size={16}/>Đang ở đây</>:owned?<>Ghé vườn<ArrowRight size={16}/></>:<>Mua vườn · {formatDua(world.price)} DUA</>}</button></div></article>
 })}</div><small>Ví DUA, nước tưới, phân bón và túi hạt dùng chung. Đất, cây, vật nuôi và trang trí thuộc từng vườn. Vườn mới bắt đầu với 3 ô đất.</small></section>
}
