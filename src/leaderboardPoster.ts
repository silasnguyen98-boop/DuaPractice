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
export async function drawLeaderboardPoster(canvas:HTMLCanvasElement,data:PosterData,story:boolean) {
 canvas.width=1080;canvas.height=story?1920:1350
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Trình duyệt chưa hỗ trợ tạo ảnh.')
 await Promise.all([document.fonts.load('700 32px "IBM Plex Sans"'),document.fonts.load('500 24px "IBM Plex Sans"')])
 const entries=data.entries.slice(0,10),portraits=await Promise.all(entries.map(e=>avatar(e.image)))
 const h=canvas.height,ink='#294735',muted='#79816d',rule='#dce2d2',paper='#fffdf4'
 const font=(size:number,weight=500)=>`${weight} ${size}px "IBM Plex Sans", sans-serif`
 const text=(value:string,x:number,y:number,size:number,color=ink,weight=500,align:CanvasTextAlign='left')=>{ctx.font=font(size,weight);ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(value,x,y)}
 const panel=(x:number,y:number,w:number,height:number,r:number,fill:string)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,height,r);ctx.fill()}
 const leaf=(x:number,y:number,length:number,angle:number,color:string)=>{
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-length*.4,-length*.55,0,-length);ctx.quadraticCurveTo(length*.4,-length*.55,0,0);ctx.fill();ctx.restore()
 }
 const sparkle=(x:number,y:number,r:number,color:string)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.2,y-r*.2,x+r,y);ctx.quadraticCurveTo(x+r*.2,y+r*.2,x,y+r);ctx.quadraticCurveTo(x-r*.2,y+r*.2,x-r,y);ctx.quadraticCurveTo(x-r*.2,y-r*.2,x,y-r);ctx.fill()
 }
 const pineapple=(x:number,y:number,scale:number)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
  for(const [angle,length,color] of [[-.85,48,'#73955b'],[-.4,58,'#89a966'],[0,64,'#4e7950'],[.5,55,'#73955b'],[.9,44,'#a0b878']] as const)leaf(0,-24,length,angle,color)
  ctx.fillStyle='#f3d17f';ctx.strokeStyle='#cba454';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-34,-32,68,83,28);ctx.fill();ctx.stroke()
  ctx.save();ctx.beginPath();ctx.roundRect(-32,-30,64,79,26);ctx.clip();ctx.strokeStyle='#d6b464';ctx.lineWidth=1.5
  for(let i=-80;i<90;i+=20){ctx.beginPath();ctx.moveTo(i,-35);ctx.lineTo(i+85,55);ctx.moveTo(i,55);ctx.lineTo(i+85,-35);ctx.stroke()}
  ctx.restore();ctx.fillStyle='#5e6740'
  for(const dx of [-11,11]){ctx.beginPath();ctx.arc(dx,4,2.5,0,Math.PI*2);ctx.fill()}
  ctx.strokeStyle='#5e6740';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,10,5,0,Math.PI);ctx.stroke()
  ctx.fillStyle='#e8a882';for(const dx of [-19,19]){ctx.beginPath();ctx.ellipse(dx,13,6,3,0,0,Math.PI*2);ctx.fill()}
  ctx.restore()
 }
 const coin=(x:number,y:number,r:number)=>{
  ctx.fillStyle='#d3a355';ctx.beginPath();ctx.ellipse(x,y+4,r,r*.86,0,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#f5d88a';ctx.strokeStyle='#c59a4d';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,r,r*.86,0,0,Math.PI*2);ctx.fill();ctx.stroke()
  ctx.strokeStyle='#dfb75e';ctx.beginPath();ctx.ellipse(x,y,r*.73,r*.61,0,0,Math.PI*2);ctx.stroke();sparkle(x,y,r*.44,'#bd9148')
 }
 const crown=(x:number,y:number,scale:number)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='#f2d88b';ctx.strokeStyle='#b58d44';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-27,10);ctx.lineTo(-34,-17);ctx.lineTo(-14,-6);ctx.lineTo(0,-28);ctx.lineTo(14,-6);ctx.lineTo(34,-17);ctx.lineTo(27,10);ctx.closePath();ctx.fill();ctx.stroke();panel(-27,10,54,9,4,'#ddb25b');ctx.restore()
 }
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
 // Striped shop awning and small scallops frame the scene without adding copy.
 ctx.save()
 for(let i=0;i<18;i++){const x=i*60;ctx.fillStyle=i%2?'#f4ecd6':'#819d68';ctx.fillRect(x,0,60,17);ctx.beginPath();ctx.ellipse(x+30,17,30,13,0,0,Math.PI);ctx.fill()}
 ctx.restore()
 const brandY=story?142:89
 text('DUA',64,brandY,40,'#087431',700);text('Edu',152,brandY,40,'#377543',400)
 text('CỘNG ĐỒNG DUA EDU',1016,brandY-5,16,muted,500,'right')
 const kickerY=story?260:164,titleY=story?348:247,dateY=story?401:296
 panel(64,kickerY-27,330,40,10,'#e6d7b5')
 panel(68,kickerY-23,322,32,7,'#f3e8cc')
 text(data.period==='all'?'BẢNG XẾP HẠNG TỔNG':data.period==='month'?'BẢNG XẾP HẠNG THÁNG':'BẢNG XẾP HẠNG TUẦN',84,kickerY,17,'#5c754b',600)
 text(data.wealth?'Top Tài Phiệt':'Top chăm học',64,titleY,82,ink,600)
 pineapple(935,titleY-18,.85);sparkle(863,titleY-55,13,'#c8a661');sparkle(1002,titleY-12,9,'#87a46b')
 text(data.snapshotAt?`Bản chốt ${new Date(data.snapshotAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}`:data.wealth?'Tổng tài sản':posterPeriod(data.period),64,dateY,24,muted,400)
 text(`${data.total.toLocaleString('vi-VN')} người tham gia`,1016,dateY,20,muted,400,'right')
 line(64,dateY+28,1016)
 const heroY=story?470:350,heroH=story?318:240
 if(entries.length){
  const winner=entries[0]
  ctx.save();ctx.shadowColor='#29473520';ctx.shadowBlur=24;ctx.shadowOffsetY=10
  panel(64,heroY,952,heroH,26,'#b18a55')
  panel(64,heroY-5,952,heroH-3,26,'#d4b57f')
  const gradient=ctx.createLinearGradient(76,heroY,1004,heroY+heroH);gradient.addColorStop(0,'#3b6045');gradient.addColorStop(1,'#254a36')
  ctx.fillStyle=gradient;ctx.beginPath();ctx.roundRect(76,heroY+8,928,heroH-22,18);ctx.fill();ctx.restore()
  for(const x of [85,995])for(const y of [heroY+16,heroY+heroH-23]){ctx.fillStyle='#a27d47';ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill()}
  for(const side of [-1,1])for(let i=0;i<3;i++)leaf(side===-1?72:1008,heroY+heroH-10-i*8,33+i*7,side*(.6+i*.2),i%2?'#9db77b':'#74975d')
  ctx.save();ctx.beginPath();ctx.roundRect(64,heroY,952,heroH,28);ctx.clip()
  ctx.strokeStyle='#ffffff0c';ctx.lineWidth=2
  for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(1010,heroY+heroH,95+i*46,0,Math.PI*2);ctx.stroke()}
  ctx.restore()
  const px=story?197:183,py=heroY+heroH/2,pr=story?89:73
  ctx.strokeStyle='#ddc68c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,pr+9,0,Math.PI*2);ctx.stroke()
  portrait(0,px,py,pr)
  crown(px,py-pr-11,.8)
  for(const side of [-1,1])for(let i=0;i<4;i++)leaf(px+side*(pr+10-i*2),py+pr*.7-i*19,22,side*(.65+i*.18),'#bdcc91')
  panel(px-25,py+pr-9,50,34,17,'#e5cf96');text('01',px,py+pr+15,20,'#294735',700,'center')
  const x=story?324:300,nameSize=story?43:39,names=nameLines(winner.name,650,nameSize)
  text(`${String(winner.rank).padStart(2,'0')}  /  DẪN ĐẦU BẢNG XẾP HẠNG`,x,heroY+(story?52:37),15,'#e5cf96',600)
  text(names[0],x,heroY+(story?113:89),nameSize,'#fffdf4',600)
  if(names[1])text(names[1],x,heroY+(story?163:135),nameSize,'#fffdf4',600)
  const scoreY=heroY+(story?246:198),score=data.wealth?formatDua(winner.points):winner.points.toLocaleString('vi-VN')
  let scoreSize=story?52:45
  ctx.font=font(scoreSize,600)
  while(scoreSize>26&&ctx.measureText(score).width>500){scoreSize--;ctx.font=font(scoreSize,600)}
  text(score,x,scoreY,scoreSize,'#e5cf96',600)
  ctx.font=font(scoreSize,600);const scoreWidth=ctx.measureText(score).width
  text(data.wealth?'DUA':`XP · Level ${winner.level??levelFromXP(winner.points)}`,x+scoreWidth+15,scoreY,20,'#c4d2bd',400)
 }else text('Chưa có người xếp hạng trong kỳ này.',64,heroY+120,30,muted,400)
 const startY=story?886:657,rowH=story?80:55
 text('HẠNG',64,startY-22,15,muted,500)
 text('THÀNH VIÊN',181,startY-22,15,muted,500)
 text(data.wealth?'TỔNG TÀI SẢN DUA':'XP TRONG KỲ',1016,startY-22,15,muted,500,'right')
 for(let i=1;i<entries.length;i++){
  const entry=entries[i],y=startY+(i-1)*rowH,center=y+rowH/2
  if(i<3){
   panel(64,y+3,952,rowH-6,12,i===1?'#e9eddb':'#f2e9d7')
   const medal=i===1?'#d5dfd1':'#e6ceaa'
   ctx.fillStyle=medal;ctx.beginPath();ctx.arc(92,center,story?25:21,0,Math.PI*2);ctx.fill()
   ctx.strokeStyle=i===1?'#a3b39c':'#c7aa7d';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(92,center,story?21:17,0,Math.PI*2);ctx.stroke()
  }
  text(String(entry.rank).padStart(2,'0'),76,center+9,25,i<3?ink:muted,i<3?600:400)
  portrait(i,139,center,story?23:19)
  const points=data.wealth?formatDua(entry.points):entry.points.toLocaleString('vi-VN')
  ctx.font=font(story?30:27,500);const nameWidth=Math.min(590,1016-181-ctx.measureText(points).width-30)
  text(fit(entry.name,nameWidth,story?30:27,i<3?600:400),181,center+9,story?30:27,ink,i<3?600:400)
  text(data.wealth?formatDua(entry.points):entry.points.toLocaleString('vi-VN'),1016,center+9,story?30:27,ink,500,'right')
  if(i>=3)line(76,y+rowH,1016)
 }
 if(data.period!=='all'){
  const rewardY=story?1692:1202
  panel(64,rewardY-12,952,story?100:88,18,'#f4eedc')
  panel(83,rewardY+6,52,52,14,'#e8d8aa')
  crown(109,rewardY+30,.56)
  coin(964,rewardY+47,20);coin(936,rewardY+53,16);sparkle(977,rewardY+12,10,'#b3914f')
  text('QUÀ QUÁN QUÂN TUẦN',154,rewardY+19,13,'#9a7a3c',600)
  text('Khung vinh danh 30 ngày',154,rewardY+49,25,'#735c33',600)
 }
 const footerY=story?1838:1310
 const updated=new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
 text(`Cập nhật ${updated} · Giờ Việt Nam`,64,footerY,16,muted,400)
 text('duaedu.net',1016,footerY,21,ink,600,'right')
}
