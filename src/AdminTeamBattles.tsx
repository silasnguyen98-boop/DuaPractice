import {useEffect,useState,type FormEvent} from 'react'
import {ArrowRight,Plus,Swords} from 'lucide-react'
import {formatDua,duaAmount,duaMinor} from './duaCurrency.mjs'
import {battleDate as date,type BattleRound,type BattleData} from './teamBattleModel'
import './TeamBattle.css'
const localTime=(n:number)=>new Date(n+7*3600000).toISOString().slice(0,16)
const initial=()=>{
 const start=new Date('2026-11-09T17:00:00+07:00').getTime()
 const end=new Date('2026-11-12T17:00:00+07:00').getTime()
 return {title:'Dưa & Dừa · Cuộc đua XP',teamA:'Dưa thiên thần',teamB:'Dừa ác quỷ',start:localTime(start),end:localTime(end),capacity:100,unlimited:false,minXp:100,prizePool:1000000}
}
export default function AdminTeamBattles({reload,onChanged}:{reload:number;onChanged:()=>void}){
 const [form,setForm]=useState(initial),[data,setData]=useState<BattleData|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false)
 useEffect(()=>{const c=new AbortController();void fetch('/api/admin/team-battles',{cache:'no-store',signal:c.signal}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);setData(d)}).catch(e=>{if(!c.signal.aborted)setError(e.message)});return()=>c.abort()},[reload])
 async function save(e:FormEvent){
  e.preventDefault();if(busy)return;setBusy(true);setError('');setNotice('')
  try{
   const r=await fetch('/api/admin/team-battles',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,capacity:form.unlimited?0:form.capacity,prizePool:duaMinor(form.prizePool),startsAt:Date.parse(form.start+':00+07:00'),endsAt:Date.parse(form.end+':00+07:00')})}),d=await r.json()
   if(!r.ok)throw Error(d.error||'Chưa tạo được trận đấu.')
   setNotice('Đã mở đăng ký. Người học có thể chọn đội trên trang Đấu đội.');onChanged();setForm(initial())
  }catch(e){setError(e instanceof Error?e.message:'Chưa tạo được trận đấu.')}
  finally{setBusy(false)}
 }
 return <section className="battle-admin"><h2><Swords size={20}/> Mở trận đấu Dưa & Dừa</h2><p>Điểm đội = tổng XP ÷ số người có XP lớn hơn 0. Quỹ thưởng được đặt riêng cho từng trận và có thể sửa đến trước khi kết thúc. Mức XP tối thiểu bên dưới chỉ dùng để chia thưởng. Thời gian theo Việt Nam.</p>{error&&<p className="battle-error" role="alert">{error}</p>}{notice&&<p className="battle-notice" role="status">{notice}</p>}<form onSubmit={e=>void save(e)}><label>Tên trận<input required maxLength={80} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Tên đội Dưa<input required maxLength={30} value={form.teamA} onChange={e=>setForm({...form,teamA:e.target.value})}/></label><label>Tên đội Dừa<input required maxLength={30} value={form.teamB} onChange={e=>setForm({...form,teamB:e.target.value})}/></label><label>Bắt đầu thi đấu<input type="datetime-local" required value={form.start} onChange={e=>setForm({...form,start:e.target.value})}/></label><label>Kết thúc trận / đóng chọn đội<input type="datetime-local" required value={form.end} onChange={e=>setForm({...form,end:e.target.value})}/></label><label className="battle-capacity-option"><input type="checkbox" checked={form.unlimited} onChange={e=>setForm({...form,unlimited:e.target.checked})}/>Không giới hạn thành viên</label>{!form.unlimited&&<label>Số người tối đa mỗi đội<input type="number" required min={1} max={1000} step={1} value={form.capacity} onChange={e=>setForm({...form,capacity:Number(e.target.value)})}/></label>}<label>Quỹ thưởng (DUA)<input type="number" required min={1} max={1000000000} step={1} value={form.prizePool} onChange={e=>setForm({...form,prizePool:Number(e.target.value)})}/></label><label>XP tối thiểu để chia thưởng<input type="number" required min={10} max={100000} value={form.minXp} onChange={e=>setForm({...form,minXp:Number(e.target.value)})}/></label><div><button className="battle-button" disabled={busy} type="submit"><Plus size={16}/>{busy?'Đang tạo…':'Tạo trận & mở đăng ký'}</button></div><small>Có thể sửa quỹ thưởng và giới hạn thành viên khi trận chưa kết thúc; các điều kiện thi đấu khác giữ nguyên. Quỹ thưởng được cộng tự động sau khi chốt trận; không yêu cầu đặt cược.</small></form><h2>Các trận đã tạo</h2>{data?.rounds.length?<div className="battle-admin-table"><table><thead><tr><th>Trận đấu</th><th>Thời gian</th><th>Trạng thái</th><th>Quỹ thưởng (DUA)</th><th>Thành viên mỗi đội</th><th/></tr></thead><tbody>{data.rounds.map(r=><tr key={r.id}><td>{r.title}<br/><small>{r.teamA} vs {r.teamB}</small></td><td>{date(r.startsAt)} — {date(r.endsAt)}</td><td>{r.settledAt?'Đã chốt':r.startsAt>Date.now()?'Đang đăng ký':'Đang thi đấu'}</td><td>{r.settledAt!=null||r.endsAt<=Date.now()?<strong>{formatDua(r.prizePool)} DUA</strong>:<PrizeEditor key={`${r.id}:${r.prizePool}`} round={r} onSaved={amount=>{setNotice(`Đã lưu quỹ thưởng ${formatDua(amount)} DUA cho ${r.title}.`);onChanged()}}/>}</td><td>{r.settledAt!=null||r.endsAt<=Date.now()?<strong>{r.capacity===0?'Không giới hạn':`${r.capacity} người`}</strong>:<CapacityEditor key={`${r.id}:${r.capacity}`} round={r} onSaved={capacity=>{setNotice(`Đã lưu giới hạn ${capacity===0?'không giới hạn thành viên':`${capacity} người mỗi đội`} cho ${r.title}.`);onChanged()}}/>}</td><td><a href={`/team-battle?round=${r.id}`}>Xem trận <ArrowRight size={12}/></a></td></tr>)}</tbody></table></div>:<p>Chưa có trận đấu nào.</p>}</section>
}

function PrizeEditor({round,onSaved}:{round:BattleRound;onSaved:(amount:number)=>void}){
 const [value,setValue]=useState(()=>duaAmount(round.prizePool)),[saving,setSaving]=useState(false),[error,setError]=useState('')
 async function save(e:FormEvent){
  e.preventDefault();if(saving)return;setSaving(true);setError('')
  try{
   const response=await fetch(`/api/admin/team-battles/${round.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({prizePool:duaMinor(value),expectedPrizePool:round.prizePool})}),data=await response.json()
   if(!response.ok)throw Error(data.error||'Chưa lưu được quỹ thưởng.')
   onSaved(data.battle.prizePool)
  }catch(e){setError(e instanceof Error?e.message:'Chưa lưu được quỹ thưởng.')}
  finally{setSaving(false)}
 }
 return <form className="battle-prize-editor" onSubmit={e=>void save(e)}><input type="number" min={1} max={1000000000} step={1} required aria-label={`Quỹ thưởng DUA · ${round.title}`} value={value} onChange={e=>setValue(Number(e.target.value))}/><button type="submit" disabled={saving||value===duaAmount(round.prizePool)}>{saving?'Đang lưu…':'Lưu quỹ thưởng'}</button>{error&&<small role="alert">{error}</small>}</form>
}

function CapacityEditor({round,onSaved}:{round:BattleRound;onSaved:(capacity:number)=>void}){
 const [unlimited,setUnlimited]=useState(round.capacity===0),[limit,setLimit]=useState(round.capacity||100),[saving,setSaving]=useState(false),[error,setError]=useState('')
 const capacity=unlimited?0:limit
 async function save(e:FormEvent){
  e.preventDefault();if(saving)return;setSaving(true);setError('')
  try{
   const response=await fetch(`/api/admin/team-battles/${round.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({capacity,expectedCapacity:round.capacity})}),data=await response.json()
   if(!response.ok)throw Error(data.error||'Chưa lưu được giới hạn thành viên.')
   onSaved(data.battle.capacity)
  }catch(error){setError(error instanceof Error?error.message:'Chưa lưu được giới hạn thành viên.')}
  finally{setSaving(false)}
 }
 return <form className="battle-capacity-editor" onSubmit={e=>void save(e)}><label className="battle-capacity-option"><input type="checkbox" aria-label={`Không giới hạn · ${round.title}`} checked={unlimited} onChange={e=>setUnlimited(e.target.checked)}/>Không giới hạn</label>{!unlimited&&<input type="number" min={1} max={1000} step={1} required aria-label={`Số người tối đa mỗi đội · ${round.title}`} value={limit} onChange={e=>setLimit(Number(e.target.value))}/>}<button type="submit" disabled={saving||capacity===round.capacity}>{saving?'Đang lưu…':'Lưu giới hạn'}</button>{error&&<small role="alert">{error}</small>}</form>
}
