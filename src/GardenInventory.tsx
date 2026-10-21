import {Coins,Droplets,Leaf,Sprout} from 'lucide-react'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import GardenDecoration from './GardenDecoration'
import GardenAnimal from './GardenAnimal'
export default function GardenInventory({garden}:{garden:GardenState}){
 return <div className="garden-farm-inventory"><div className="garden-inventory-resources">{[{label:'Nước tưới',value:garden.water,icon:Droplets},{label:'Phân bón',value:garden.fertilizer,icon:Leaf},{label:'Hạt giống',value:Object.values(garden.seeds).reduce((sum,value)=>sum+value,0),icon:Sprout},{label:'DUA Coins',value:garden.coins,icon:Coins}].map(item=><div key={item.label}><item.icon/><strong>{item.value}</strong><span>{item.label}</span></div>)}</div><h3>Hạt giống của bạn</h3><div className="garden-inventory-seeds">{catalog.flowers.map(f=><article key={f.id}><GardenFlower flower={f.id} growth={f.growth} max={f.growth}/><strong>{f.name}</strong><span>{garden.seeds[f.id]??0} hạt</span></article>)}</div><h3>Đồ trang trí</h3><div className="garden-inventory-decor">{garden.decorations.length?catalog.decorations.filter(item=>garden.decorations.includes(item.id)).map(item=><article key={item.id}><GardenDecoration id={item.id}/><span>{item.name}</span></article>):<p>Bạn chưa có đồ trang trí. Ghé cửa hàng để chọn món đầu tiên nhé.</p>}</div><h3>Động vật của bạn</h3><div className="garden-inventory-animals">{catalog.animals.filter(a=>(garden.animals?.[a.id]??0)>0).map(a=><article key={a.id}><GardenAnimal animal={a.id}/><span>{a.name} ×{garden.animals?.[a.id]}</span></article>)}{!Object.values(garden.animals??{}).some(Boolean)&&<p>Chưa có động vật. Ghé cửa hàng để đón bạn mới.</p>}</div></div>
}
