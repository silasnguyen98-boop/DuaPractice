import {formatDua} from './duaCurrency.mjs'
import {levelFromXP} from './experienceCurve.mjs'
export type PosterEntry={rank:number;name:string;image?:string|null;points:number;level?:number}
export type PosterData={entries:PosterEntry[];total:number;wealth:boolean;snapshotAt?:number;period:'week'|'previous-week'|'month'|'all'}
export function posterPeriod(period:PosterData['period'],now=new Date()) {
 if(period==='all')return 'Toàn bộ thời gian'
 if(period==='month')return now.toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',month:'long',year:'numeric'})
 const local=new Date(now.getTime()+7*3600000)
 const monday=new Date(Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate()-(local.getUTCDay()+6)%7-(period==='previous-week'?7:0)))
 const end=new Date(monday.getTime()+6*86400000)
 const label=(date:Date)=>date.toLocaleDateString('vi-VN',{timeZone:'UTC',day:'2-digit',month:'2-digit'})
 return `${label(monday)} – ${label(end)}/${end.getUTCFullYear()}`
}
async function avatar(url?:string|null):Promise<HTMLImageElement|null> {
 if(!url)return null
 return new Promise(resolve=>{
  const img=new Image();img.crossOrigin='anonymous'
  const timer=setTimeout(()=>{img.src='';resolve(null)},4000)
  img.onload=()=>{clearTimeout(timer);resolve(img)}
  img.onerror=()=>{clearTimeout(timer);resolve(null)}
  img.src=url
 })
}
async function renderMascot(source: SVGSVGElement) {
 const svg=source.cloneNode(true) as SVGSVGElement
 svg.setAttribute('width','320')
 svg.setAttribute('height','320')
 const markup=new XMLSerializer().serializeToString(svg)
 const url=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml;charset=utf-8'}))
 try {
  const image=new Image()
  image.src=url
  await image.decode()
  return image
 } finally {
  URL.revokeObjectURL(url)
 }
}

export async function drawLeaderboardPoster(canvas:HTMLCanvasElement,data:PosterData,story:boolean,mascot:SVGSVGElement) {
 canvas.width=1080
 canvas.height=story?1920:1350
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error('Trình duyệt chưa hỗ trợ tạo ảnh.')
 const entries=data.entries.slice(0,10)
 const [character,portraits]=await Promise.all([
  renderMascot(mascot),
  Promise.all(entries.map(entry=>avatar(entry.image))),
  document.fonts.load('900 64px Nunito'),
 ])
 const ink='#224533',muted='#52664e',line='#dce5ce',green='#346741',paper='#fffef8',gold='#79521e'
 const font=(size:number,weight:number)=>`${weight} ${size}px Nunito, system-ui, sans-serif`
 const text=(value:string,x:number,y:number,size:number,color=ink,weight=700,align:CanvasTextAlign='left',maxWidth?:number)=>{
  ctx.font=font(size,weight)
  ctx.fillStyle=color
  ctx.textAlign=align
  ctx.fillText(value,x,y,maxWidth)
 }
 const rounded=(x:number,y:number,width:number,height:number,radius:number,fill:string,border?:string)=>{
  ctx.beginPath()
  ctx.roundRect(x,y,width,height,radius)
  ctx.fillStyle=fill
  ctx.fill()
  if(border){ctx.strokeStyle=border;ctx.lineWidth=2;ctx.stroke()}
 }
 const ellipse=(x:number,y:number,rx:number,ry:number,color:string)=>{
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  ctx.fillStyle=color
  ctx.fill()
 }
 const sparkle=(x:number,y:number,r:number,color:string)=>{
  ctx.beginPath()
  ctx.moveTo(x,y-r)
  ctx.quadraticCurveTo(x+r*.2,y-r*.2,x+r,y)
  ctx.quadraticCurveTo(x+r*.2,y+r*.2,x,y+r)
  ctx.quadraticCurveTo(x-r*.2,y+r*.2,x-r,y)
  ctx.quadraticCurveTo(x-r*.2,y-r*.2,x,y-r)
  ctx.fillStyle=color
  ctx.fill()
 }
 const crown=(x:number,y:number)=>{
  ctx.save()
  ctx.translate(x,y)
  ctx.beginPath()
  ctx.moveTo(-24,11)
  ctx.lineTo(-30,-14)
  ctx.lineTo(-12,-6)
  ctx.lineTo(0,-22)
  ctx.lineTo(12,-6)
  ctx.lineTo(30,-14)
  ctx.lineTo(24,11)
  ctx.closePath()
  ctx.fillStyle='#f7d272'
  ctx.strokeStyle='#966427'
  ctx.lineWidth=2
  ctx.fill()
  ctx.stroke()
  rounded(-24,11,48,7,3,'#dfa442')
  ctx.restore()
 }
 const fit=(value:string,width:number,size:number,weight:number)=>{
  ctx.font=font(size,weight)
  if(ctx.measureText(value).width<=width)return value
  const characters=Array.from(value)
  while(characters.length&&ctx.measureText(characters.join('')+'…').width>width)characters.pop()
  return characters.join('').trimEnd()+'…'
 }
 const winnerName=(value:string,width:number,size:number)=>{
  ctx.font=font(size,900)
  if(ctx.measureText(value).width<=width)return [value]
  const words=value.trim().split(/\s+/)
  let first=''
  while(words.length&&ctx.measureText(`${first} ${words[0]}`.trim()).width<=width){
   first=`${first} ${words.shift()}`.trim()
  }
  return first?[first,fit(words.join(' '),width,size,900)]:[fit(value,width,size,900)]
 }
 const portrait=(index:number,x:number,y:number,r:number)=>{
  const entry=entries[index],img=portraits[index]
  ctx.save()
  ctx.beginPath()
  ctx.arc(x,y,r,0,Math.PI*2)
  ctx.clip()
  ctx.fillStyle='#e7efda'
  ctx.fillRect(x-r,y-r,r*2,r*2)
  if(img){
   const side=Math.min(img.naturalWidth,img.naturalHeight)
   ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,x-r,y-r,r*2,r*2)
  }else{
   const initial=entry.name.trim().split(/\s+/).at(-1)?.charAt(0).toLocaleUpperCase('vi-VN')||'?'
   text(initial,x,y+r*.35,r,ink,900,'center')
  }
  ctx.restore()
 }
 const points=(entry:PosterEntry)=>data.wealth?formatDua(entry.points):entry.points.toLocaleString('vi-VN')

 ctx.fillStyle='#f5f6ec'
 ctx.fillRect(0,0,canvas.width,canvas.height)
 const headerY=story?120:48,headerH=story?340:264
 rounded(64,headerY+5,952,headerH,34,'#d6e1c6')
 rounded(64,headerY,952,headerH,34,'#edf4e1',line)
 ctx.save()
 ctx.clip()
 ellipse(884,headerY+headerH+15,246,116,'#e1edcf')
 ellipse(979,headerY+headerH+10,139,77,'#d7e8be')
 const haloY=headerY+headerH/2
 ellipse(861,haloY,story?126:105,story?126:105,'#f8fbe9')
 const mascotSize=story?294:248
 ctx.drawImage(character,861-mascotSize/2,haloY-mascotSize/2,mascotSize,mascotSize)
 sparkle(760,haloY-49,12,'#eaba57')
 sparkle(958,haloY+17,10,'#7da759')
 ctx.restore()

 const x=98
 const brandY=headerY+(story?66:54)
 text('DUA',x,brandY,38,ink,950)
 ctx.font=font(38,950)
 text('Edu',x+ctx.measureText('DUA').width+6,brandY,38,'#54873f',900)
 const periodLabel=data.period==='all'?'Toàn bộ thời gian':data.period==='month'?'Bảng xếp hạng tháng':data.period==='previous-week'?'Tuần trước':'Tuần này'
 const labelY=headerY+(story?127:108)
 ctx.font=font(20,850)
 rounded(x,labelY-26,ctx.measureText(periodLabel).width+34,36,12,'#dfeccf')
 text(periodLabel,x+17,labelY,20,green,850)
 const titleY=headerY+(story?207:174)
 text(data.wealth?'Top Tài Phiệt':'Top chăm học',x,titleY,story?68:64,ink,950,'left',590)
 const date=data.snapshotAt?`Bản chốt ${new Date(data.snapshotAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}`:data.wealth?'Tổng tài sản':posterPeriod(data.period)
 text(date,x,titleY+37,22,muted)
 text(`${data.total.toLocaleString('vi-VN')} người tham gia`,x,titleY+68,22,muted)

 const heroY=story?491:337,heroH=story?276:238
 if(entries.length){
  const winner=entries[0]
  rounded(64,heroY+5,952,heroH,30,'#e9d7a4')
  rounded(64,heroY,952,heroH,30,'#fff4d6','#eddda9')
  const px=187,py=heroY+heroH/2+5,pr=story?80:70
  ellipse(px,py,pr+8,pr+8,'#e9c472')
  ellipse(px,py,pr+3,pr+3,paper)
  portrait(0,px,py,pr)
  crown(px,py-pr-3)

  const winnerX=310,rankLabel=`Hạng ${winner.rank} · Dẫn đầu`
  ctx.font=font(20,850)
  rounded(winnerX,heroY+26,ctx.measureText(rankLabel).width+34,36,12,'#f4e3ae')
  text(rankLabel,winnerX+17,heroY+51,20,gold,850)
  const nameSize=story?49:45
  const names=winnerName(winner.name,668,nameSize)
  const nameY=heroY+(names.length>1?99:story?127:118)
  names.forEach((name,index)=>text(name,winnerX,nameY+index*(nameSize-5),nameSize,ink,900))
  const score=points(winner)
  const scoreY=heroY+(story?208:187)
  const scoreSize=story?58:52
  text(score,winnerX,scoreY,scoreSize,gold,950,'left',495)
  ctx.font=font(scoreSize,950)
  const unitX=winnerX+Math.min(495,ctx.measureText(score).width)+14
  text(data.wealth?'DUA':`XP · Level ${winner.level??levelFromXP(winner.points)}`,unitX,scoreY,23,muted,800,'left',980-unitX)
 }else{
  rounded(64,heroY,952,heroH,30,paper,line)
  text('Chưa có người xếp hạng trong kỳ này.',x,heroY+heroH/2+10,27,muted)
 }

 const listY=story?804:602,headerHeight=story?70:57,rowH=story?80:56
 const listHeight=headerHeight+Math.max(0,entries.length-1)*rowH+10
 rounded(64,listY,952,listHeight,28,paper,line)
 rounded(76,listY+10,928,headerHeight-12,16,'#eef4e5')
 text('Hạng',116,listY+headerHeight/2+13,19,green,850,'center')
 text('Thành viên',226,listY+headerHeight/2+13,19,green,850)
 text(data.wealth?'Tổng tài sản (DUA)':'XP trong kỳ',982,listY+headerHeight/2+13,19,green,850,'right')
 for(let index=1;index<entries.length;index++){
  const entry=entries[index],y=listY+headerHeight+(index-1)*rowH,center=y+rowH/2
  if(index<3)rounded(76,y+3,928,rowH-6,13,index===1?'#eef3f1':'#f9f0e4')
  else if(index%2===0)rounded(76,y+3,928,rowH-6,13,'#f7f9f0')
  if(index<3)ellipse(116,center,21,21,index===1?'#dde9e2':'#efdcc2')
  text(String(entry.rank).padStart(2,'0'),116,center+8,24,index<3?ink:muted,850,'center')
  portrait(index,175,center,story?25:20)
  const score=points(entry),size=story?31:27
  ctx.font=font(size,900)
  const scoreWidth=Math.min(270,ctx.measureText(score).width)
  text(fit(entry.name,982-226-scoreWidth-28,size,800),226,center+9,size,ink,800)
  text(score,982,center+9,size,ink,900,'right',270)
 }

 const rewardY=listY+listHeight+22
 if(data.period!=='all'){
  rounded(64,rewardY,952,story?98:84,22,'#faf0d4','#eddda9')
  rounded(84,rewardY+11,62,62,18,'#f6e3ac')
  crown(115,rewardY+40)
  text('Quà quán quân tuần',167,rewardY+33,17,gold,850)
  text('Khung vinh danh 30 ngày',167,rewardY+60,25,gold,900)
 }
 const footerY=story?1778:1307
 const updated=new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
 text(`Cập nhật ${updated} · Giờ Việt Nam`,64,footerY,18,muted)
 text('duaedu.net',1016,footerY,23,green,900,'right')
}
