import GardenDecoration from './GardenDecoration'
import {GardenKeeperButton} from './GardenKeeper'
import catalog from './gardenCatalog.json'
export default function GardenScenery({decorations,onKeeper,pending}:{decorations:string[];onKeeper:()=>void;pending:number}){
 const owned=new Set(decorations)
 return <div className={`garden-scenery garden-scene${owned.has('lantern')||owned.has('starlight')?' has-lights':''}`} role="group" aria-label="Cảnh khu vườn">
  <span className="garden-sun" aria-hidden="true"/><span className="garden-cloud cloud-one" aria-hidden="true"/><span className="garden-cloud cloud-two" aria-hidden="true"/>
  <span className="garden-scene-hill hill-back" aria-hidden="true"/><span className="garden-scene-hill hill-front" aria-hidden="true"/>
  <svg className="garden-scene-grass" viewBox="0 0 800 48" preserveAspectRatio="none" aria-hidden="true"><path d="M0 48V33Q170 12 320 34T800 23V48Z" fill="#cadbae"/>{[25,96,190,280,390,510,650,755].map(x=><path key={x} d={`M${x} 35q-3-9-8-10m8 10q1-13 5-16m-5 16q7-8 12-8`} stroke="#a4bd86" strokeWidth="2" strokeLinecap="round"/>)}</svg>
  {owned.has('fence')&&<svg className="garden-scene-fence" viewBox="0 0 800 64" preserveAspectRatio="xMidYMax slice" aria-label="Hàng rào trắng"><path d="M0 26h800v8H0zm0 22h800v7H0z" fill="#e7ddc6"/>{Array.from({length:29},(_,i)=><g key={i}><path d={`M${i*30-10} 61V13l7-8 7 8v48Z`} fill="#fffdf1" stroke="#d3c9b0" strokeWidth="1"/><path d={`M${i*30-7} 57V17`} stroke="#fff" strokeWidth="2" opacity=".8"/></g>)}</svg>}
  <span className="garden-scene-caption">Góc nhỏ, niềm vui lớn.</span>
  {catalog.decorations.filter(item=>item.id!=='fence'&&owned.has(item.id)).map(item=><span key={item.id} className={`garden-scene-object scene-${item.id}`} role="img" aria-label={item.name} data-decoration={item.id}><GardenDecoration id={item.id}/></span>)}
  <GardenKeeperButton onClick={onKeeper} pending={pending}/>
  <span className="garden-scene-pebbles" aria-hidden="true"><i/><i/><i/></span>
 </div>
}
