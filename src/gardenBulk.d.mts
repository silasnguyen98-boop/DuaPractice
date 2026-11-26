import type {GardenState} from './gardenModel'
export type GardenBulkQuote={count:number;value:number;fee:number;plots:number[]}
export function gardenBulkFee(value:number):number
export function gardenBulkQuote(state:GardenState,catalog:{flowers:{id:string;price:number;coins:number;growth:number;rare?:boolean;garden?:string;gardens?:string[]}[]},type:'plant-all'|'harvest-all',flowerId?:string,now?:number):GardenBulkQuote
