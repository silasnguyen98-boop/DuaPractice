import {OutfitPiece,isBackAccessory} from './OutfitPieceArt'
import {wornPieces} from '../shared/data-outfits.mjs'
import type {CompanionOutfit} from '../shared/data-outfits.mjs'
import {NoelBackdrop,NoelDetails,NoelHeadwear,noelOutfits,SantaBeard} from './NoelArt'
import {DreamerAccessory,DreamerBackdrop,DreamerClothes,DreamerProp} from './DreamerArt'
import {FallenBackdrop,FallenClothes,FallenExpression,FallenFace,FallenProp} from './FallenArt'
import {ChoiceBackdrop,ChoiceClothes,ChoiceExpression,ChoiceFace,ChoiceProp} from './ChoiceArt'
import {useId} from 'react'
import catalog from './blindBoxCatalog.json'
import starterCatalog from './duaStarterCatalog.json'
import './DataSquadArt.css'
type Mood='idle'|'happy'|'sleepy'|'eating'|'petted'|'waking'|'away'
export default function DataSquadArt({species,identity=species,label,mood='idle',animated=true,view='front',outfit:equippedOutfit,costume}:{species:string;identity?:string;label?:string;mood?:Mood;animated?:boolean;view?:'front'|'back';outfit?:CompanionOutfit;costume?:'santa'}){
 const santa=costume==='santa'
 const pieces=wornPieces(equippedOutfit)
 const starter=starterCatalog.starters.find(pet=>pet.id===species)
 const clothing=starterCatalog.outfits.find(item=>item.id===pieces.top)
 const pants=starterCatalog.outfits.find(item=>item.id===pieces.bottom)
 const accessory=starterCatalog.outfits.find(item=>item.id===pieces.accessory)
 const hair=starterCatalog.outfits.find(item=>item.id===pieces.hair)
 const id=useId(),role=species==='sprout'?'student':species.replace(/^(data|noel|dream|fallen|choice)-/,''),dreamer=species.startsWith('dream-'),fallen=species.startsWith('fallen-'),choice=species.startsWith('choice-'),noel=species.startsWith('noel-'),zodiac=species.startsWith('zodiac-'),secret=role==='oracle'||role==='wish',front=view==='front',card=catalog.find(c=>c.id===species),outfit=starter?.accent??(dreamer||zodiac?card?.accent:undefined)??(noel?noelOutfits[role]:({sql:'#548e80',python:'#719ed4',dashboard:'#b397d4',excel:'#82ae68',detective:'#bc9875',story:'#d68d9e',cleaner:'#7db6c5',oracle:'#9d84c5',teacher:'#81a473',student:'#90b685',streak:'#78a763',trophy:'#84aa69',barista:'#9eb58a',gardener:'#86a270'} as Record<string,string>)[role]??'#7caa88'),happy=['happy','petted'].includes(mood)||['dashboard','story','oracle'].includes(role)&&mood==='idle',sleepy=mood==='sleepy'||(dreamer&&role==='moon'&&mood==='idle')
 return <svg className={`pet-art data-squad-art ${noel?'noel-art ':''}${animated?'pet-animated':''} pet-mood-${mood} role-${role}`} data-species={identity} data-costume={costume} data-view={view} viewBox="0 0 160 160" role="img" aria-label={`${label??starter?.name??card?.name??(role==='teacher'?'Tuấn mạnh Data':role==='student'?'Mầm Nhỏ':role==='barista'?'Dứa chủ quán':role==='gardener'?'Dứa giữ vườn':'Dứa Biệt Đội Data')}${front?'':' · đang quay vào bàn'}`} fill="none"><defs><clipPath id={id}><ellipse cx="80" cy="77" rx="44" ry="35"/></clipPath><clipPath id={`${id}-shirt-hem`}><path d="M0 0h160v124H0z"/></clipPath></defs><ellipse className="pet-shadow" cx="80" cy="146" rx="33" ry="5" fill="#66543c" opacity=".12"/><g className="pet-body">
 {accessory&&isBackAccessory(accessory.id)&&<OutfitPiece item={accessory} front={front}/>}
 {choice&&<ChoiceBackdrop role={role} color={card?.color}/>}
 {fallen&&<FallenBackdrop role={role} color={card?.color}/>}
 {dreamer&&<DreamerBackdrop role={role} color={card?.color}/>}
 {noel&&<NoelBackdrop role={role}/>}
 {role==='oracle'&&!clothing&&<path d="M48 98Q39 117 35 137q44 18 90 0-4-20-13-39Z" fill="#c8b3e3" stroke="#a68cc7" strokeWidth="1.2"/>}
 {role==='python'&&!clothing&&!accessory&&!hair&&<path d="M43 68Q30 27 80 27t37 41" fill="#b8d3ed" stroke="#779dc4" strokeWidth="1.5"/>}
 {role==='story'&&<g transform="translate(113 99) rotate(9)"><path d="M0 0h33v29H0Z" fill="#fffdf4" stroke="#c6ae98" strokeWidth="1.3"/><path d="m7 19 7-6 7 3 7-8M16 29v16m-7 0h14" stroke="#93b28c" strokeWidth="2" strokeLinecap="round"/></g>}
 <g className="pet-feet" fill="#e7b75e" stroke="#b9955d" strokeWidth="1"><ellipse className="pet-foot pet-foot-left" cx="62" cy="141" rx="13" ry="6"/><ellipse className="pet-foot pet-foot-right" cx="98" cy="141" rx="13" ry="6"/></g>
 {!clothing&&<g className="data-default-clothing" clipPath={pants?`url(#${id}-shirt-hem)`:undefined}>
 {choice?<ChoiceClothes role={role} front={front}/>:fallen?<FallenClothes role={role} front={front}/>:dreamer?<DreamerClothes role={role} front={front}/>:<rect x="52" y="98" width="56" height="43" rx="24" fill={santa?noelOutfits.santa:outfit} stroke={santa?'#973f43':secret?'#8972ac':'#76927c'} strokeWidth="1.2"/>}
 {santa&&<g strokeLinejoin="round">
  <path d="M76 103h8v34h-8Z" fill="#fff3dc"/>
  <path d="M56 126h48v7H56Z" fill="#614438"/><rect x="76" y="125" width="8" height="9" rx="1.5" fill="#614438" stroke="#efc773" strokeWidth="1.8"/>
 </g>}
 {(role==='student'||role==='starter-lime')&&<g stroke="#77996f" strokeWidth="1.3">
  <path d="M50 110q-8 2-8 12v11q5 5 13 1v-25m55 1q8 2 8 12v11q-5 5-13 1v-25" fill="#d7b17d"/>
  <path d="m62 104 18 11 18-11-5 31H67Z" fill="#f4f5dc"/>
  <path d="m69 106 11 9 11-9m-11 9v14" fill="none"/>
  <path d="m80 112-4 6 4 8 4-8Z" fill="#8caa72"/>
 </g>}
 {role==='starter-sky'&&<g stroke="#526b89" strokeWidth="1.4">
  <path d="M80 111v27m-15-14h8m14 0h8" strokeLinecap="round"/>
  <path d="m65 104 15 8 15-8-2 9-13 5-13-5Z" fill="#f7d68b"/>
  <path d="m80 113 6-1 3 17-7-2Z" fill="#f7d68b"/>
 </g>}
 {role==='gardener'&&<g stroke="#77664b" strokeWidth="1.3" strokeLinejoin="round">
  <path d="m63 105 5 14m29-14-5 14" strokeWidth="4" strokeLinecap="round"/>
  <path d="M65 114h30l5 21q-20 9-40 0Z" fill="#bc9869"/>
 </g>}
 {role==='barista'&&<g stroke="#64815b" strokeWidth="1.3" strokeLinejoin="round">
  <path d="m65 104 5 11m25-11-5 11" fill="none" strokeWidth="3" strokeLinecap="round"/>
  <path d="M65 112h30l5 24q-20 7-40 0Z" fill="#6e9369"/>
 </g>}
 {role==='detective'&&<path d="m62 102 18 13 18-13-5 36H67Z" fill="#efddbc"/>}
 {role==='story'&&<path d="m69 109 11 4 11-4v12l-11-5-11 5Z" fill="#f5d9b6" stroke="#bc8c80" strokeWidth="1"/>}
 {role==='cleaner'&&<path d="M66 106h28l8 32H58Z" fill="#e7f2eb" stroke="#9ac2ba" strokeWidth="1"/>}
 </g>}
 {pants&&<OutfitPiece item={pants} front={front}/>}
 {clothing&&<OutfitPiece item={clothing} front={front} withPants={!!pants}/>}
 {!hair&&!santa&&(!noel||role==='rudolph'||role==='angel')&&<g className="data-leaf-crown" stroke="#8aa76d" strokeWidth="1.2" strokeLinejoin="round"><path d="M76 46Q50 44 51 28q20-2 28 18Z" fill="#a7c47d"/><path d="M78 45Q65 26 75 14q17 9 11 30Z" fill="#9dbb71"/><path d="M83 45Q88 24 108 27q-1 18-25 18Z" fill="#b4cf8b"/><path d="m60 34 16 11m1-23 4 22m18-11-13 11" stroke="#d4e3ae" strokeLinecap="round"/></g>}
 {!hair&&role==='starter-sky'&&<path d="M50 50q-10-7-5-15 19 7 36 15-18 8-31 0Z" fill="#8caf82" stroke="#739370" strokeWidth="1.2"/>}
 <ellipse cx="80" cy="77" rx="44" ry="35" fill={secret?'#ffe6aa':'#ffdc8b'} stroke="#c2a678" strokeWidth="1.3"/>
 <g className="data-rind" clipPath={`url(#${id})`} stroke="#d7b36c" strokeWidth="1.1" opacity=".35" strokeLinejoin="round">{[[48,58],[111,58],[41,78],[119,78],[49,98],[111,98],[68,47],[94,47]].map(([x,y])=><path key={`${x}:${y}`} d={`m${x} ${y-3} 3 3-3 3-3-3Z`}/>)}</g>
 {hair&&<OutfitPiece item={hair} front={front}/>}
 {front&&<><ellipse cx="49" cy="86" rx="9" ry="5.5" fill="#efb0a4" opacity=".65"/><ellipse cx="111" cy="86" rx="9" ry="5.5" fill="#efb0a4" opacity=".65"/>{!fallen&&!choice&&(happy||sleepy?<g stroke="#715746" strokeWidth="2.5" strokeLinecap="round"><path d={happy?'M58 77q6-8 12 0':'M58 76q6 5 12 0'}/><path d={happy?'M90 77q6-8 12 0':'M90 76q6 5 12 0'}/></g>:<g className="pet-eyes"><ellipse cx="64" cy="76" rx="5" ry="6" fill="#715746"/>{['python','cleaner'].includes(role)?<path d="M90 77q6-7 12 0" stroke="#715746" strokeWidth="2.5" strokeLinecap="round"/>:<><ellipse cx="96" cy="76" rx="5" ry="6" fill="#715746"/><circle cx="97.5" cy="74" r="1.8" fill="#fffdf5"/><circle cx="94.5" cy="78.5" r=".8" fill="#d6bba0"/></>}<circle cx="65.5" cy="74" r="1.8" fill="#fffdf5"/><circle cx="62.5" cy="78.5" r=".8" fill="#d6bba0"/></g>)}
 {!fallen&&!choice&&(['python','story','dashboard'].includes(role)?<><path d="M74 90q6 3 12 0-1 10-6 10t-6-10Z" fill="#8a6551"/><path d="M77 97q3-4 6 0" stroke="#efa9a7" strokeWidth="2.5" strokeLinecap="round"/></>:<path d="M75 92q2 4 5 0 3 4 5 0" stroke="#715746" strokeWidth="2" strokeLinecap="round"/>)}
 {choice&&<ChoiceExpression role={role} mood={mood}/>}
 {fallen&&<FallenExpression role={role} mood={mood}/>}
 {role==='starter-sky'&&<g fill="none" stroke="#af8254" strokeWidth="1.5" strokeLinecap="round"><path d="m58 88 2-1m4 2 2-1m28 0 2-1m4 2 2-1"/></g>}
 {role==='detective'&&<path d="m60 65 6-1m27-1 5 2" stroke="#b49b70" strokeWidth="1.5" strokeLinecap="round"/>}
 {!accessory&&['sql','teacher'].includes(role)&&<g stroke="#87a896" strokeWidth="1.7"><circle cx="64" cy="77" r="10.5"/><circle cx="96" cy="77" r="10.5"/><path d="M74.5 76q5.5-3 11 0m-32 0h-15m68 0h15"/></g>}
 {role==='dashboard'&&!accessory&&!hair&&<g stroke="#9779b7" strokeWidth="4" strokeLinecap="round"><path d="M37 78q-7-39 43-39t43 39"/><path d="M36 76v12m88-12v12" strokeWidth="7"/></g>}
 </>}
 {choice&&<ChoiceFace role={role} front={front} showHeadwear={!hair&&!accessory}/>}
 {fallen&&<FallenFace role={role} front={front} showHeadwear={!hair&&!accessory}/>}
 {dreamer&&!hair&&!accessory&&<DreamerAccessory role={role} front={front}/>}
 {(noel||santa)&&<NoelHeadwear role={santa?'santa':role}/>}
 {front&&santa&&<SantaBeard/>}
 {accessory&&!isBackAccessory(accessory.id)&&<OutfitPiece item={accessory} front={front}/>}

 {['excel','streak'].includes(role)&&!accessory&&!hair&&<g><path d="M42 54q34-25 76 0v9H42Z" fill="#75a362" stroke="#638b53" strokeWidth="1.2"/><rect x="69" y="45" width="22" height="14" rx="4" fill="#e7f1d5"/><path d="m77 49 6 6m0-6-6 6" stroke="#82a96b" strokeWidth="1.7"/></g>}
 {role==='gardener'&&!accessory&&!hair&&<g stroke="#a47c4e" strokeWidth="1.3" strokeLinejoin="round">
  <path d="M52 48q4-13 15-13h26q11 0 15 13Z" fill="#e5bd7b"/>
  <path d="M51 45q29 7 58 0v6H51Z" fill="#859965"/>
  <path d="M44 49q36 6 72 0 5 0 5 4-39 13-82 0 0-4 5-4Z" fill="#edcc91"/>
 </g>}
 {role==='detective'&&!accessory&&!hair&&<g><path d="m49 50 6-16q25-12 50 0l6 16Z" fill="#c5a179" stroke="#987a59" strokeWidth="1.2"/><path d="M42 51q39-9 76 0" stroke="#ad8a63" strokeWidth="6" strokeLinecap="round"/></g>}
 {front&&zodiac&&<g>
  <ellipse cx="80" cy="13" rx="24" ry="5" stroke="#c7a264" strokeWidth="1.8"/>
  <path d="m30 55 2-5 2 5 5 2-5 2-2 5-2-5-5-2Zm99-11 2-5 2 5 5 2-5 2-2 5-2-5-5-2Z" fill="#e7c579"/>
  <circle cx="80" cy="125" r="13" fill="#fff6d9" stroke="#b7965c" strokeWidth="1.4"/>
  <text x="80" y="130" textAnchor="middle" fontSize="16" fill="#594865">{(card as {symbol?:string}|undefined)?.symbol}</text>
 </g>}
 {front&&noel&&<NoelDetails role={role}/>}
 {front&&!noel&&<><g className="data-held-prop">
 {['sql','python'].includes(role)&&<g><path d="M59 114h42l-3 22H62Z" fill={role==='sql'?'#e3f0dd':'#dae9f8'} stroke="#769a94" strokeWidth="1.3"/><path d="M58 137h44" stroke="#678c86" strokeWidth="3" strokeLinecap="round"/>{role==='sql'?<><ellipse cx="80" cy="120" rx="7" ry="2.5" fill="#8eb6a2"/><path d="M73 120v8q7 5 14 0v-8m-14 4q7 5 14 0" stroke="#86ab98" strokeWidth="1.3"/></>:<><path d="M77 119h8v8h-8v4h-5v-8h5Z" fill="#709dca"/><path d="m83 126 5 0v5h-8v-5" fill="#edc574"/></>}</g>}
 {(role==='student'||role==='starter-lime')&&!clothing&&<g transform="rotate(-8 80 125)">
  <rect x="64" y="117" width="32" height="21" rx="4" fill="#e9ebba" stroke="#92a577" strokeWidth="1.3"/>
  <path d="M69 118v19m5-13h15m-15 5h11" fill="none" stroke="#91a46d" strokeWidth="1.3" strokeLinecap="round"/>
 </g>}
 {role==='teacher'&&<g stroke="#758c62" strokeWidth="1.4" strokeLinejoin="round">
  <path d="M57 112q13-6 23 2 10-8 23-2v22q-13-5-23 1-10-6-23-1Z" fill="#fcf5da"/>
  <path d="M80 114v21m-17-17 11 2m-11 4 11 2m12-6 11-2m-11 8 11-2" stroke="#aeb58a" strokeLinecap="round"/>
 </g>}
 {role==='gardener'&&<g stroke="#527b69" strokeWidth="1.3" strokeLinejoin="round">
  <path d="M91 118q13-5 14 3t-13 8" fill="none" strokeWidth="2.5"/>
  <path d="m70 124-15-11-4 4 14 14" fill="#b0cdb0"/>
  <path d="m48 115 7-7 4 4-7 7Z" fill="#d8e5be"/>
  <path d="M65 118h30l-3 13q-2 4-12 4t-12-4Z" fill="#a3c3a4"/>
  <path d="M78 118v-5h4v5" fill="#d8e5be"/>
 </g>}
 {role==='barista'&&<g stroke="#967752" strokeWidth="1.2" strokeLinejoin="round">
  <ellipse cx="80" cy="134" rx="20" ry="3.5" fill="#f5e7c9"/>
  <path d="M92 118h4a4 4 0 0 1 0 8h-5" fill="none" strokeWidth="2.5"/>
  <path d="M67 116h26l-2 10q-1 6-11 6t-11-6Z" fill="#fff4da"/>
  <ellipse cx="80" cy="116" rx="13" ry="3" fill="#b38660"/>
  <path d="M77 111q-4-4 0-8m7 8q4-4 0-8" fill="none" stroke="#fff8e7" strokeLinecap="round" strokeWidth="1.6"/>
 </g>}
 {role==='dashboard'&&<g><rect x="58" y="112" width="44" height="28" rx="5" fill="#faf6ff" stroke="#a88bbd" strokeWidth="1.2"/><path d="M66 132v-8m9 8v-14m9 14v-11m9 11v-18" stroke="#b9a0d8" strokeWidth="5" strokeLinecap="round"/></g>}
 {role==='streak'&&<g transform="rotate(-7 80 126)" strokeLinecap="round" strokeLinejoin="round">
  <rect x="62" y="111" width="36" height="30" rx="4" fill="#fff6d8" stroke="#b59258" strokeWidth="1.5"/>
  <path d="M69 109v6m7-6v6m8-6v6m7-6v6" stroke="#759857" strokeWidth="2.4"/>
  <path d="m69 126 3 3 6-7m4 4 3 3 6-7" stroke="#6a9d58" strokeWidth="2"/>
  <path d="M68 134h24" stroke="#d9c89a" strokeWidth="1.5"/>
 </g>}
 {role==='excel'&&<g><rect x="59" y="113" width="42" height="26" rx="4" fill="#f3f8e8" stroke="#88aa73" strokeWidth="1.2"/><path d="M60 120h40m-40 7h40m-40 6h40m-28-19v24m13-24v24" stroke="#b0c89b" strokeWidth="1"/><path d="m63 117h6" stroke="#77a15e" strokeWidth="2"/></g>}
 {role==='detective'&&<g stroke="#947c59" strokeWidth="3"><circle cx="96" cy="117" r="11" fill="#d9edf0" fillOpacity=".8"/><path d="m88 126-10 13" strokeWidth="5" strokeLinecap="round"/><path d="m94 112 6 5m-6 4h3" stroke="#8ab1ae" strokeWidth="1.3"/></g>}
 {role==='story'&&<g><rect x="66" y="120" width="28" height="18" rx="4" fill="#f6e6da" stroke="#b58e89" strokeWidth="1.2"/><path d="m72 132 6-5 5 2 6-5" stroke="#c88d9b" strokeWidth="2" strokeLinecap="round"/></g>}
 {role==='cleaner'&&<g><path d="m91 111-10 19" stroke="#b2976d" strokeWidth="4" strokeLinecap="round"/><path d="m74 127 15 7-5 10-15-7Z" fill="#eed58f" stroke="#c1a866" strokeWidth="1"/><path d="m75 133-3 6m7-4-3 6m7-4-3 6" stroke="#c5ac6e" strokeWidth="1"/></g>}
 {choice&&<ChoiceProp role={role}/>}
 {fallen&&<FallenProp role={role}/>}
 {dreamer&&<DreamerProp role={role}/>}
 {role==='trophy'&&<g stroke="#a57530" strokeWidth="1.65" strokeLinejoin="round">
  <path d="M64 108H54v6q0 9 14 11m28-17h10v6q0 9-14 11" stroke="#bf903d" strokeWidth="3"/>
  <path d="M63 105h34l-2 12q-3 10-15 11-12-1-15-11Z" fill="#f6cc66"/>
  <path d="M77 127h6v8h8v5H69v-5h8Z" fill="#e5ab46"/>
  <path d="M66 108h28" stroke="#fff3b3" strokeWidth="2.5"/>
  <path d="m80 111 1.5 3.2 3.5.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.5-2.4 3.5-.5Z" fill="#fff2b5" stroke="none"/>
 </g>}
 {role==='oracle'&&<g><circle cx="80" cy="126" r="15" fill="#e2d8fa" stroke="#ab91cd" strokeWidth="1.2"/><path d="m71 131 6-7 6 3 7-8" stroke="#fff8d4" strokeWidth="2" strokeLinecap="round"/><ellipse className="data-orbit" cx="80" cy="126" rx="23" ry="7" stroke="#e2c384" strokeWidth="1.5"/><circle cx="74" cy="119" r="3" fill="white" opacity=".7"/></g>}
 </g><g className="data-paws" fill="#ffdb87" stroke="#dbb572" strokeWidth=".8"><g className="data-paw data-paw-left"><ellipse cx="59" cy="123" rx="7" ry="8" transform="rotate(-28 59 123)"/></g><g className="data-paw data-paw-right"><ellipse cx="101" cy="123" rx="7" ry="8" transform="rotate(28 101 123)"/></g></g></>}
 {role==='python'&&<g strokeLinecap="round"><path d="M112 113q24-14 18 8t-15 9" stroke="#d2b164" strokeWidth="8"/><circle cx="126" cy="111" r="5" fill="#e3c67d"/><circle cx="128" cy="110" r="1" fill="#6d5746"/></g>}
 {secret&&<g className="data-sparkles" fill="#e7ca83"><path d="m28 48 3-7 3 7 7 3-7 3-3 7-3-7-7-3Z"/><path d="m129 28 2-5 2 5 5 2-5 2-2 5-2-5-5-2Z"/></g>}
 </g>{happy&&<g fill="#dfa1af"><path d="M22 69c-12-9-15 6 0 13 15-7 12-22 0-13Z"/></g>}{sleepy&&<text x="126" y="48" fontSize="14" fill="#a18bb9">z</text>}</svg>
}
export function DataSquadBoxArt(){return <svg viewBox="0 0 240 250" role="img" aria-label="Túi mù Biệt Đội Data màu xanh và tím"><ellipse cx="120" cy="227" rx="77" ry="10" fill="#5b557e20"/><path d="m43 47 144 8-7 161-134-6Z" fill="#edf0fc" stroke="#adb9d4" strokeWidth="2"/><path d="m43 47 23-25 143 8-22 25Z" fill="#e5dfef"/><path d="m187 55 22-25-10 160-19 26Z" fill="#a49cc1"/><path d="m43 47 144 8-2 31-143-7Z" fill="#658795"/><text x="116" y="73" textAnchor="middle" fontSize="12" fontWeight="750" letterSpacing="2" fill="#fffdf0">BLIND BOX</text><rect x="70" y="100" width="91" height="61" rx="13" fill="#fffdf4" stroke="#c8c5de"/><path d="M87 145v-15m19 15v-29m19 29v-20m19 20v-35" stroke="#b29fcf" strokeWidth="10" strokeLinecap="round"/><path d="m105 104-9-14 14 3 9-15 4 18 14-4-10 16Z" fill="#8bb28a"/><text x="116" y="185" textAnchor="middle" fill="#647c8d" fontSize="14" fontWeight="850">BIỆT ĐỘI DATA</text><text x="116" y="200" textAnchor="middle" fill="#9a91ad" fontSize="7" letterSpacing="2">LITTLE DATA HEROES · VOL. 02</text></svg>}
