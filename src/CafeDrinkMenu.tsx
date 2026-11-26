import {useEffect,useRef,useState,useId} from 'react'
import {Coffee,X} from 'lucide-react'
import {CAFE_DRINKS,CAFE_TABLES,CAFE_SEATS} from '../shared/pet-cafe.mjs'
import './CafeDrinkMenu.css'
import {formatDua} from './duaCurrency.mjs'
import type {PendingCafeOrder} from './cafeOrderRequest'

type Guest={id:string;name:string;tableId?:string|null;seat?:number|null;drinkId?:string|null}
export function CafeDrinkArt({drinkId,...props}:{drinkId:string;x?:number;y?:number;width?:number;height?:number}){
 const drink=CAFE_DRINKS.find(d=>d.id===drinkId),coffee=drink?.category==='coffee'
 if(drink?.kind==='food')return <svg viewBox="0 0 64 72" className="cafe-drink-art" aria-hidden="true" {...props} fill="none"><ellipse cx="32" cy="63" rx="25" ry="5" fill="#7c6344" opacity=".12"/>{drinkId==='spicy-noodles'?<><path d="M8 34h48q-3 25-24 28Q11 59 8 34Z" fill="#d79a78" stroke="#a87e60" strokeWidth="1.5"/><ellipse cx="32" cy="34" rx="24" ry="9" fill="#cb7651" stroke="#a87e60" strokeWidth="1.5"/><path d="M15 32q4-9 9 0t9 0 9 0 9 0M20 39q5-9 10 0t10 0" stroke="#f4d795" strokeWidth="2.5" strokeLinecap="round"/><path d="m42 14 10 30m-5-31 9 29" stroke="#886a45" strokeWidth="2.5" strokeLinecap="round"/><path d="M21 20q-4-6 0-10m10 9q4-6 0-10" stroke="#cdbfaa" strokeWidth="2" strokeLinecap="round"/><path d="m14 28 6-6 5 5m8-1 5-4 4 6" fill="#90a974"/></>:<><g fill="#edc461" stroke="#c7a058" strokeWidth="1.2"><path d="m14 39-3-27 7-1 4 27m1 1 1-32h7v32m3 0 5-28 7 2-6 28m3 0 8-20 6 3-8 20"/></g><path d="m10 34 7 28h31l7-28q-22 9-45 0Z" fill="#cf947c" stroke="#ad806a" strokeWidth="1.3"/><path d="m25 47 7-4 7 4-3 9h-8Z" fill="#fff0ce"/></>}</svg>
 return <svg viewBox="0 0 64 72" className="cafe-drink-art" aria-hidden="true" {...props} fill="none">
  <ellipse cx="31" cy="63" rx="24" ry="5" fill="#7c6344" opacity=".12"/>
  {coffee?<><ellipse cx="30" cy="61" rx="25" ry="7" fill="#fff4d8" stroke="#d6bf95"/><path d="M47 27q19-2 13 16-4 8-15 2" stroke="#fffaf0" strokeWidth="6"/><path d="M10 23h39l-4 30q-15 12-30 0Z" fill="#fffaf0" stroke="#cdb48e" strokeWidth="1.5"/><ellipse cx="30" cy="23" rx="20" ry="7" fill={drink?.color??'#a77953'} stroke="#cdb48e"/><path d="M20 23q10-8 20 0-10 7-20 0" fill="#ebcf9e"/><path d="M23 14q-5-6 0-11m13 10q4-5 0-10" stroke="#c8bba0" strokeWidth="2" strokeLinecap="round"/></>:<>
   <path d="m13 18 5 42q14 8 28 0l5-42Z" fill="#fff9ed" fillOpacity=".8" stroke="#bfb496" strokeWidth="1.5"/>
   <path d="m16 28 4 30q12 7 24 0l4-30Z" fill={drink?.color??'#e7b654'}/>
   {['matcha-milk','classic-milk-tea','creme-milk-tea'].includes(drinkId)&&<path d="m18 42 2 16q12 7 24 0l2-16q-9 7-14 0t-14 0" fill="#edf0ce"/>}
   <ellipse cx="32" cy="28" rx="16" ry="5" fill={drinkId==='matcha-milk'?'#c2d4a2':drinkId==='berry-soda'?'#f3c4d0':'#f8d484'}/>
   <path d="M39 37 44 7h9" stroke={drinkId==='berry-soda'?'#ad7895':'#7d9e73'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
   {drink?.category==='milk-tea'&&<g fill="#775746"><circle cx="25" cy="56" r="2.5"/><circle cx="33" cy="57" r="2.5"/><circle cx="40" cy="54" r="2.5"/></g>}
   {drinkId==='creme-milk-tea'&&<><ellipse cx="32" cy="25" rx="17" ry="5" fill="#f8d995"/><path d="m22 24 6 2m7-3 6 2" stroke="#b98448" strokeWidth="2" strokeLinecap="round"/></>}
   <path d="m23 31 7 1-2 7-7-1Zm9 15 6-1 1 6-6 1Z" fill="#fffdf1" opacity=".6"/>
   <path d="m17 22 3 27" stroke="#fffdf5" strokeWidth="2" strokeLinecap="round" opacity=".75"/>
   {drinkId==='pineapple-tea'&&<><path d="m11 13 13 4-8 13Z" fill="#f6d46e" stroke="#c6a05c"/><path d="m12 14 10 4" stroke="#fff3b1" strokeWidth="2"/></>}
   {drinkId==='berry-soda'&&<><path d="M10 20q-3-12 9-11 8 2 6 10l-9 9Z" fill="#d58d9d"/><path d="m15 10-3-5 6 3 5-4-1 6" fill="#84a66d"/><path d="m15 16 2 1m3-3 1 2" stroke="#fff1cf" strokeWidth="1.5"/></>}
  </>}
 </svg>
}
export default function CafeDrinkMenu({open,onClose,onOrder,players,selfId,currentDrink,busy,error,preferredSeat,coins,pendingOrder,treat}:{treat?:{id:string;fromName:string;drinkId:string;price:number};open:boolean;onClose:()=>void;onOrder:(drinkId:string,tableId:string,seat:number)=>void;players:Guest[];selfId:string;currentDrink?:string|null;busy:boolean;error:string;preferredSeat:{tableId:string;seat:number}|null;coins:number|null;pendingOrder:PendingCafeOrder|null}){
 const titleId=useId(),dialog=useRef<HTMLDialogElement>(null),[drinkId,setDrinkId]=useState(''),[category,setCategory]=useState('all'),[pickedSeat,setPickedSeat]=useState<{tableId:string;seat:number}|null>(null)
 useEffect(()=>{if(open){setDrinkId(treat?.drinkId??pendingOrder?.drinkId??currentDrink??'');setPickedSeat(pendingOrder?{tableId:pendingOrder.tableId,seat:pendingOrder.seat}:preferredSeat);setCategory('all');dialog.current?.showModal()}else dialog.current?.close()},[open,currentDrink,pendingOrder,preferredSeat,treat])
 const item=CAFE_DRINKS.find(d=>d.id===drinkId),price=pendingOrder?.expectedPrice??item?.price??0,table=CAFE_TABLES.find(t=>t.id===pickedSeat?.tableId),insufficient=!treat&&(coins===null||(coins<price)),locked=busy||!!pendingOrder
 const guest=pickedSeat&&players.find(p=>p.tableId===pickedSeat.tableId&&p.seat===pickedSeat.seat),occupied=!!guest&&guest.id!==selfId
 return <dialog ref={dialog} className="cafe-drink-menu" aria-labelledby={titleId} onCancel={event=>{event.preventDefault();if(!busy)onClose()}}>
  <button type="button" className="cafe-drink-close" aria-label="Đóng quầy đồ uống" disabled={busy} onClick={onClose}><X size={19}/></button>
  <span className="cafe-menu-eyebrow">MỘT MÓN NGON · MỘT CHỖ NGỒI</span><h2 id={titleId}>{treat?`${treat.fromName} mời bạn một món`:'Ghé quầy Dứa nhé'}</h2><p>{treat?'Chọn ghế để nhận món. Người mời thanh toán; ví của bạn không bị trừ DUA.':'Đặt nước hoặc đồ ăn trước khi ngồi bàn. Mỗi khách giữ một ghế; các ghế trống cùng bàn vẫn đón bạn mới.'}</p>
  {!treat&&<div className="cafe-menu-wallet">Ví của bạn <strong>{coins===null?'Đang tải…':`${formatDua(coins)} DUA`}</strong></div>}
  <h3><span>01</span> Hôm nay bạn dùng gì?</h3>
  {!treat&&<nav className="cafe-menu-categories" aria-label="Nhóm món">{[{id:'all',name:'Tất cả'},{id:'light',name:'Nước & trà'},{id:'coffee',name:'Cà phê'},{id:'milk-tea',name:'Trà sữa'},{id:'food',name:'Ăn vặt'}].map(c=><button type="button" key={c.id} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)}>{c.name}</button>)}</nav>}
  <div className="cafe-menu-drinks">{CAFE_DRINKS.filter(d=>treat?d.id===treat.drinkId:category==='all'||d.category===category).map(drink=><button type="button" key={drink.id} aria-pressed={drinkId===drink.id} disabled={locked||!!treat} onClick={()=>setDrinkId(drink.id)}><CafeDrinkArt drinkId={drink.id}/><strong>{drink.name}</strong><b className="cafe-menu-item-price">{formatDua(drink.price)} DUA</b><small>{drink.description}</small></button>)}</div>
  <div className="cafe-menu-seating"><h3><span>02</span> Chọn bàn và ghế</h3><small>{drinkId?'Ghế chỉ được giữ sau khi xác nhận đặt món.':'Chọn một món ở trên trước nhé.'}</small></div>
  <div className="cafe-menu-tables">{CAFE_TABLES.map(table=><section key={table.id}><h4>Bàn {table.name}<small>{players.filter(p=>p.tableId===table.id).length}/6</small></h4><div>{CAFE_SEATS.map((_,seat)=>{const guest=players.find(p=>p.tableId===table.id&&p.seat===seat),mine=guest?.id===selfId,selected=pickedSeat?.tableId===table.id&&pickedSeat.seat===seat;return <button type="button" key={seat} className={selected?'is-suggested':''} aria-pressed={selected} disabled={locked||!drinkId||!!guest&&!mine} aria-label={`${guest&&!mine?'Đã có khách tại':'Chọn'} ghế ${seat+1} · Bàn ${table.name}`} title={guest&&!mine?guest.name:`Ghế ${seat+1}`} onClick={()=>setPickedSeat({tableId:table.id,seat})}>{seat+1}{mine&&<i aria-hidden="true">•</i>}</button>})}</div></section>)}</div>
  <div className="cafe-menu-checkout"><h3><span>03</span> Xác nhận đặt món</h3>{item&&pickedSeat&&table?<><p><strong>{item.name}</strong> · Bàn {table.name} · Ghế {pickedSeat.seat+1}</p><p>{treat?`${treat.fromName} thanh toán ${formatDua(treat.price)} DUA. Bạn nhận món miễn phí.`:pendingOrder?'Thử lại đúng đơn đang chờ; đơn đã thanh toán sẽ không bị trừ tiền lần nữa.':`Tổng ${formatDua(price)} DUA · Số dư sau khi đặt: ${formatDua(Math.max(0,(coins??0)-price))} DUA`}</p></>:<p>Chọn một món và một ghế trống để xem lại đơn.</p>}
   {currentDrink&&!pendingOrder&&<small>{treat?'Nhận món này sẽ thay món bạn đang dùng.':'Đặt món mới sẽ tính tiền và thay món hiện tại.'} Đổi ghế trên bản đồ khi món còn hạn thì không tính thêm tiền.</small>}
   {error&&<p className="cafe-menu-error" role="alert">{error}</p>}
   <button type="button" className="cafe-menu-confirm" disabled={busy||!item||!pickedSeat||(!pendingOrder&&(insufficient||occupied))} onClick={()=>{if(item&&pickedSeat)onOrder(item.id,pickedSeat.tableId,pickedSeat.seat)}}>{busy?'Đang đặt món…':treat?'Đồng ý nhận món và ngồi':pendingOrder?'Thử lại đơn đặt món':occupied?'Ghế vừa có khách':insufficient?'Chưa đủ DUA':`Đặt món và ngồi · ${formatDua(price)} DUA`}</button>
  </div>
  <footer><Coffee size={15}/><span>Món dùng 60 phút · Rời Petroom thì dọn món · Đổi ghế không tính lại giờ</span></footer>
 </dialog>
}
