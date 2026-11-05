export function foundationChartScale(values:number[],unit:string){
 const min=Math.min(0,...values),max=Math.max(0,...values)
 if(max===min)return {lower:0,upper:1,range:1,ticks:[0,1]}
 const rough=(max-min)/4,base=10**Math.floor(Math.log10(rough)),fraction=rough/base
 let step=(fraction<=1?1:fraction<=2?2:fraction<=2.5?2.5:fraction<=5?5:10)*base
 if(/^(đơn|yêu cầu|lượt đếm|lượt phát hiện)$/.test(unit)&&values.every(Number.isInteger))step=Math.max(1,step)
 const lower=Math.floor(min/step)*step,upper=unit==='%'&&max<=100?Math.min(100,Math.ceil(max/step)*step):Math.ceil(max/step)*step
 const ticks=Array.from({length:Math.round((upper-lower)/step)+1},(_,i)=>{
  const value=lower+i*step
  return Math.abs(value)<step*1e-8?0:value
 })
 return {lower,upper,range:upper-lower,ticks}
}
