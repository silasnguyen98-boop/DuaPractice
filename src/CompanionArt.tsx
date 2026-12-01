import type {CompanionOutfit} from '../shared/data-outfits.mjs'
import DataSquadArt from './DataSquadArt'
import type {CSSProperties} from 'react'
import './CompanionMotion.css'
import catalog from './blindBoxCatalog.json'

const palettes:Record<string,{body:string;shade:string;light:string;line:string}>={
 cat:{body:'#ffd47a',shade:'#f2c46c',light:'#ffe8b6',line:'#b99565'},
 duck:{body:'#ffe48c',shade:'#f3d078',light:'#fff0bd',line:'#b4a06d'},
 capybara:{body:'#dcae88',shade:'#cfa27c',light:'#edc9a5',line:'#a58470'},
 dragon:{body:'#a4d8b9',shade:'#92c9ac',light:'#d3e9ba',line:'#7ca58e'},
 rabbit:{body:'#f2bfd1',shade:'#e6b0c6',light:'#ffe2ea',line:'#b98d9e'},
 bear:{body:'#ecc68b',shade:'#dfb77d',light:'#fff1cf',line:'#b99a70'},
 otter:{body:'#7fb6d1',shade:'#72a8c4',light:'#f4efde',line:'#7195a8'},
 unicorn:{body:'#dac8f4',shade:'#cab5e7',light:'#f4e8ff',line:'#ab94c5'},
}

function Pineapple(){return <g className="pet-pineapple" data-gift="pineapple" strokeLinejoin="round" strokeLinecap="round">
 <path d="M-12-5q12-8 24 0l2 10q0 13-14 13T-14 5Z" fill="#edbe60" stroke="#ac8846" strokeWidth="1.4"/>
 <path d="m-9-2 18 14m-18-6 10 8m-1-17 10 8M9-2-9 12M9 6-1 14M0-3-10 5" stroke="#c99a43" strokeWidth="1.1"/>
 <path d="M-8-7q-8-6-8-13l11 5-2-11L1-18l8-9-1 12 10-5q-2 10-10 14Z" fill="#86b16e" stroke="#648b54" strokeWidth="1.1"/>
 <path d="M1-17 0-7m-8-7 5 7m11-7L4-7" stroke="#bfdc98" strokeWidth="1.2"/>
 <path d="M-9 0v5" stroke="#ffe58a" strokeWidth="2"/>
 </g>}
function Gift({species}:{species:string}){
 return <g data-collection="dua-and-friend">
  <Pineapple/>
  {/* Small accents keep each friend's personality without hiding the fruit. */}
  {species==='bear'&&<path data-detail="honey" d="M-12 0q4 4 6 0v4q2 4 4 0V1q3 3 5 0" fill="#ffe49a" stroke="#d6a13d" strokeWidth=".8" strokeLinecap="round"/>}
  {species==='otter'&&<g data-detail="shell-charm" transform="translate(17 10) scale(.48)" stroke="#c18a9c" strokeWidth="1.5" strokeLinejoin="round"><path d="M-11 0q-5-7 0-10 3-6 7-3 4-6 8 0 5-3 7 3 5 3 0 10L4 10h-8Z" fill="#f0bdce"/><path d="m-8-7 6 14M0-10V7m8-14L2 7"/></g>}
  {species==='unicorn'&&<g data-detail="stardust" fill="#ffe5a2" stroke="#bd9c61" strokeWidth=".8"><path d="m-21-12 2-5 2 5 5 2-5 2-2 5-2-5-5-2Z"/><path d="m21 0 1.5-4L24 0l4 1.5-4 1.5-1.5 4L21 3l-4-1.5Z"/></g>}
 </g>
}

export default function CompanionArt({species:kind,careDays=0,mood='idle',animated=true,view='front',outfit:equippedOutfit}:{species:string|null;outfit?:CompanionOutfit;view?:'front'|'back';careDays?:number;mood?:'idle'|'happy'|'sleepy'|'eating'|'petted'|'waking'|'away';animated?:boolean}){
 const card=catalog.find(c=>c.id===kind)
 if(card?.artSpecies)return <DataSquadArt species={card.artSpecies} identity={kind??undefined} label={card.name} mood={mood} animated={animated} view={view} outfit={equippedOutfit??card.artOutfit}/>
 if(kind==='sprout'||kind?.startsWith('data-')||kind?.startsWith('noel-')||kind?.startsWith('dream-')||kind?.startsWith('fallen-')||kind?.startsWith('choice-')||kind?.startsWith('zodiac-'))return <DataSquadArt species={kind} mood={mood} animated={animated} view={view} outfit={equippedOutfit}/>
 const {body,shade,light,line}=palettes[kind??'']??palettes.cat,ink='#654d47'
 const roundEars=kind&&['bear','capybara','otter'].includes(kind)
 return <svg className={`pet-art ${animated?'pet-animated':''} pet-mood-${mood}`} data-species={kind??'egg'} data-view={view} viewBox="0 0 160 160" role="img" aria-label={`${card?.name??'Trứng đang ấp'}${view==='back'?' · đang quay vào bàn':''}`} fill="none" style={{'--pet-line':line} as CSSProperties}>
  <ellipse className="pet-shadow" cx="80" cy="145" rx="40" ry="6" fill="#786345" opacity=".09"/>
  <g className="pet-body">
   {!kind?<>
    <path d="M80 24C57 24 37 78 38 105c2 40 82 40 84 0 1-27-19-81-42-81Z" fill="#fff1cc" stroke="#b98b44" strokeWidth="2.3"/>
    <path d="m80 30-8 23 13 10-9 18 17 9" stroke="#b98b44" strokeWidth={careDays?3:0}/>
    <circle cx="59" cy="105" r="8" fill="#ffc646"/><circle cx="104" cy="80" r="7" fill="#ffc646"/>
    <path d="m67 21 5-12 9 10 11-13 2 18" fill="#60b765" stroke="#398749" strokeWidth="1.5"/>
   </>:<>
    {/* Back layer: ears, tail and wings stay outside the face and gift. */}
    {kind==='cat'&&<path className="pet-tail" d="M114 113c35-22 31 27 8 15" stroke={body} strokeWidth="13" strokeLinecap="round"/>}
    {kind==='dragon'&&<g stroke={line} strokeOpacity=".35" strokeWidth="1.2" strokeLinejoin="round"><path d="M46 98Q26 77 18 73l3 23-10 10q14 10 33 10m70-18q20-21 28-25l-3 23 10 10q-14 10-33 10" fill={shade}/><path d="m58 43-6-22 17 19m23 0 17-19-6 23" fill="#f2d79a" stroke="none"/></g>}
    {kind==='unicorn'&&<>
     <g fill="#e0d0f5" stroke={line} strokeOpacity=".35" strokeWidth="1.2" strokeLinejoin="round"><path d="M45 109Q19 86 14 97l9 13-10 2q12 16 32 18m70-21q26-23 31-12l-9 13 10 2q-12 16-32 18"/><path d="m26 105 14 13m94-13-14 13" stroke="#faf0ff"/></g>
     <path d="m71 33 9-29 9 29Z" fill="#f4d99e" stroke="#c3aa7d" strokeWidth="1.2" strokeLinejoin="round"/><path d="m76 18 8 3m-10 5 13 3" stroke="#fff4b0" strokeWidth="2"/>
    </>}
    {kind==='rabbit'?<g stroke={line} strokeOpacity=".35" strokeWidth="1.2"><rect x="49" y="9" width="20" height="53" rx="10" fill={body}/><rect x="91" y="9" width="20" height="53" rx="10" fill={body}/>{view==='front'&&<path d="M59 21v25m42-25v25" stroke="#e9a8c2" strokeOpacity=".7" strokeWidth="7" strokeLinecap="round"/>}</g>:roundEars?<g stroke={line} strokeOpacity=".25" strokeWidth="1.2"><circle cx="49" cy="46" r={kind==='bear'?16:12} fill={body}/><circle cx="111" cy="46" r={kind==='bear'?16:12} fill={body}/><circle cx="49" cy="46" r="6" fill={kind==='otter'?'#b8d6df':'#e2b49d'} stroke="none"/><circle cx="111" cy="46" r="6" fill={kind==='otter'?'#b8d6df':'#e2b49d'} stroke="none"/></g>:kind!=='duck'&&kind!=='dragon'&&kind!=='sprout'&&<g stroke={line} strokeOpacity=".4" strokeWidth="1.2" strokeLinejoin="round"><path d="m42 66 1-38 29 23m16 0 29-23 1 38" fill={body}/>{view==='front'&&<path d="m49 49 1-11 12 12m36 0 12-12 1 11" fill="#edb6c4" stroke="none"/>}</g>}
    {/* Rounded body behind one uninterrupted head contour. */}
    <ellipse className="pet-outline" cx="80" cy="114" rx="40" ry="29" fill={body}/>
    {view==='front'&&<ellipse className="pet-belly" cx="80" cy="122" rx="23" ry="20" fill={light} opacity=".48"/>}
    <rect className="pet-outline pet-head" x="35" y="39" width="90" height="75" rx={kind==='capybara'?31:37} fill={body}/>
    {view==='front'&&<>
    {kind==='otter'&&<path d="M42 86c0-20 25-6 38-1 13-5 38-19 38 1s-15 25-38 25-38-5-38-25Z" fill={light}/>}
    {kind==='capybara'&&<ellipse cx="80" cy="92" rx="28" ry="19" fill={light}/>}
    {kind==='bear'&&<ellipse cx="80" cy="93" rx="18" ry="13" fill={light}/>}
    {kind==='duck'&&<path d="M66 42c-17-15-8-25 7-11-1-19 13-18 14 0 14-12 22 0 8 10" fill="#99b981" stroke="none" strokeLinejoin="round"/>}
    {kind==='cat'&&<path d="m69 43 3-11 8 9 8-9 3 11" fill="#91b477" stroke="none" strokeLinejoin="round"/>}
    <path d="m51 63 5-2m48 0 5 2" stroke={ink} strokeWidth="2" strokeLinecap="round" opacity=".4"/>
    <g className="pet-eyes"><ellipse cx="58" cy="74" rx="4.3" ry="5.1" fill={ink}/><ellipse cx="102" cy="74" rx="4.3" ry="5.1" fill={ink}/><circle cx="59" cy="72" r="1.5" fill="white"/><circle cx="103" cy="72" r="1.5" fill="white"/></g>
    <g className="pet-closed-eyes" stroke={ink} strokeWidth="2.4" strokeLinecap="round"><path d={(mood==='happy'||mood==='petted')?'M51 76q7-10 14 0':'M51 74q7 6 14 0'}/><path d={(mood==='happy'||mood==='petted')?'M95 76q7-10 14 0':'M95 74q7 6 14 0'}/></g>
    <g className="pet-cheeks" fill="#e9a49f" opacity=".5"><ellipse cx="46" cy="86" rx="9" ry="5"/><ellipse cx="114" cy="86" rx="9" ry="5"/></g>
    <g className="pet-mouth">
     {kind==='duck'?<><path d="M67 90q13-11 26 0-13 15-26 0" fill="#edb064" stroke="#c69660" strokeWidth=".8"/><path d="M71 92h18" stroke="#cf995a" strokeWidth="1.5" strokeLinecap="round"/></>:<>
      {kind==='capybara'?<><circle cx="74" cy="91" r="1.7" fill={ink}/><circle cx="86" cy="91" r="1.7" fill={ink}/><path d="M74 97q6 4 12 0" stroke={ink} strokeWidth="1.8" strokeLinecap="round"/></>:<><path d="m75 90 5 3 5-3" fill={ink} stroke={ink} strokeWidth="2" strokeLinejoin="round"/><path d="M80 93v3m-7 0q3 4 7 0 4 4 7 0" stroke={ink} strokeWidth="1.8" strokeLinecap="round"/></>}
     </>}
    </g>
    {kind==='cat'&&<path d="m35 87 12 2m-10 5 10-1m66-4 12-2m-12 6 10 1" stroke={ink} strokeWidth="1.2" strokeLinecap="round" opacity=".35"/>}
    </>}
    {view==='back'&&<g className="pet-back" stroke={line} strokeOpacity=".25" strokeWidth="1.2" strokeLinecap="round">
     <path d="m73 59 7 4 7-4"/>
     {kind==='cat'&&<path d="m69 43 3-11 8 9 8-9 3 11" fill="#91b477" stroke="none"/>}
     {kind==='duck'&&<path d="M66 42c-17-15-8-25 7-11-1-19 13-18 14 0 14-12 22 0 8 10" fill="#99b981" stroke="none"/>}
     <path d="M49 113q-5 7 1 12m61-12q5 7-1 12"/>
     <ellipse cx="80" cy="132" rx={kind==='otter'?12:8} ry={kind==='otter'?13:7} fill={shade} stroke="none"/>
    </g>}
    <g className="pet-feet" stroke={line} strokeOpacity=".25" strokeWidth="1"><ellipse className="pet-foot pet-foot-left" cx="56" cy="138" rx="15" ry="8" fill={kind==='duck'?'#e9b56e':body}/><ellipse className="pet-foot pet-foot-right" cx="104" cy="138" rx="15" ry="8" fill={kind==='duck'?'#e9b56e':body}/></g>
    {/* A contrasting chest and a gap below the chin keep the object readable. */}
    {view==='front'&&<>
    <g className="pet-held-gift" transform="translate(80 130) scale(.72)"><Gift species={kind}/></g>
    <g className="pet-arms" strokeLinecap="round"><path d="m47 116 15 8m51-8-15 8" stroke={line} strokeOpacity=".18" strokeWidth="14"/><path d="m47 116 15 8m51-8-15 8" stroke={body} strokeWidth="12"/></g>
    </>}
    {kind==='unicorn'&&<><path d="m132 31 3-7 3 7 7 3-7 3-3 7-3-7-7-3Z" fill="#e5c47c" stroke="none"/><circle cx="25" cy="64" r="3" fill="#cfb3e9"/></>}
   </>}
   {view==='front'&&mood==='eating'&&<g className="pet-snack"><ellipse className="pet-chew-mouth" cx="80" cy="96" rx="5.5" ry="4" fill="#98593e"/><g transform="translate(80 129) scale(.7)"><Pineapple/></g><path d="m47 116 17 9m49-9-17 9" stroke={line} strokeOpacity=".2" strokeWidth="13" strokeLinecap="round"/><path d="m47 116 17 9m49-9-17 9" stroke={body} strokeWidth="9" strokeLinecap="round"/><circle className="pet-crumb" cx="63" cy="94" r="2" fill="#e69c21"/><circle className="pet-crumb" cx="98" cy="98" r="2" fill="#e69c21"/></g>}
  </g>
  {(mood==='happy'||mood==='petted')&&<g className="pet-hearts" fill="#d98d9f" opacity=".75"><path d="M20 47c-13-11-18 5 0 15 18-10 13-26 0-15Z"/><path d="M137 22c-10-9-14 4 0 12 14-8 10-21 0-12Z"/></g>}
  {mood==='petted'&&<g className="pet-patting-hand" stroke="#b28168" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M55 27V14q0-5 5-5h29q7 0 9 7l4 13q2 8-6 9H74l-11-6-6 3-6-3 5-7" fill="#fff0df"/><path d="M64 19h22m-21 6h25m-17 6h17"/></g>}
  {mood==='away'&&<g className="pet-little-home"><path d="M25 77 80 32l55 45" stroke="#a8774c" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/><path d="M36 77 80 42l44 35v65H36Z" fill="#fff0ce" stroke="#a88855" strokeWidth="2"/><path d="M65 142v-34a15 15 0 0 1 30 0v34" fill="#78b971"/><path d="M48 84h16v16H48Z" fill="#e4f8ff" stroke="#aa8855" strokeWidth="2"/><path d="M56 84v16m-8-8h16" stroke="#aa8855"/><path d="M74 64q6-10 12 0-6 10-12 0" fill="#ed8c9c"/><text x="112" y="30" fontSize="17" fill="#9b6bc2">z</text></g>}
  {mood==='sleepy'&&<text className="pet-zzz" x="122" y="29" fill="#8e59bf" fontSize="17" fontWeight="700">z z</text>}
 </svg>
}
export function BlindBoxArt(){return <svg viewBox="0 0 240 250" role="img" aria-label="Túi mù Dứa & Friend màu kem và xanh lá"><ellipse cx="120" cy="226" rx="82" ry="12" fill="#744c3920"/><path d="m48 49 145 8-9 158-135-5Z" fill="#faf1d7" stroke="#d9c8a2" strokeWidth="2"/><path d="m48 49 21-27 143 9-19 26Z" fill="#e5edcf"/><path d="m193 57 19-26-9 157-19 27Z" fill="#9ab590"/><path d="m48 49 145 8-2 30-144-7Z" fill="#547c61"/><path d="m64 41 126 8" stroke="#88a17b" strokeDasharray="3 5"/><text x="121" y="75" textAnchor="middle" fill="#fff9e8" fontSize="12" fontWeight="700" letterSpacing="3">BLIND BOX</text><circle cx="119" cy="137" r="42" fill="#f2dba5"/><path d="m119 105-13-16 13 5 7-16 3 19 14-5-15 17" fill="#719568"/><path d="M101 119c-13-7-18 4-11 12m43-10c14-7 19 5 11 13" stroke="#d6a34e" strokeWidth="11" strokeLinecap="round"/><rect x="91" y="115" width="55" height="46" rx="21" fill="#ffdd88"/><circle cx="106" cy="135" r="3" fill="#6d5640"/><circle cx="132" cy="135" r="3" fill="#6d5640"/><path d="m115 143 4 3 4-3" stroke="#6d5640" strokeWidth="2" strokeLinecap="round"/><text x="118" y="188" textAnchor="middle" fill="#527259" fontSize="15" fontWeight="800">DỨA & FRIEND</text><text x="118" y="201" textAnchor="middle" fill="#8a8871" fontSize="7" letterSpacing="2">LITTLE STUDY BUDDIES · VOL. 01</text><path d="m39 101-10-5m175 21 11-5M38 181l-8 7" stroke="#d3a568" strokeWidth="3" strokeLinecap="round"/></svg>}
