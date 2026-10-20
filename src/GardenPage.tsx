import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowUpRight,Check,Coins,Droplets,Flower2,Leaf,Plus,Shovel,Sparkles,Sprout,Store,HelpCircle} from 'lucide-react'
import AppNavigation from './AppNavigation'
import {useAuth} from './authState'
import type useLearningRoute from './useLearningRoute'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import GardenFlower from './GardenFlower'
import GardenScenery from './GardenScenery'
import GardenSeedDialog from './GardenSeedDialog'
import GardenKeeperDialog from './GardenKeeper'
import GardenPanel from './GardenPanel'
import GardenShop from './GardenShop'
import GardenDock from './GardenDock'
import GardenInventory from './GardenInventory'
import './GardenPage.css'
import './GardenGame.css'
import './GardenFullscreen.css'
import './GardenFarmArt.css'
export default function GardenPage({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user,loading,requestLogin}=useAuth()
 return <div className="app-shell general-shell garden-shell"><AppNavigation section="garden" trail="Khu vườn của tôi" language={route.language} onLanguage={route.setLanguage} onSection={route.setSection}/>{loading?<main className="garden-main"><p role="status">Đang mở khu vườn…</p></main>:user?<GardenSession key={user.id} name={user.name}/>:<main className="garden-main garden-guest"><Sprout size={52}/><h1>Một khu vườn của riêng bạn</h1><p>Học thêm một chút, vườn thêm một bông hoa.</p><button onClick={()=>requestLogin()}>Đăng nhập để bắt đầu</button></main>}</div>
}
function GardenSession({name}:{name:string}){
 const [garden,setGarden]=useState<GardenState|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[plantPlot,setPlantPlot]=useState<number|null>(null)
 const [keeperOpen,setKeeperOpen]=useState<'missions'|'journal'|null>(null),[shopOpen,setShopOpen]=useState(false),[guideOpen,setGuideOpen]=useState(false),[inventoryOpen,setInventoryOpen]=useState(false)
 const inFlight=useRef(false),alive=useRef(true)
 const [clock,setClock]=useState(Date.now)
 const [effect,setEffect]=useState<{plot:number;type:string;key:number}|null>(null)
 const load=useCallback(async()=>{
  try{
   const response=await fetch('/api/learning/garden',{cache:'no-store'})
   if(!response.ok)throw new Error('Chưa tải được khu vườn. Bạn thử lại nhé.')
   const data=await response.json()
   if(alive.current){setGarden(current=>!current||data.garden.version>=current.version?data.garden:current);setError('');window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))}
  }catch(failure){if(alive.current)setError(failure instanceof Error?failure.message:'Chưa kết nối được máy chủ.')}
 },[])
 useEffect(()=>{alive.current=true;void Promise.resolve().then(load);const refresh=()=>{if(!inFlight.current)void load()};window.addEventListener('focus',refresh);window.addEventListener('datalab-progress-saved',refresh);const timer=setInterval(()=>{setClock(Date.now());if(document.visibilityState==='visible'&&!inFlight.current)void load()},15000);return()=>{alive.current=false;clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('datalab-progress-saved',refresh)}},[load])
 async function act(body:Record<string,unknown>,success:string){
  if(inFlight.current||!garden)return false
  inFlight.current=true;setBusy(true);setError('');setMessage('')
  try{
   const response=await fetch('/api/learning/garden',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,version:garden.version})})
   const data=await response.json()
   if(!response.ok)throw new Error(data.error??'Chưa lưu được thao tác.')
   if(alive.current){setGarden(current=>!current||data.garden.version>=current.version?data.garden:current);setMessage(success);if(typeof body.plot==='number')setEffect(current=>({plot:Number(body.plot),type:String(body.type),key:(current?.key??0)+1}));window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))}
   return true
  }catch(failure){await load();if(alive.current)setError(failure instanceof Error?failure.message:'Kết nối gián đoạn. Tải lại vườn trước khi thử tiếp.');return false}
  finally{inFlight.current=false;if(alive.current)setBusy(false)}
 }
 return <main className="garden-main garden-immersive garden-farm-art"><a className="garden-back" href="/profile"><ArrowLeft size={14}/>Hồ sơ của tôi</a><header className="garden-heading"><div><p className="garden-eyebrow">DUA GARDEN · GIEO TRI THỨC, GẶT NIỀM VUI</p><h1>Khu vườn của {name}</h1><p>Mỗi ngày học một chút, để những điều tốt đẹp lớn lên.</p></div><a href="/my-learning">Học để nuôi vườn <ArrowUpRight size={16}/></a><div className="garden-world-tools"><button aria-label="Mở tiệm hạt và trang trí" aria-haspopup="dialog" onClick={()=>{setError('');setShopOpen(true)}}><Store size={18}/><span>Tiệm hạt & đồ xinh</span></button><button aria-label="Mở hướng dẫn chơi" aria-haspopup="dialog" onClick={()=>setGuideOpen(true)}><HelpCircle size={18}/><span>Cách chơi</span></button></div></header>
 {error&&plantPlot===null&&!shopOpen&&<div className="garden-error" role="alert">{error} <button onClick={()=>void load()} disabled={busy}>Tải lại vườn</button></div>}
 {message&&<p className="garden-message" role="status"><Check size={16}/>{message}</p>}
 {!garden?<p role="status">{error?'Khu vườn đang chờ kết nối lại.':'Đang chuẩn bị khu vườn…'}</p>:<>
 <div className="garden-game-hud"><section className="garden-wallet" aria-label="Túi vật phẩm">{[{icon:Droplets,value:garden.water,label:'Nước tưới',color:'water'},{icon:Leaf,value:garden.fertilizer,label:'Phân bón',color:'fertilizer'},{icon:Sprout,value:Object.values(garden.seeds).reduce((a,b)=>a+b,0),label:'Hạt giống',color:'seeds'},{icon:Coins,value:garden.coins,label:'DUA Coins',color:'coins'}].map(item=><div className={`garden-resource ${item.color}`} key={item.label}><span><item.icon size={22}/></span><div><strong>{item.value}</strong><small>{item.label}</small></div><button className="garden-resource-more" aria-label={`Cách nhận ${item.label}`} onClick={()=>{if(item.color==='seeds'){setError('');setShopOpen(true)}else setGuideOpen(true)}}><Plus size={15}/></button></div>)}</section>
 <section className="garden-level" aria-label="Cấp độ khu vườn"><span className="garden-level-emblem garden-player-avatar">{name.slice(0,1).toUpperCase()}</span><div><span className="garden-eyebrow">NGƯỜI ƯƠM MẦM</span><h2>Cấp {garden.level??1}<small>{garden.xp??0} XP</small></h2><progress value={(garden.xp??0)%100} max={100} aria-label="Tiến độ lên cấp"/><p>Còn {100-(garden.xp??0)%100} XP đến cấp tiếp theo · Lên cấp nhận 2 nước và 1 hạt hướng dương.</p></div><span className="garden-study-summary"><strong>{Math.floor((garden.study?.seconds??0)/60)} phút</strong> học hôm nay{garden.study?.nextMinutes&&<small>Mốc quà tiếp theo: {garden.study.nextMinutes} phút</small>}</span></section>
 </div><div className="garden-farm-sign" aria-hidden="true"><span>DUA</span><strong>Garden</strong><Sprout size={28}/></div><button className="garden-learning-card" onClick={()=>setKeeperOpen('missions')} aria-label="Xem tiến độ học hôm nay"><span className="garden-learning-icon"><Sprout size={28}/></span><span><strong>Học hôm nay</strong><b>{Math.floor((garden.study?.seconds??0)/60)} phút</b><progress max={(garden.study?.nextMinutes??60)*60} value={Math.min(garden.study?.seconds??0,(garden.study?.nextMinutes??60)*60)} aria-label="Tiến độ học hôm nay"/><small>{garden.study?.nextMinutes?`Thêm ${Math.max(1,Math.ceil(garden.study.nextMinutes-(garden.study.seconds/60)))} phút để nhận quà`:'Ghé xem nhiệm vụ của bạn'}</small></span><ArrowUpRight size={17}/></button><div className="garden-layout"><div className="garden-left"><section className="garden-land"><div className="garden-land-heading"><div><span className="garden-eyebrow">KHU VƯỜN NHỎ CỦA BẠN</span><h2>Cùng chăm vườn nào!</h2></div><span><Flower2 size={15}/>{garden.harvested} hoa đã thu hoạch</span></div>
 <GardenScenery decorations={garden.decorations} onKeeper={()=>setKeeperOpen('missions')} pending={garden.missions?.filter(item=>!item.done).length??0}/>
 <div className="garden-plots">
 {garden.plots.map((plant,index)=>{const flower=catalog.flowers.find(f=>f.id===plant?.flower),bloom=Boolean(plant&&flower&&plant.growth>=flower.growth);return <article className={`garden-plot ${plant?'is-planted':''} ${bloom?'is-ready':''}`} key={index} aria-label={`Ô đất ${index+1}`}>{effect?.plot===index&&<span key={effect.key} className={`garden-action-effect action-${effect.type}`} aria-hidden="true">{effect.type==='water'?<Droplets size={30}/>:effect.type==='harvest'?<Coins size={30}/>:effect.type==='fertilize'?<Leaf size={30}/>:<Sprout size={30}/>}</span>}<span className="garden-plot-number">{String(index+1).padStart(2,'0')}</span>{plant&&flower?<><GardenFlower flower={flower.id} growth={plant.growth} max={flower.growth}/><h3>{flower.name}</h3><span className="garden-stage">{bloom?'Đã nở · sẵn sàng thu hoạch':plant.growth===0?'Hạt mầm đang chờ nước':plant.readyAt?`Nở sau ~${Math.max(1,Math.ceil((plant.readyAt-clock)/60000))} phút`:plant.growth/flower.growth<.5?'Mầm xanh nhỏ': 'Nụ hoa đang lớn'}</span><progress value={plant.growth} max={flower.growth} aria-label={`${flower.name}: ${plant.growth}/${flower.growth}`}/><small className="garden-growth">{plant.growth}/{flower.growth} điểm lớn lên</small><div className="garden-plot-actions">{bloom?<button className="garden-harvest" disabled={busy} onClick={()=>void act({type:'harvest',plot:index},`Thu hoạch ${flower.name} · +${flower.coins} DUA Coins!`)}><Shovel size={14}/>Thu hoạch +{flower.coins}</button>:<><button disabled={busy||garden.water<1} onClick={()=>void act({type:'water',plot:index},'Mát lành quá! Cây lớn thêm 1 điểm.')} aria-label={`Tưới nước ô ${index+1}`}><Droplets size={14}/>Tưới</button><button disabled={busy||garden.fertilizer<1} onClick={()=>void act({type:'fertilize',plot:index},'Cây được tiếp sức! Lớn thêm 2 điểm.')} aria-label={`Bón phân ô ${index+1}`}><Leaf size={14}/>Bón</button></>}</div></>:<><div className="garden-empty-soil"><Sprout size={35}/><span>Chờ một hạt mầm</span></div><h3>Ô đất trống</h3><span className="garden-stage">Gieo một điều tốt đẹp ở đây</span><button className="garden-plant" disabled={busy} onClick={()=>{setError('');setPlantPlot(index)}}><Plus size={15}/>Gieo hạt</button></>}</article>})}
 {garden.plots.length<12&&<button className="garden-expand" disabled={busy||garden.coins<30+(garden.plots.length-3)*10} onClick={()=>void act({type:'expand'},'Một góc vườn mới đã mở!')}><Plus size={28}/><strong>Mở thêm ô đất</strong><span>{30+(garden.plots.length-3)*10} DUA Coins</span><small>{garden.plots.length}/12 ô đã mở</small></button>}
 </div>
 <details className="garden-decoration-inventory" aria-label="Trang trí đang sở hữu"><summary><Sparkles size={14}/>{garden.decorations.length?`Đã trang trí · ${garden.decorations.length} vật phẩm`:'Góc vườn chờ một chút sắc màu'}</summary><div>{garden.decorations.length?garden.decorations.map(id=>{const item=catalog.decorations.find(d=>d.id===id);return item?<span key={id}>{item.name}</span>:null}):<p>Chọn món bạn thích ở tiệm. Đồ mua về sẽ được đặt vào cảnh vườn phía trên.</p>}</div></details>
 <div className="garden-plant-help"><Sprout size={16}/><p>Bấm <strong>Gieo hạt</strong> ở ô đất để chọn hạt trong túi.<small>Cây tự lớn khi bạn vắng mặt. Tưới và bón phân giúp hoa nở nhanh hơn.</small></p></div></section>
</div>
 </div>
 </>}
 {garden&&<GardenDock onInventory={()=>setInventoryOpen(true)} onShop={()=>{setError('');setShopOpen(true)}} onMissions={()=>setKeeperOpen('missions')} onJournal={()=>setKeeperOpen('journal')}/>}
 {garden&&inventoryOpen&&<GardenPanel title="Kho đồ của bạn" onClose={()=>setInventoryOpen(false)}><GardenInventory garden={garden}/></GardenPanel>}
 {garden&&shopOpen&&<GardenPanel title="Tiệm hạt & đồ xinh" onClose={()=>{if(!inFlight.current){setShopOpen(false);setError('')}}}><GardenShop garden={garden} busy={busy} error={error} onAction={act}/></GardenPanel>}
 {guideOpen&&<GardenPanel title="Cách chơi DUA Garden" onClose={()=>setGuideOpen(false)}> <section className="garden-guide"><span className="garden-eyebrow">HỌC TẬP NUÔI DƯỠNG KHU VƯỜN</span><h2>Mỗi nỗ lực, một món quà</h2><div>{[{icon:Droplets,title:'Xong một bài học',detail:'+2 nước tưới cho mầm xanh'},{icon:Leaf,title:'Đúng bài thực hành',detail:'+1 phân bón, cây lớn nhanh hơn'},{icon:Sprout,title:'Ghé học mỗi ngày',detail:'+1 hạt cúc mỗi ngày điểm danh'},{icon:Flower2,title:'Hoàn thành một lớp',detail:'Mở khóa lan ánh trăng và +1 hạt'},{icon:Sparkles,title:'Streak 3 · 7 · 14 · 30 ngày',detail:'Nước, chậu gốm, hạt hồng và đèn sao'},{icon:Coins,title:'Thu hoạch hoa nở',detail:'Đổi Coins lấy hạt, đất và đồ trang trí'}].map(item=><article key={item.title}><item.icon size={19}/><div><h3>{item.title}</h3><p>{item.detail}</p></div></article>)}</div><p className="garden-reward-note">Nước và phân nhận một lần cho mỗi bài; hoa hiếm một lần cho mỗi lớp; mỗi mốc streak nhận một lần. Giờ học chỉ tính trên trang bài học đang mở, có tương tác; tạm dừng khi rời tab hoặc không thao tác 90 giây. Bài học đã hoàn thành trước đây cũng được tính. DUA Coins chỉ dùng trong khu vườn.</p></section></GardenPanel>}
 {garden&&keeperOpen&&<GardenKeeperDialog garden={garden} initialTab={keeperOpen} onClose={()=>setKeeperOpen(null)}/>}
 {garden&&plantPlot!==null&&<GardenSeedDialog plot={plantPlot} garden={garden} busy={busy} error={error} onClose={()=>{if(!inFlight.current){setPlantPlot(null);setError('')}}} onShop={()=>{setPlantPlot(null);setError('');setShopOpen(true)}} onPlant={flower=>{void (async()=>{if(await act({type:'plant',plot:plantPlot,flower},'Đã gieo hạt. Chăm sóc để đón bông hoa đầu tiên nhé!'))setPlantPlot(null)})()}}/>}
 </main>
}
