export const animalLegRig=(species:string)=>{
 const bird=species==='chicken'||species==='duck',rabbit=species==='rabbit'
 return {count:species==='snake'?0:bird||rabbit?2:4,length:bird||rabbit?7:8,hip:bird||rabbit?91:89,phases:species==='snake'?[]:bird?[0,.5]:rabbit?[0,0]:[.5,0,0,.5],xs:rabbit?[86,77]:bird?[53,76]:[48,87,39,78]}
}
