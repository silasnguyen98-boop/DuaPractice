import {formatDua} from './duaCurrency.mjs'
import './ProfileBackground.css'
import {useEffect,useState} from 'react'
import {Coins,Sprout,Zap,BookOpen,ArrowLeft} from 'lucide-react'
import AppNavigation from './AppNavigation'
import UserAvatar from './UserAvatar'
import GardenField from './GardenField'
import GardenAmbient from './GardenAmbient'
import GardenScenery from './GardenScenery'
import GardenPanel from './GardenPanel'
import {useAuth} from './authState'
import type useLearningRoute from './useLearningRoute'
import type {GardenState} from './gardenModel'
import catalog from './gardenCatalog.json'
import './GardenPage.css'
import './GardenGame.css'
import './GardenFullscreen.css'
import './GardenClean.css'
import './GardenChibi.css'
import './GardenReference.css'
import './MemberProfile.css'
import './GardenWorlds.css'
type Profile={member:{id:string;name:string;image:string|null;avatarFrame?:string|null;profileBackground?:string|null;xp:number;level:number;completed:number;earned:number};garden:GardenState}
export default function MemberProfile({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user,loading,requestLogin}=useAuth()
 const [data,setData]=useState<Profile|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[detail,setDetail]=useState<{title:string;text:string}|null>(null)
 useEffect(()=>{
  if(!user)return
  const controller=new AbortController();setError('');setData(null)
  fetch(`/api/members/${encodeURIComponent(route.memberId??'')}`,{signal:controller.signal,cache:'no-store'}).then(async r=>{const value=await r.json();if(!r.ok)throw Error(value.error??'Chưa tải được hồ sơ.');return value as Profile}).then(value=>{if(!controller.signal.aborted)setData(value)}).catch(e=>{if(!controller.signal.aborted)setError(e.message)})
  return()=>controller.abort()
 },[user?.id,route.memberId,retry])
 return <div className="app-shell general-shell member-shell" data-profile-background={data?.member.profileBackground??undefined}><AppNavigation section="leaderboard" trail="Hồ sơ người học" language={route.language} onLanguage={route.setLanguage} onSection={route.setSection}/><main className="member-main"><a className="member-back" href="/leaderboard"><ArrowLeft size={16}/>Bảng xếp hạng</a>{loading?<p role="status">Đang kiểm tra đăng nhập…</p>:!user?<section className="member-card"><h1>Ghé thăm bạn học</h1><p>Đăng nhập để xem hồ sơ và khu vườn tri thức.</p><button onClick={()=>requestLogin()}>Đăng nhập</button></section>:error?<section className="member-card" role="alert"><p>{error}</p><button onClick={()=>setRetry(v=>v+1)}>Thử lại</button></section>:!data?<p role="status">Đang mở hồ sơ…</p>:<><header data-profile-background={data.member.profileBackground??undefined} className="member-card member-identity"><UserAvatar frame={data.member.avatarFrame} image={data.member.image} name={data.member.name}/><div><p className="member-eyebrow">BẠN HỌC DUA EDU</p><h1>{data.member.name}</h1><a href="#member-garden"><Sprout size={17}/>Ghé khu vườn tri thức</a></div></header><section className="member-stats" aria-label="Thành tích học tập">{[{icon:Zap,label:`Level ${data.member.level}`,value:`${data.member.xp.toLocaleString('vi-VN')} XP`},{icon:BookOpen,label:'Bài đã hoàn thành',value:data.member.completed.toLocaleString('vi-VN')},{icon:Coins,label:'DUA đã kiếm được',value:formatDua(data.member.earned)}].map(stat=><article key={stat.label}><stat.icon size={22}/><span>{stat.label}</span><strong>{stat.value}</strong></article>)}</section><section id="member-garden" className="member-garden" aria-labelledby="member-garden-title"><h2 id="member-garden-title"><Sprout/>Khu vườn tri thức của {data.member.name}</h2><p>Ghé ngắm cây, hoa và những người bạn nhỏ trong vườn. Vuốt ngang để khám phá toàn bộ khu vườn.</p><div className="garden-world-viewport"><div className="garden-world-canvas"><div className={`garden-main garden-clean-world garden-chibi-world garden-reference-world member-garden-world${data.garden.activeGarden&&data.garden.activeGarden!=='meadow'?' garden-'+data.garden.activeGarden+'-world':''}`}><div className="garden-world-backdrop" aria-hidden="true"/><GardenAmbient/><GardenScenery decorations={data.garden.decorations}/><div className="garden-v2-content"><GardenField readOnly garden={data.garden} busy={false} clock={Date.now()} petOpen={detail!==null} onPlant={()=>{}} onExpand={async()=>false} onInspect={index=>{const plant=data.garden.plots[index],flower=catalog.flowers.find(f=>f.id===plant?.flower);if(plant&&flower)setDetail({title:flower.name,text:plant.growth>=flower.growth?'Cây đã trưởng thành và sẵn sàng thu hoạch.':'Cây đang lớn trong khu vườn tri thức.'})}} onInspectPet={id=>{const pet=data.garden.pets?.find(p=>p.id===id),species=catalog.animals.find(a=>a.id===pet?.species);if(species)setDetail({title:species.name,text:'Một người bạn nhỏ trong khu vườn tri thức.'})}}/></div></div></div></div></section></>}{detail&&<GardenPanel title={detail.title} onClose={()=>setDetail(null)}><p>{detail.text}</p></GardenPanel>}</main></div>
}
