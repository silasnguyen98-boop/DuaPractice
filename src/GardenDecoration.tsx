export default function GardenDecoration({id}:{id:string}){
 return <svg viewBox="0 0 80 88" width="64" height="70" fill="none" stroke="#876c4c" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" className={`garden-decoration-art art-${id}`}>
 {id==='pot'?<>
  <ellipse cx="41" cy="81" rx="25" ry="4" fill="#67784d" opacity=".12"/>
  <path d="M40 47V18m0 19C28 40 20 30 21 24c12-1 20 5 19 13Zm1-10c12 1 19-6 17-13-11 0-17 5-17 13Z" stroke="#789965" strokeWidth="2.4" strokeLinecap="round" fill="#b3ce95"/>
  <path d="M44 24C32 14 37 7 44 7c9 0 12 10 0 17Z" fill="#f3d5a0"/><circle cx="44" cy="14" r="4" fill="#d9a963"/>
  <path d="M21 48h38l-6 30q-13 5-26 0Z" fill="#dda68c"/><path d="M42 49h17l-6 29q-5 2-11 2Z" fill="#c38f76" opacity=".5"/>
  <rect x="17" y="43" width="46" height="10" rx="4" fill="#dfac8d"/><path d="M22 46h34" stroke="#edc6a5" strokeWidth="2" strokeLinecap="round"/><path d="M29 58l2 12" stroke="#ecc1a0" strokeWidth="2" strokeLinecap="round"/>
 </>:id==='butterfly'?<>
  <path d="M39 43C28 15 6 13 9 35c0 9 12 16 30 13Z" fill="#cdbce7"/><path d="M41 43C52 15 74 13 71 35c0 9-12 16-30 13Z" fill="#d5c6e8"/>
  <path d="M38 47C10 38 13 68 27 65c8-1 11-10 12-17Z" fill="#e2d8ee"/><path d="M42 47C70 38 67 68 53 65c-8-1-11-10-12-17Z" fill="#cbb6e5"/>
  <path d="M39 36q-2-7-6-9m8 9q2-7 6-9" stroke="#877499" strokeWidth="1.5" strokeLinecap="round"/><path d="M40 38v20" stroke="#8f7ba2" strokeWidth="3" strokeLinecap="round"/>
  <ellipse cx="22" cy="34" rx="5" ry="7" transform="rotate(-30 22 34)" fill="#f4edf8"/><ellipse cx="58" cy="34" rx="5" ry="7" transform="rotate(30 58 34)" fill="#f4edf8"/>
  <path d="M5 62q-5 8 5 13m61-6q7-4 5-10" stroke="#cbbdd8" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 5"/>
 </>:id==='fence'?<>
  <ellipse cx="40" cy="77" rx="34" ry="4" fill="#708655" opacity=".1"/><path d="M3 37h74v8H3zm0 22h74v7H3Z" fill="#e1cfad"/>
  {[10,32,54].map(x=><g key={x}><path d={`M${x} 75V26l7-8 7 8v49Z`} fill="#fffdf0" stroke="#d6ccb2" strokeWidth="1.2"/><path d={`M${x+3} 70V29`} stroke="#fff" strokeWidth="2"/></g>)}
  <path d="M5 78q3-11 8-10m51 10q1-12 7-14m-4 14q6-5 9-4" stroke="#94ad72" strokeWidth="2" strokeLinecap="round"/>
 </>:id==='starlight'?<>
  <ellipse cx="40" cy="80" rx="23" ry="4" fill="#a08a54" opacity=".12"/><circle cx="40" cy="33" r="26" fill="#fae3a4" opacity=".3"/>
  <path d="M40 44v32m-10 3h20" stroke="#a29a78" strokeWidth="3" strokeLinecap="round"/>
  <path d="m40 10 7 15 16 2-12 12 3 17-14-8-15 8 3-17-12-12 17-2Z" fill="#f4d589" stroke="#c8a562" strokeWidth="1.4"/>
  <path d="m40 18 5 11 11 1" stroke="#fff0c7" strokeWidth="2" strokeLinecap="round"/><path d="M11 14v5m-2-2h4m51 39v5m-2-2h4" stroke="#d6bd7d" strokeWidth="1.4" strokeLinecap="round"/>
 </>:<>
  <ellipse cx="40" cy="82" rx="20" ry="3" fill="#6c7853" opacity=".12"/><path d="M39 17V8c0-7 10-7 10 0" stroke="#9e9676" strokeWidth="2" strokeLinecap="round"/>
  <path d="M28 26h24l8 10H20Z" fill="#9b9d80"/><path d="M24 36h32l-3 34H27Z" fill="#fae5aa" stroke="#a8a184" strokeWidth="2"/>
  <path d="M40 36v34m-14-5h28" stroke="#b5aa81" strokeWidth="2"/><path d="M22 32h36M24 73h32" stroke="#93987d" strokeWidth="4" strokeLinecap="round"/>
  <path d="M37 60c-6-4-2-11 3-15 5 7 8 11 3 15Z" fill="#f1c36c"/><path d="M40 14v12" stroke="#9e9676" strokeWidth="2"/>
 </>}
 </svg>
}
