export type FarmPoint={x:number;y:number}
export type FarmRect={left:number;top:number;right:number;bottom:number}
export function farmRandom(seed:string){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296}}
export function createFarmNavigation({width,height,animalWidth,animalHeight,obstacles,groundTop=0}:{width:number;height:number;animalWidth:number;animalHeight:number;obstacles:FarmRect[];groundTop?:number}){
 const margin=8,step=24,left=animalWidth/2+margin,right=width-animalWidth/2-margin,top=Math.max(animalHeight+margin,groundTop+animalHeight+margin),bottom=height-margin
 const blocked=obstacles.map(r=>({left:r.left-animalWidth/2-margin,right:r.right+animalWidth/2+margin,top:r.top-margin,bottom:r.bottom+animalHeight+margin}))
 const clear=(a:FarmPoint,b:FarmPoint)=>[a,b].every(p=>p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom)&&!blocked.some(r=>{
  let enter=0,exit=1
  for(const [start,delta,min,max]of[[a.x,b.x-a.x,r.left,r.right],[a.y,b.y-a.y,r.top,r.bottom]]){
   if(Math.abs(delta)<.0001){if(start<min||start>max)return false;continue}
   const lo=(min-start)/delta,hi=(max-start)/delta;enter=Math.max(enter,Math.min(lo,hi));exit=Math.min(exit,Math.max(lo,hi));if(enter>exit)return false
  }
  return enter<=exit
 })
 const cols=Math.max(1,Math.floor((right-left)/step)+1),rows=Math.max(1,Math.floor((bottom-top)/step)+1),points:FarmPoint[]=[],grid=new Int32Array(cols*rows).fill(-1)
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const p={x:left+x*step,y:top+y*step};if(clear(p,p)){grid[y*cols+x]=points.length;points.push(p)}}
 const links:number[][]=points.map(()=>[])
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const a=grid[y*cols+x];if(a<0)continue
  for(const [nx,ny]of[[x+1,y],[x,y+1],[x+1,y+1],[x-1,y+1]])if(nx>=0&&nx<cols&&ny<rows){const b=grid[ny*cols+nx];if(b>=0&&clear(points[a],points[b])){links[a].push(b);links[b].push(a)}}
 }
 const visited=new Uint8Array(points.length);let component:number[]=[]
 for(let i=0;i<points.length;i++)if(!visited[i]){const list=[i];visited[i]=1;for(let j=0;j<list.length;j++)for(const n of links[list[j]])if(!visited[n]){visited[n]=1;list.push(n)}if(list.length>component.length)component=list}
 function path(from:number,to:number){
  const prev=new Int32Array(points.length).fill(-1),queue=[from];prev[from]=from
  for(let i=0;i<queue.length&&prev[to]<0;i++)for(const n of links[queue[i]])if(prev[n]<0){prev[n]=queue[i];queue.push(n)}
  if(prev[to]<0)return [points[from]]
  const ids=[to];while(ids.at(-1)!==from)ids.push(prev[ids.at(-1)!]);ids.reverse()
  const simple:FarmPoint[]=[];let i=0
  while(i<ids.length-1){let next=ids.length-1;while(next>i+1&&!clear(points[ids[i]],points[ids[next]]))next--;simple.push(points[ids[next]]);i=next}
  return simple
 }
 return {route(from:FarmPoint,to:FarmPoint){
  if(clear(from,to))return [to]
  if(!component.length)return []
  const nearest=(p:FarmPoint)=>component.reduce((best,n)=>Math.hypot(points[n].x-p.x,points[n].y-p.y)<Math.hypot(points[best].x-p.x,points[best].y-p.y)?n:best,component[0])
  const a=nearest(from),b=nearest(to)
  if(!clear(from,points[a]))return []
  const result=[points[a],...path(a,b)]
  if(clear(points[b],to))result.push(to)
  return result
 },points:component.map(i=>points[i]),clear,routes(seed:string,index:number){
  if(!component.length)return {start:{x:width/2,y:height-10},routes:[] as FarmPoint[][]}
  const random=farmRandom(seed),nearest=(x:number,y:number)=>component.reduce((best,n)=>Math.hypot(points[n].x-x,points[n].y-y)<Math.hypot(points[best].x-x,points[best].y-y)?n:best,component[0])
  const anchors=[[.13,.45],[.52,.24],[.88,.35],[.89,.64],[.72,.93],[.38,.93],[.17,.62],[.49,.73]]
  const shift=(index+Math.floor(random()*anchors.length))%anchors.length
  const first=component[Math.floor(random()*component.length)];let current=first
  const routes:FarmPoint[][]=[]
  for(let i=0;i<anchors.length;i++){const a=anchors[(i+shift)%anchors.length],next=nearest((a[0]+(random()-.5)*.08)*width,(a[1]+(random()-.5)*.06)*height);if(next!==current){routes.push(path(current,next));current=next}}
  if(current!==first)routes.push(path(current,first))
  return {start:points[first],routes}
 }}
}
