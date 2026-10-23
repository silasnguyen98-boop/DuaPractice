export type AnimalStage='baby'|'growing'|'adult'
export type AnimalLook={coat:string;shade:string;light:string;leg:string;hoof:string;skin:string;ink:string;age:number}
export function gardenAnimalLook(species:string,stage:AnimalStage):AnimalLook{
 const age=stage==='baby'?0:stage==='growing'?1:2
 const colors:Record<string,string[][]>={
  cow:[['#fff9e9','#e8dfcc','#fffdf6','#f4ead6','#707063','#f1c4ba'],['#fff8e8','#ddd5c3','#fffdf6','#f0e5d0','#6b6b5d','#efbeb5'],['#fff8e9','#d9d1bf','#fffef6','#eadfc8','#68685b','#edb9af']],
  pig:[['#f8d5ca','#e2a7a1','#ffddd2','#edb6ab','#866e66','#e6a49f'],['#f5cfc5','#dba097','#fbd1c5','#e5ab9f','#806a60','#dc9b95'],['#f2c9c0','#d39b90','#f4cabc','#dfa295','#79675b','#d2958c']],
  sheep:[['#f5edd9','#ded4bd','#fff8e8','#766c5c','#554f43','#8b7d6a'],['#f7efde','#ddd2bb','#fff9ed','#6f6759','#514c43','#817561'],['#f6efdf','#d8cdb4','#fffaf0','#655e51','#4e4a40','#7b6c58']],
  cat:[['#faf4e6','#edb77f','#fffaf0','#f2e9d6','#626052','#dcb1a2'],['#f8f1e2','#e8ab70','#fff8eb','#eee4d0','#57584c','#d5a698'],['#f7efdf','#e5a05e','#fff7e9','#e9ddc5','#505448','#ce9f92']],
  rabbit:[['#f5f2e7','#dddace','#fffdf3','#e9e5d7','#c0b7a6','#e7b6b0'],['#f6f3ea','#d8d6ca','#fffdf6','#e9e6d9','#bdb3a2','#e0ada8'],['#f7f4eb','#d5d3c8','#fffdf7','#e6e4d9','#b9af9e','#dba7a1']],
  chicken:[['#f3dc8c','#dbc16b','#fff0b8','#d6a255','#b47c3e','#e4b986'],['#eee6ca','#cfc6a8','#fff7df','#cda05b','#ae783f','#d69076'],['#fff6e5','#d3cbb4','#fffaf0','#d0a05b','#ad783f','#cf725f']],
  duck:[['#eed78a','#d1b96a','#fff1bb','#d0a15b','#b78645','#e7b469'],['#fff5df','#d0c5a4','#fff8de','#d7a05b','#b17d3f','#ddaa66'],['#fff7e8','#d5d0ba','#fffdf3','#d8a05a','#ac783c','#dba25c']],
 }
 const c=(colors[species]??colors.cow)[age]
 return {coat:c[0],shade:c[1],light:c[2],leg:c[3],hoof:c[4],skin:c[5],ink:'#796550',age}
}
