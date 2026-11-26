import './farmMobileViewport.mjs'
import RankingPopup from './RankingPopup'
import ShopPopup from './ShopPopup'
import GardenTravelDock from './GardenTravelDock'
import GardenCompanion from './GardenCompanion'
import {formatDua} from './duaCurrency.mjs'
import DailyGardenVisit from './DailyGardenVisit'
import GardenSaleEffect,{type GardenSaleReward} from './GardenSaleEffect'
import GardenWorldSelector from './GardenWorldSelector'
import './GardenWorlds.css'
import useGardenServerClock from './useGardenServerClock'
import UserAvatar from './UserAvatar'
import {useCallback,useEffect,useRef,useState} from 'react'
import {Backpack,Gift,Check,ChevronLeft,ChevronRight,Coins,Droplets,Flower2,Leaf,Sparkles,Sprout,Store,HelpCircle,Hand,Shovel,X} from 'lucide-react'
import GameAreaHeader,{GameResource} from './GameAreaHeader'
import {useAuth} from './authState'
import type useLearningRoute from './useLearningRoute'
import {availableInGarden,gardenAnimalCounts,type GardenState} from './gardenModel'
import GardenField,{type GardenHarvestEffect} from './GardenField'
import {previewGardenPlant,type GardenPlantAction} from './gardenPlanting'
import GardenScenery from './GardenScenery'
import GardenAmbient from './GardenAmbient'
import GardenPond from './GardenPond'
import GardenPlotPanel from './GardenPlotPanel'
import GardenSeedDialog from './GardenSeedDialog'
import GardenKeeperDialog,{GardenKeeperButton} from './GardenKeeper'
import GardenPanel from './GardenPanel'
import GardenBulkDialog from './GardenBulkDialog'
import './GardenBulk.css'
import GardenShop,{type GardenShopTab} from './GardenShop'
import GardenInventory from './GardenInventory'
import GardenPetDialog from './GardenPetDialog'
import GardenWelcomeGift from './GardenWelcomeGift'
import './GardenPage.css'
import './GardenGame.css'
import './GardenFullscreen.css'
import './GardenClean.css'
import './GardenChibi.css'
import './GardenReference.css'
import './GardenExplore.css'
import catalog from './gardenCatalog.json'
import {levelProgress} from './experienceCurve.mjs'
const welcomeGiftMessages={
 cow:'Bò đã nhập trại! Từ nay có đồng nghiệp chăm gặm cỏ, không chăm họp. Mooo! 🐮',
 snake:'Rắn đã nhập trại! Chuyên luồn lách qua bụi cỏ, cam kết không luồn lách deadline. 🐍',
}

export default function GardenPage({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user,loading,requestLogin}=useAuth()
 return <div className="app-shell general-shell garden-shell">{(loading||!user)&&<GameAreaHeader area="garden" onStudy={()=>route.setSection('library')}/>}{loading?<main className="garden-main"><p role="status">Đang mở khu vườn…</p></main>:user?<GardenSession key={user.id} name={user.name} image={user.image} route={route} onTravel={route.setSection}/>:<main className="garden-main garden-guest"><Sprout size={52}/><h1>Một khu vườn của riêng bạn</h1><p>Học thêm một chút, vườn thêm một bông hoa.</p><button onClick={()=>requestLogin()}>Đăng nhập để bắt đầu</button></main>}</div>
}
function GardenSession({name,image,onTravel,route}:{name:string;image?:string|null;route:ReturnType<typeof useLearningRoute>;onTravel:ReturnType<typeof useLearningRoute>['setSection']}){
 const [garden,setGarden]=useState<GardenState|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[plantPlot,setPlantPlot]=useState<number|null>(null)
 const [harvestEffects,setHarvestEffects]=useState<GardenHarvestEffect[]>([])
 const [saleReward,setSaleReward]=useState<GardenSaleReward|null>(null)
 const saleSequence=useRef(0)
 useEffect(()=>{if(!saleReward)return;const timer=setTimeout(()=>setSaleReward(null),1800);return()=>clearTimeout(timer)},[saleReward])
 useEffect(()=>{if(!harvestEffects.length)return;const timer=setTimeout(()=>setHarvestEffects([]),1800);return()=>clearTimeout(timer)},[harvestEffects])
 const [bulk,setBulk]=useState<'plant-all'|'harvest-all'|null>(null)
 const [selectedSeed,setSelectedSeed]=useState<string|null>(null)
 const [worldsOpen,setWorldsOpen]=useState(false)
 const [welcomeGiftMode,setWelcomeGiftMode]=useState<'open'|'closed'>('closed')
 const giftGarden=garden?.activeGarden&&garden.activeGarden!=='meadow'?garden.gardenPlots?.meadow:garden
 const giftFull=Boolean(giftGarden&&Object.values(gardenAnimalCounts(giftGarden)).reduce((sum,count)=>sum+count,0)>=catalog.settings.maxAnimals)
 const [tool,setTool]=useState<'plant'|'water'|'fertilize'|'harvest'>('plant')
 const [toolsOpen,setToolsOpen]=useState(false),toolbox=useRef<HTMLElement>(null),toolToggle=useRef<HTMLButtonElement>(null)
 useEffect(()=>{if(!toolsOpen)return;const outside=(e:PointerEvent)=>{if(!toolbox.current?.contains(e.target as Node))setToolsOpen(false)},escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setToolsOpen(false);toolToggle.current?.focus({preventScroll:true})}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}},[toolsOpen])
 const [toolsHint,setToolsHint]=useState(()=>{try{return localStorage.getItem('dua-garden-tools-discovered')!=='1'}catch{return true}})
 useEffect(()=>{if(!toolsHint)return;const timer=setTimeout(()=>setToolsHint(false),8000);return()=>clearTimeout(timer)},[toolsHint])
 function toggleTools(){setToolsOpen(value=>!value);setToolsHint(false);try{localStorage.setItem('dua-garden-tools-discovered','1')}catch{/* The tool panel still works without storage. */}}
 const currentTool=({plant:{Icon:Sprout,label:'Gieo hạt'},water:{Icon:Droplets,label:'Tưới nước'},fertilize:{Icon:Shovel,label:'Bón phân'},harvest:{Icon:Hand,label:'Thu hoạch'}} as const)[tool]
 const [keeperOpen,setKeeperOpen]=useState<'missions'|'journal'|null>(null),[shopOpen,setShopOpen]=useState(false),[storeOpen,setStoreOpen]=useState(false),[rankingOpen,setRankingOpen]=useState(false),[guideOpen,setGuideOpen]=useState(false),[inventoryOpen,setInventoryOpen]=useState(false)
 const [inspectPlot,setInspectPlot]=useState<number|null>(null),[shopTab,setShopTab]=useState<GardenShopTab>('seeds')
 const openShop=(tab:GardenShopTab='seeds')=>{setError('');setShopTab(tab);setShopOpen(true)}
 const viewport=useRef<HTMLDivElement>(null)
 const inFlight=useRef(false),alive=useRef(true),loadSequence=useRef(0)
 const [planting,setPlanting]=useState(false)
 const plantingActive=useRef(false),plantRequest=useRef(false),plantQueue=useRef<GardenPlantAction[]>([]),plantTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const gardenRef=useRef(garden),confirmedGarden=useRef<GardenState|null>(null),savePlantingRef=useRef<()=>Promise<void>>(async()=>{})
 gardenRef.current=garden
 const {clock,syncClock}=useGardenServerClock()
 const [petId,setPetId]=useState<string|null>(null)
 useEffect(()=>{setBulk(null);setSelectedSeed(null);setPlantPlot(null);setInspectPlot(null);setPetId(null);setShopOpen(false);setInventoryOpen(false)},[garden?.activeGarden])
 const selectedPet=garden?.pets?.find(pet=>pet.id===petId)
 useEffect(()=>{if(petId&&garden&&!garden.pets?.some(pet=>pet.id===petId))setPetId(null)},[garden,petId])
 useEffect(()=>{if(!message)return;const timer=setTimeout(()=>setMessage(''),4000);return()=>clearTimeout(timer)},[message])
 const load=useCallback(async(allowBusy=false)=>{
  const sequence=++loadSequence.current
  try{
   const response=await fetch('/api/learning/garden',{cache:'no-store'})
   if(!response.ok)throw new Error('Chưa tải được khu vườn. Bạn thử lại nhé.')
   const data=await response.json()
   if(alive.current&&sequence===loadSequence.current&&(!inFlight.current||allowBusy)){syncClock(data.garden);setGarden(current=>!current||data.garden.version>=current.version?data.garden:current);setError('');window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}));return data.garden as GardenState}
  }catch(failure){if(alive.current)setError(failure instanceof Error?failure.message:'Chưa kết nối được máy chủ.')}
 },[syncClock])
 useEffect(()=>{alive.current=true;void Promise.resolve().then(()=>load());const refresh=()=>{if(!inFlight.current)void load()};window.addEventListener('focus',refresh);window.addEventListener('datalab-progress-saved',refresh);const timer=setInterval(()=>{if(document.visibilityState==='visible'&&!inFlight.current)void load()},15000);return()=>{alive.current=false;clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('datalab-progress-saved',refresh)}},[load])
 async function act(body:Record<string,unknown>,success:string){
  if(inFlight.current||!garden)return false
  const selling=body.type==='sell-animal'||body.type==='sell-all-animals'
  const salePet=body.type==='sell-animal'&&typeof body.pet==='string'?document.querySelector<HTMLElement>(`[data-pet-id="${CSS.escape(body.pet)}"] button`):null
  const saleOrigin=(selling?(shopOpen?document.activeElement:salePet):null)?.getBoundingClientRect()
  inFlight.current=true;loadSequence.current++;setBusy(true);setError('');setMessage('')
  try{
   const response=await fetch('/api/learning/garden',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,catalogVersion:catalog.settings.economyVersion,version:garden.version})})
   const data=await response.json()
   if(!response.ok)throw new Error(data.error??'Chưa lưu được thao tác.')
   if(alive.current){
    if(selling){
     const remaining=new Set((data.garden.pets??[]).map((pet:{id:string})=>pet.id))
     const sold=(garden.pets??[]).filter(pet=>!remaining.has(pet.id)),coins=data.garden.coins-garden.coins
     if(sold.length&&coins>0)setSaleReward({id:++saleSequence.current,coins,x:Math.max(85,Math.min(window.innerWidth-85,saleOrigin?saleOrigin.left+saleOrigin.width/2:window.innerWidth/2)),y:Math.max(100,Math.min(window.innerHeight-30,saleOrigin?saleOrigin.top+saleOrigin.height/3:window.innerHeight/2))})
    }
    if((body.type==='harvest'||body.type==='harvest-all')&&(garden.activeGarden??'meadow')===(data.garden.activeGarden??'meadow')){
     const harvested=garden.plots.flatMap((plant,plot)=>{const flower=catalog.flowers.find(f=>f.id===plant?.flower);return plant&&flower&&!data.garden.plots[plot]?[{id:`${data.garden.version}:${plot}`,plot,flower:flower.id,coins:plant.harvestCoins??flower.coins,world:garden.activeGarden??'meadow'}]:[]})
     if(harvested.length){if(body.type==='harvest-all'){const gross=harvested.reduce((sum,item)=>sum+item.coins,0),net=data.garden.coins-garden.coins;let distributed=0;harvested.forEach((item,index)=>{const reward=index===harvested.length-1?net-distributed:Math.floor(item.coins*net/gross);item.coins=reward;distributed+=reward})}setHarvestEffects(previous=>[...previous,...harvested]);success=`Đã thu hoạch ${harvested.length} cây · Nhận ${formatDua(data.garden.coins-garden.coins)} DUA${body.type==='harvest-all'?' sau phí 5%':''}.`}
    }
    syncClock(data.garden);setGarden(current=>!current||data.garden.version>=current.version?data.garden:current);setMessage(success);window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))
   }
   return true
  }catch(failure){inFlight.current=false;await load();if(alive.current)setError(failure instanceof Error?failure.message:'Kết nối gián đoạn. Tải lại vườn trước khi thử tiếp.');return false}
  finally{inFlight.current=false;if(alive.current)setBusy(false)}
 }
 const ripePlants=garden?.plots.filter(plant=>{const flower=catalog.flowers.find(f=>f.id===plant?.flower);return plant&&flower&&(plant.growth>=flower.growth||(plant.readyAt!==undefined&&plant.readyAt<=clock))})??[]
 const currentWorld=catalog.gardens.find(world=>world.id===(garden?.activeGarden??'meadow'))??catalog.gardens[0]
 const progress=levelProgress(garden?.xp)
 const selectedFlower=catalog.flowers.find(f=>f.id===selectedSeed&&garden&&availableInGarden(f,garden)&&(!f.rare||garden.unlocks.includes(f.id)))
 function schedulePlanting(){
  if(plantTimer.current)clearTimeout(plantTimer.current)
  plantTimer.current=setTimeout(()=>{void savePlanting()},250)
 }
 async function savePlanting(){
  if(plantRequest.current||!plantQueue.current.length||!confirmedGarden.current)return
  plantRequest.current=true
  const actions=plantQueue.current.splice(0),base=confirmedGarden.current
  try{
   const response=await fetch('/api/learning/garden',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'plant-batch',actions,catalogVersion:catalog.settings.economyVersion,version:base.version}),keepalive:true,signal:AbortSignal.timeout(10000)})
   const data=await response.json()
   if(!response.ok)throw Error(data.error??'Chưa lưu được lượt gieo.')
   confirmedGarden.current=data.garden
   let next:GardenState=data.garden
   for(const action of plantQueue.current)next=previewGardenPlant(next,action,Date.now())
   gardenRef.current=next
   if(alive.current){syncClock(data.garden);setGarden(next);setMessage(plantQueue.current.length?'Đang lưu lượt gieo…':`Đã lưu ${actions.length} ô vừa gieo.`);window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))}
  }catch(failure){
   plantQueue.current=[];gardenRef.current=base
   if(alive.current){setGarden(base);setMessage('')}
   plantingActive.current=false
   if(alive.current)setPlanting(false)
   const restored=await load(true)
   if(alive.current){setError(failure instanceof Error?failure.message:'Kết nối gián đoạn. Tải lại vườn trước khi thử tiếp.');if(restored&&!restored.plots[actions[0].plot])setPlantPlot(actions[0].plot)}
  }finally{
   plantRequest.current=false
   if(plantQueue.current.length)schedulePlanting()
   else{plantingActive.current=false;inFlight.current=false;if(alive.current){setPlanting(false);setBusy(false)}}
  }
 }
 function sow(plot:number,flower:string,buy=false){
  const current=gardenRef.current
  if(!current||(inFlight.current&&!plantingActive.current))return
  try{
   const action:GardenPlantAction={type:buy?'buy-and-plant':'plant',plot,flower}
   const next=previewGardenPlant(current,action,Date.now())
   if(!plantingActive.current)confirmedGarden.current=current
   plantQueue.current.push(action);plantingActive.current=true;inFlight.current=true;loadSequence.current++
   gardenRef.current=next;setGarden(next);setPlanting(true);setBusy(true);setError('');setMessage('Đang lưu lượt gieo…');setSelectedSeed(flower);setPlantPlot(null)
   schedulePlanting()
  }catch(failure){setError(failure instanceof Error?failure.message:'Chưa gieo được hạt.')}
 }
 savePlantingRef.current=savePlanting
 useEffect(()=>{
  const protect=(event:BeforeUnloadEvent)=>{if(plantingActive.current){event.preventDefault();event.returnValue=''}}
  window.addEventListener('beforeunload',protect)
  return()=>{window.removeEventListener('beforeunload',protect);if(plantTimer.current)clearTimeout(plantTimer.current);if(plantQueue.current.length)void savePlantingRef.current()}
 // The queue uses refs so an unmount can finish saving without updating the old page.
 },[])
 function choosePlot(index:number){
  if(!garden||(inFlight.current&&!plantingActive.current))return
  setError('')
  const plant=garden.plots[index]
  if(tool==='plant'){if(plant)setInspectPlot(index);else if(selectedFlower&&(garden.seeds[selectedFlower.id]??0)>0)void sow(index,selectedFlower.id);else setPlantPlot(index);return}
  if(!plant){setMessage('Chọn ô có cây để '+(tool==='water'?'tưới nước.':tool==='fertilize'?'bón phân.':'thu hoạch.'));return}
  const flower=catalog.flowers.find(item=>item.id===plant.flower),ready=flower&&plant.growth>=flower.growth
  if(tool==='harvest'&&!ready){setMessage('Cây chưa sẵn sàng thu hoạch. Hãy tưới nước hoặc chờ cây lớn nhé.');return}
  if(tool!=='harvest'&&ready){setMessage('Cây đã sẵn sàng! Chọn Thu hoạch để nhận DUA.');return}
  void act({type:tool,plot:index},tool==='water'?'Đã tưới nước · Giảm tối đa 15 phút chờ.':tool==='fertilize'?'Đã bón phân · Giảm tối đa 1 giờ chờ.':`Đã thu hoạch ${flower?.name??'hoa'} · +${flower?.coins??0} DUA!`)
 }
 return <><GameAreaHeader area="garden" onStudy={()=>onTravel('library')} resources={garden&&<>
  <GameResource kind="coins" value={garden.coins} action="Mở cửa hàng" onClick={()=>openShop()}/>
  <GameResource kind="water" value={garden.water} action="Cách nhận thêm" onClick={()=>setGuideOpen(true)}/>
  <GameResource kind="fertilizer" value={garden.fertilizer} action="Cách nhận thêm" onClick={()=>setGuideOpen(true)}/>
 </>}/><DailyGardenVisit/><div className="garden-explore-shell"> <header className="garden-play-hud">
  <section className="garden-player-hud" aria-label="Người chơi và khu vườn"><button className="garden-player-card" onClick={()=>setKeeperOpen('journal')} aria-label="Cấp độ và nhật ký khu vườn"><span className="garden-player-avatar"><UserAvatar image={image} name={name}/></span><span className="garden-player-summary"><span className="garden-player-identity"><strong>{name}</strong><b>Lv. {progress.level}</b></span><progress value={progress.current} max={progress.required} aria-label="Tiến độ lên cấp"/><small>{progress.current}/{progress.required} XP</small></span></button>{garden&&<button className="garden-hud-world" onClick={()=>{setError('');setWorldsOpen(true)}} aria-label={`Chọn khu vườn · ${currentWorld.name}`} aria-haspopup="dialog"><Sprout size={14}/><span>{currentWorld.name}</span><ChevronRight size={14}/></button>}</section>
  <nav className="garden-play-menu" aria-label="Tiện ích khu vườn">{garden?.welcomeGift==='pending'&&<button onClick={()=>{setError('');setWelcomeGiftMode('open')}} aria-label="Nhận quà chào mừng" title="Quà chào mừng chưa nhận"><Gift/></button>}<button onClick={()=>setInventoryOpen(true)} aria-label="Mở kho đồ"><Backpack/></button><button onClick={()=>openShop()} aria-label="Mở tiệm hạt và trang trí"><Store/></button><button onClick={()=>setGuideOpen(true)} aria-label="Mở hướng dẫn chơi"><HelpCircle/></button></nav>
 </header><div ref={viewport} className="garden-world-viewport" role="region" aria-label="Khu vườn. Bật Dạo vườn để di chuyển pet; chế độ chăm vườn giữ pet đứng yên và cho phép kéo xem vườn." tabIndex={0}><div className="garden-world-canvas"><main className={`garden-main garden-clean-world garden-chibi-world garden-reference-world${currentWorld.id!=='meadow'?' garden-'+currentWorld.id+'-world':''}`}>
 <div className="garden-world-backdrop" aria-hidden="true"/><GardenAmbient/><GardenCompanion paused={bulk!==null||shopOpen||storeOpen||rankingOpen||inventoryOpen||Boolean(keeperOpen)||guideOpen||worldsOpen||plantPlot!==null||inspectPlot!==null||petId!==null||welcomeGiftMode==='open'}/>
 {garden&&<GardenScenery decorations={garden.decorations}/>}
 {garden&&<GardenPond onOpenShop={()=>openShop('animals')} garden={garden} clock={clock} paused={bulk!==null||petId!==null||shopOpen||inventoryOpen||Boolean(keeperOpen)||guideOpen||worldsOpen} busy={busy} onInspect={id=>{setError('');setPetId(id)}}/>}
 {garden&&<button type="button" title="Mở cửa hàng" className="garden-shop-house" onClick={()=>openShop()} aria-label="Mở cửa hàng khu vườn"/>}



 {error&&plantPlot===null&&inspectPlot===null&&!shopOpen&&!petId&&<div className="garden-error" role="alert">{error} <button onClick={()=>void load()} disabled={busy}>Tải lại vườn</button></div>}

 {!garden?<p className="garden-v2-loading" role="status">{error?'Khu vườn đang chờ kết nối lại.':'Đang chuẩn bị khu vườn…'}</p>:<div className="garden-v2-content">

 <GardenSaleEffect reward={saleReward}/><GardenField harvestEffects={harvestEffects} garden={garden} busy={busy} allowPlanting={planting&&tool==='plant'} clock={clock} onPlant={choosePlot} onInspect={choosePlot} petOpen={petId!==null||worldsOpen} onInspectPet={id=>{setError('');setPetId(id)}} onExpand={()=>act({type:'expand'},'Đã mở thêm một ô đất.')}/>

 </div>}
 {garden&&<section ref={toolbox} className={`garden-toolbox is-collapsible ${toolsOpen?'is-open':''} ${toolsHint?'has-hint':''}`} aria-label="Thao tác làm vườn"><button ref={toolToggle} className="garden-tools-toggle" aria-label={`Dụng cụ · ${currentTool.label}`} aria-expanded={toolsOpen} aria-controls="garden-tools-panel" title={`Dụng cụ · ${currentTool.label}`} onClick={toggleTools}><span className="garden-tools-toggle-icon"><currentTool.Icon size={21}/>{toolsOpen?<ChevronRight size={12}/>:<ChevronLeft size={12}/>}</span><strong>Dụng cụ</strong><small>{currentTool.label}</small></button>{toolsHint&&!toolsOpen&&<div className="garden-tools-discover" role="status"><strong>Chăm vườn ở đây 🌱</strong><p>Mở Dụng cụ để gieo, tưới và thu hoạch.</p></div>}<div id="garden-tools-panel" className="garden-toolbox-panel" hidden={!toolsOpen}><div className="garden-tools-heading"><span className="garden-toolbox-title">DỤNG CỤ</span><button aria-label="Thu gọn dụng cụ" onClick={()=>{setToolsOpen(false);toolToggle.current?.focus({preventScroll:true})}}><X size={16}/></button></div>
 <div className="garden-play-dock" role="group" aria-label="Công cụ làm vườn">{([{id:'plant',label:'Gieo hạt',icon:Sprout},{id:'water',label:'Tưới nước',icon:Droplets},{id:'fertilize',label:'Bón phân',icon:Shovel},{id:'harvest',label:'Thu hoạch',icon:Hand}] as const).map(item=><button key={item.id} disabled={busy} aria-pressed={tool===item.id} onClick={()=>{setTool(item.id);setToolsOpen(false);setError('')}}><item.icon/><span>{item.label}</span>{item.id==='plant'&&<small>{Object.values(garden.seeds).reduce((sum,n)=>sum+n,0)} hạt</small>}</button>)}</div><p className="garden-tool-hint">{tool==='plant'?(selectedFlower?`Đang chọn ${selectedFlower.name} · Còn ${garden.seeds[selectedFlower.id]??0} hạt · Bấm ô trống để gieo`:'Chọn ô đất trống để chọn hạt và gieo'):tool==='water'?'1 nước: giảm tối đa 15 phút chờ':tool==='fertilize'?'1 phân: giảm tối đa 1 giờ chờ':'Chọn hoa đã nở để thu hoạch'}</p>
 {tool==='plant'&&selectedFlower&&<button className="garden-change-seed" disabled={busy} onClick={()=>{setSelectedSeed(null);setMessage('Bấm một ô đất trống để chọn loại hạt khác.')}}>Đổi loại hạt</button>}
 <div className="garden-bulk-actions"><button type="button" disabled={busy||!garden.plots.some(p=>!p)} onClick={()=>{setToolsOpen(false);setError('');setBulk('plant-all')}}><Sprout size={17}/><span>Gieo tất cả</span></button><button type="button" aria-label="Thu hoạch tất cả" disabled={busy||!ripePlants.length} onClick={()=>{setToolsOpen(false);setError('');setBulk('harvest-all')}}><Hand size={17}/><span>Thu hoạch tất cả</span><small>{ripePlants.length} cây chín</small></button></div><p className="garden-bulk-fee-note">Tất cả · Phí 5%</p></div></section>}
 {garden&&<GardenKeeperButton paused={bulk!==null||shopOpen||storeOpen||rankingOpen||inventoryOpen||Boolean(keeperOpen)||guideOpen||worldsOpen||plantPlot!==null||inspectPlot!==null||petId!==null} garden={garden} onClick={()=>setKeeperOpen('missions')} pending={garden.missions?.filter(item=>!item.done).length??0}/>}
 {selectedPet&&<GardenPetDialog clock={clock} pet={selectedPet} busy={busy} error={error} onClose={()=>{if(!inFlight.current){setPetId(null);setError('')}}} onSell={()=>{const species=catalog.animals.find(a=>a.id===selectedPet.species)!;void(async()=>{if(await act({type:'sell-animal',pet:selectedPet.id},`Đã bán ${species.name} · +${species.sellCoins} DUA.`))setPetId(null)})()}}/>}
 {garden&&bulk&&<GardenBulkDialog type={bulk} garden={garden} clock={clock} busy={busy} error={error} onClose={()=>{if(!inFlight.current){setBulk(null);setError('')}}} onConfirm={async body=>{const done=await act(body,bulk==='plant-all'?'Đã gieo hạt vào các ô trống · Đã trừ phí 5%.':'Đã thu hoạch tất cả cây chín.');if(done)setBulk(null);return done}}/>}
 {garden&&worldsOpen&&<GardenPanel title="Những khu vườn của bạn" onClose={()=>{if(!inFlight.current)setWorldsOpen(false)}}>{error&&<p role="alert">{error}</p>}<GardenWorldSelector garden={garden} busy={busy} onSelect={(id,buy)=>{void(async()=>{if(await act({type:buy?'buy-garden':'switch-garden',garden:id},buy?'Đã mở khu vườn mới!':'Đã chuyển khu vườn.'))setWorldsOpen(false)})()}}/></GardenPanel>}
 {garden&&inventoryOpen&&<GardenPanel title="Kho đồ của bạn" onClose={()=>setInventoryOpen(false)}><GardenInventory garden={garden} clock={clock}/></GardenPanel>}
 {garden&&shopOpen&&<GardenPanel title="Tiệm hạt & đồ xinh" onClose={()=>{if(!inFlight.current){setShopOpen(false);setError('')}}}><GardenShop garden={garden} busy={busy} error={error} initialTab={shopTab} clock={clock} onAction={act}/></GardenPanel>}
 {guideOpen&&<GardenPanel title="Cách chơi DUA Garden" onClose={()=>setGuideOpen(false)}> <section className="garden-guide"><span className="garden-eyebrow">HỌC TẬP NUÔI DƯỠNG KHU VƯỜN</span><h2>Mỗi nỗ lực, một món quà</h2><div>{[{icon:Droplets,title:'Xong một bài học',detail:'+2 nước tưới cho mầm xanh'},{icon:Leaf,title:'Đúng bài thực hành',detail:'+1 phân bón, cây lớn nhanh hơn'},{icon:Sprout,title:'Ghé học mỗi ngày',detail:'+1 hạt cúc mỗi ngày điểm danh'},{icon:Flower2,title:'Hoàn thành một lớp',detail:'Mở khóa lan ánh trăng và +1 hạt'},{icon:Sparkles,title:'Streak 3 · 7 · 14 · 30 ngày',detail:'Nước, chậu gốm, hạt hồng và đèn sao'},{icon:Coins,title:'Thu hoạch hoa nở',detail:'Đổi Coins lấy hạt, đất, đồ trang trí và động vật'}].map(item=><article key={item.title}><item.icon size={19}/><div><h3>{item.title}</h3><p>{item.detail}</p></div></article>)}</div><p className="garden-reward-note">Mỗi nước giảm tối đa 15 phút chờ; mỗi phân giảm tối đa 1 giờ chờ. Nước và phân nhận một lần cho mỗi bài; hoa hiếm một lần cho mỗi lớp; mỗi mốc streak nhận một lần. Giờ học chỉ tính trên trang bài học đang mở, có tương tác; tạm dừng khi rời tab hoặc không thao tác 90 giây. Bài học đã hoàn thành trước đây cũng được tính. DUA Coins chỉ dùng trong khu vườn.</p></section></GardenPanel>}

 {garden&&keeperOpen&&<GardenKeeperDialog garden={garden} initialTab={keeperOpen} onClose={()=>setKeeperOpen(null)}/>}
 {garden&&inspectPlot!==null&&garden.plots[inspectPlot]&&<GardenPlotPanel garden={garden} plot={inspectPlot} clock={clock} busy={busy} error={error} onAction={act} onClose={()=>{if(!inFlight.current){setInspectPlot(null);setError('')}}}/>}
 {garden&&plantPlot!==null&&<GardenSeedDialog onBuy={flower=>{void sow(plantPlot,flower,true)}} plot={plantPlot} garden={garden} busy={busy} error={error} onClose={()=>{if(!inFlight.current){setPlantPlot(null);setError('')}}} onShop={()=>{setPlantPlot(null);openShop()}} onPlant={flower=>{void sow(plantPlot,flower)}}/>}
 </main></div></div>{garden&&<GardenTravelDock disabled={busy} pending={garden.missions?.filter(item=>!item.done).length??0} onTravel={onTravel} onMaps={()=>{setError('');setWorldsOpen(true)}} onMissions={()=>setKeeperOpen('missions')} onShop={()=>setStoreOpen(true)} onRanking={()=>setRankingOpen(true)}/>}</div>
 {rankingOpen&&<RankingPopup route={route} onClose={()=>setRankingOpen(false)}/>}
 {storeOpen&&<ShopPopup route={route} onClose={()=>setStoreOpen(false)}/>}
 {garden?.welcomeGift==='pending'&&welcomeGiftMode==='open'&&<GardenWelcomeGift busy={busy} error={error} full={giftFull} onClose={()=>{if(!inFlight.current){setWelcomeGiftMode('closed');setError('')}}} onChoose={animal=>{void act({type:'claim-welcome-gift',animal},welcomeGiftMessages[animal])}}/>}
 {message&&<p className="garden-v2-message" role="status"><Check size={16}/>{message}</p>}
 </>
}
