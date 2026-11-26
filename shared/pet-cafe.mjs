export const CAFE_TABLES = [
 {id:'leaf',name:'Tán Lá',number:'01',x:29,y:43,color:'#51745b',light:'#e4edda'},
 {id:'sun',name:'Nắng Mai',number:'02',x:71,y:43,color:'#b07b35',light:'#f6e9c7'},
 {id:'cloud',name:'Mây Êm',number:'03',x:29,y:72,color:'#6b8490',light:'#e3ecec'},
 {id:'flower',name:'Hoa Nhỏ',number:'04',x:71,y:72,color:'#ac6e62',light:'#f5e2d9'},
]
export const CAFE_SEATS = [{x:-6,y:-2.6},{x:0,y:-5},{x:6,y:-2.6},{x:-6,y:4.5},{x:0,y:7.5},{x:6,y:4.5}]

export const CAFE_LOBBY_CAPACITY = 50
export const CAFE_SEATED_CAPACITY = CAFE_TABLES.length * CAFE_SEATS.length

// Prices are integer tenths of a DUA, matching the shared wallet.
export const CAFE_DRINKS = [
 {id:'water',name:'Nước lọc',category:'light',kind:'drink',price:100000,description:'Một ly nước mát, nhẹ nhàng thôi.',color:'#b5d6de'},
 {id:'black-coffee',name:'Cà phê đen',category:'coffee',kind:'drink',price:150000,description:'Đậm thơm cho một buổi gặp gỡ.',color:'#805538'},
 {id:'milk-coffee',name:'Cà phê sữa',category:'coffee',kind:'drink',price:200000,description:'Cà phê quyện một chút sữa ngọt.',color:'#b48762'},
 {id:'bac-xiu',name:'Bạc xỉu',category:'coffee',kind:'drink',price:250000,description:'Nhiều sữa hơn, dịu dàng hơn.',color:'#ddc7a7'},
 {id:'latte',name:'Latte',category:'coffee',kind:'drink',price:300000,description:'Một lớp bọt sữa mềm và ấm.',color:'#c79c74'},
 {id:'classic-milk-tea',name:'Trà sữa truyền thống',category:'milk-tea',kind:'drink',price:450000,description:'Trà thơm, sữa béo và trân châu xinh.',color:'#c49a76'},
 {id:'creme-milk-tea',name:'Trà sữa trứng cháy',category:'milk-tea',kind:'drink',price:450000,description:'Lớp kem trứng và đường cháy vàng.',color:'#e1b55d'},
 {id:'matcha-milk',name:'Matcha sữa',category:'milk-tea',kind:'drink',price:450000,description:'Một chút xanh dịu cho buổi gặp gỡ.',color:'#91ad72'},
 {id:'pineapple-tea',name:'Trà dứa',category:'light',kind:'drink',price:250000,description:'Một ly vàng tươi, thơm hương dứa.',color:'#e7b654'},
 {id:'berry-soda',name:'Soda dâu',category:'light',kind:'drink',price:250000,description:'Một ly hồng xinh cho cuộc hẹn nhỏ.',color:'#d79aab'},
 {id:'spicy-noodles',name:'Mì cay',category:'food',kind:'food',price:500000,description:'Một tô mì nóng cho chiếc bụng đói.',color:'#cc815d'},
 {id:'fries',name:'Khoai tây chiên',category:'food',kind:'food',price:300000,description:'Một phần khoai vàng, giòn thơm.',color:'#e8bb62'},
]

export const CAFE_DRINK_DURATION_MS = 60 * 60 * 1000


export const CAFE_TEACHER_RESULT_MS = {answer:3000, winner:3000, count:2000, explanation:5000, transition:2000}

export const CAFE_TREE_POSITION={x:60,y:422/7}
const treeBounds={left:55.5,right:65.5,top:58,bottom:62}
const treeClearance=.3

// Compare each movement segment to the tree's footprint in room coordinates.
export function cafeWalkIsClear(from,to){
 let entry=0,exit=1
 for(const [axis,min,max] of [['x',treeBounds.left,treeBounds.right],['y',treeBounds.top,treeBounds.bottom]]){
  const direction=to[axis]-from[axis]
  if(!direction){
   if(from[axis]<min||from[axis]>max)return true
   continue
  }
  const near=(min-from[axis])/direction,far=(max-from[axis])/direction
  entry=Math.max(entry,Math.min(near,far))
  exit=Math.min(exit,Math.max(near,far))
  if(entry>exit)return true
 }
 return false
}

export function cafeWalkPoint(point){
 const x=Math.max(8,Math.min(92,point.x)),y=Math.max(30,Math.min(86,point.y))
 const bounded={x,y}
 if(cafeWalkIsClear(bounded,bounded))return bounded
 const {left,right,top,bottom}=treeBounds
 const exits=[{x:left-treeClearance,y},{x:right+treeClearance,y},{x,y:top-treeClearance},{x,y:bottom+treeClearance}]
 return exits.reduce((nearest,exit)=>Math.hypot(exit.x-x,exit.y-y)<Math.hypot(nearest.x-x,nearest.y-y)?exit:nearest)
}

const treeCorners=[
 {x:treeBounds.left-treeClearance,y:treeBounds.top-treeClearance},
 {x:treeBounds.right+treeClearance,y:treeBounds.top-treeClearance},
 {x:treeBounds.right+treeClearance,y:treeBounds.bottom+treeClearance},
 {x:treeBounds.left-treeClearance,y:treeBounds.bottom+treeClearance},
]
const walkDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

export function cafeWalkWaypoint(from,to){
 if(cafeWalkIsClear(from,to))return to
 let shortest=Infinity,waypoint=from
 for(const first of treeCorners){
  if(walkDistance(from,first)<1e-7||!cafeWalkIsClear(from,first))continue
  for(const last of treeCorners){
   if(!cafeWalkIsClear(first,last)||!cafeWalkIsClear(last,to))continue
   const length=walkDistance(from,first)+walkDistance(first,last)+walkDistance(last,to)
   if(length<shortest){shortest=length;waypoint=first}
  }
 }
 return waypoint
}
