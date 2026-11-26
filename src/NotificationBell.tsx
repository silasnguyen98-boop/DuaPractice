import {useEffect, useId, useRef, useState} from 'react'
import {Bell, ArrowRight, ArrowLeft, CheckCircle2, Clock, Megaphone, Crown, Gift, ExternalLink, X} from 'lucide-react'
import {useAuth} from './authState'
import PushNotificationSettings from './PushNotificationSettings'
import UserAvatar from './UserAvatar'
import type {NotificationFeed,RankingReward} from './notificationModel'
import './Notifications.css'

function notificationLink(link:string, cta?:string|null) {
  if(link==='/profile'&&cta==='Xem huy hiệu')return '/profile#badges'
  if(cta==='Xem kết quả'&&link.startsWith('/team-battle?')){
    const round=new URLSearchParams(link.split('?')[1]).get('round')
    if(round)return `/leaderboard?board=teams&round=${encodeURIComponent(round)}`
  }
  return link
}

function dayGroup(timestamp:number) {
  const day = (value:number) => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh'}).format(value)
  return day(timestamp) === day(Date.now()) ? 'Hôm nay' : day(timestamp) === day(Date.now() - 86400000) ? 'Hôm qua' : 'Trước đó'
}
function timeLabel(timestamp:number) {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000))
  if (minutes < 1) return 'Vừa xong'
  if (minutes < 60) return `${minutes} phút trước`
  if (dayGroup(timestamp) === 'Hôm nay') return `${Math.floor(minutes / 60)} giờ trước`
  if (dayGroup(timestamp) === 'Hôm qua') return 'Hôm qua'
  return new Date(timestamp).toLocaleDateString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'})
}
const guestKey = 'datalab-notifications-read-v1:guest'
function guestCursor() {
  try {const value = Number(localStorage.getItem(guestKey)); return Number.isSafeInteger(value) && value >= 0 ? value : 0} catch {return 0}
}
function NotificationBody({body}:{body:string}) {
  const [expanded,setExpanded]=useState(false),[overflow,setOverflow]=useState(false)
  const paragraph=useRef<HTMLParagraphElement>(null),id=useId()
  useEffect(()=>{
    if(expanded || !paragraph.current)return
    const element=paragraph.current
    const measure=()=>setOverflow(element.scrollHeight>element.clientHeight+1)
    measure()
    const observer=new ResizeObserver(measure);observer.observe(element)
    return()=>observer.disconnect()
  },[body,expanded])
  return <><p ref={paragraph} id={id} className={expanded?'notification-body is-expanded':'notification-body'}>{body}</p>{(overflow||expanded)&&<button type="button" className="notification-expand" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(value=>!value)}>{expanded?'Thu gọn':'Xem đầy đủ'}</button>}</>
}
function notificationKind(title:string) {
  if(title==='Bạn vừa nhận khung Học Giỏi!')return 'school-frame'
  if(title==='Bạn đã được nâng cấp lên Pro'||title==='Tài khoản Pro đã được cấp lại')return 'membership'
  return title.startsWith('Ghi danh đã được duyệt')?'approved':(title.startsWith('Đã nhận yêu cầu ghi danh')||title==='Đã nhận đăng ký lớp Zoom')?'pending':'announcement'
}
export default function NotificationBell() {
  const {user, loading} = useAuth()
  useEffect(()=>{window.dispatchEvent(new Event('datalab-notifications-changed'))},[user?.id,user?.role])
  return loading ? null : <BellSession key={user?.id ?? 'guest'} userId={user?.id}/>
}
function BellSession({userId}: {userId?:string}) {
  const {user,refresh:refreshAuth}=useAuth()
 const [clock,setClock]=useState(()=>Date.now())
 useEffect(()=>{const update=()=>setClock(Date.now()),timer=setInterval(update,30000);window.addEventListener('focus',update);return()=>{clearInterval(timer);window.removeEventListener('focus',update)}},[])
  const [claiming,setClaiming]=useState<string|null>(null),[gift,setGift]=useState<RankingReward|null>(null),[giftEquipped,setGiftEquipped]=useState(false),[equipping,setEquipping]=useState(false)
  const claimLock=useRef(false),giftDialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{if(gift)giftDialog.current?.showModal();else giftDialog.current?.close()},[gift])
  async function claimReward(reward:RankingReward){
   if(claimLock.current)return
   claimLock.current=true;setClaiming(reward.id);setError('')
   try{const response=await fetch('/api/shop/claim-ranking-reward',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rewardId:reward.id})}),value=await response.json();if(!response.ok)throw new Error(value.error??'Chưa nhận được quà. Vui lòng thử lại.');setGift(value.reward);setOpen(false);setGiftEquipped(false);window.dispatchEvent(new Event('datalab-notifications-changed'));window.dispatchEvent(new Event('datalab-shop-changed'))}catch(reason){setError(reason instanceof Error?reason.message:'Chưa nhận được quà.')}finally{claimLock.current=false;setClaiming(null)}
  }
  async function equipGift(){
   if(!gift||equipping)return
   setEquipping(true);setError('')
   try{const response=await fetch('/api/shop/equip',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({frame:gift.productId})}),value=await response.json();if(!response.ok)throw new Error(value.error??'Chưa trang bị được khung.');await refreshAuth();setGiftEquipped(true);window.dispatchEvent(new Event('datalab-shop-changed'))}catch(reason){setError(reason instanceof Error?reason.message:'Chưa trang bị được khung.')}finally{setEquipping(false)}
  }
  const [filter, setFilter] = useState<'all'|'unread'>('all'), [history, setHistory] = useState(false)
  const [open, setOpen] = useState(()=>new URLSearchParams(window.location.search).get('push')==='notifications'), [page, setPage] = useState(1), [version, setVersion] = useState(0)
  const [seenAt, setSeenAt] = useState(guestCursor), [data, setData] = useState<NotificationFeed|null>(null)
  const [loading, setLoading] = useState(true), [reading, setReading] = useState(false), [error, setError] = useState('')
  const button = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const params = new URLSearchParams({page:String(page), filter, ...(!userId ? {seenAt:String(seenAt)} : {})})
        const response = await fetch(`/api/notifications?${params}`, {cache:'no-store', signal:controller.signal})
        if (!response.ok) throw new Error('Chưa tải được thông báo. Vui lòng thử lại.')
        const result = await response.json() as NotificationFeed
        if (!controller.signal.aborted) {setData(result); setError('')}
      } catch (failure) {if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Chưa tải được thông báo.')}
      finally {if (!controller.signal.aborted) setLoading(false)}
    })()
    return () => controller.abort()
  }, [page, version, seenAt, userId, filter])
  useEffect(() => {
    const refresh = () => {if (document.visibilityState !== 'hidden') setVersion(value => value + 1)}
    const show = () => {setOpen(true); setPage(1); setHistory(false); setFilter('all'); refresh()}
    const storage = (event:StorageEvent) => {if (!userId && event.key === guestKey) setSeenAt(guestCursor())}
    const interval = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('datalab-notifications-changed', refresh)
    window.addEventListener('datalab-enrollment-changed', refresh)
    window.addEventListener('datalab-open-notifications', show)
    window.addEventListener('storage', storage)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('datalab-notifications-changed', refresh)
      window.removeEventListener('datalab-enrollment-changed', refresh)
      window.removeEventListener('datalab-open-notifications', show)
      window.removeEventListener('storage', storage)
    }
  }, [userId])
  useEffect(() => {
    if (!open) return
    panel.current?.focus()
    const outside = (event:PointerEvent) => {if (!panel.current?.contains(event.target as Node) && !button.current?.contains(event.target as Node)) setOpen(false)}
    const escape = (event:KeyboardEvent) => {if (event.key === 'Escape') {setOpen(false); button.current?.focus()}}
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape)}
  }, [open])
  const recordedViews = useRef(new Set<string>())
  async function readItem(id:string) {
    if (!userId || recordedViews.current.has(id)) return
    recordedViews.current.add(id)
    try {
      const response=await fetch(`/api/notifications/${encodeURIComponent(id)}/view`,{method:'POST',keepalive:true})
      if(!response.ok)throw new Error('READ_FAILED')
      setData(current=>current ? {...current,unreadCount:Math.max(0,current.unreadCount-(current.items.some(item=>item.id===id&&!item.read)?1:0)),items:current.items.map(item=>item.id===id?{...item,read:true}:item)} : current)
    } catch {recordedViews.current.delete(id)}
  }

  useEffect(() => {
    if (!open || !userId || !panel.current) return
    const timers = new Map<Element, ReturnType<typeof setTimeout>>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).dataset.notificationId!
        if (!entry.isIntersecting || entry.intersectionRatio < 0.1 || document.visibilityState === 'hidden') {
          clearTimeout(timers.get(entry.target)); timers.delete(entry.target); continue
        }
        if (recordedViews.current.has(id) || timers.has(entry.target)) continue
        timers.set(entry.target, setTimeout(() => {
          timers.delete(entry.target)
          if (document.visibilityState === 'hidden') return
          void readItem(id)
        }, 1000))
      }
    }, {root:panel.current, threshold:0.1})
    panel.current.querySelectorAll('[data-notification-id]').forEach(item => observer.observe(item))
    const hidden = () => {if (document.visibilityState === 'hidden') {timers.forEach(clearTimeout); timers.clear()}}
    document.addEventListener('visibilitychange', hidden)
    return () => {observer.disconnect(); timers.forEach(clearTimeout); document.removeEventListener('visibilitychange', hidden)}
  }, [open,userId,data,history])
  async function markRead() {
    if (!data) return
    setReading(true); setError('')
    try {
      if (userId) {
        const response = await fetch('/api/notifications/read', {method:'POST'})
        if (!response.ok) throw new Error('Chưa lưu được trạng thái đọc. Vui lòng thử lại.')
      } else {
        localStorage.setItem(guestKey, String(data.latestPublishedAt))
        setSeenAt(data.latestPublishedAt)
      }
      setData(current => current ? {...current,unreadCount:0,items:current.items.map(item => ({...item,read:true}))} : current)
      setVersion(value => value + 1)
    } catch (failure) {setError(failure instanceof Error ? failure.message : 'Chưa lưu được trạng thái đọc.')}
    finally {setReading(false)}
  }
  const unread = data?.unreadCount ?? 0
  return <div className="notification-bell">
    <button className="notification-trigger" ref={button} aria-label={unread ? `Thông báo, ${unread} chưa đọc` : 'Thông báo'} aria-expanded={open} aria-haspopup="dialog" onClick={() => {setOpen(value => !value); setPage(1); setVersion(value => value + 1)}}><Bell size={20}/>{unread > 0 && <span className="notification-badge" aria-hidden="true">{unread > 99 ? '99+' : unread}</span>}</button>
    {open && <div className="notification-panel" ref={panel} role="dialog" aria-label="Thông báo" tabIndex={-1} aria-busy={loading}>
      <header><div className="notification-title-row">{history && <button className="notification-back" aria-label="Quay lại thông báo" onClick={() => {setHistory(false); setPage(1)}}><ArrowLeft size={15}/></button>}<h2>{history ? 'Lịch sử thông báo' : 'Thông báo'}</h2>{unread > 0 && <span className="notification-new-count">{unread} mới</span>}</div>{unread>0&&<button className="notification-read-all" disabled={reading} aria-label="Đánh dấu tất cả đã đọc" onClick={() => void markRead()}>{reading ? 'Đang lưu…' : 'Đọc tất cả'}</button>}<button className="notification-close" aria-label="Đóng thông báo" onClick={() => {setOpen(false); button.current?.focus()}}><X size={14}/></button></header>
      {userId&&<PushNotificationSettings/>}
      <div className="notification-tabs" role="tablist" aria-label="Lọc thông báo"><button role="tab" aria-selected={filter === 'all'} onClick={() => {setFilter('all'); setPage(1)}}>Tất cả</button><button role="tab" aria-selected={filter === 'unread'} onClick={() => {setFilter('unread'); setPage(1)}}>Chưa đọc ({unread})</button></div>
      {error && <div className="notification-error" role="alert"><p>{error}</p><button onClick={() => setVersion(value => value + 1)}>Thử lại</button></div>}
      {loading && !data ? <p className="notification-empty">Đang tải thông báo…</p> : data && <>
        <div className="notification-feed">{data.items.length ? (history ? data.items : data.items.slice(0, 6)).map((item, index, items) => <div key={item.id}>{(index === 0 || dayGroup(items[index - 1].publishedAt!) !== dayGroup(item.publishedAt!)) && <h3 className="notification-day">{dayGroup(item.publishedAt!)}</h3>}<article data-notification-id={item.id} onClick={()=>void readItem(item.id)} onFocus={()=>void readItem(item.id)} tabIndex={userId&&!item.read?0:undefined} className={`notification-item${notificationKind(item.title)==='school-frame'?' is-school-frame':''}${item.read ? '' : ' is-unread'}`}><span className={`notification-item-icon is-${notificationKind(item.title)}`} aria-hidden="true">{item.reward||notificationKind(item.title)==='school-frame'?<Gift size={18}/>:notificationKind(item.title)==='membership'?<Crown size={18}/>:notificationKind(item.title)==='approved'?<CheckCircle2 size={18}/>:notificationKind(item.title)==='pending'?<Clock size={18}/>:<Megaphone size={18}/>}</span><div className="notification-item-copy"><strong>{item.title}</strong><NotificationBody body={item.body}/><time dateTime={new Date(item.publishedAt!).toISOString()} title={new Date(item.publishedAt!).toLocaleString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh'})}>{timeLabel(item.publishedAt!)}</time>{item.reward?<button className="notification-claim-reward" disabled={claiming!==null} onClick={()=>{if(item.reward?.claimedAt!=null){setGift(item.reward);setOpen(false);setGiftEquipped(false)}else if(item.reward)void claimReward(item.reward)}}><Gift size={15}/>{claiming===item.reward.id?'Đang nhận…':item.reward.claimedAt!=null?'Xem quà đã nhận':'Nhận quà'}</button>:item.link && <a href={notificationLink(item.link,item.ctaLabel)} target={item.link.startsWith('/') && !item.link.startsWith('//') ? undefined : '_blank'} rel="noopener noreferrer">{item.ctaLabel?.trim() || 'Xem thêm'}{item.link.startsWith('/') && !item.link.startsWith('//') ? <ArrowRight size={11}/> : <ExternalLink size={11}/>}</a>}</div>{!item.read && <span className="notification-unread-dot" aria-label="Chưa đọc"/>}</article></div>) : <div className="notification-empty"><Bell size={24}/><p>{filter === 'unread' ? 'Bạn đã đọc hết thông báo.' : 'Chưa có thông báo nào.'}</p></div>}</div>
        {!history && <div className="notification-history"><button onClick={() => {setHistory(true); setPage(1)}}>Xem lịch sử thông báo <ArrowRight size={13}/></button></div>}
        {history && (data.total > data.pageSize || page > 1) && <footer><button disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Trước</button><span>Trang {page}</span><button disabled={page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Sau</button></footer>}
      </>}
    </div>}
    <dialog ref={giftDialog} className="ranking-gift-dialog" aria-labelledby="ranking-gift-title" onCancel={()=>setGift(null)} onClose={()=>setGift(null)} onClick={event=>{if(event.target===event.currentTarget)setGift(null)}}>{gift&&<><button className="ranking-gift-close" aria-label="Đóng quà" onClick={()=>setGift(null)}><X size={20}/></button><p className="ranking-gift-kicker"><Gift size={18}/>PHẦN THƯỞNG TOP 1</p><div className="ranking-gift-portrait"><UserAvatar image={user?.image} name={user?.name??'Bạn'} frame={gift.productId}/></div><h2 id="ranking-gift-title">{gift.board==='level'?'Quán quân học tập':'Quán quân Tài Phiệt'}</h2><p>Khung vinh danh đã nằm trong <strong>Đồ của tôi</strong>.</p><p>{gift.expiresAt&&gift.expiresAt>clock?'Dùng đến':'Đã hết hạn ngày'} {gift.expiresAt?new Date(gift.expiresAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):''} (giờ Việt Nam).</p>{error&&<p role="alert">{error}</p>}<div className="ranking-gift-actions"><button disabled={equipping||giftEquipped||!gift.expiresAt||gift.expiresAt<=clock} onClick={()=>void equipGift()}>{equipping?'Đang trang bị…':giftEquipped?'Đã trang bị':'Dùng khung ngay'}</button><a href="/shop?tab=owned">Mở túi đồ</a></div></>}</dialog>
  </div>
}
