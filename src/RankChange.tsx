import './RankChange.css'
export type RankMovement={rankChange?:number|null;isNew?:boolean}
export default function RankChange({entry}:{entry?:RankMovement|null}){
 const change=entry?.rankChange
 const label=entry?.isNew?'Mới vào top 10':change==null?'Chưa có dữ liệu so sánh với lần chốt trước':change>0?`Tăng ${change} hạng so với lần chốt trước`:change<0?`Giảm ${-change} hạng so với lần chốt trước`:'Giữ nguyên hạng so với lần chốt trước'
 return <span className={`rank-change ${entry?.isNew?'is-new':change!=null&&change>0?'is-up':change!=null&&change<0?'is-down':'is-stable'}`} aria-label={label} title={label}>{entry?.isNew?'Mới':change?`${change>0?'↑':'↓'} ${Math.abs(change)}`:'—'}</span>
}
