import {prestigeSpecies} from './gardenPrestigeSpecies'
export const gardenAnimalProfiles:Record<string,{width:number;height:number;speed:number;stride:number}>={
 fox:{width:108,height:104,speed:25,stride:14},owl:{width:92,height:104,speed:18,stride:10},bear:{width:122,height:114,speed:18,stride:14},elephant:{width:138,height:120,speed:16,stride:16},swan:{width:112,height:115,speed:20,stride:12},
 peacock:{width:105,height:105,speed:21,stride:12},deer:{width:108,height:108,speed:26,stride:15},
 snake:{width:104,height:54,speed:20,stride:22},
 cow:{width:96,height:90,speed:22,stride:13},pig:{width:100,height:92,speed:24,stride:13},sheep:{width:104,height:100,speed:23,stride:13},cat:{width:78,height:80,speed:30,stride:13},rabbit:{width:70,height:76,speed:32,stride:22},duck:{width:62,height:66,speed:23,stride:11},chicken:{width:54,height:58,speed:23,stride:10},
}

for(const [id,species] of Object.entries(prestigeSpecies))gardenAnimalProfiles[id]={width:species.kind==='dragon'?136:species.bird?108:124,height:species.kind==='rabbit'?118:120,speed:species.kind==='tortoise'?13:species.bird?21:23,stride:species.bird?12:15}
