export type GardenArtFrame=readonly [number,number,number,number]
export const animalArt={src:'/images/garden/animals-cute-v4.png',width:1086,height:1448,frames:{
 chicken:[[58,97,214,243],[369,69,255,275],[706,24,334,323]],
 rabbit:[[55,485,226,240],[357,399,272,327],[708,369,328,361]],
 duck:[[50,831,219,248],[371,792,281,292],[707,758,333,331]],
 cow:[[30,1165,301,251],[349,1129,319,288],[663,1092,412,328]],
} satisfies Record<string,readonly GardenArtFrame[]>}
export const flowerArt={src:'/images/garden/flowers-cute-v4.png',width:1254,height:1254,frames:{
 daisy:[49,39,334,375],sunflower:[458,19,347,399],rose:[873,38,351,380],orchid:[34,431,364,385],tulip:[474,435,324,378],lavender:[898,434,296,380],hydrangea:[35,837,360,382],peony:[429,835,397,386],lotus:[854,840,382,385],
} satisfies Record<string,GardenArtFrame>}
export const cropArt={src:'/images/garden/crops-cute-v4.png',width:2172,height:724,frames:{watermelon:[18,65,706,629],pineapple:[756,10,706,684],coconut:[1464,19,690,685]} satisfies Record<string,GardenArtFrame>}
