import {useState} from 'react'
type Point = {date:string;free:number;plus:number;pro:number}
export type UserGrowth = Record<'day'|'week'|'month', Point[]>
const periods = {day:'Ngày',week:'Tuần',month:'Tháng'} as const
const colors = {free:'#347857',plus:'#287eab',pro:'#7961bc'}
export default function AdminUserGrowth({data}:{data:UserGrowth}) {
  const [period,setPeriod] = useState<keyof UserGrowth>('day')
  const [active,setActive] = useState<number|null>(null)
  const points = data[period]
  const selected = active === null ? null : points[active]
  const maximum = Math.max(1,...points.flatMap(p=>[p.free,p.plus??0,p.pro]))
  const ceiling = Math.max(4,Math.ceil(maximum/4)*4)
  const x = (i:number) => 55+i*800/Math.max(1,points.length-1)
  const y = (n:number) => 240-n*210/ceiling
  const label = (date:string) => period==='month' ? date.slice(5,7)+'/'+date.slice(0,4) : date.slice(8,10)+'/'+date.slice(5,7)
  return <section className="admin-panel admin-user-growth" aria-label="Biểu đồ tăng trưởng người dùng">
    <header className="admin-panel-heading"><div><h2>Tăng trưởng người dùng</h2><p>Tài khoản đăng ký mới · {period==='day'?'30 ngày':period==='week'?'12 tuần':'12 tháng'} gần nhất</p></div><div className="admin-growth-period" role="group" aria-label="Khoảng thời gian biểu đồ">{Object.entries(periods).map(([key,name])=><button key={key} aria-pressed={period===key} onClick={()=>{setPeriod(key as keyof UserGrowth);setActive(null)}}>{name}</button>)}</div></header>
    <div className="admin-growth-legend">{(['free','plus','pro'] as const).map(tier=><span key={tier}><i style={{background:colors[tier]}}/>{tier==='free'?'Free':tier==='plus'?'Plus':'Pro'} <strong>{points.reduce((sum,p)=>sum+(p[tier]??0),0).toLocaleString('vi-VN')}</strong></span>)}</div>
    <div className="admin-growth-plot"><svg viewBox="0 0 890 285" onPointerLeave={()=>setActive(null)} role="group" aria-label={`Số người dùng mới theo ${periods[period].toLowerCase()}, ba đường Free, Plus và Pro`}>
      {[0,1,2,3,4].map(i=><g key={i}><line x1="55" x2="855" y1={y(ceiling*i/4)} y2={y(ceiling*i/4)} stroke="#e5e9e1"/><text x="43" y={y(ceiling*i/4)+4} textAnchor="end">{ceiling*i/4}</text></g>)}
      {(['free','plus','pro'] as const).map(tier=><g key={tier}><polyline fill="none" stroke={colors[tier]} strokeWidth="3" strokeLinejoin="round" points={points.map((p,i)=>`${x(i)},${y((p[tier]??0))}`).join(' ')}/>{points.map((p,i)=><circle key={p.date} cx={x(i)} cy={y((p[tier]??0))} r="4" fill={colors[tier]}><title>{p.date} · {tier==='free'?'Free':tier==='plus'?'Plus':'Pro'}: {(p[tier]??0)}</title></circle>)}</g>)}
      {points.map((p,i)=> i%Math.ceil(points.length/7)===0 || i===points.length-1 ? <text key={p.date} x={x(i)} y="267" textAnchor="middle">{label(p.date)}</text>:null)}
      {selected && active !== null && <g pointerEvents="none"><line x1={x(active)} x2={x(active)} y1="25" y2="240" stroke="#87958a" strokeDasharray="4 4"/>{(['free','plus','pro'] as const).map(tier=><circle key={tier} cx={x(active)} cy={y((selected[tier]??0))} r="6" fill={colors[tier]} stroke="white" strokeWidth="2"/>)}</g>}
      {points.map((p,i)=><rect key={p.date} x={x(i)-400/Math.max(1,points.length-1)} y="20" width={800/Math.max(1,points.length-1)} height="225" fill="transparent" tabIndex={0} role="button" aria-label={`${p.date}: Free ${p.free}, Plus ${p.plus??0}, Pro ${p.pro}`} onPointerEnter={()=>setActive(i)} onPointerDown={()=>setActive(i)} onFocus={()=>setActive(i)} onBlur={()=>setActive(null)} onKeyDown={event=>{if(event.key==='Escape')setActive(null);if(event.key==='Enter'||event.key===' ') {event.preventDefault();setActive(i)}}}/>)}
      {selected && active !== null && <g className="admin-growth-tooltip" pointerEvents="none" transform={`translate(${Math.min(680,Math.max(60,x(active)-90))},35)`}>
        <rect width="180" height="115" rx="8" fill="white" stroke="#d6dfd1"/>
        <text x="14" y="23" fontWeight="600">{period==='week'?'Tuần từ ':period==='month'?'Tháng ':''}{period==='month'?label(selected.date):selected.date.split('-').reverse().join('/')}</text>
        <circle cx="18" cy="45" r="4" fill={colors.free}/><text x="30" y="49">Free</text><text x="165" y="49" textAnchor="end" fontWeight="600">{selected.free.toLocaleString('vi-VN')}</text>
        <circle cx="18" cy="68" r="4" fill={colors.plus}/><text x="30" y="72">Plus</text><text x="165" y="72" textAnchor="end" fontWeight="600">{(selected.plus??0).toLocaleString('vi-VN')}</text>
        <circle cx="18" cy="91" r="4" fill={colors.pro}/><text x="30" y="95">Pro</text><text x="165" y="95" textAnchor="end" fontWeight="600">{selected.pro.toLocaleString('vi-VN')}</text>
      </g>}
    </svg></div>
    {!points.some(p=>p.free || p.plus || p.pro) && <p className="admin-growth-note">Chưa có người dùng mới trong khoảng thời gian này.</p>}
    <p className="admin-growth-note">Phân loại theo quyền hiện tại: Free (Guest), Plus (Tự học và thực hành), Pro (Học viên); không gồm quản trị viên. Múi giờ Việt Nam, tuần bắt đầu từ thứ Hai. Kỳ hiện tại chưa kết thúc.</p>
  </section>
}
