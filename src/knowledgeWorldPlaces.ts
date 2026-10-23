import {BookOpen,Dumbbell,ShoppingBag,Sprout,Swords,Trophy} from 'lucide-react'
import type {LearningRoute} from './routeModel'
export type WorldPlace={id:string;title:string;description:string;icon:typeof BookOpen;x:number;y:number;section?:LearningRoute['section'];href?:string;art:'study'|'garden'|'arena'|'shop'|'gym'|'fame'}
// Coordinates are percentages of the map. Add destinations here; paths and shortcuts follow automatically.
export const worldPlaces:WorldPlace[]=[
 {id:'study',title:'Khu tự học',description:'Không gian học tập của bạn',icon:BookOpen,x:27,y:29,section:'library',href:'/theory',art:'study'},
 {id:'garden',title:'Vườn tri thức',description:'Trồng cây · Nuôi thú cưng',icon:Sprout,x:24,y:65,section:'garden',href:'/garden',art:'garden'},
 {id:'arena',title:'Đấu trường tri thức',description:'Kết nối · Thử sức cùng nhau',icon:Swords,x:75,y:30,section:'arena',href:'/arena',art:'arena'},
 {id:'gym',title:'Phòng Gym',description:'Rèn kỹ năng qua thực hành',icon:Dumbbell,x:77,y:66,section:'practice-library',href:'/practice',art:'gym'},
 {id:'fame',title:'Sảnh danh vọng',description:'Tỏa sáng trên bảng xếp hạng',icon:Trophy,x:51,y:21,section:'leaderboard',href:'/leaderboard',art:'fame'},
 {id:'shop',title:'Khu mua sắm',description:'Đổi DUA · Voucher & khung avatar',section:'shop',href:'/shop',icon:ShoppingBag,x:50,y:74,art:'shop'},
]
export const worldHub={x:50,y:48}
