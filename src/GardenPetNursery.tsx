import {Check,Coins} from 'lucide-react'
import catalog from './gardenCatalog.json'
import type {GardenState} from './gardenModel'
import GardenAnimal from './GardenAnimal'
export default function GardenPetNursery({garden,clock,busy,onAction}:{garden:GardenState;clock:number;busy:boolean;onAction:(body:Record<string,unknown>,message:string)=>Promise<boolean>}){
 if(!garden.pets?.length)return null
 return <section className="garden-pet-nursery" aria-label="Vật nuôi đang lớn"><h3>Vật nuôi của bạn</h3><p>Lớn dần cả khi bạn rời vườn. Trưởng thành thì có thể bán lấy DUA.</p>{garden.pets.map((pet,index)=>{
  const species=catalog.animals.find(item=>item.id===pet.species)
  if(!species)return null
  const progress=Math.min(1,Math.max(0,(clock-pet.bornAt)/(species.durationSeconds*1000))),remaining=Math.max(0,Math.ceil((pet.bornAt+species.durationSeconds*1000-clock)/60000)),label=`${species.name} #${index+1}`
  return <article key={pet.id} className={progress>=1?'is-ready':'is-growing'}><div className="garden-pet-portrait"><span style={{transform:`scale(${.75+.25*progress})`}}><GardenAnimal animal={pet.species} growth={progress}/></span></div><div><h4>{label}</h4><span>{progress>=1?'Trưởng thành · Có thể bán':`${progress>=.5?'Đang lớn':'Còn bé'} · Còn ${remaining} phút`}</span><progress value={progress} max={1} aria-label={`Tiến độ lớn của ${label}`}/></div><button className={progress>=1?'garden-nursery-sell is-ready':'garden-nursery-sell is-growing'} disabled={busy||progress<1} aria-label={`Bán ${label} · ${species.sellCoins} DUA`} onClick={()=>void onAction({type:'sell-animal',pet:pet.id},`Đã bán ${species.name} · +${species.sellCoins} DUA.`)}><Coins size={13}/>{species.sellCoins} DUA<small>{progress>=1?<><Check size={12}/>Bán ngay</>:'Đang nuôi'}</small></button></article>
 })}</section>
}
