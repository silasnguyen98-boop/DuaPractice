export type SpendReceipt={id:string;amount:number;balance:number;label:string;transfer?:boolean}
export function reportGardenSpend(value:unknown,before:number|null|undefined,label?:string,transfer=false,chargedAmount?:number|null){
 const g=value as {coins?:number;version?:number;history?:{event:string;label:string}[]}|undefined
 if(!g||!Number.isSafeInteger(g.coins)||!Number.isSafeInteger(g.version))return
 const amount=chargedAmount??(Number.isSafeInteger(before)?before!-g.coins!:0)
 if(!Number.isSafeInteger(amount)||amount<=0)return
 const entry=g.history?.[0]
 window.dispatchEvent(new CustomEvent<SpendReceipt>('datalab-dua-spent',{detail:{id:`${g.version}:${entry?.event??''}`,amount,balance:g.coins!,label:label??entry?.label??'Thanh toán thành công',transfer:transfer||entry?.event.startsWith('pet-bank:deposit:')||false}}))
}
