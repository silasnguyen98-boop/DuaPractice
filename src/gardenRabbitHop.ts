// One shared hop cycle drives the body and both hind legs together.
export function rabbitHop(cycle:number){
 const phase=((cycle%1)+1)%1
 if(phase<.18){const crouch=Math.sin(phase/.18*Math.PI)*2;return {lift:-crouch,tuck:crouch,reach:0,tilt:0,paws:-8}}
 if(phase<.86){const flight=(phase-.18)/.68,arc=Math.sin(flight*Math.PI);return {lift:14*arc,tuck:5*arc,reach:3*Math.sin(flight*Math.PI*2),tilt:4*Math.sin(flight*Math.PI*2),paws:-8-18*arc}}
 const crouch=Math.sin((phase-.86)/.14*Math.PI)*1.5
 return {lift:-crouch,tuck:crouch,reach:0,tilt:0,paws:-8}
}
