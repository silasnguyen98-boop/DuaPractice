export const CAFE_TABLES: {id:string;name:string;number:string;x:number;y:number;color:string;light:string}[]
export const CAFE_SEATS: {x:number;y:number}[]
export const CAFE_LOBBY_CAPACITY: number
export const CAFE_SEATED_CAPACITY: number
export const CAFE_DRINKS: {id:string;name:string;description:string;color:string;category:string;kind:string;price:number}[]
export const CAFE_DRINK_DURATION_MS: number

export const CAFE_TEACHER_RESULT_MS: Readonly<Record<'answer' | 'winner' | 'count' | 'explanation' | 'transition', number>>

type CafeWalkPoint = {x:number;y:number}
export const CAFE_TREE_POSITION: CafeWalkPoint
export function cafeWalkIsClear(from:CafeWalkPoint,to:CafeWalkPoint):boolean
export function cafeWalkPoint(point:CafeWalkPoint):CafeWalkPoint
export function cafeWalkWaypoint(from:CafeWalkPoint,to:CafeWalkPoint):CafeWalkPoint
