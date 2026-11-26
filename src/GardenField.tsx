import {formatDua} from './duaCurrency.mjs'
import {useRef} from 'react'
import {Coins,Check,Droplets,Plus,LockKeyhole} from 'lucide-react'
import {gardenAnimalCounts,type GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import GardenAnimals from './GardenAnimals'
import './GardenRoaming.css'
import './GardenHarvest.css'
export type GardenHarvestEffect={id:string;plot:number;flower:string;coins:number;world:string}
export default function GardenField({harvestEffects=[],readOnly=false,garden,busy,allowPlanting=false,clock,onPlant,onInspect,onInspectPet,petOpen,onExpand}:{harvestEffects?:GardenHarvestEffect[];readOnly?:boolean;garden:GardenState;busy:boolean;allowPlanting?:boolean;clock:number;onPlant:(index:number)=>void;onInspect:(index:number)=>void;onInspectPet:(id:string)=>void;petOpen:boolean;onExpand:()=>Promise<boolean>}){
 const yard=useRef<HTMLDivElement>(null)
 const count=Object.values(gardenAnimalCounts(garden)).reduce((sum,n)=>sum+n,0)
 const capacity=Math.min(catalog.settings.maxPlots,Math.max(catalog.settings.plotsPerArea,Math.ceil((garden.plots.length+(readOnly?0:1))/8)*8)),pricing=catalog.settings.plotPrices.find(p=>p.garden===(garden.activeGarden??'meadow'))??catalog.settings.plotPrices[0],cost=pricing.base+(garden.plots.length-3)*pricing.step
 return <section className="garden-field garden-field-single" aria-label="Khu vườn chung">
 <div className="garden-yard" ref={yard}><div className="garden-field-grid">{garden.plots.map((plant,index)=>{
  const flower=catalog.flowers.find(f=>f.id===plant?.flower),bloom=Boolean(plant&&flower&&plant.growth>=flower.growth)
  const status=bloom?'Sẵn sàng thu hoạch':plant?.growth===0?'Hạt đã gieo':plant?.readyAt?`~${Math.max(1,Math.ceil((plant.readyAt-clock)/60000))} phút`:'Đang lớn'
  return <button key={index} className={`garden-tile${plant?' is-planted':''}${bloom?' is-ready':''}${harvestEffects.some(effect=>effect.plot===index&&effect.world===(garden.activeGarden??'meadow'))?' is-harvesting':''}`} disabled={(busy&&!allowPlanting)||(readOnly&&!plant)} aria-label={plant?`${readOnly?'Xem':'Chăm sóc'} ô đất ${index+1}: ${flower?.name??'Cây'} · ${status}`:`Gieo hạt ở ô đất ${index+1}`} onClick={()=>plant?onInspect(index):onPlant(index)}>{bloom&&<span className="garden-harvest-badge" aria-hidden="true"><Check size={11}/>{readOnly?'Đã chín':'Thu hoạch'}</span>}<span className="garden-tile-number">{String(index+1).padStart(2,'0')}</span><span className="garden-tile-earth" aria-hidden="true"/>{plant&&flower?<><span className="garden-tile-art"><GardenFlower flower={flower.id} growth={plant.growth} max={flower.growth}/></span><span className="garden-tile-status">{bloom?<Coins size={12}/>:<Droplets size={12}/>} {status}</span><strong>{flower.name}</strong></>:<><span className="garden-tile-sow"><Plus size={26}/><span>{readOnly?'Đất trống':'Gieo hạt'}</span></span><strong>Ô đất {index+1}</strong></>}{harvestEffects.filter(effect=>effect.plot===index&&effect.world===(garden.activeGarden??'meadow')).map(effect=>{const harvested=catalog.flowers.find(f=>f.id===effect.flower);return <span key={effect.id} className="garden-harvest-effect" aria-hidden="true">{harvested&&<span className="garden-harvest-ghost"><GardenFlower flower={effect.flower} growth={harvested.growth} max={harvested.growth}/></span>}<span className="garden-harvest-coins">+{formatDua(effect.coins)} DUA</span><i/><i/><i/><i/></span>})}</button>
 })}{Array.from({length:Math.max(0,capacity-garden.plots.length)},(_,index)=>index===0&&!readOnly?<button key="expand" className="garden-locked-tile garden-expand-plot" disabled={busy||garden.coins<cost} aria-label={`Mở thêm ô đất · ${formatDua(cost)} DUA`} onClick={()=>void onExpand()}><Plus size={20}/><span>{formatDua(cost)} DUA</span></button>:<span key={`locked-${index}`} className="garden-locked-tile" aria-hidden="true"><LockKeyhole size={12}/></span>)}</div>

<GardenAnimals readOnly={readOnly} garden={garden} yard={yard} paused={petOpen} clock={clock} busy={busy} onInspect={onInspectPet}/></div><div className="garden-yard-footer"><p className="garden-field-hint">{readOnly?'Đang ghé thăm · Chọn cây hoặc vật nuôi để xem':'Bấm ô trống để gieo hạt · Bấm cây để chăm sóc'}{!readOnly&&!count&&<span>Đón động vật về để các bạn đi dạo trong vườn.</span>}</p></div></section>
}
