import type {FarmPoint,FarmRect} from './gardenAnimalNavigation'

type Actor={node:HTMLElement;position:Animation;frames:Keyframe[];duration:number;width:number;height:number;clear:(a:FarmPoint,b:FarmPoint)=>boolean;tracks:Animation[];rate:number;waiting:number}
// Motion keyframes are immutable for the lifetime of a path. Parse once, then interpolate numbers.
const parsedPaths=new WeakMap<Keyframe[],{offset:number;x:number;y:number}[]>()
export function herdPoint(actor:Pick<Actor,'frames'|'duration'>,time:number):FarmPoint{
 const phase=((time%actor.duration)+actor.duration)%actor.duration/actor.duration,frames=parsedPaths.get(actor.frames)??actor.frames.map(frame=>{const matrix=new DOMMatrixReadOnly(frame.transform as string);return {offset:Number(frame.offset),x:matrix.m41,y:matrix.m42}})
 if(!parsedPaths.has(actor.frames))parsedPaths.set(actor.frames,frames)
 let lo=0,hi=frames.length-1
 while(hi-lo>1){const mid=(lo+hi)>>1;if(Number(frames[mid].offset)<=phase)lo=mid;else hi=mid}
 const a=frames[lo],b=frames[hi],t=Math.max(0,Math.min(1,(phase-Number(a.offset))/(Number(b.offset)-Number(a.offset)||1)))
 return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
}
export function createHerdSpacing(){
 const actors:Actor[]=[]
 let lastUpdate:number|null=null
 const center=(point:FarmPoint,actor:Actor)=>({x:point.x,y:point.y-actor.height*.5})
 return {
  add(actor:Omit<Actor,'rate'|'waiting'>,preferred:number){
   const next={...actor,rate:1,waiting:0}
   // Choose separate starting positions even when all sixteen pets are the same species.
   let best=preferred,score=-Infinity
   for(let i=0;i<96;i++){
    const time=actor.duration*((preferred/actor.duration+i*.61803398875)%1),p=center(herdPoint(actor,time),next)
    const distance=actors.reduce((min,other)=>{const q=center(herdPoint(other,Number(other.position.currentTime??0)),other);return Math.min(min,Math.hypot((p.x-q.x)/((actor.width+other.width)*.45+10),(p.y-q.y)/((actor.height+other.height)*.35+10)))},Infinity)
    if(distance>score){best=time;score=distance}if(score>2)break
   }
   actors.push(next);return best
  },
  overlaps(rect:FarmRect){
   return actors.some(actor=>{
    const p=herdPoint(actor,Number(actor.position.currentTime??0)),x=p.x,y=p.y
    return x-actor.width/2<rect.right&&x+actor.width/2>rect.left&&y-actor.height<rect.bottom&&y>rect.top
   })
  },
  update(now=performance.now()){
   const dt=lastUpdate===null?1/60:Math.min(.1,Math.max(0,(now-lastUpdate)/1000));lastUpdate=now
   const times=actors.map(a=>Number(a.position.currentTime??0))
   const points=actors.map((a,i)=>center(herdPoint(a,times[i]),a))
   const locked=actors.map(a=>a.position.playState!=='running')
   const futureOffsets=[400,800,1000,1200,1800]
   const future=actors.map((a,i)=>futureOffsets.map(offset=>locked[i]?points[i]:center(herdPoint(a,times[i]+offset),a)))
   const targets=actors.map(()=>1)
   for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){
    const a=actors[i],b=actors[j],p=points[i],q=points[j]
    const minX=(a.width+b.width)*.39+4,minY=(a.height+b.height)*.23+4
    const distance=(x:FarmPoint,y:FarmPoint)=>Math.hypot((x.x-y.x)/minX,(x.y-y.y)/minY)
    const current=distance(p,q)
    if(current>4)continue
    const nextA=future[i][2],nextB=future[j][2]
    const va={x:nextA.x-p.x,y:nextA.y-p.y},vb={x:nextB.x-q.x,y:nextB.y-q.y}
    let closest=current
    for(const sample of [0,1,3,4]){
     const pa=future[i][sample],pb=future[j][sample]
     closest=Math.min(closest,distance(pa,pb))
    }
    // Look ahead on their existing paths. Animals already passing each other keep going.
    if(closest>=1.12||closest>=current-.035)continue
    const movingA=Math.hypot(va.x,va.y),movingB=Math.hypot(vb.x,vb.y)
    let yielding=j
    if(locked[j]||movingB<.5)yielding=i
    else if(locked[i]||movingA<.5)yielding=j
    else if((va.x*vb.x+va.y*vb.y)/(movingA*movingB)>.65){
     // In a line, the follower slows down instead of pushing the leader.
     yielding=(p.x-q.x)*va.x+(p.y-q.y)*va.y<0?i:j
    }
    if(!locked[yielding])targets[yielding]=Math.min(targets[yielding],Math.max(0,Math.min(.65,(closest-.55)*1.3)))
   }
   for(let i=0;i<actors.length;i++){
    const actor=actors[i];if(locked[i])continue
    actor.waiting=targets[i]<.2?actor.waiting+dt:0
    // A short cautious crawl prevents a busy narrow path from locking the herd forever.
    const target=actor.waiting>2.5?Math.max(.18,targets[i]):targets[i]
    const step=dt*(target<actor.rate?2.4:.8)
    const next=actor.rate+Math.max(-step,Math.min(step,target-actor.rate))
    if(Math.abs(next-actor.rate)<.001)continue
    actor.rate=next
    for(const animation of actor.tracks)animation.updatePlaybackRate(next)
   }
  },
 }
}
