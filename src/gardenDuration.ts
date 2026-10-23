export function gardenDuration(seconds:number){
 const minutes=Math.max(1,Math.ceil(seconds/60)),hours=Math.floor(minutes/60),rest=minutes%60
 return hours?`${hours} giờ${rest?` ${rest} phút`:''}`:`${minutes} phút`
}
