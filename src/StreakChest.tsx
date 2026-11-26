import {useEffect,useId,useRef,useState} from 'react'
import {Coins,LockKeyhole,Sparkles,X} from 'lucide-react'
import CompanionArt from './CompanionArt'
import catalog from './blindBoxCatalog.json'
import {formatDua} from './duaCurrency.mjs'

const endpoint='/api/learning/streak-chest'
type Chest = {
  streak:number; startDay:string|null; milestone:number; ready:boolean; min:number; max:number
  boxes:{id:string;milestone:number}[]
}
type Reward = {id:string;coins?:number;species?:string}
type Action = {action:'claim';startDay:string;milestone:number}|{action:'open';id:string}

function ChestArt({open=false}:{open?:boolean}) {
  return <span className={`streak-treasure${open?' is-open':''}`} aria-hidden="true">
    <span className="streak-treasure-light"/>
    <span className="streak-treasure-base"/>
    <span className="streak-treasure-lid"/>
    <span className="streak-treasure-lock"/>
  </span>
}

export default function StreakChest({readOnly=false}:{readOnly?:boolean}={}) {
  const [chest,setChest]=useState<Chest>()
  const [reward,setReward]=useState<Reward>()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [retry,setRetry]=useState(0)
  const request=useRef(0)
  const acting=useRef(false)
  const popup=useRef<HTMLDialogElement>(null)
  const popupTitle=useId()
  useEffect(()=>{if(reward)popup.current?.showModal()},[reward])
  useEffect(()=>{
    const controller=new AbortController()
    const load=()=>{
      if(acting.current)return
      const sequence=++request.current
      void fetch(endpoint,{cache:'no-store',signal:controller.signal}).then(async response=>{
        if(!response.ok)throw Error('Chưa tải được rương chuyên cần.')
        const data=await response.json()
        if(!controller.signal.aborted&&sequence===request.current){setChest(data);setError('')}
      }).catch(()=>{if(!controller.signal.aborted&&sequence===request.current)setError('Chưa tải được rương chuyên cần.')})
    }
    load()
    window.addEventListener('focus',load)
    return()=>{controller.abort();window.removeEventListener('focus',load)}
  },[retry])
  async function act(action:Action){
    if(readOnly||acting.current)return
    acting.current=true;request.current++
    setBusy(true);setError('')
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(action)})
      const data:Chest&{reward?:Reward;error?:string}=await response.json()
      if(!response.ok)throw Error(data.error??'Chưa mở được phần thưởng.')
      setChest(data);setReward(data.reward)
      if(data.reward?.coins!=null)window.dispatchEvent(new Event('datalab-garden-changed'))
      if(data.reward?.species)window.dispatchEvent(new Event('datalab-shop-changed'))
    }catch(e){setError(e instanceof Error?e.message:'Chưa mở được phần thưởng.')}
    finally{acting.current=false;setBusy(false)}
  }
  const card=reward?.species?catalog.find(item=>item.id===reward.species):null
  const progress=chest?Math.min(chest.streak,chest.milestone):0
  const segment=chest?Math.max(0,progress-chest.milestone+7):0
  return <section className="streak-chest" aria-label="Rương chuyên cần">
    <div className="streak-chest-track">
      <div className="streak-chest-mascot" aria-hidden="true"><CompanionArt species="data-streak" animated={false}/></div>
      <div className="streak-chest-meter">
        <div className="streak-chest-title">
          <h3>Rương chuyên cần</h3>
          {chest&&<strong>{progress}/{chest.milestone} ngày</strong>}
        </div>
        <div className="streak-chest-progress">
          <div className="streak-chest-bar" role="progressbar" aria-label="Tiến độ 7 ngày của mốc hiện tại"
            aria-valuemin={0} aria-valuemax={7} aria-valuenow={segment}>
            <span className="streak-chest-fill" style={{width:`${segment/7*100}%`}}/>
            <span className="streak-chest-point" style={{left:`${segment/7*100}%`}} aria-hidden="true"><span/></span>
          </div>
        </div>
      </div>
      <button type="button" className="streak-chest-trigger" data-ready={!readOnly&&Boolean(chest?.ready)} disabled={readOnly||!chest?.ready||busy} onClick={()=>{
        if(chest?.startDay)void act({action:'claim',startDay:chest.startDay,milestone:chest.milestone})
      }}>
        <ChestArt/>
        <span>{(readOnly||!chest?.ready)&&<LockKeyhole size={11} aria-hidden="true"/>}{readOnly?'Chỉ xem':'Mở rương'}</span>
      </button>
    </div>
    {error&&<p className="streak-chest-message" role="alert">{error} <button type="button" onClick={()=>setRetry(value=>value+1)}>Tải lại</button></p>}
    <dialog ref={popup} className="streak-reward-popup" aria-labelledby={popupTitle}
      onClick={event=>{if(event.target===event.currentTarget)popup.current?.close()}}>
      <div className="streak-reward-content">
        <button type="button" className="streak-reward-close" aria-label="Đóng" onClick={()=>popup.current?.close()}><X size={18}/></button>
        <ChestArt open/>
        <h2 id={popupTitle}>Phần thưởng của bạn</h2>
        <div className="streak-reward-items">
          {reward?.coins!=null&&<div className="streak-reward-coins">
            <Coins size={44} aria-hidden="true"/>
            <strong>{formatDua(reward.coins)} DUA</strong>
          </div>}
          {reward?.coins!=null&&card&&<span className="streak-reward-plus" aria-hidden="true">+</span>}
          {card&&<div className="streak-reward-card">
            <CompanionArt species={card.id} animated={false}/>
            <strong>{card.name}</strong>
          </div>}
        </div>
        {card&&<small>Đã thêm thẻ vào bộ sưu tập Cung Hoàng Đạo</small>}
        <button type="button" className="streak-reward-done" onClick={()=>popup.current?.close()}>Tiếp tục</button>
      </div>
    </dialog>
    {!!chest?.boxes.length&&<div className="streak-chest-boxes">
      <span><Sparkles size={16} aria-hidden="true"/>{chest.boxes.length} túi mù Cung Hoàng Đạo</span>
      <button type="button" disabled={readOnly||busy} onClick={()=>void act({action:'open',id:chest.boxes[0].id})}>Mở túi mù</button>
    </div>}
  </section>
}
