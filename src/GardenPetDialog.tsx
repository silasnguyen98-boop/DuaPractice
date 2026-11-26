import {formatDua} from './duaCurrency.mjs'
import {Coins,Clock,CheckCircle2} from 'lucide-react'
import type {GardenPet} from './gardenModel'
import {petSellPrice} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenAnimal from './GardenAnimal'
import GardenPanel from './GardenPanel'
export default function GardenPetDialog({clock:now,pet,busy,error,onClose,onSell}:{clock:number;pet:GardenPet;busy:boolean;error:string;onClose:()=>void;onSell:()=>void}){
 const species=catalog.animals.find(a=>a.id===pet.species)!
 const remaining=Math.max(0,Math.ceil((pet.bornAt+species.durationSeconds*1000-now)/1000)),adult=remaining===0
 const growth=Math.min(1,Math.max(0,(now-pet.bornAt)/(species.durationSeconds*1000)))
 const hours=Math.floor(remaining/3600),minutes=Math.floor(remaining%3600/60),seconds=remaining%60
 const time=`${hours?`${hours} giờ `:''}${minutes?`${minutes} phút `:''}${seconds} giây`
 const saleValue=(pet.sellCoins??petSellPrice(species.price,now,pet.bornAt))
 return <GardenPanel title={species.name} onClose={onClose}><section className="garden-pet-detail"><div className="garden-pet-detail-art"><GardenAnimal animal={pet.species} growth={growth}/></div>{adult?<><CheckCircle2 size={24}/><h3>Bạn nhỏ đã trưởng thành!</h3><p>{species.name} đã lớn rồi. Bạn có muốn bán để nhận <strong>{formatDua(saleValue)} DUA</strong> không?</p></>:<><Clock size={24}/><h3>{growth>=.5?'Bạn nhỏ đang lớn từng ngày':'Bạn nhỏ còn bé'}</h3><p>{species.name} vẫn đang lớn. Hãy để bạn ấy chơi trong vườn thêm một chút nhé!</p><div className="garden-pet-detail-time"><strong>{time}</strong><span>Thời gian còn lại để trưởng thành</span><progress value={growth} max={1} aria-label="Tiến độ trưởng thành"/></div><p>Khi trưởng thành, bạn có thể bán với giá <strong>{formatDua(saleValue)} DUA</strong>.</p></>}{error&&<p role="alert" className="garden-pet-detail-error">{error}</p>}<div className="garden-pet-detail-actions"><button disabled={busy} onClick={onClose}>{adult?'Giữ lại nuôi':'Để bạn ấy lớn'}</button>{adult&&<button className="garden-pet-sell" disabled={busy} onClick={onSell}><Coins size={16}/> {busy?'Đang bán…':`Bán · ${formatDua(saleValue)} DUA`}</button>}</div></section></GardenPanel>
}
