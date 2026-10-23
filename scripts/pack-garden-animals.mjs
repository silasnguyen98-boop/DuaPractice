// Sprite extraction/atlas packing only: keep generated pixels and alpha unchanged.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const require=createRequire(import.meta.url),{PNG}=require('../node_modules/playwright-core/lib/utilsBundle.js')
export function packSprites(input,output,metadata,species,columns=3,aligned=false){
 const im=PNG.sync.read(readFileSync(input)),seen=new Uint8Array(im.width*im.height),parts=[]
 for(let n=0;n<seen.length;n++){
  if(seen[n]||im.data[n*4+3]<40)continue
  const stack=[n],pixels=[];let x0=im.width,y0=im.height,x1=0,y1=0;seen[n]=1
  while(stack.length){const p=stack.pop(),x=p%im.width,y=Math.floor(p/im.width);pixels.push(p);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
   for(const v of[p-1,p+1,p-im.width,p+im.width])if(v>=0&&v<seen.length&&!seen[v]&&im.data[v*4+3]>=40){seen[v]=1;stack.push(v)}
  }
  if(pixels.length>1000){const padded=new Set(pixels);for(const p of pixels)for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const v=p+dy*im.width+dx;if(v>=0&&v<seen.length&&im.data[v*4+3]>0&&im.data[v*4+3]<40)padded.add(v)}parts.push({x:x0-2,y:y0-2,w:x1-x0+5,h:y1-y0+5,pixels:[...padded]})}
 }
 if(parts.length!==species.length*columns)throw Error(`Expected ${species.length*columns} connected sprites; found ${parts.length}`)
 parts.sort((a,b)=>a.y-b.y)
 const cw=aligned?Math.ceil(im.width/columns)+40:Math.max(...parts.map(p=>p.w))+40,ch=Math.max(...parts.map(p=>p.h))+40,out=new PNG({width:cw*columns,height:ch*species.length}),frames={}
 for(let row=0;row<species.length;row++){
  const cells=parts.slice(row*columns,(row+1)*columns).sort((a,b)=>a.x-b.x);frames[species[row]]=[]
  cells.forEach((p,column)=>{const x=aligned?column*cw+20+p.x-column*Math.ceil(im.width/columns):column*cw+Math.floor((cw-p.w)/2),y=row*ch+ch-p.h-20
   for(const pixel of p.pixels){const ox=pixel%im.width-p.x+x,oy=Math.floor(pixel/im.width)-p.y+y;im.data.copy(out.data,(oy*out.width+ox)*4,pixel*4,pixel*4+4)}
   frames[species[row]].push(aligned?[column*cw,row*ch,cw,ch]:[x,y,p.w,p.h])
  })
 }
 writeFileSync(output,PNG.sync.write(out));writeFileSync(metadata,JSON.stringify({width:out.width,height:out.height,frames},null,2)+'\n')
 console.log(`Packed ${parts.length} transparent sprites into ${output}`)
}
if(process.argv[1]?.endsWith('pack-garden-animals.mjs'))packSprites('public/images/garden/animals-matching-v5.png','public/images/garden/animals-matching-v5-packed.png','src/gardenMatchingFrames.json',['pig','sheep','cat','cow','goldfish','koi'])
