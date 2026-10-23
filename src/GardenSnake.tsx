export default function GardenSnake({className='',growth=1}:{className?:string;growth?:number}){
 const stage=growth>=1?'adult':growth>=.5?'growing':'baby',coat=growth>=1?'#dba366':growth>=.5?'#e7b77a':'#f0cb91'
 const spine='M25 91 31 94 37 96 43 95 49 92 55 89 61 86 67 87 73 90 79 93 85 96 91 96 97 94'
 return <svg className={`garden-animal garden-animal-jointed ${className}`} data-species="snake" data-stage={stage} data-anatomy="legless-snake" viewBox="0 53 120 55" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <path d="M87 91q15-7 25 1-9 8-24 6" fill={coat} stroke="#805b3d" strokeWidth="2.5"/>
  <path className="garden-snake-spine-outline" d={spine} fill="none" stroke="#805b3d" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round"/>
  <path className="garden-snake-spine" d={spine} fill="none" stroke={coat} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/>
  <path className="garden-snake-belly" d={spine} transform="translate(0 4)" fill="none" stroke="#ffe6ac" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
  <g className="garden-snake-head"><path d="M10 79q0-17 20-17 20 1 20 19-1 17-21 17-20 0-19-19Z" fill={coat} stroke="#805b3d" strokeWidth="2.5"/><path d="M14 87q12 12 30 0" fill="none" stroke="#ffe6ac" strokeWidth="6" strokeLinecap="round"/><ellipse cx="21" cy="77" rx="4.5" ry="5.5" fill="#493b32"/><ellipse cx="37" cy="77" rx="4.5" ry="5.5" fill="#493b32"/><circle cx="19.5" cy="75" r="1.6" fill="#fffef4"/><circle cx="35.5" cy="75" r="1.6" fill="#fffef4"/><ellipse cx="14" cy="85" rx="4.5" ry="2.8" fill="#e69283"/><ellipse cx="43" cy="85" rx="4.5" ry="2.8" fill="#e69283"/><path d="M25 86q4 4 8-1" fill="none" stroke="#805b3d" strokeWidth="1.8" strokeLinecap="round"/><path d="M12 87H6m0 0-3-3m3 3-3 3" stroke="#c56e78" strokeWidth="2" fill="none" strokeLinecap="round"/></g>
 </svg>
}
