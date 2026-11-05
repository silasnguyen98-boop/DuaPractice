import {useEffect,useRef,useState} from 'react'
import {BellRing,Check,SlidersHorizontal,Bell} from 'lucide-react'
import './PushNotificationSettings.css'

const isAppleMobile=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||(navigator as Navigator & {standalone?:boolean}).standalone===true
const supported=()=>window.isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
function waitFor<T>(work:Promise<T>,ms:number,message:string):Promise<T> {
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error(message)),ms)
    work.then(value=>{clearTimeout(timer);resolve(value)},reason=>{clearTimeout(timer);reject(reason)})
  })
}
function PermissionHelp({onReady,busy}:{onReady:()=>void;busy:boolean}) {
  const [step,setStep]=useState(0)
  const mobile=isAppleMobile(),safari=/Safari\//.test(navigator.userAgent)&&!/Chrome|Chromium|Edg|CriOS/.test(navigator.userAgent)
  const steps=mobile?[
    ['Mở Cài đặt trên iPhone', 'Chọn Thông báo, rồi tìm DuaEdu.'],
    ['Bật “Cho phép thông báo”', 'Gạt công tắc sang màu xanh.'],
    ['Quay lại đây', 'Bấm “Tôi đã cho phép” bên dưới.'],
  ]:safari?[
    ['Mở cài đặt Safari', 'Chọn Trang web → Thông báo.'],
    ['Cho phép DuaEdu', 'Tìm duaedu.net và chọn Cho phép.'],
    ['Quay lại đây', 'Bấm “Tôi đã cho phép” bên dưới.'],
  ]:[
    ['Bấm biểu tượng cạnh địa chỉ web', 'Biểu tượng nằm bên trái chữ duaedu.net, ở đầu màn hình.'],
    ['Cho phép nhận thông báo', 'Chọn Cài đặt trang web → Thông báo → Cho phép.'],
    ['Quay lại đây', 'Bấm “Tôi đã cho phép” bên dưới.'],
  ]
  return <div className="push-permission-guide" role="note">
    <div className="push-guide-progress"><span>Bước {step+1} / 3</span><span>{[0,1,2].map(n=><i className={n<=step?'is-done':''} key={n}/>)}</span></div>
    <strong>{steps[step][0]}</strong><p>{steps[step][1]}</p>
    {!mobile&&!safari&&step<2&&<div className="push-browser-example" role="img" aria-label="Minh họa vị trí mở cài đặt và chọn Cho phép thông báo"><small>Hình minh họa</small>{step===0?<><div className="push-address-example"><span className="push-address-target"><SlidersHorizontal size={18}/></span><span>duaedu.net</span></div><span className="push-example-caption">↑ Tìm biểu tượng này ở đầu màn hình</span></>:<div className="push-allow-example"><Bell size={15}/><span>Thông báo</span><strong>Cho phép ✓</strong></div>}</div>}
    <div className="push-guide-buttons">{step>0&&<button type="button" className="push-guide-back" disabled={busy} onClick={()=>setStep(n=>n-1)}>Quay lại</button>}{step<2?<button type="button" onClick={()=>setStep(n=>n+1)}>Tiếp theo</button>:<button type="button" disabled={busy} onClick={onReady}>{busy?'Đang bật…':'Tôi đã cho phép'}</button>}</div>
  </div>
}
async function pushApi(path:string,body?:object,method=body?'POST':'GET') {
  const response=await fetch('/api/push'+path,{method,credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined})
  const data=await response.json()
  if(!response.ok)throw Error(data.error??'Chưa lưu được cài đặt thông báo. Vui lòng thử lại.')
  return data
}
export default function PushNotificationSettings() {
  const needsInstall=isAppleMobile()&&!standalone()
  const embedded=window.self!==window.top
  const inFlight=useRef(false)
  const [permissionHelp,setPermissionHelp]=useState(false)
  const [key,setKey]=useState(''),[enabled,setEnabled]=useState(false),[loading,setLoading]=useState(()=>!needsInstall&&supported()),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[permission,setPermission]=useState<NotificationPermission>(()=>'Notification' in window?Notification.permission:'default')
  useEffect(()=>{
    if(needsInstall||embedded||!supported())return
    let cancelled=false
    async function refresh() {
      if(inFlight.current)return
      try {
        const config=await pushApi('')
        const registration=await waitFor(navigator.serviceWorker.register('/push-worker',{scope:'/',updateViaCache:'none'}),15000,'Chưa mở được phần này. Bạn tải lại trang rồi thử lại nhé.')
        const subscription=await registration.pushManager.getSubscription()
        const status=subscription?await pushApi('/status',{endpoint:subscription.endpoint}):{enabled:false}
        if(!cancelled&&!inFlight.current){setKey(config.publicKey);setEnabled(status.enabled);setPermission(Notification.permission);setError('')}
      }catch(reason){if(!cancelled)setError(reason instanceof Error?reason.message:'Chưa tải được cài đặt thông báo.')}
      finally{if(!cancelled)setLoading(false)}
    }
    void refresh()
    const onFocus=()=>{void refresh()}
    window.addEventListener('focus',onFocus)
    return()=>{cancelled=true;window.removeEventListener('focus',onFocus)}
  },[needsInstall,embedded])
  async function enable() {
    if(inFlight.current)return
    inFlight.current=true
    setBusy(true);setError('');setMessage('')
    try {
      // Ask directly from the click, before any asynchronous network work.
      const result=Notification.permission!=='default'?Notification.permission:await waitFor(Notification.requestPermission(),30000,'Bạn hãy chọn Cho phép trong hộp hiện ra. Nếu không thấy, làm theo hình bên trên nhé.')
      const granted=Notification.permission==='granted'?'granted':result
      setPermission(granted)
      if(granted!=='granted'){setPermissionHelp(true);setMessage(permissionHelp||permission==='denied'?'Chưa thấy bạn chọn Cho phép. Hãy quay lại bước 2 rồi thử lại nhé.':'');return}
      setPermissionHelp(false)
      const registration=await waitFor(navigator.serviceWorker.ready,15000,'Chưa bật được lúc này. Bạn tải lại trang rồi thử lại nhé.')
      const bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),char=>char.charCodeAt(0))
      const subscription=await registration.pushManager.getSubscription()??await waitFor(registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes}),30000,'Kết nối đang chậm. Bạn thử lại sau một lát nhé.')
      await pushApi('/subscription',subscription.toJSON())
      setEnabled(true);setMessage('Chỉ nhắc tin nhắn riêng và thông báo quan trọng.')
    }catch(reason){if(Notification.permission!=='granted')setPermissionHelp(true);setError(reason instanceof DOMException?'Chưa bật được. Bạn tải lại trang rồi thử lại nhé.':reason instanceof Error?reason.message:'Chưa bật được thông báo. Bạn thử lại nhé.')}
    finally{inFlight.current=false;setBusy(false)}
  }
  async function change(action:'disable'|'test') {
    setBusy(true);setError('');setMessage('')
    try {
      const registration=await navigator.serviceWorker.getRegistration('/')
      const subscription=await registration?.pushManager.getSubscription()
      if(!subscription){setEnabled(false);throw Error('Bạn cần bật thông báo trước. Bấm Bật thông báo để bắt đầu.')}
      if(action==='disable') {
        await pushApi('/subscription',{endpoint:subscription.endpoint},'DELETE')
        await subscription.unsubscribe()
        setEnabled(false);setMessage('')
      }else {
        await pushApi('/test',{endpoint:subscription.endpoint})
        setMessage('Đang gửi tin thử. Bạn hãy xem thông báo ở góc màn hình hoặc trên điện thoại nhé.')
      }
    }catch(reason){setError(reason instanceof Error?reason.message:'Chưa cập nhật được thông báo.')}
    finally{setBusy(false)}
  }
  return <section className="push-settings" aria-label="Nhận thông báo khi đóng web">
    <div className="push-settings-heading"><BellRing size={18}/><strong>Thông báo trên thiết bị này</strong></div>
    {embedded?<div className="push-install-help"><p>Bấm nút bên dưới để mở DuaEdu, rồi bật thông báo ở trang vừa mở.</p><a href={window.location.href} target="_blank" rel="noopener noreferrer">Mở DuaEdu trong tab riêng</a></div>:needsInstall?<div className="push-install-help"><strong>Thêm DuaEdu vào màn hình iPhone</strong><ol className="push-simple-steps"><li><strong>Bấm nút Chia sẻ trong Safari</strong><span>Nút có hình ô vuông với mũi tên hướng lên.</span></li><li><strong>Chọn “Thêm vào Màn hình chính”</strong><span>Sau đó bấm Thêm.</span></li><li><strong>Mở biểu tượng DuaEdu vừa thêm</strong><span>Đăng nhập, mở chuông và bấm Bật thông báo.</span></li></ol><small>Dành cho iPhone/iPad từ phiên bản 16.4.</small></div>:!supported()?<p>Chưa bật được ở đây. Hãy mở DuaEdu bằng Chrome, Edge hoặc Safari để thử lại.</p>:<>
      {permissionHelp&&<PermissionHelp busy={busy||loading||!key} onReady={()=>void enable()}/>}
      {(!permissionHelp||enabled)&&<div className="push-settings-actions">{enabled?<><span><Check size={15}/>Đã bật trên thiết bị này</span><button type="button" disabled={busy} onClick={()=>void change('test')}>Gửi thử</button><button type="button" disabled={busy} onClick={()=>void change('disable')}>Tắt</button></>:<button type="button" disabled={busy||loading||!key} onClick={()=>permission==='denied'?setPermissionHelp(true):void enable()}>{loading?'Đang kiểm tra…':busy?'Đang bật…':permission==='denied'?'Hướng dẫn bật':'Bật thông báo'}</button>}</div>}
    </>}
    {message&&<p role="status">{message}</p>}{error&&<p className="push-settings-error" role="alert">{error}</p>}
  </section>
}
