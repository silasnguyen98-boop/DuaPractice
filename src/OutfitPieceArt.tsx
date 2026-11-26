import catalog from './duaStarterCatalog.json'

type Piece = typeof catalog.outfits[number]

export function isBackAccessory(id: string) {
  return id.endsWith('-wings') || id === 'outfit-data-main-aura'
}

function Wings({item}: {item: Piece}) {
  return <g data-outfit-piece={item.id}>
    {[false, true].map(mirror => <g key={String(mirror)} transform={mirror ? 'translate(160 0) scale(-1 1)' : undefined}
      fill={item.color} strokeWidth="1.5" strokeLinejoin="round">
      <g className="outfit-wing-flap">
      {item.id==='outfit-data-leaf-wings'&&<g stroke="#60865e">
        <path d="M68 118C40 118 15 96 13 67c29 3 53 20 55 51Z"/>
        <path d="M68 119C40 128 21 122 13 107c21-10 41-6 55 12Z"/>
        <path d="M23 77q22 16 38 37m-23-25-1 14m13-5-8 5m-18 11 28 1" fill="none" stroke="#e9f1cb"/>
      </g>}
      {item.id==='outfit-data-frost-wings'&&<g stroke="#668ea6">
        <path d="m67 120-25-5-23-19-9-30 24 10L26 53l25 15 15 25Z"/>
        <path d="m42 115-6-23 15-24-2 29 18 23m-31-28-26-26m24 10 2 16 30 1" fill="none" stroke="#edfaff"/>
        <path d="m19 96 17-4 13 5-7 18Z" fill="#d5f0fa"/>
      </g>}
      {item.id==='outfit-data-dusk-wings'&&<g stroke="#9c7299">
        <path d="M66 115C40 111 8 95 11 76c3-12 15-10 19-3-4-16 6-18 13-11 10 9 22 32 23 53Z"/>
        <path d="M65 119c-16 5-44 10-51-7-5-11 14-16 26-9Z" fill="#e1a7b4"/>
        <path d="M57 111Q32 89 25 78m13-8 16 26m-28 18 23-3" fill="none" stroke="#ffe3ad"/>
        <circle cx="22" cy="84" r="2.5" fill="#fff0c7" stroke="none"/>
      </g>}
      </g>
    </g>)}
  </g>
}

function MainAura({item}: {item: Piece}) {
  return <g data-outfit-piece={item.id} fill={item.color} stroke="#d1a950" strokeWidth="1.2" strokeLinejoin="round">
    <ellipse className="outfit-aura-glow" cx="80" cy="83" rx="67" ry="65" fillOpacity=".17" strokeWidth="0"/>
    <ellipse cx="80" cy="83" rx="60" ry="58" fill="none" stroke="#e3c375" strokeWidth="2"/>
    <g className="outfit-aura-orbit">
    <ellipse cx="80" cy="83" rx="68" ry="66" fill="none" stroke="#ead5a2" strokeDasharray="2 8"/>
    <path d="M21 55l3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm118 35 3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM109 13l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
    <circle cx="30" cy="121" r="3" fill="#fff5bc"/>
    <circle cx="130" cy="51" r="3" fill="#fff5bc"/>
    </g>
  </g>
}

function Hair({item, front}: {item: Piece; front: boolean}) {
  return <g data-outfit-piece={item.id} fill={item.color} stroke="#705e70" strokeWidth="1.5" strokeLinejoin="round">
    {item.id==='outfit-data-hair-chestnut'&&<>
      <path d="M35 68q-3-12 5-24 11-17 37-18 38-2 48 23 4 11 0 20-8-3-14-17-15 5-33 2-8 9-25 12l5-10q-13 10-23 12Z"/>
      {front&&<path d="M49 47q11-12 29-13m-6 15q19 0 31-8" fill="none" stroke="#c89269" strokeLinecap="round"/>}
    </>}
    {item.id==='outfit-data-hair-lilac'&&<>
      <path d="M36 68q-9-8-2-18-1-12 13-15 7-12 21-8 13-13 27-2 15-1 21 11 14 2 13 15 6 11-4 18-8 1-14-8-11 8-21-1-11 9-22 1-11 6-20-1-4 9-12 8Z"/>
      {front&&<path d="M49 43q5-8 14-6m12-3q12-9 21 2m8 4q12 0 13 9" fill="none" stroke="#dbbfea" strokeLinecap="round"/>}
    </>}
    {item.id==='outfit-data-hair-cloud'&&<>
      <path d="M33 69q0-18 13-25-3-11 10-15 13-3 20 4 9-16 27-9 10 4 10 15 18 5 16 24-13 5-26-3-15 6-28-6-15 12-29 6-5 7-13 9Z"/>
      {front&&<path d="M51 48q14-12 25-6m13-7q11-7 18 0m-13 13q12 7 22 4" fill="none" stroke="#f7fbff" strokeWidth="2" strokeLinecap="round"/>}
    </>}
  </g>
}

export function OutfitPiece({item, front = true, withPants = false}: {
  item: Piece
  front?: boolean
  withPants?: boolean
}) {
  if(item.slot==='hair')return <Hair item={item} front={front}/>
  if(item.slot==='bottom')return <g stroke="#5d665d" strokeWidth="1.2" strokeLinejoin="round">
  <path d="M54 123h52l-3 16-16 2-7-6-7 6-16-2Z" fill={item.color}/>
  <path d="M80 124v11m-21 2h13m16 0h13" fill="none"/>
  {front&&item.id==='outfit-data-cargo'&&<path d="M58 126h11v7H58zM91 126h11v7H91z" fill="#bcba95"/>}
 </g>
  if(item.slot==='top')return <g stroke="#526960" strokeWidth="1.4" strokeLinejoin="round">
  <path d={withPants?"m61 105 11-5 8 9 8-9 11 5 5 22q-24 5-48 0Z":"m61 105 11-5 8 9 8-9 11 5 9 29q-28 11-56 0Z"} fill={item.color}/>
  {front&&<><path d="m72 101 8 12 8-12m-8 12v24" fill="none"/>
  {item.id==='outfit-data-field'&&<path d="M58 120h13v8H58zM89 120h13v8H89z" fill="#c9d8ab"/>}
  {item.id==='outfit-data-studio'&&<g fill="#e9e3f3"><circle cx="85" cy="117" r="1.5"/><circle cx="85" cy="125" r="1.5"/><circle cx="85" cy="132" r="1.5"/></g>}
  {item.id==='outfit-data-lab'&&<><path d="M90 114h9v8h-9z" fill="#b0d1c8"/><path d="M92 128v-4m4 4v-6" stroke="#6d7eb3" strokeLinecap="round"/></>}
  </>}
 </g>
  if(item.id==='outfit-set-sql-accessory'||item.id==='outfit-set-cleaner-accessory')return <g stroke={item.color} strokeWidth="2.5" strokeLinecap="round">
    <path d="M42 76h11m54 0h11"/>
    {front&&<><rect x="53" y="68" width="22" height="17" rx={item.id==='outfit-set-sql-accessory'?8:4} fill="#e8f7ef" fillOpacity=".28"/><rect x="85" y="68" width="22" height="17" rx={item.id==='outfit-set-sql-accessory'?8:4} fill="#e8f7ef" fillOpacity=".28"/><path d="M75 75q5-4 10 0"/></>}
  </g>
  if(item.id==='outfit-set-python-accessory')return <g fill={item.color} stroke="#6486b0" strokeWidth="1.6">
    <path d="M45 54Q53 29 82 30q24 1 31 24Z"/><path d="M44 54h70q2 5-1 7H45q-4-2-1-7Z" fill="#d9edf9"/>
    {front&&<circle cx="94" cy="43" r="4" fill="#f4cf76"/>}
  </g>
  if(item.id==='outfit-set-excel-accessory')return <g fill={item.color} stroke="#547649" strokeWidth="1.5">
    <path d="M44 55q36-24 72 0v8H44Z"/>
    {front&&<><rect x="70" y="45" width="20" height="14" rx="3" fill="#edf4d7"/><path d="m77 49 6 6m0-6-6 6" stroke="#6a8b58"/></>}
  </g>
  if(item.id==='outfit-set-detective-accessory')return <g fill={item.color} stroke="#896747" strokeWidth="1.5">
    <path d="m50 50 6-16q23-10 48 0l6 16Z"/><path d="M43 51q37-9 74 0" fill="none" strokeWidth="5" strokeLinecap="round"/>
    <path d="M53 45q27-6 54 0" fill="none" stroke="#987251" strokeWidth="3"/>
  </g>
  if(item.id==='outfit-set-story-accessory')return <g fill={item.color} stroke="#a66380" strokeWidth="1.5" strokeLinejoin="round">
    <path d="M91 54q-12-10-16-5-3 6 12 11-11 8-7 12 6 2 13-10 11 8 16 3 4-6-12-8 8-11 3-14-5-2-9 11Z"/><circle cx="93" cy="58" r="4" fill="#f7dbe8"/>
  </g>
  if(item.id==='outfit-set-oracle-accessory')return <g fill="none" stroke="#ad833c" strokeWidth="1.5">
    <ellipse cx="80" cy="28" rx="30" ry="8" fill={item.color}/><ellipse cx="80" cy="28" rx="24" ry="4" fill="#fff8db"/>
    <path d="m119 18 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#ffe7a0"/>
  </g>
  if(item.id==='outfit-data-main-aura')return <MainAura item={item}/>
  if(item.id.endsWith('-wings'))return <Wings item={item}/>
  if(item.id==='outfit-data-cap')return <g stroke="#557457" strokeWidth="1.4">
  <path d="M46 55q3-28 33-28t36 28Z" fill={item.color}/>
  <path d="M44 55h73q9 2 5 6H50q-9 0-6-6Z" fill="#5b7c62"/>
  {front&&<path d="m76 42 4-6 4 6-4 6Z" fill="#f6db89"/>}
 </g>
  if(item.id==='outfit-data-headphones'||item.id==='outfit-set-dashboard-accessory')return <g stroke="#725a93" strokeLinecap="round">
  <path d="M38 77q-3-36 42-36t42 36" fill="none" strokeWidth="4"/>
  <rect x="32" y="69" width="11" height="19" rx="5" fill={item.color}/>
  <rect x="117" y="69" width="11" height="19" rx="5" fill={item.color}/>
 </g>
  return null
}

export function OutfitPiecePreview({item}: {item: Piece}) {
  const viewBox = item.slot === 'top' ? '43 93 74 56'
    : item.slot === 'bottom' ? '49 113 62 38'
    : item.slot === 'hair' ? '23 16 114 61'
    : item.id === 'outfit-data-main-aura' ? '6 9 148 144'
    : item.id.endsWith('-wings') ? '5 47 150 87'
    : item.id === 'outfit-set-oracle-accessory' ? '35 10 101 36'
    : '25 25 110 66'
  return <svg viewBox={viewBox} aria-hidden="true"><OutfitPiece item={item}/></svg>
}
