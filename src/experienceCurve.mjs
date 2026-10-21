import rules from './experienceRules.json' with {type:'json'}
export function xpForLevel(level){
 const advances=Math.max(0,Math.floor(level)-1)
 return advances*rules.baseLevelXP+advances*(advances-1)*rules.levelXPIncrement/2
}
export function levelFromXP(value){
 const xp=Math.max(0,value??0),step=rules.levelXPIncrement,base=rules.baseLevelXP
 const advances=Math.floor((Math.sqrt((base-step/2)**2+2*step*xp)-(base-step/2))/step)
 return 1+advances
}
export function levelProgress(value){
 const xp=Math.max(0,value??0),level=levelFromXP(xp),start=xpForLevel(level),next=xpForLevel(level+1)
 return {level,current:xp-start,required:next-start,remaining:next-xp}
}
