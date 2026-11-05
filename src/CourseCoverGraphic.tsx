export type GraphicKind = 'bank-credit' | 'bank-retail' | 'bank-fraud' | 'bank-collection' | 'bank-digital' | 'product-case' | 'marketing-case' | 'interview' | 'math' | 'foundation' | 'mindset' | 'statistics' | 'sheets' | 'sql' | 'python' | 'python-data' | 'workflow' | 'case' | 'dashboard' | 'ml' | 'ai' | 'visualization'

/** Small editorial doodles: rounded ink strokes and a few quiet color fills. */
export default function CourseCoverGraphic({kind,certification = false}:{kind:GraphicKind;certification?:boolean}) {
 return <svg className="course-cover-graphic" viewBox="0 0 160 160" fill="none" aria-hidden="true" focusable="false" data-graphic={kind}>
  <path d="M24 116C8 82 21 31 65 25c42-6 77 18 75 59-2 39-35 57-72 49" fill="#f0eadb" stroke="none"/>
  <g stroke="#364a3a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
   {kind==='interview' && <><path d="M39 39h67v45H72L56 96V84H39Z" fill="#fffdf6"/><path d="M51 51h42M51 61h28M90 64v10m-5-5h10"/><circle cx="41" cy="108" r="12" fill="#d6e2cf"/><circle cx="115" cy="108" r="12" fill="#e9c88e"/><path d="M20 137c1-16 10-19 21-19s20 3 21 19m32 0c1-16 10-19 21-19s20 3 21 19" fill="#fffdf6"/><path d="M69 109h16v28H69Z" fill="#efe5d1"/><path d="M74 116h6m-6 6h6m-6 6h6M119 48l8-8m-5 19h10" stroke="#9d8657"/></>}
   {kind==='math' && <>
    <path d="m42 37 61-4c5 0 8 3 8 8l5 81c0 5-3 8-8 8l-61 3c-5 0-8-3-8-8l-5-79c0-5 3-8 8-9Z" fill="#fffdf6"/>
    <path d="m46 47 51-3 2 25-51 3Z" fill="#d6e2cf"/>
    <path d="m55 86 1 5m-3-2 6-1m17-3 6-1m17 0 1 6M55 106l5 5m0-6-4 6m20-5 7-1m-6 5 7-1"/>
    <path d="m96 101 9-1 1 16-10 1Z" fill="#dfb577"/>
    <path d="m117 45 13-8m-7 24 14 1M24 90l-8 5m13 14-8 7" stroke="#a17c47"/>
    <circle cx="124" cy="113" r="15" fill="#e9c88e"/><path d="m121 105 5 1-6 6 6 1-5 7"/>
   </>}
   {kind==='foundation' && <>
    <path d="m31 48 94-3 3 61-97 3Z" fill="#fffdf6"/>
    <path d="m38 103 83-3m-94 11 103-3 9 13-120 4Z" fill="#d6e2cf"/>
    <path d="m45 89 11-1-1-16-11 1Z" fill="#e5bd7f"/><path d="m66 88 11-1-1-28-11 1Z" fill="#a9c2a0"/><path d="m87 86 11-1-1-20-11 1Z" fill="#d9a18a"/>
    <path d="m48 35 20-13 23 11m-7-5 7 5-9 4M18 67l-5 1m5 11-6 3m124-13 8-1"/>
    <circle cx="126" cy="35" r="13" fill="#e9c88e"/><path d="m120 35 4 4 8-9"/>
   </>}
   {kind==='mindset' && <>
    <path d="m31 45 60-5 6 73-61 5Z" fill="#fffdf6"/>
    <path d="m44 59 30-2m-29 12 21-2m-19 13 29-2" stroke="#9aac92"/>
    <path d="m47 102 8-1-1-13-8 1Z" fill="#e5bd7f"/><path d="m64 101 8-1-1-20-8 1Z" fill="#a9c2a0"/>
    <circle cx="99" cy="79" r="25" fill="#e5ede0" fillOpacity=".85"/>
    <path d="m117 98 21 22c4 5-3 12-8 7l-20-23" fill="#d9a18a"/>
    <path d="m88 81 8 6 14-17"/>
    <path d="m100 32 2-9m12 12 7-7m-39 3-6-6M21 119l-5 6" stroke="#a17c47"/>
   </>}
   {kind==='statistics' && <>
    <path d="m31 38 1 67 99-2"/>
    <path d="M40 95c17 1 16-42 36-44 20-2 17 42 44 40" fill="#d6e2cf"/>
    <path d="m76 52 1 44" strokeDasharray="3 6"/>
    <path d="m94 111 35-7 7 34-35 7Z" fill="#fffdf6"/>
    <circle cx="106" cy="119" r="2" fill="#364a3a"/><circle cx="125" cy="132" r="2" fill="#364a3a"/><circle cx="116" cy="126" r="2" fill="#364a3a"/>
    <circle cx="45" cy="128" r="10" fill="#e5bd7f"/><circle cx="65" cy="121" r="9" fill="#d9a18a"/>
    <path d="m115 36 7-7m-4 19 11-1M20 66l-7-4" stroke="#a17c47"/>
   </>}
   {kind==='sheets' && <>
    <path d="m35 31 79 4 8 96-86-3Z" fill="#fffdf6"/>
    <path d="m35 31 79 4 2 24-80-3Z" fill="#a9c2a0"/>
    <path d="m37 78 80 3m-79 19 81 3m-63-43 1 70m26-69 2 70" stroke="#82987c"/>
    <path d="m45 43 10 1m10 0 6 1m10 0 6 1m11 0 7 1"/>
    <path d="m93 108 34-12 12 33-34 12Z" fill="#e9c88e"/><path d="m103 119 9 3m-3-6-3 9m14-10 7-2"/>
    <path d="m20 53-6-3m9 14-8 2m109-31 7-7" stroke="#a17c47"/>
   </>}
   {kind==='bank-credit' && <>
    <path d="m30 32 66 3-3 91-66-4Z" fill="#fffdf6"/><path d="m43 49 37 2m-38 12 28 2m-30 12 35 2" stroke="#9aac92"/>
    <path d="m43 100 10 1 1-14-10-1m17 16 10 1 1-23-10-1" fill="#a9c2a0"/>
    <path d="m92 75 40 3-2 40-41-3Z" fill="#e9c88e"/><path d="m92 88 39 3m-31 14 12 1"/>
    <circle cx="108" cy="124" r="15" fill="#d6e2cf"/><path d="m101 124 5 5 10-11M112 38l8-6m-2 20 11-1"/>
   </>}
   {kind==='bank-retail' && <>
    <path d="m29 66 49-32 49 31Z" fill="#e9c88e"/><path d="m34 69 88-1m-81 6v37m24-37v37m25-37v37m24-37v37M27 115l102-1 1 13-104 1Z" fill="#fffdf6"/>
    <circle cx="78" cy="54" r="6" fill="#d6e2cf"/>
    <path d="m92 95 45-1 1 29-45 2Z" fill="#d6e2cf"/><path d="m99 103 13-1m-12 13 5-1m17 0 7-1"/>
    <path d="m21 48-7-5m113-13 7-6m1 28 9-1" stroke="#a17c47"/>
   </>}
   {kind==='bank-fraud' && <>
    <path d="m28 49 75-5 4 50-75 5Z" fill="#fffdf6"/><path d="m30 61 74-4" fill="#d6e2cf"/><path d="m42 82 15-1m8-1 9-1"/>
    <path d="m107 47 24 8-1 25c-1 15-13 23-23 28-12-6-23-13-24-27l-1-25Z" fill="#d6e2cf"/><path d="m95 76 9 9 15-20"/>
    <circle cx="62" cy="110" r="20" fill="#f5e4d7"/><path d="m77 125 16 15" strokeWidth="7"/><path d="m62 99 1 13m0 7h0" stroke="#a76c55"/>
    <path d="m22 35-6-7m113 0 5-8" stroke="#a17c47"/>
   </>}
   {kind==='bank-collection' && <>
    <path d="m32 36 71 3-4 88-71-4Z" fill="#fffdf6"/><path d="m46 28 38 2-1 17-38-2Z" fill="#d6e2cf"/>
    <path d="m44 64 6 6 9-10m6 5 23 1m-45 19 6 6 9-10m6 5 22 1m-44 18 6 6 9-10"/>
    <ellipse cx="114" cy="116" rx="22" ry="9" fill="#e9c88e"/><path d="M92 115v13c0 12 44 12 44 0v-13" fill="#e9c88e"/><path d="M92 121c0 12 44 12 44 0"/>
    <path d="M111 54c19 0 28 14 23 30m-6-5 6 6 7-5M20 97l-8 3" stroke="#a17c47"/>
   </>}
   {kind==='bank-digital' && <>
    <path d="m52 26 52 2c6 0 9 4 9 10l-3 91c0 5-4 8-9 8l-52-2c-5 0-8-4-8-9l3-91c0-5 3-9 8-9Z" fill="#fffdf6"/>
    <path d="m46 45 64 2-2 68-64-2Z" fill="#d6e2cf"/><path d="m69 36 18 1m-18 89 15 1"/>
    <path d="m55 68 12-10 12 10m-22 4h20m-17 1v17m12-17v17m-16 5 20 1"/>
    <circle cx="113" cy="100" r="22" fill="#e9c88e"/><path d="m101 96 22 1-6-6m6 6-6 6m6 7-22-1 6 6m-6-6 6-6"/>
    <path d="M120 36c9 0 15 6 15 14m-15-6c4 0 7 3 7 6M27 69l-8-2" stroke="#a17c47"/>
   </>}
   {kind==='product-case' && <>
    <path d="m25 37 106-2 2 78-106 3Z" fill="#fffdf6"/><path d="m27 52 105-2"/><circle cx="37" cy="44" r="2" fill="#d9a18a"/><circle cx="46" cy="44" r="2" fill="#e9c88e"/>
    <path d="m43 65 72-1-13 19-46 1Z" fill="#d6e2cf"/><path d="m56 89 46-1-10 15-25 1Z" fill="#e9c88e"/><path d="m67 109 25-1-4 15-15 1Z" fill="#d9a18a"/>
    <circle cx="121" cy="121" r="16" fill="#fffdf6"/><path d="m113 121 6 6 10-13M17 33l-6-5m125 40 9-1" stroke="#a17c47"/>
   </>}
   {kind==='marketing-case' && <>
    <path d="m35 65 66-25 1 68-66-20Z" fill="#e9c88e"/><path d="m26 65 18-1 1 24-18 1Z" fill="#d6e2cf"/><path d="m46 92 7 31 17-3-8-23" fill="#fffdf6"/>
    <path d="m113 51 14-10m-12 31 19-1m-19 25 14 9" stroke="#a17c47"/>
    <path d="m87 115 9-1 1-10-9 1m16 8 9-1 1-19-9 1m16 17 9-1 1-28-9 1" fill="#a9c2a0"/>
    <path d="m91 90 16-13 14 1 11-12m-8 1 8-1-1 8M21 45l-7-5"/>
   </>}
   {kind==='sql' && <>
    <path d="M35 48v64c0 20 74 20 74-1V46" fill="#d6e2cf"/>
    <ellipse cx="72" cy="47" rx="37" ry="14" fill="#fffdf6"/>
    <path d="M35 69c0 19 74 19 74-1M35 91c0 19 74 19 74-1"/>
    <path d="m91 89 42 3-2 36-42-3Z" fill="#fffdf6"/>
    <path d="m105 100-6 6 6 6m12-12 6 7-7 6"/>
    <path d="m23 43-7-5m9 17-9 1m103-22 7-6" stroke="#a17c47"/>
    <circle cx="39" cy="129" r="9" fill="#e9c88e"/>
   </>}
   {kind==='python' && <>
    <path d="m29 43 97-3 4 71-100 4Z" fill="#fffdf6"/>
    <path d="m30 58 97-3"/>
    <circle cx="39" cy="51" r="2" fill="#d9a18a"/><circle cx="48" cy="50" r="2" fill="#e5bd7f"/><circle cx="57" cy="50" r="2" fill="#a9c2a0"/>
    <path d="m57 73-13 13 14 12m45-27 13 13-13 13m-17-27-9 30"/>
    <path d="m24 116 111-4 8 13-127 5Z" fill="#d6e2cf"/>
    <path d="m67 122 27-1m-74-83-6-6m122 3 7-6" stroke="#a17c47"/>
   </>}
   {kind==='python-data' && <>
    <path d="m28 40 63-4 5 83-64 4Z" fill="#fffdf6"/>
    <path d="m39 54 40-3m-39 17 41-3m-40 17 41-3m-29-39 4 62m13-63 4 62" stroke="#9aac92"/>
    <path d="m77 73 55 3-4 55-55-3Z" fill="#fffdf6"/>
    <path d="m84 116 1-16 9 1-1 15" fill="#a9c2a0"/><path d="m101 117 1-26 9 1-1 26" fill="#e5bd7f"/><path d="m118 118 1-34 8 1-1 34" fill="#d9a18a"/>
    <path d="m98 45 14 10-14 8m-6-9 20 1m23 2 7-5M23 101l-8 3"/>
   </>}
   {kind==='workflow' && <>
    <path d="m24 38 39-2 3 34-40 3Z" fill="#d6e2cf"/><path d="m94 33 40 3-2 34-40-2Z" fill="#fffdf6"/>
    <path d="m58 98 44-3 3 36-44 3Z" fill="#e9c88e"/>
    <path d="m72 53 13 1m-5-5 5 5-5 5m35 20-1 7-25 1-1 9M44 82l1 8 22-1 1 8"/>
    <path d="m35 50 17-1m-16 9 11-1m55-10 17 1m-17 8 12 1m-38 52 7 6 10-15"/>
    <path d="m17 26-4-7m125 63 7 3" stroke="#a17c47"/>
   </>}
   {kind==='case' && <>
    <path d="m25 57 1-17 36-2 10 12 53-2 5 76-101 5Z" fill="#e9c88e"/>
    <path d="m41 29 66 3-3 78-65-3Z" fill="#fffdf6"/>
    <path d="m51 45 42 2m-42 12 27 1" stroke="#9aac92"/>
    <path d="m49 93 1-18 10 1-1 17m11 1 1-24 10 1-1 24m11 0 1-17 8 1" fill="#d6e2cf"/>
    <path d="m29 89 39 1 12-10 53 3-6 48-98-2Z" fill="#dfb577"/>
    <circle cx="114" cy="112" r="16" fill="#fffdf6"/><path d="m107 112 5 5 10-12"/>
    <path d="m21 32-5-6m117 4 7-7" stroke="#a17c47"/>
   </>}
   {kind==='dashboard' && <>
    <path d="m25 39 108-3-2 83-104 4Z" fill="#fffdf6"/>
    <path d="m28 54 104-3m-53 2 1 65m-52-28 103-3" stroke="#9aac92"/>
    <path d="m39 78 1-14 8 1-1 13m11-1 1-19 8 1-1 19" fill="#e5bd7f"/>
    <path d="m92 75 10-11 9 6 10-10"/>
    <path d="M48 98a9 9 0 1 0 10 9H48Z" fill="#d9a18a"/><path d="m52 95 1 8 9 1a10 10 0 0 0-10-9Z" fill="#d6e2cf"/>
    <path d="m90 99 29-1m-29 10 17-1m-33 17 1 9m-22 1 46-2"/>
    <path d="m17 45-6-4m127-13 6-6" stroke="#a17c47"/>
   </>}
   {kind==='ml' && <>
    <path d="m45 51 34-16 35 25M45 51l36 29 33-20M45 51l-9 59 45-30 36 40-3-60M36 110l81 10M79 35l2 45" stroke="#82987c"/>
    <circle cx="45" cy="51" r="13" fill="#d6e2cf"/><circle cx="79" cy="35" r="10" fill="#fffdf6"/>
    <circle cx="114" cy="60" r="13" fill="#e9c88e"/><circle cx="81" cy="80" r="17" fill="#fffdf6"/>
    <circle cx="36" cy="110" r="12" fill="#d9a18a"/><circle cx="117" cy="120" r="13" fill="#d6e2cf"/>
    <path d="m74 80 5 5 9-10m55-33 5-3m-82 82-3 8m-42-62-7-2"/>
   </>}
   {kind==='ai' && <>
    <path d="m28 43 77-5 4 58-37 2-16 15-1-14-23 2Z" fill="#fffdf6"/>
    <path d="m52 67 5-2 5-16 7 15 16 3-14 8-5 15-7-15-14-3Z" fill="#e9c88e"/>
    <path d="m86 90 45-2 2 39-44 2Z" fill="#d6e2cf"/><path d="m97 101 23-1m-23 11 16-1"/>
    <path d="m116 33 2-8m7 17 9-2m-18 13 6 5m-95 60-8 4" stroke="#a17c47"/>
   </>}
   {kind==='visualization' && <>
    <path d="m29 36 96 4-4 86-95-3Z" fill="#fffdf6"/>
    <path d="m41 50-1 42 69 2m-60-8 1-18 11 1-1 17m10 1 1-26 11 1-1 26m11 0 1-19 10 1-1 19" fill="#d6e2cf"/>
    <path d="m40 110 18-9 15 9 18-10 18 5" stroke="#a17c47"/>
    <circle cx="58" cy="101" r="3" fill="#d9a18a"/><circle cx="91" cy="100" r="3" fill="#e9c88e"/>
    <path d="m132 49 7-3m-5 17 9 1M18 30l-4-6" stroke="#a17c47"/>
   </>}
   {certification && <g>
    <path d="m113 124-4 23 12-6 10 7 2-24" fill="#d6e2cf"/>
    <path d="m119 102 8 3 8-1 3 8 5 6-4 7-2 8-9 1-7 4-6-5-8-3 1-9-2-7 7-5Z" fill="#e9c88e"/>
    <circle cx="124" cy="120" r="10" fill="#fffdf6"/>
    <path d="m119 120 4 4 7-9"/>
   </g>}
  </g>
 </svg>
}
