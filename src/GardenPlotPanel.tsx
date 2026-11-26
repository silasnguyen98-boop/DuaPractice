import {formatDua} from './duaCurrency.mjs'
import {gardenDuration} from './gardenDuration'
import {Coins,Droplets,Leaf} from 'lucide-react'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import GardenPanel from './GardenPanel'
export default function GardenPlotPanel({garden,plot,clock,busy,error,onClose,onAction}:{garden:GardenState;plot:number;clock:number;busy:boolean;error:string;onClose:()=>void;onAction:(body:Record<string,unknown>,message:string)=>Promise<boolean>}){
 const plant=garden.plots[plot],flower=catalog.flowers.find(f=>f.id===plant?.flower)
 if(!plant||!flower)return null
 const bloom=plant.growth>=flower.growth||(plant.readyAt!==undefined&&clock>=plant.readyAt)
 const harvestValue=plant.harvestCoins??flower.coins
 return <GardenPanel title={`Ô đất ${plot+1} · ${flower.name}`} onClose={onClose}><div className="garden-plot-panel"><div className="garden-plot-preview"><span/><GardenFlower flower={flower.id} growth={plant.growth} max={flower.growth}/></div><h3>{flower.name}</h3><p>{bloom?'Cây đã sẵn sàng. Thu hoạch để nhận DUA Coins!':plant.readyAt?`Có thể thu hoạch sau khoảng ${gardenDuration((plant.readyAt-clock)/1000)}.`:'Cây đang lớn. Tưới nước và bón phân để cây lớn nhanh hơn.'}</p><p className="garden-plot-payout">Thu hoạch cây này: <strong>{formatDua(harvestValue)} DUA</strong></p><progress value={plant.growth} max={flower.growth} aria-label={`${flower.name}: ${plant.growth}/${flower.growth}`}/>{error&&<p role="alert" className="garden-shop-error">{error}</p>}<div className="garden-care-actions">{bloom?<button className="garden-primary-button" disabled={busy} onClick={()=>void(async()=>{if(await onAction({type:'harvest',plot},`Thu hoạch ${flower.name} · +${formatDua((plant.harvestCoins??harvestValue))} DUA Coins!`))onClose()})()}><Coins size={17}/>Thu hoạch +{formatDua((plant.harvestCoins??harvestValue))} DUA</button>:<><button disabled={busy||garden.water<1} onClick={()=>void onAction({type:'water',plot},'Đã tưới nước · Giảm tối đa 15 phút chờ.')} aria-label={`Tưới nước ô ${plot+1}`}><Droplets size={17}/>Tưới nước<small>−15 phút · Còn {garden.water}</small></button><button disabled={busy||garden.fertilizer<1} onClick={()=>void onAction({type:'fertilize',plot},'Đã bón phân · Giảm tối đa 1 giờ chờ.')} aria-label={`Bón phân ô ${plot+1}`}><Leaf size={17}/>Bón phân<small>−1 giờ · Còn {garden.fertilizer}</small></button></>}</div></div></GardenPanel>
}
