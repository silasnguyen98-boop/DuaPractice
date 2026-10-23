import {gardenDuration} from './gardenDuration'
import {Coins,Droplets,Leaf} from 'lucide-react'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import GardenPanel from './GardenPanel'
export default function GardenPlotPanel({garden,plot,clock,busy,error,onClose,onAction}:{garden:GardenState;plot:number;clock:number;busy:boolean;error:string;onClose:()=>void;onAction:(body:Record<string,unknown>,message:string)=>Promise<boolean>}){
 const plant=garden.plots[plot],flower=catalog.flowers.find(f=>f.id===plant?.flower)
 if(!plant||!flower)return null
 const bloom=plant.growth>=flower.growth
 return <GardenPanel title={`Ô đất ${plot+1} · ${flower.name}`} onClose={onClose}><div className="garden-plot-panel"><div className="garden-plot-preview"><span/><GardenFlower flower={flower.id} growth={plant.growth} max={flower.growth}/></div><h3>{flower.name}</h3><p>{bloom?'Cây đã sẵn sàng. Thu hoạch để nhận DUA Coins!':plant.growth===0?'Hạt đã nằm trong đất. Tưới nước để mầm lớn nhanh hơn.':plant.readyAt?`Có thể thu hoạch sau khoảng ${gardenDuration((plant.readyAt-clock)/1000)}.`:'Cây đang lớn. Tưới nước và bón phân để cây lớn nhanh hơn.'}</p><progress value={plant.growth} max={flower.growth} aria-label={`${flower.name}: ${plant.growth}/${flower.growth}`}/>{error&&<p role="alert" className="garden-shop-error">{error}</p>}<div className="garden-care-actions">{bloom?<button className="garden-primary-button" disabled={busy} onClick={()=>void(async()=>{if(await onAction({type:'harvest',plot},`Thu hoạch ${flower.name} · +${flower.coins} DUA Coins!`))onClose()})()}><Coins size={17}/>Thu hoạch +{flower.coins} DUA</button>:<><button disabled={busy||garden.water<1} onClick={()=>void onAction({type:'water',plot},'Đã tưới nước cho cây.')} aria-label={`Tưới nước ô ${plot+1}`}><Droplets size={17}/>Tưới nước<small>Còn {garden.water}</small></button><button disabled={busy||garden.fertilizer<1} onClick={()=>void onAction({type:'fertilize',plot},'Đã bón phân cho cây.')} aria-label={`Bón phân ô ${plot+1}`}><Leaf size={17}/>Bón phân<small>Còn {garden.fertilizer}</small></button></>}</div></div></GardenPanel>
}
