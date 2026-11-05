import {foundationChartScale} from './foundationChartScale'
import {useState} from 'react'
import type {ThinkingFoundationLesson} from './thinkingFoundationCourses'
import './ThinkingFoundationVisual.css'
const number=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2})
const colors=['#2f7d4b','#6f8da5','#ad7e43']
export default function ThinkingFoundationVisual({lesson}:{lesson:ThinkingFoundationLesson}){
 const {visual,detail}=lesson,table=detail.table
 const rows=(visual.rowIndices??table.rows.map((_,i)=>i)).map(i=>table.rows[i])
 const [selected,setSelected]=useState(visual.valueColumns)
 const [kind,setKind]=useState(visual.kind)
 const series=visual.valueColumns.filter(column=>selected.includes(column)).map(column=>({name:table.columns[column],column,color:colors[visual.valueColumns.indexOf(column)%colors.length],values:rows.map(row=>Number(row[column]))}))
 const labels=rows.map(row=>String(row[visual.labelColumn]))
 const {lower,range,ticks}=foundationChartScale(series.flatMap(item=>item.values),visual.unit)
 const x=(value:number)=>200+(value-lower)/range*410
 const y=(value:number)=>240-(value-lower)/range*190
 const groupHeight=series.length*24+20,height=Math.max(150,labels.length*groupHeight+60)
 const description=series.map(item=>`${item.name}: ${labels.map((label,i)=>`${label} ${number.format(item.values[i])}`).join('; ')}`).join('. ')
 return <figure className="thinking-figure foundation-figure"><figcaption><h3>{visual.title}</h3><p>Đơn vị: {visual.unit}</p></figcaption>
 <div className="foundation-chart-controls" role="group" aria-label="Chọn chuỗi dữ liệu">{visual.valueColumns.map((column,i)=><button key={column} aria-pressed={selected.includes(column)} onClick={()=>setSelected(current=>current.includes(column)?current.filter(value=>value!==column):[...current,column])}><span style={{backgroundColor:colors[i%colors.length]}} aria-hidden="true"/>{table.columns[column]}</button>)}</div>
 {visual.kind==='line'&&<div className="foundation-chart-controls" role="group" aria-label="Cách xem biểu đồ"><button aria-pressed={kind==='line'} onClick={()=>setKind('line')}>Xem đường</button><button aria-pressed={kind==='bars'} onClick={()=>setKind('bars')}>Xem cột</button></div>}
 {series.length?<div className="foundation-chart-scroll">{kind==='bars'?<svg viewBox={`0 0 680 ${height}`} role="img" aria-label={`${visual.title}. Đơn vị ${visual.unit}. ${description}`}>
 {ticks.map(value=>{return <g key={value}><line x1={x(value)} x2={x(value)} y1="12" y2={height-38} className="foundation-grid"/><text x={x(value)} y={height-15} textAnchor="middle">{number.format(value)}</text></g>})}
 <line x1={x(0)} x2={x(0)} y1="12" y2={height-38} className="foundation-zero"/>
 {labels.map((label,i)=><g key={i}><text x="8" y={24+i*groupHeight+series.length*12} className="foundation-label"><title>{label}</title>{label.length>27?label.slice(0,26)+'…':label}</text>{series.map((item,j)=>{const value=item.values[i],end=x(value),start=x(0),top=16+i*groupHeight+j*24;return <g key={item.column}><rect x={Math.min(start,end)} y={top} width={Math.abs(end-start)} height="16" rx="2" fill={item.color}/><text x={end+(value<0?-7:7)} y={top+13} textAnchor={value<0?'end':'start'}>{number.format(value)}</text></g>})}</g>)}
 </svg>:<svg viewBox="0 0 680 300" role="img" aria-label={`${visual.title}. Đơn vị ${visual.unit}. ${description}`}>
 {ticks.map(value=>{return <g key={value}><line x1="60" x2="620" y1={y(value)} y2={y(value)} className="foundation-grid"/><text x="50" y={y(value)+4} textAnchor="end">{number.format(value)}</text></g>})}
 <line x1="60" x2="620" y1={y(0)} y2={y(0)} className="foundation-zero"/>
 {labels.map((label,i)=><text key={i} x={80+i*510/Math.max(1,labels.length-1)} y="275" textAnchor="middle">{label}</text>)}
 {series.map((item,j)=><g key={item.column}><polyline fill="none" stroke={item.color} strokeWidth="3" points={item.values.map((value,i)=>`${80+i*510/Math.max(1,labels.length-1)},${y(value)}`).join(' ')}/>{item.values.map((value,i)=><g key={i}><circle cx={80+i*510/Math.max(1,labels.length-1)} cy={y(value)} r="4" fill={item.color}/><text x={80+i*510/Math.max(1,labels.length-1)} y={y(value)+(j%2?18:-10)} textAnchor="middle">{number.format(value)}</text></g>)}</g>)}
 </svg>}</div>:<p role="status">Chọn chuỗi dữ liệu để xem biểu đồ.</p>}
 <p>{visual.note}</p></figure>
}
