import {CafeDrinkArt} from './CafeDrinkMenu'

const drinkPositions=[[68,52],[130,34],[192,52],[72,80],[130,87],[188,80]]

export function CafeTableArt({number,drinks=[]}:{number:string;drinks?:{seat:number;drinkId:string;name:string}[]}){
 return <svg className="cafe-table-decor" viewBox="0 0 260 180" aria-hidden="true">
  <ellipse cx="130" cy="161" rx="97" ry="10" fill="#3a5148" opacity=".12"/>
  <ellipse cx="130" cy="148" rx="43" ry="13" fill="#516b60" stroke="#3c584d" strokeWidth="2"/>
  <path d="M117 94h26v51q-13 7-26 0Z" fill="#6f887a" stroke="#4c695d" strokeWidth="2"/>
  <path d="M15 67v10a115 43 0 0 0 230 0V67Z" fill="#d1b385" stroke="#9f987f" strokeWidth="2"/>
  <ellipse cx="130" cy="66" rx="115" ry="43" fill="#faf5e7" stroke="#a99e82" strokeWidth="2"/>
  <ellipse cx="130" cy="65" rx="106" ry="35" fill="#f3ebd7" stroke="#fffdf3" strokeWidth="1.5"/>
  <g transform="translate(130 62)">
   <ellipse cy="8" rx="14" ry="4.5" fill="#d9c4a1"/>
   <path d="M-10 0q10-11 20 0-2 8-20 0Z" fill="#648975"/>
   <circle cx="-4" cy="1" r="2.6" fill="#c27167"/><circle cx="3" cy="-2" r="2.2" fill="#d6a95d"/><circle cx="7" cy="1" r="2.1" fill="#c27167"/>
  </g>
  {drinks.map(drink=>{
   const point=drinkPositions[drink.seat]
   return point&&<g key={drink.seat} className="cafe-table-drink" data-seat={drink.seat} data-drink-id={drink.drinkId}>
    <title>{drink.name} · Ghế {drink.seat+1}</title>
    <CafeDrinkArt drinkId={drink.drinkId} x={point[0]-11} y={point[1]-24} width={22} height={27}/>
   </g>
  })}
  <rect x="108" y="98" width="44" height="13" rx="6.5" fill="#436759"/>
  <text x="130" y="107" textAnchor="middle" fontFamily="sans-serif" fontSize="7" letterSpacing="1" fill="#f7f4e6">BÀN {number}</text>
 </svg>
}

export function CafeChairArt({front}:{front:boolean}){
 return <svg className="cafe-chair-art" viewBox="0 0 78 92" aria-hidden="true">
  <ellipse cx="39" cy="82" rx="27" ry="5" fill="#3a5148" opacity=".14"/>
  <path d="m21 49-3 31m39-31 3 31m-28-22-2 16m16-16 2 16" stroke="#4d655d" strokeWidth="4.5" strokeLinecap="round"/>
  {front?<>
   <path d="M15 34V24c0-12 48-12 48 0v10Z" fill="#699185" stroke="#4b7064" strokeWidth="2"/>
   <path d="M13 38c0-9 52-9 52 0v12c0 13-52 13-52 0Z" fill="#56786d" stroke="#4b7064" strokeWidth="2"/>
   <ellipse className="cafe-chair-cushion" cx="39" cy="36" rx="23" ry="9.5"/>
   <path d="M20 51q19 7 38 0" stroke="#8aab9e" strokeWidth="1.4" fill="none"/>
  </>:<>
   <path d="M13 44c0-9 52-9 52 0v10c0 11-52 11-52 0Z" fill="#56786d" stroke="#4b7064" strokeWidth="2"/>
   <ellipse className="cafe-chair-cushion" cx="39" cy="48" rx="23" ry="9.5"/>
   <path d="M14 20c0-11 50-11 50 0v16c0 10-50 10-50 0Z" fill="#699185" stroke="#4b7064" strokeWidth="2"/>
   <path d="M20 22q19-7 38 0" stroke="#92b1a6" strokeWidth="1.6" fill="none"/>
  </>}
 </svg>
}
