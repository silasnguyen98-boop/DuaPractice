import {CAFE_TABLES} from '../shared/pet-cafe.mjs'
export type PendingCafeOrder={requestId:string;drinkId:string;tableId:string;seat:number;expectedPrice:number}
const key=(userId:string)=>`dua-cafe-order-pending:${userId}`
export function saveCafeOrder(userId:string,order:PendingCafeOrder|null){try{if(order)sessionStorage.setItem(key(userId),JSON.stringify(order));else sessionStorage.removeItem(key(userId))}catch{/* The current in-memory request still protects retries. */}}
export function readCafeOrder(userId:string):PendingCafeOrder|null{try{const o=JSON.parse(sessionStorage.getItem(key(userId))??'null');return o&&/^[A-Za-z0-9_-]{16,80}$/.test(o.requestId)&&typeof o.drinkId==='string'&&CAFE_TABLES.some(t=>t.id===o.tableId)&&Number.isInteger(o.seat)&&o.seat>=0&&o.seat<6&&Number.isSafeInteger(o.expectedPrice)&&o.expectedPrice>0?o:null}catch{return null}}
