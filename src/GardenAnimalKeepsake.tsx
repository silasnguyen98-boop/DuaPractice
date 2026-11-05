export default function GardenAnimalKeepsake({adult=false,celestial=false,heart=false,x=105,y=108}:{adult?:boolean;celestial?:boolean;heart?:boolean;x?:number;y?:number}){
 return <g data-anatomy="small-role-accessory" transform={'translate('+x+' '+y+')'} strokeWidth="1">
  <circle r={adult?5:3} fill={celestial?'#fff2cb':'#f3e7c9'} stroke={celestial?'#c1ad77':'#b7a17d'}/>
  {adult&&(heart?<path d="M0 2.5q-5-3-2-5 2-1 2 1 1-2 3-1 2 2-3 5Z" fill="#c39b9e" stroke="none"/>:celestial?<path d="m0-3 2 3-2 3-2-3Z" fill="#a4c6ba" stroke="none"/>:<path d="m0-3 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z" fill="#b89c69" stroke="none"/>)}
 </g>
}
