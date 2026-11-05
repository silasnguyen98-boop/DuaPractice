import {prestigeSpecies} from './gardenPrestigeSpecies'
export const animalLegRig=(species:string)=>{
 if(prestigeSpecies[species]){const bird=prestigeSpecies[species].bird;return {count:bird?2:4,length:bird?10:15,hip:bird?129:120,ground:147,viewWidth:160,phases:bird?[0,.5]:[.5,0,0,.5],xs:bird?[74,89]:species==='tortoiseCHRO'?[48,105,60,117]:[58,104,69,116]}}
 if(['fox','owl','bear','elephant','swan'].includes(species)){const bird=species==='owl'||species==='swan';return {count:bird?2:4,length:bird?9:15,hip:bird?131:120,ground:147,viewWidth:160,phases:bird?[0,.5]:[.5,0,0,.5],xs:bird?[74,89]:species==='elephant'?[54,109,67,121]:species==='fox'?[58,103,69,114]:[55,103,67,115]}}
 if(species==='peacock')return {count:2,length:7,hip:135,ground:147,viewWidth:160,phases:[0,.5],xs:[76,86]}
 if(species==='deer')return {count:4,length:17,hip:116,ground:147,viewWidth:160,phases:[.5,0,0,.5],xs:[49,105,63,118]}
 const bird=species==='chicken'||species==='duck',rabbit=species==='rabbit'
 return {ground:104,viewWidth:120,count:species==='snake'?0:bird||rabbit?2:4,length:bird||rabbit?7:8,hip:bird||rabbit?91:89,phases:species==='snake'?[]:bird?[0,.5]:rabbit?[0,0]:[.5,0,0,.5],xs:rabbit?[86,77]:bird?[53,76]:[48,87,39,78]}
}
