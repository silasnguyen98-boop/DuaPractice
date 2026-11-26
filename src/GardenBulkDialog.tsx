import {useState} from 'react'
import {Coins,Hand,Sprout} from 'lucide-react'
import GardenPanel from './GardenPanel'
import {availableInGarden,type GardenState} from './gardenModel'
import {gardenBulkQuote} from './gardenBulk.mjs'
import {formatDua} from './duaCurrency.mjs'
import catalog from './gardenCatalog.json'
export default function GardenBulkDialog({type,garden,clock,busy,error,onClose,onConfirm}:{type:'plant-all'|'harvest-all';garden:GardenState;clock:number;busy:boolean;error:string;onClose:()=>void;onConfirm:(body:Record<string,unknown>)=>Promise<boolean>}){
 const flowers=catalog.flowers.filter(f=>availableInGarden(f,garden)&&(!f.rare||garden.unlocks.includes(f.id))&&(garden.seeds[f.id]??0)>0)
 const [flower,setFlower]=useState(flowers[0]?.id??'')
 const planting=type==='plant-all',quote=gardenBulkQuote(garden,catalog,type,flower,clock)
 const empty=garden.plots.filter(p=>!p).length
 const disabled=busy||!quote.count||(planting&&garden.coins<quote.fee)
 return <GardenPanel title={planting?'Gieo tất cả':'Thu hoạch tất cả'} className="garden-bulk-dialog" dismissible={!busy} onClose={onClose}><div className="garden-bulk-body">
  {planting&&<label className="garden-bulk-seed">Chọn hạt giống<select value={flower} disabled={busy} onChange={e=>setFlower(e.target.value)}>{!flowers.length&&<option value="">Bạn chưa có hạt giống phù hợp</option>}{flowers.map(f=><option key={f.id} value={f.id}>{f.name} · {garden.seeds[f.id]} hạt</option>)}</select></label>}
  <p>{planting?`Gieo ${quote.count}/${empty} ô trống bằng hạt đang có. Không tự mua thêm hạt.`:`Thu hoạch ${quote.count} cây đã chín trong vườn này.`}</p>
  <dl><div><dt>{planting?'Giá trị hạt theo giá hiện tại':'Giá trị thu hoạch'}</dt><dd>{formatDua(quote.value)} DUA</dd></div><div><dt>Phí thao tác hàng loạt · 5%</dt><dd>{formatDua(quote.fee)} DUA</dd></div><div className="garden-bulk-total"><dt>{planting?'Cần thanh toán':'Bạn thực nhận'}</dt><dd><Coins size={16}/>{formatDua(planting?quote.fee:quote.value-quote.fee)} DUA</dd></div></dl>
  <small>Phí làm tròn lên đến DUA nguyên. Làm từng ô không mất phí.</small>
  {planting&&garden.coins<quote.fee&&<p role="alert">Bạn thiếu {formatDua(quote.fee-garden.coins)} DUA để trả phí.</p>}
  {error&&<p role="alert">{error}</p>}
  <div className="garden-bulk-buttons"><button disabled={busy} onClick={onClose}>Để sau</button><button className="garden-primary-button" disabled={disabled} onClick={()=>void onConfirm({type,flower:planting?flower:undefined,bulkQuote:{count:quote.count,value:quote.value,fee:quote.fee}})}>{planting?<Sprout size={17}/>:<Hand size={17}/>} {busy?'Đang xử lý…':planting?`Xác nhận gieo ${quote.count} ô`:`Xác nhận thu hoạch ${quote.count} cây`}</button></div>
 </div></GardenPanel>
}
