import {levelFromXP} from './experienceCurve.mjs'
export type PosterEntry={rank:number;name:string;image?:string|null;points:number;level?:number}
export type PosterData={entries:PosterEntry[];total:number;wealth:boolean;period:'week'|'previous-week'|'all'}
export function posterPeriod(period:PosterData['period'],now=new Date()) {
 if(period==='all')return 'Toàn bộ thời gian'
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
export async function drawLeaderboardPoster(canvas:HTMLCanvasElement,data:PosterData,story:boolean) {
 canvas.width=1080;canvas.height=story?1920:1350
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Trình duyệt chưa hỗ trợ tạo ảnh.')
 await Promise.all([document.fonts.load('700 32px "IBM Plex Sans"'),document.fonts.load('500 24px "IBM Plex Sans"')])
 const entries=data.entries.slice(0,10),portraits=await Promise.all(entries.map(e=>avatar(e.image)))
 const h=canvas.height,ink='#294735',muted='#79816d',green='#76974e',rule='#dce2d2',paper='#fffdf4'
 const font=(size:number,weight=500)=>`${weight} ${size}px "IBM Plex Sans", sans-serif`
 const text=(value:string,x:number,y:number,size:number,color=ink,weight=500,align:CanvasTextAlign='left')=>{ctx.font=font(size,weight);ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(value,x,y)}
 const line=(x:number,y:number,endX:number,color=rule)=>{ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,y);ctx.stroke()}
 const fit=(value:string,max:number,size:number,weight=500)=>{ctx.font=font(size,weight);let result=value;while(result.length&&ctx.measureText(result+(result===value?'':'…')).width>max)result=result.slice(0,-1);return result===value?value:result+'…'}
 const nameLines=(value:string,max:number,size:number)=>{
  ctx.font=font(size,600);const words=value.trim().split(/\s+/);let first=''
  while(words.length&&ctx.measureText(`${first} ${words[0]}`.trim()).width<=max)first=`${first} ${words.shift()}`.trim()
  if(!first)first=words.shift()||''
  return [fit(first,max,size,600),words.length?fit(words.join(' '),max,size,600):'']
 }
 const portrait=(index:number,x:number,y:number,r:number)=>{
  const entry=entries[index],img=portraits[index]
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip()
  ctx.fillStyle='#e6ecd9';ctx.fillRect(x-r,y-r,r*2,r*2)
  if(img){const side=Math.min(img.naturalWidth,img.naturalHeight);ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,x-r,y-r,r*2,r*2)}
  else text(entry.name.trim().split(/\s+/).slice(-1)[0]?.charAt(0).toLocaleUpperCase('vi-VN')||'?',x,y+r*.35,r,ink,500,'center')
  ctx.restore()
 }
 ctx.fillStyle=paper;ctx.fillRect(0,0,1080,h)
 // One accent and a strict column grid; no decorative badges or marketing copy.
 ctx.fillStyle=green;ctx.fillRect(64,0,82,8)
 const brandY=story?142:89
 text('DUA',64,brandY,40,'#087431',700);text('Edu',152,brandY,40,'#377543',400)
 text('CỘNG ĐỒNG DUA EDU',1016,brandY-5,16,muted,500,'right')
 const kickerY=story?260:164,titleY=story?348:247,dateY=story?401:296
 text(data.period==='all'?'BẢNG XẾP HẠNG TỔNG':'BẢNG XẾP HẠNG TUẦN',64,kickerY,19,muted,500)
 text(data.wealth?'Top Tài Phiệt':'Top chăm học',64,titleY,82,ink,600)
 text(posterPeriod(data.period),64,dateY,24,muted,400)
 text(`${data.total.toLocaleString('vi-VN')} người tham gia`,1016,dateY,20,muted,400,'right')
 line(64,dateY+28,1016)
 const heroY=story?470:350,heroH=story?318:240
 if(entries.length){
  const winner=entries[0]
  ctx.fillStyle='#edf2e2';ctx.fillRect(64,heroY,952,heroH)
  ctx.fillStyle=green;ctx.fillRect(64,heroY,5,heroH)
  portrait(0,story?197:183,heroY+heroH/2,story?89:73)
  const x=story?324:300,nameSize=story?43:39,names=nameLines(winner.name,650,nameSize)
  text(`${String(winner.rank).padStart(2,'0')}  /  ĐỨNG ĐẦU`,x,heroY+(story?52:37),16,muted,500)
  text(names[0],x,heroY+(story?113:89),nameSize,ink,600)
  if(names[1])text(names[1],x,heroY+(story?163:135),nameSize,ink,600)
  const scoreY=heroY+(story?246:198),score=winner.points.toLocaleString('vi-VN')
  text(score,x,scoreY,story?52:45,ink,600)
  ctx.font=font(story?52:45,600);const scoreWidth=ctx.measureText(score).width
  text(data.wealth?'DUA':`XP · Level ${winner.level??levelFromXP(winner.points)}`,x+scoreWidth+15,scoreY,20,muted,400)
 }else text('Chưa có người xếp hạng trong kỳ này.',64,heroY+120,30,muted,400)
 const startY=story?886:657,rowH=story?80:55
 text('HẠNG',64,startY-22,15,muted,500)
 text('THÀNH VIÊN',181,startY-22,15,muted,500)
 text(data.wealth?'DUA KIẾM ĐƯỢC':'XP TRONG KỲ',1016,startY-22,15,muted,500,'right')
 for(let i=1;i<entries.length;i++){
  const entry=entries[i],y=startY+(i-1)*rowH,center=y+rowH/2
  text(String(entry.rank).padStart(2,'0'),64,center+9,25,i<3?ink:muted,i<3?600:400)
  portrait(i,139,center,story?23:19)
  text(fit(entry.name,590,story?30:27,i<3?600:400),181,center+9,story?30:27,ink,i<3?600:400)
  text(entry.points.toLocaleString('vi-VN'),1016,center+9,story?30:27,ink,500,'right')
  line(64,y+rowH,1016)
 }
 if(data.period!=='all'){
  const rewardY=story?1692:1202
  ctx.fillStyle='#faf0d7';ctx.fillRect(64,rewardY,3,story?74:54)
  text('QUÀ QUÁN QUÂN TUẦN',85,rewardY+16,13,'#9a7a3c',500)
  text('Khung vinh danh 30 ngày',85,rewardY+45,24,'#735c33',500)
 }
 const footerY=story?1838:1310
 const updated=new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
 text(`Cập nhật ${updated} · Giờ Việt Nam`,64,footerY,16,muted,400)
 text('duaedu.net',1016,footerY,21,ink,600,'right')
}
