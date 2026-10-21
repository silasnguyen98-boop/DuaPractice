import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Backpack,Check,Coins,Droplets,Flower2,Leaf,PawPrint,Sparkles,Sprout,Store,HelpCircle} from 'lucide-react'
import AppNavigation from './AppNavigation'
import {useAuth} from './authState'
import type useLearningRoute from './useLearningRoute'
import type {GardenState} from './gardenModel'
import GardenField from './GardenField'
import GardenPlotPanel from './GardenPlotPanel'
import GardenAnimals from './GardenAnimals'
import GardenSeedDialog from './GardenSeedDialog'
import GardenKeeperDialog from './GardenKeeper'
import GardenPanel from './GardenPanel'
import GardenShop,{type GardenShopTab} from './GardenShop'
import GardenInventory from './GardenInventory'
import './GardenPage.css'
import './GardenGame.css'
import './GardenFullscreen.css'
import './GardenClean.css'
export default function GardenPage({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user,loading,requestLogin}=useAuth()
 return <div className="app-shell general-shell garden-shell"><AppNavigation section="garden" trail="Khu vườn của tôi" language={route.language} onLanguage={route.setLanguage} onSection={route.setSection}/>{loading?<main className="garden-main"><p role="status">Đang mở khu vườn…</p></main>:user?<GardenSession key={user.id} name={user.name}/>:<main className="garden-main garden-guest"><Sprout size={52}/><h1>Một khu vườn của riêng bạn</h1><p>Học thêm một chút, vườn thêm một bông hoa.</p><button onClick={()=>requestLogin()}>Đăng nhập để bắt đầu</button></main>}</div>
}
function GardenSession({name}:{name:string}){
 const [garden,setGarden]=useState<GardenState|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[plantPlot,setPlantPlot]=useState<number|null>(null)
 const [keeperOpen,setKeeperOpen]=useState<'missions'|'journal'|null>(null),[shopOpen,setShopOpen]=useState(false),[guideOpen,setGuideOpen]=useState(false),[inventoryOpen,setInventoryOpen]=useState(false)
 const [view,setView]=useState<'flowers'|'animals'>('flowers'),[inspectPlot,setInspectPlot]=useState<number|null>(null),[shopTab,setShopTab]=useState<GardenShopTab>('seeds'),[fieldArea,setFieldArea]=useState(0)
 const openShop=(tab:GardenShopTab='seeds')=>{setError('');setShopTab(tab);setShopOpen(true)}
 const inFlight=useRef(false),alive=useRef(true)
 const [clock,setClock]=useState(Date.now)
 useEffect(()=>{if(!message)return;const timer=setTimeout(()=>setMessage(''),4000);return()=>clearTimeout(timer)},[message])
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
   if(alive.current){setGarden(current=>!current||data.garden.version>=current.version?data.garden:current);setMessage(success);window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))}
   return true
  }catch(failure){await load();if(alive.current)setError(failure instanceof Error?failure.message:'Kết nối gián đoạn. Tải lại vườn trước khi thử tiếp.');return false}
  finally{inFlight.current=false;if(alive.current)setBusy(false)}
 }
 return <main className="garden-main garden-clean-world"><header className="garden-v2-heading"><div><span>DUA GARDEN</span><h1>Khu vườn của {name}</h1><p>Học một chút, chăm một mầm xanh.</p></div><div className="garden-v2-tools"><button onClick={()=>setInventoryOpen(true)} aria-label="Mở kho đồ"><Backpack size={18}/><span>Kho đồ</span></button><button onClick={()=>openShop()} aria-label="Mở tiệm hạt và trang trí"><Store size={18}/><span>Cửa hàng</span></button><button onClick={()=>setGuideOpen(true)} aria-label="Mở hướng dẫn chơi"><HelpCircle size={18}/><span>Cách chơi</span></button></div></header>
 {error&&plantPlot===null&&inspectPlot===null&&!shopOpen&&<div className="garden-error" role="alert">{error} <button onClick={()=>void load()} disabled={busy}>Tải lại vườn</button></div>}
 {message&&<p className="garden-v2-message" role="status"><Check size={16}/>{message}</p>}
 {!garden?<p className="garden-v2-loading" role="status">{error?'Khu vườn đang chờ kết nối lại.':'Đang chuẩn bị khu vườn…'}</p>:<div className="garden-v2-content">
 <section className="garden-balance-strip" aria-label="Túi vật phẩm">{[{icon:Droplets,value:garden.water,label:'Nước tưới',color:'water'},{icon:Leaf,value:garden.fertilizer,label:'Phân bón',color:'fertilizer'},{icon:Sprout,value:Object.values(garden.seeds).reduce((a,b)=>a+b,0),label:'Hạt giống',color:'seeds'},{icon:Coins,value:garden.coins,label:'DUA Coins',color:'coins'}].map(item=><div className={item.color} key={item.label}><item.icon size={21}/><div><strong>{item.value.toLocaleString('vi-VN')}</strong><small>{item.label}</small></div></div>)}</section>
 <div className="garden-v2-summary"><section className="garden-v2-level" aria-label="Cấp độ khu vườn"><strong>Cấp {garden.level??1}</strong><progress value={(garden.xp??0)%100} max={100} aria-label="Tiến độ lên cấp"/><small>{garden.xp??0} XP</small></section><button onClick={()=>setKeeperOpen('missions')} aria-label="Xem tiến độ học hôm nay">Hôm nay đã học {Math.floor((garden.study?.seconds??0)/60)} phút <ArrowUpRight size={13}/></button></div>
 <div className="garden-zone-tabs" role="group" aria-label="Khu vực nông trại"><button aria-pressed={view==='flowers'} onClick={()=>setView('flowers')}><Flower2 size={18}/>Vườn hoa</button><button aria-pressed={view==='animals'} onClick={()=>setView('animals')}><PawPrint size={18}/>Khu động vật<small>{Object.values(garden.animals??{}).reduce((sum,n)=>sum+n,0)}</small></button></div>
 {view==='flowers'?<GardenField area={fieldArea} onArea={setFieldArea} garden={garden} busy={busy} clock={clock} onPlant={index=>{setError('');setPlantPlot(index)}} onInspect={index=>{setError('');setInspectPlot(index)}} onKeeper={()=>setKeeperOpen('missions')} onExpand={()=>act({type:'expand'},'Đã mở thêm một ô đất.')}/>:<GardenAnimals garden={garden} onShop={()=>openShop('animals')}/>}
 </div>}
 {garden&&inventoryOpen&&<GardenPanel title="Kho đồ của bạn" onClose={()=>setInventoryOpen(false)}><GardenInventory garden={garden}/></GardenPanel>}
 {garden&&shopOpen&&<GardenPanel title="Tiệm hạt & đồ xinh" onClose={()=>{if(!inFlight.current){setShopOpen(false);setError('')}}}><GardenShop garden={garden} busy={busy} error={error} initialTab={shopTab} onAction={act}/></GardenPanel>}
 {guideOpen&&<GardenPanel title="Cách chơi DUA Garden" onClose={()=>setGuideOpen(false)}> <section className="garden-guide"><span className="garden-eyebrow">HỌC TẬP NUÔI DƯỠNG KHU VƯỜN</span><h2>Mỗi nỗ lực, một món quà</h2><div>{[{icon:Droplets,title:'Xong một bài học',detail:'+2 nước tưới cho mầm xanh'},{icon:Leaf,title:'Đúng bài thực hành',detail:'+1 phân bón, cây lớn nhanh hơn'},{icon:Sprout,title:'Ghé học mỗi ngày',detail:'+1 hạt cúc mỗi ngày điểm danh'},{icon:Flower2,title:'Hoàn thành một lớp',detail:'Mở khóa lan ánh trăng và +1 hạt'},{icon:Sparkles,title:'Streak 3 · 7 · 14 · 30 ngày',detail:'Nước, chậu gốm, hạt hồng và đèn sao'},{icon:Coins,title:'Thu hoạch hoa nở',detail:'Đổi Coins lấy hạt, đất và đồ trang trí'}].map(item=><article key={item.title}><item.icon size={19}/><div><h3>{item.title}</h3><p>{item.detail}</p></div></article>)}</div><p className="garden-reward-note">Nước và phân nhận một lần cho mỗi bài; hoa hiếm một lần cho mỗi lớp; mỗi mốc streak nhận một lần. Giờ học chỉ tính trên trang bài học đang mở, có tương tác; tạm dừng khi rời tab hoặc không thao tác 90 giây. Bài học đã hoàn thành trước đây cũng được tính. DUA Coins chỉ dùng trong khu vườn.</p></section></GardenPanel>}

 {garden&&keeperOpen&&<GardenKeeperDialog garden={garden} initialTab={keeperOpen} onClose={()=>setKeeperOpen(null)}/>}
 {garden&&inspectPlot!==null&&garden.plots[inspectPlot]&&<GardenPlotPanel garden={garden} plot={inspectPlot} clock={clock} busy={busy} error={error} onAction={act} onClose={()=>{if(!inFlight.current){setInspectPlot(null);setError('')}}}/>}
 {garden&&plantPlot!==null&&<GardenSeedDialog plot={plantPlot} garden={garden} busy={busy} error={error} onClose={()=>{if(!inFlight.current){setPlantPlot(null);setError('')}}} onShop={()=>{setPlantPlot(null);openShop()}} onPlant={flower=>{void (async()=>{if(await act({type:'plant',plot:plantPlot,flower},'Đã gieo hạt vào đất.'))setPlantPlot(null)})()}}/>}
 </main>
}
