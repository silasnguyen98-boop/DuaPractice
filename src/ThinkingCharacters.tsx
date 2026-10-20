import { useId } from 'react'
import { thinkingCharacterStories, type ThinkingCharacterScene } from './thinkingCharactersContent'
import './ThinkingCharacters.css'
function Person({x,y,pose='rest',tie=false,look='right',scale=1}:{x:number;y:number;pose?:'rest'|'point'|'think'|'open'|'hold'|'sit';tie?:boolean;look?:'left'|'right';scale?:number}) {
 const face=look==='left'?-1:1
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
  <path d="M-12 25 -16 67 15 67 11 25" fill="white"/>
  {tie?<><path d="m-8 27 8 9 9-9"/><path d="m0 36-3 18 6 2 1-19" fill="var(--character-accent)"/></>:<path d="m-7 26 7 5 7-5"/>}
  {pose==='sit'?<><path d="m-9 68 27 1 0 29 10 0M7 68l25 8 0 22 9 0"/><path d="m-14 38 22 11 24-8M12 38l16 12 13-9"/></>:<>
   <path d="m-8 68-3 37-10 0M8 68l4 37 10 0"/>
   {pose==='point'?<path d={face===1?'m-13 34-13 34M12 35l22 11 25-27':'m13 34 13 34M-12 35l-22 11-25-27'}/>:pose==='think'?<path d="m-13 36-15 20 17 8M12 34l17 9-17-25"/>:pose==='open'?<path d="m-13 35-24-19M12 35l25-19"/>:pose==='hold'?<path d="m-13 35-9 25 25 1M12 35l14 18-14 9"/>:<path d="m-13 35-10 26M12 35l11 25"/>}
  </>}
  <ellipse cx="0" cy="0" rx="29" ry="27" fill="white" transform="rotate(-6)"/>
  <path d={face===1?'M-1 -5l1 3M11 -5l1 3':'M-12 -5l-1 3M-2 -5l-1 3'} strokeWidth="3.5"/>
  <path d={pose==='think'?'m1 11 4 0':pose==='open'?'M-5 8q6 7 12-1':`M${face===1?'4':'-10'} 10q4 3 8 0`} strokeWidth="2.2"/>
 </g>
}
function Board({x,y,kind='line'}:{x:number;y:number;kind?:'line'|'bars'|'table'}) {
 return <g transform={`translate(${x} ${y})`}><path d="M0 0h112v87H0Z" fill="white"/>{kind==='table'?<><path d="M14 20h85M14 39h85M14 58h85M39 9v68M72 9v68" stroke="#a6b3a9" strokeWidth="2"/><path d="M14 9h85v12H14Z" fill="var(--character-tint)" stroke="none"/></>:<><path d="M16 13v58h80"/>{kind==='line'?<><path d="m23 59 19-15 18 6 26-26" stroke="var(--character-accent)"/><path d="m77 24 10-1-1 10" stroke="var(--character-accent)"/></>:<><path d="M26 70V53h13v17M49 70V38h13v32M72 70V23h13v47" fill="var(--character-tint)"/></>}</>}<path d="M56 88v17m-20 0h40"/></g>
}
function Drawing({scene}:{scene:ThinkingCharacterScene}) {
 switch(scene){
 case 'question':return <><Person x={88} y={81} pose="think"/><Person x={262} y={81} pose="hold" tie look="left"/><path d="m247 124-8 34 31 4 7-34Z" fill="var(--character-tint)"/><path d="M143 28h61q10 0 10 10v29q0 9-10 9h-21l-16 13 3-13h-27q-10 0-10-9V38q0-10 10-10Z" fill="white"/><path d="M167 43q1-12 11-10 14 4 3 15-7 5-6 10m0 7h0" strokeWidth="3.5"/><path d="M49 190h251"/></>
 case 'compare':return <><Board x={21} y={37} kind="bars"/><Board x={224} y={37}/><Person x={178} y={80} pose="think" tie/><path d="m22 162 35 0m189 0h34" stroke="#bdc7bd"/><path d="M146 190h68"/></>
 case 'desk':return <><Person x={99} y={93} pose="sit"/><path d="M66 119v44h71M66 163v29m71-29v29M142 139h143m-126 0v53m109-53v53"/><path d="m173 93 72 0 8 44h-73Z" fill="white"/><path d="m180 136-16 6h94l-6-6" fill="var(--character-tint)"/><path d="M187 107h43m-41 9h35" stroke="#98a89e" strokeWidth="2"/><path d="M267 128h17v12h-17m17-10q12-2 9 7h-9"/><path d="M44 193h264"/><path d="M273 53h19m-10-9v18" stroke="#c5cfc2" strokeWidth="2"/></>
 case 'present':return <><Board x={154} y={25}/><Person x={92} y={67} pose="point" tie/><path d="m152 112 25-41" strokeWidth="2"/><Person x={225} y={163} look="left" scale={.39}/><Person x={277} y={163} look="left" scale={.39}/><path d="M52 178h97m54 28h97"/></>
 case 'detective':return <><Board x={191} y={44} kind="table"/><Person x={104} y={79} pose="point" tie/><path d="m149 107 29-29"/><circle cx="195" cy="60" r="24" fill="white"/><path d="m180 67 9-13 10 4 10-11" stroke="var(--character-accent)" strokeWidth="2.7"/><path d="M64 190h235"/><path d="m62 39-9-6m19 0-3-11" stroke="#9cafa3" strokeWidth="2"/></>
 case 'team':return <><Person x={72} y={82} pose="point"/><Person x={287} y={82} pose="point" look="left" tie/><path d="M121 151h124m-114 0-5 39m108-39 5 39"/><path d="m152 128 41-8 17 25-43 0Z" fill="white"/><path d="m164 129 20-2m-15 9 19-2" stroke="#a0afa4" strokeWidth="2"/><path d="m262 126-29 11-16-7"/><path d="M33 193h292"/></>
 case 'funnel':return <><Person x={78} y={77} pose="point" tie/><path d="M167 38h145l-40 48v58l-37 20V86Z" fill="var(--character-tint)"/><path d="M187 59h106m-83 26h62m-37 26h37" stroke="#8ba99e" strokeWidth="2"/><circle cx="217" cy="22" r="5" fill="white"/><circle cx="241" cy="22" r="5" fill="white"/><circle cx="265" cy="22" r="5" fill="white"/><path d="m253 171 0 17m-5-5 5 5 5-5M40 190h85m104 9h52"/></>
 case 'cohort':return <><Person x={85} y={79} pose="point"/><path d="M170 48h136v111H170Z" fill="white"/><path d="M170 76h136m-113-35v15m91-15v15"/><path d="M182 89h22v20h-22Zm32 0h22v20h-22Zm32 0h22v20h-22Z" fill="var(--character-tint)" strokeWidth="2"/><path d="M182 120h22v20h-22Zm32 0h22v20h-22Z" fill="var(--character-tint)" strokeWidth="2"/><path d="M246 120h22v20h-22Z" stroke="#b8c6bc" strokeDasharray="3 4" strokeWidth="2"/><path d="M43 191h82m91 0h94"/><path d="m288 91 7 7-7 7m-7-7h14" stroke="var(--character-accent)" strokeWidth="2"/></>
 case 'experiment':return <><path d="M19 77h69v100H19ZM270 77h69v100h-69Z" fill="white"/><path d="m39 112 14-22 14 22m-23-8h18M292 91v23h11q13-1 7-11-2-2-18-1m0-11h10q12 3 4 11" strokeWidth="2.5"/><Person x={178} y={81} pose="open" tie/><Person x={54} y={144} scale={.28}/><Person x={305} y={144} scale={.28} look="left"/><path d="m131 119-18 7m0 0 4-7m-4 7 7 4m104-12 19 7m0 0-6-8m6 8-9 3"/><path d="M22 192h65m61 0h63m61 0h64"/></>
 case 'decision':return <><Person x={97} y={78} pose="point"/><Person x={263} y={78} pose="hold" tie look="left"/><path d="m153 123 26 8 23-4 18-12"/><path d="m239 121-7 40 33 5 7-42Z" fill="white"/><path d="m241 142 6 6 13-14" stroke="var(--character-accent)"/><path d="m172 34 5-10m11 13 9-6m-38 6-8-6" stroke="var(--character-accent)"/><path d="M55 190h251"/></>
 }
}
export default function ThinkingCharacters({lessonId,story:providedStory}:{lessonId:string;story?:typeof thinkingCharacterStories[string]}) {
 const titleId=useId()
 const story=providedStory ?? thinkingCharacterStories[lessonId]
 if(!story)return null
 return <figure className="thinking-character-story" data-scene={story.scene} aria-label="Trao đổi về tình huống trong bài">
  <svg className="thinking-character-drawing" viewBox="0 0 360 220" fill="none" stroke="#262b28" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role="img" aria-labelledby={titleId}>
   <title id={titleId}>{story.description}</title><Drawing scene={story.scene}/>
  </svg>
  <figcaption className="thinking-character-dialogue"><div className="thinking-character-turn"><p className="thinking-character-speaker">Sếp Dưa</p><blockquote>{story.question}</blockquote></div><div className="thinking-character-turn thinking-character-turn-reply"><p className="thinking-character-speaker">Dừa, phân tích dữ liệu</p><p className="thinking-character-reply">{story.answer}</p></div></figcaption>
 </figure>
}
