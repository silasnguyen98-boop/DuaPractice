import {useEffect,useState} from 'react'
import GardenPanel from './GardenPanel'
import GardenKeeperDialog from './GardenKeeper'
import type {GardenState} from './gardenModel'
export default function FarmMissionsPopup({onClose}:{onClose:()=>void}){
 const [garden,setGarden]=useState<GardenState|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0)
 useEffect(()=>{const stop=new AbortController();setError('');fetch('/api/learning/garden',{cache:'no-store',signal:stop.signal}).then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error??'Chưa tải được nhiệm vụ.');if(!stop.signal.aborted){setGarden(data.garden);window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))}}).catch(e=>{if(!stop.signal.aborted)setError(e.message)});return()=>stop.abort()},[retry])
 return garden?<GardenKeeperDialog garden={garden} onClose={onClose}/>:<GardenPanel title="Nhiệm vụ nông trại" onClose={onClose}>{error?<p role="alert">{error} <button onClick={()=>setRetry(n=>n+1)}>Thử lại</button></p>:<p role="status">Đang mở sổ nhiệm vụ…</p>}</GardenPanel>
}
