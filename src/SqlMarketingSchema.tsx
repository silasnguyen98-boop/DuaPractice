import {useEffect,useId,useRef,useState} from 'react'
import {Maximize2,Minus,Plus,X} from 'lucide-react'
import marketingSchema from './sqlMarketingSchema.json'
type SqlSchema={tables:{name:string;meaning:string;fields:{name:string;type:string;key:string;references?:string}[]}[]}
import './SqlMarketingSchema.css'
const marketingPositions:Record<string,[number,number,string]>={customers:[20,40,'#a5dfbd'],marketing_leads:[410,40,'#f6b4c5'],campaigns:[800,40,'#a6d2f8'],channels:[1190,40,'#d5bbef'],orders:[20,440,'#a4dce5'],order_items:[410,440,'#c7e8ac'],products:[800,440,'#f4bad0'],product_categories:[1190,440,'#d5c1f3'],content:[410,820,'#c4c4e2'],interactions:[800,820,'#f7bdd0'],campaign_channels:[1190,820,'#f7d985']}
const width=1540,height=1150,cardWidth=320,rowHeight=24,header=56
function Diagram({schema,positions,subject}:{schema:SqlSchema;positions:Record<string,[number,number,string]>;subject:string}){
 const getTable=(name:string)=>schema.tables.find(t=>t.name===name)!
 const relations=schema.tables.flatMap(table=>table.fields.flatMap(field=>field.references?[{child:table.name,column:field.name,parent:field.references.split('.')[0],key:field.references.split('.')[1],childCardinality:field.key.includes('UNIQUE')?'0..1':'N'}]:[]))
 return <svg className="sql-marketing-erd" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Sơ đồ quan hệ ${subject}: ${schema.tables.length} bảng, khóa chính, khóa ngoại và các quan hệ giữa các bảng`}><title>{subject} Database Schema</title><desc>Các đường nối đi từ khóa chính (1) đến khóa ngoại (N), theo từ điển dữ liệu của lớp.</desc>
  {relations.map((r,index)=>{
   const [px,py]=positions[r.parent],[cx,cy]=positions[r.child]
   const pHeight=header+getTable(r.parent).fields.length*rowHeight,cHeight=header+getTable(r.child).fields.length*rowHeight
   let points:number[][]
   if(py===cy){
    const right=cx>px,sx=right?px+cardWidth:px,ex=right?cx:cx+cardWidth
    const sy=py+header+(getTable(r.parent).fields.findIndex(f=>f.name===r.key)+.5)*rowHeight,ey=cy+header+(getTable(r.child).fields.findIndex(f=>f.name===r.column)+.5)*rowHeight
    const mx=(sx+ex)/2+(index%3-1)*8
    if(Math.abs(cx-px)>400){const lane=8+(index%3)*8,sign=right?1:-1;points=[[sx,sy],[sx+sign*20,sy],[sx+sign*20,lane],[ex-sign*20,lane],[ex-sign*20,ey],[ex,ey]]}else points=[[sx,sy],[mx,sy],[mx,ey],[ex,ey]]
   }else{
    const down=cy>py,sx=px+30+(index%5)*48,sy=down?py+pHeight:py,ex=cx+30+(index%5)*48,ey=down?cy:cy+cHeight
    if(Math.abs(cy-py)>400){
     const lane=px+(cx>=px?cardWidth+22:-20),joinY=down?cy-22:cy+cHeight+22
     points=[[sx,sy],[sx,sy+(down?18:-18)],[lane,sy+(down?18:-18)],[lane,joinY],[ex,joinY],[ex,ey]]
    }else{const my=sy+(down?22:-22)+(index%3)*7;points=[[sx,sy],[sx,my],[ex,my],[ex,ey]]}
   }
   const [start,end]=[points[0],points.at(-1)!]
   return <g className="sql-erd-relation" key={`${r.child}.${r.column}`} data-relation={`${r.parent}.${r.key} → ${r.child}.${r.column}`}><title>{r.parent}.{r.key} (1) → {r.child}.{r.column} ({r.childCardinality})</title><path d={points.map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join(' ')} fill="none"/><text x={start[0]+(py===cy&&cx<px?-18:7)} y={start[1]+(py!==cy&&cy>py?17:-7)}>1</text><text x={end[0]+(py===cy&&cx>px?-18:7)} y={end[1]+(py!==cy&&cy<py?17:-7)}>{r.childCardinality}</text></g>
  })}
  {schema.tables.map(table=>{const [x,y,color]=positions[table.name],h=header+table.fields.length*rowHeight;return <g key={table.name} transform={`translate(${x} ${y})`} className="sql-erd-table" data-table={table.name}>
   <rect width={cardWidth} height={h} rx="7" fill="#fff" stroke={color} strokeWidth="2"/>
   <path d={`M7 0H${cardWidth-7}Q${cardWidth} 0 ${cardWidth} 7V${header}H0V7Q0 0 7 0`} fill={color}/>
   <text x="12" y="23" className="sql-erd-table-name">{table.name}</text><text x="12" y="43" className="sql-erd-meaning">{table.meaning.length>43?table.meaning.slice(0,40)+'…':table.meaning}</text>
   {table.fields.map((field,i)=><g key={field.name} transform={`translate(0 ${header+i*rowHeight})`}><rect width={cardWidth} height={rowHeight} fill={i%2?'#f4f7f8':'#fff'}/><line x1="0" x2={cardWidth} y1={rowHeight} y2={rowHeight} stroke="#e4e9eb"/><text x="11" y="17" className={field.key.includes('PK')?'sql-erd-primary':''}>{field.name}</text><text x="167" y="17" className="sql-erd-type">{field.type}</text><text x="284" y="17" className="sql-erd-key">{field.key.replace('UNIQUE','UQ')}</text></g>)}
  </g>})}
 </svg>
}
export default function SqlMarketingSchema({schema=marketingSchema,subject='Marketing',positions=marketingPositions,note='Chiến dịch và kênh có quan hệ N–N qua campaign_channels. Đơn hàng và nội dung được phân tích qua khách hàng và thời điểm tương tác; không có khóa trực tiếp giữa orders và content.'}:{schema?:SqlSchema;subject?:string;positions?:Record<string,[number,number,string]>;note?:string}={}){
 const [zoom,setZoom]=useState(.7),[expanded,setExpanded]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),viewport=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),id=useId()
 useEffect(()=>{const node=dialog.current;if(expanded&&node){node.showModal();return()=>node.close()}},[expanded])
 const close=()=>{dialog.current?.close();setExpanded(false);setZoom(.7);trigger.current?.focus()}
 const canvas=<><div className="sql-erd-toolbar"><span>PK: khóa chính · FK: khóa ngoại · UQ: duy nhất · 1–N: một–nhiều{schema.tables.some(t=>t.fields.some(f=>f.key.includes('UNIQUE')&&f.references))?' · 0..1: tối đa một':''}</span><div><button type="button" aria-label="Thu nhỏ sơ đồ" disabled={zoom<=.4} onClick={()=>setZoom(z=>Math.max(.4,z-.1))}><Minus size={16}/></button><output aria-label="Tỷ lệ sơ đồ">{Math.round(zoom*100)}%</output><button type="button" aria-label="Phóng to sơ đồ" disabled={zoom>=1.5} onClick={()=>setZoom(z=>Math.min(1.5,z+.1))}><Plus size={16}/></button><button type="button" onClick={()=>setZoom(Math.max(.2,Math.min(1.5,((viewport.current?.clientWidth??1000)-24)/width)))}>Vừa khung</button></div></div><p className="sql-erd-pan-hint">Cuộn ngang/dọc để xem các bảng. Phóng to để đọc tên cột và khóa nối.</p><div className="sql-erd-viewport" ref={viewport} tabIndex={0} aria-label={`Vùng cuộn sơ đồ bảng ${subject}`}><div style={{width:width*zoom,height:height*zoom}}><Diagram schema={schema} positions={positions} subject={subject}/></div></div></>
 return <section className="sql-marketing-schema" aria-label={`Sơ đồ dữ liệu ${subject}`}><div className="sql-marketing-schema-heading"><div><h2>Sơ đồ các bảng {subject}</h2><p>{schema.tables.length} bảng · Đường nối thể hiện các khóa ngoại thực tế</p></div><button ref={trigger} type="button" onClick={()=>{setZoom(.85);setExpanded(true)}}><Maximize2 size={16}/>Mở rộng sơ đồ</button></div>{!expanded&&canvas}{expanded&&<dialog ref={dialog} className="sql-erd-dialog" aria-labelledby={`${id}-title`} onCancel={event=>{event.preventDefault();close()}} onClick={event=>{if(event.target===event.currentTarget)close()}}><div className="sql-erd-dialog-heading"><h2 id={`${id}-title`}>Sơ đồ dữ liệu {subject}</h2><button type="button" aria-label="Đóng sơ đồ" onClick={close}><X size={20}/></button></div>{canvas}</dialog>}<details className="sql-marketing-dictionary"><summary>Từ điển dữ liệu · Xem chi tiết {schema.tables.length} bảng</summary><div className="sql-marketing-schema-grid">{schema.tables.map(table=><section key={table.name} aria-label={`Cấu trúc bảng ${table.name}`}><h3>{table.name}</h3><p>{table.meaning}</p><table><thead><tr><th>Cột</th><th>Kiểu / khóa</th></tr></thead><tbody>{table.fields.map(field=><tr key={field.name}><td><code>{field.name}</code>{'references' in field&&<small>→ {field.references}</small>}</td><td>{field.type}{field.key&&<b>{field.key}</b>}</td></tr>)}</tbody></table></section>)}</div></details><p>{note}</p></section>
}
