import GardenDecoration from './GardenDecoration'
import catalog from './gardenCatalog.json'
import './GardenScenery.css'
export default function GardenScenery({decorations}:{decorations:string[]}){
 const owned=new Set(decorations)
 return <div className="garden-scenery garden-scene garden-decoration-layer" role="group" aria-label="Cảnh khu vườn">
  {owned.has('fence')&&<svg className="garden-scene-fence" viewBox="0 0 240 64" preserveAspectRatio="none" role="img" aria-label="Hàng rào trắng"><path d="M4 26h232v8H4zm0 22h232v7H4Z" fill="#dcc69c" stroke="#a18a60" strokeWidth="1.2"/>{Array.from({length:8},(_,i)=><g key={i}><path d={`M${i*30+3} 61V13l7-8 7 8v48Z`} fill="#fff9e5" stroke="#b69f76" strokeWidth="1.4"/><path d={`M${i*30+6} 57V17`} stroke="#fffdf2" strokeWidth="2"/></g>)}</svg>}
  {catalog.decorations.filter(item=>item.id!=='fence'&&owned.has(item.id)).map(item=><span key={item.id} className={`garden-scene-object scene-${item.id}`} role="img" aria-label={item.name} data-decoration={item.id}><GardenDecoration id={item.id}/></span>)}
 </div>
}
