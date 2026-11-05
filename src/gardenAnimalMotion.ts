import {rabbitHop} from './gardenRabbitHop'
import {farmRandom,type FarmPoint} from './gardenAnimalNavigation'
import {gardenAnimalProfiles} from './gardenAnimalProfiles'
import {animalLegRig} from './gardenAnimalRig'
type Joints={carriage:string;upper:string;lower:string;foot:string}
type Sample={at:number;position:FarmPoint;direction:number;head:number;tail:number}
type Step={from:number;to:number;cycle:number;cycles:number;stride:number;dx:number;dy:number}
export function gardenAnimalMotion({species,seed,width,start,routes}:{species:string;seed:string;width:number;start:FarmPoint;routes:FarmPoint[][]}){
 const random=farmRandom(seed),profile=gardenAnimalProfiles[species]??gardenAnimalProfiles.chicken,rig=animalLegRig(species),scale=width/rig.viewWidth
 const stride=profile.stride*width/profile.width,speed=profile.speed*width/profile.width
 let point=start,direction=random()>.5?1:-1,time=0,cycles=0
 const samples:Sample[]=[],steps:Step[]=[],schedule:{activity:string;from:number;to:number}[]=[]
 const sample=(at:number,head=0,tail=0)=>samples.push({at,position:point,direction,head,tail})
 const solve=(x:number,y:number,carriage=0):Joints=>{
  const distance=Math.min(rig.length*2-.01,Math.max(1,Math.hypot(x,y))),bend=Math.acos(distance/(2*rig.length)),upper=(Math.atan2(-x,y)-bend)*180/Math.PI,lower=bend*360/Math.PI
  return {carriage:`translateY(${carriage}px)`,upper:`rotate(${upper}deg)`,lower:`rotate(${lower}deg)`,foot:`rotate(${-upper-lower}deg)`}
 }
 const neutral=()=>rig.phases.map(()=>solve(0,rig.ground-rig.hip))
 const idle=(index:number)=>{
  const activity=(species==='chicken'?['look','peck','scratch','stretch']:['look','graze','rest','sniff'])[index%4],duration=1.3+random()*1.5,begin=time
  schedule.push({activity,from:begin,to:begin+duration})
  for(let i=0;i<=12;i++){const p=i/12,e=Math.sin(Math.PI*p)**2;sample(begin+p*duration,activity==='graze'||activity==='peck'?-9*e:Math.sin(p*Math.PI*2)*e*3,Math.sin(p*Math.PI*4)*e*5)}
  time+=duration
 }
 const turn=(next:number)=>{
  if(next===direction)return
  schedule.push({activity:'turn',from:time,to:time+.28});sample(time+.14);direction=next;sample(time+.15);sample(time+.28);time+=.28
 }
 sample(0)
 routes.forEach((route,index)=>{
  idle(index)
  for(const destination of route){
   const dx=destination.x-point.x,dy=destination.y-point.y,distance=Math.hypot(dx,dy)
   if(distance<.1)continue
   turn(dx>1?-1:dx< -1?1:direction)
   // The hidden hip can move inside the body, keeping the visible legs short.
   const segmentStride=stride
   const duration=distance/speed,cycleCount=species==='rabbit'?Math.max(1,Math.round(distance/segmentStride)):distance/segmentStride
   sample(time);steps.push({from:time,to:time+duration,cycle:cycles,cycles:cycleCount,stride:segmentStride,dx:dx/distance,dy:dy/distance})
   schedule.push({activity:'walk',from:time,to:time+duration})
   point=destination;time+=duration;cycles+=cycleCount;sample(time)
  }
 })
 if(!routes.length)idle(0)
 turn(samples[0].direction);point=start;sample(time+.3);time+=.3
 const bodyFrames:Keyframe[]=[],pawFrames:Keyframe[]=[]
 if(species==='rabbit')for(const step of steps){
  const count=Math.max(2,Math.ceil(step.cycles*32))
  for(let i=0;i<=count;i++){
   const p=i/count,pose=rabbitHop(step.cycle+step.cycles*p),offset=(step.from+(step.to-step.from)*p)/time
   bodyFrames.push({offset,transform:`translateY(${-pose.lift*scale}px) rotate(${pose.tilt}deg)`})
   pawFrames.push({offset,transform:`rotate(${pose.paws}deg)`})
  }
 }
 const frames=(part:'head'|'tail')=>samples.map(s=>({offset:s.at/time,transform:`rotate(${s[part]}deg)`}))
 return {
  duration:time*1000,schedule,
  position:samples.map(s=>({offset:s.at/time,transform:`translate3d(${s.position.x}px,${s.position.y}px,0)`,zIndex:Math.round(s.position.y)})),
  facing:samples.map(s=>({offset:s.at/time,transform:`scaleX(${s.direction})`,easing:'steps(1, end)'})),
  forepaws:[{offset:0,transform:'rotate(-8deg)'},...pawFrames,{offset:1,transform:'rotate(-8deg)'}],
  body:[{offset:0,transform:'translateY(0px) rotate(0deg)'},...bodyFrames,{offset:1,transform:'translateY(0px) rotate(0deg)'}],head:frames('head'),tail:frames('tail'),wing:[{transform:'rotate(0deg)'},{transform:'rotate(0deg)'}],
  snakeAt(milliseconds:number){
   const t=((milliseconds/1000)%time+time)%time,step=steps.find(step=>t>=step.from&&t<=step.to),phase=step?(step.cycle+step.cycles*(t-step.from)/(step.to-step.from))*Math.PI*2:0
   return Array.from({length:13},(_,i)=>({x:25+i*6,y:91+Math.sin(i*.72-phase)*(step?5:2)}))
  },
  jointAt(milliseconds:number){
   const t=((milliseconds/1000)%time+time)%time
   let lo=0,hi=steps.length-1,step:Step|undefined
   while(lo<=hi){const mid=(lo+hi)>>1,current=steps[mid];if(t<current.from)hi=mid-1;else if(t>current.to)lo=mid+1;else{step=current;break}}
   if(!step)return neutral()
   const progress=(t-step.from)/(step.to-step.from),cycle=step.cycle+step.cycles*progress
   if(species==='rabbit'){const pose=rabbitHop(cycle);return rig.phases.map(()=>solve(pose.reach,rig.ground-rig.hip-pose.tuck))}
   return rig.phases.map(offset=>{
    const p=(cycle+offset)%1,stance=.6,swing=p<stance?0:Math.sin((p-stance)/(1-stance)*Math.PI),travel=p<stance?-1+2*p/stance:Math.cos((p-stance)/(1-stance)*Math.PI),amplitude=step.stride*stance/(2*scale)
    return solve(amplitude*Math.abs(step.dx)*travel,rig.ground-rig.hip-swing*(species==='rabbit'?2.5:2),-amplitude*step.dy*travel)
   })
  },
 }
}
