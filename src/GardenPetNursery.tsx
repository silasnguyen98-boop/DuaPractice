import {formatDua} from './duaCurrency.mjs'
import {useState} from 'react'
import {gardenDuration} from './gardenDuration'
import {Check,Coins} from 'lucide-react'
import catalog from './gardenCatalog.json'
import type {GardenState} from './gardenModel'
import {petSellPrice} from './gardenModel'
import GardenAnimal from './GardenAnimal'
export default function GardenPetNursery({garden,clock,busy,onAction}:{garden:GardenState;clock:number;busy:boolean;onAction:(body:Record<string,unknown>,message:string)=>Promise<boolean>}){
 const [sale,setSale]=useState<{ids:string[];coins:number}|null>(null)
 const ready=(garden.pets??[]).flatMap(pet=>{const species=catalog.animals.find(item=>item.id===pet.species);return species&&clock>=pet.bornAt+species.durationSeconds*1000?[{pet,coins:(pet.sellCoins??petSellPrice(species.price,clock,pet.bornAt))}]:[]})
 if(!garden.pets?.length)return null
 return <section className="garden-pet-nursery" aria-label="Vật nuôi đang lớn"><h3>Vật nuôi của bạn</h3><p>Lớn dần cả khi bạn rời vườn. Trưởng thành thì có thể bán lấy DUA.</p><div className="garden-bulk-pet-sale"><button type="button" disabled={busy||!ready.length} onClick={()=>setSale({ids:ready.map(item=>item.pet.id),coins:ready.reduce((sum,item)=>sum+item.coins,0)})}>Bán tất cả thú cưng trưởng thành ({ready.length})</button>{sale&&<div role="group" aria-label="Xác nhận bán thú cưng trưởng thành"><p>Bán {sale.ids.length} thú cưng trưởng thành trong vườn này để nhận {formatDua(sale.coins)} DUA? Thú cưng còn bé được giữ lại.</p><button type="button" disabled={busy} onClick={()=>void(async()=>{if(await onAction({type:'sell-all-animals',pets:sale.ids},`Đã bán ${sale.ids.length} thú cưng trưởng thành · +${formatDua(sale.coins)} DUA.`))setSale(null)})()}>Xác nhận bán</button><button type="button" disabled={busy} onClick={()=>setSale(null)}>Hủy</button></div>}</div>{garden.pets.map((pet,index)=>{
  const species=catalog.animals.find(item=>item.id===pet.species)
  if(!species)return null
  const progress=Math.min(1,Math.max(0,(clock-pet.bornAt)/(species.durationSeconds*1000))),remaining=Math.max(0,Math.ceil((pet.bornAt+species.durationSeconds*1000-clock)/60000)),label=`${species.name} #${index+1}`
  const saleValue=(pet.sellCoins??petSellPrice(species.price,clock,pet.bornAt))
  return <article key={pet.id} className={progress>=1?'is-ready':'is-growing'}><div className="garden-pet-portrait"><span style={{transform:`scale(${.75+.25*progress})`}}><GardenAnimal animal={pet.species} growth={progress}/></span></div><div><h4>{label}</h4><span>{progress>=1?'Trưởng thành · Có thể bán':`${progress>=.5?'Đang lớn':'Còn bé'} · Còn ${gardenDuration(remaining*60)}`}</span><progress value={progress} max={1} aria-label={`Tiến độ lớn của ${label}`}/></div><button className={progress>=1?'garden-nursery-sell is-ready':'garden-nursery-sell is-growing'} disabled={busy||progress<1} aria-label={`Bán ${label} · ${formatDua(saleValue)} DUA`} onClick={()=>void onAction({type:'sell-animal',pet:pet.id},`Đã bán ${species.name} · +${formatDua(saleValue)} DUA.`)}><Coins size={13}/>{formatDua(saleValue)} DUA<small>{progress>=1?<><Check size={12}/>Bán ngay</>:'Đang nuôi'}</small></button></article>
 })}</section>
}
