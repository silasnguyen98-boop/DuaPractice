import {Plus,PawPrint} from 'lucide-react'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenAnimal from './GardenAnimal'
export default function GardenAnimals({garden,onShop}:{garden:GardenState;onShop:()=>void}){
 const animals=garden.animals??{},count=Object.values(animals).reduce((sum,n)=>sum+n,0)
 return <section className="garden-animal-area" aria-label="Khu động vật"><header><div><h2>Những người bạn nhỏ</h2><p>Một khoảng sân riêng cho các bạn mới của nông trại.</p></div><span>{count}/{catalog.settings.maxAnimals} chỗ</span></header><div className="garden-animal-paddock">{count?catalog.animals.filter(a=>animals[a.id]>0).map(animal=><article key={animal.id}><span className="garden-animal-count">×{animals[animal.id]}</span><GardenAnimal animal={animal.id}/><h3>{animal.name}</h3><span>{animals[animal.id]} bạn trong sân</span></article>):<div className="garden-animal-empty"><PawPrint size={36}/><h3>Sân đang chờ bạn mới</h3><p>Dùng DUA Coins để đón gà, thỏ, vịt hoặc bò về đây.</p></div>}</div><button className="garden-primary-button" onClick={onShop}><Plus size={16}/>Mua động vật</button></section>
}
