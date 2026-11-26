import type {ReactNode} from 'react'

const green='#68a64e', leaf='#a8d174', pine='#3c7545', gold='#f4c35b', honey='#d99536', cream='#fff0ba'
const shapes={
 library:<>
  <path d="M4 5.5h6A5 5 0 0 1 14 8a5 5 0 0 1 4-2.5h6v15h-6a5 5 0 0 0-4 2.5 5 5 0 0 0-4-2.5H4Z" fill={pine}/>
  <path d="M5.5 4h4A5 5 0 0 1 13 6v14a6 6 0 0 0-4-1.5H5.5Z" fill={leaf}/>
  <path d="M22.5 4h-4A5 5 0 0 0 15 6v14a6 6 0 0 1 4-1.5h3.5Z" fill="#dcedad"/>
 </>,
 practice:<>
  <rect x="3" y="5" width="22" height="17" rx="4" fill={pine}/>
  <path d="M3 9a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v1H3Z" fill={green}/>
  <path d="m10 13-2 2 2 2m8-4 2 2-2 2m-3-5-2 6" fill="none" stroke={cream} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  <circle cx="7" cy="7.6" r=".9" fill={cream}/>
 </>,
 roadmap:<>
  <path d="m4 6 6-2 8 3 6-2v17l-6 2-8-3-6 2Z" fill={gold}/>
  <path d="m10 4 8 3v17l-8-3Z" fill={cream}/>
  <path d="M7 17c2-6 7 1 10-4l3-3" fill="none" stroke={pine} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2"/>
  <circle cx="20" cy="10" r="1.7" fill={pine}/>
 </>,
 explore:<>
  <circle cx="14" cy="14" r="10" fill={leaf}/><circle cx="14" cy="14" r="7.5" fill="#edf5d0"/>
  <path d="m18.5 9.5-2 7-7 2 2-7Z" fill={pine}/><circle cx="14" cy="14" r="1.15" fill={cream}/>
 </>,
 leaderboard:<>
  <path d="M7 6H4v3a5 5 0 0 0 5 5m12-8h3v3a5 5 0 0 1-5 5" fill="none" stroke={honey} strokeWidth="2.3" strokeLinecap="round"/>
  <path d="M7 4h14v7a7 7 0 0 1-6 7v3h4v3H9v-3h4v-3a7 7 0 0 1-6-7Z" fill={gold}/>
  <path d="m14 7 1.25 2.6 2.9.4-2.1 2 .5 2.8L14 13.5l-2.55 1.3.5-2.8-2.1-2 2.9-.4Z" fill={cream}/>
  <path d="M9 22h10v2H9Z" fill={honey}/>
 </>,
 missions:<>
  <path d="M4 12h20v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" fill={honey}/>
  <path d="M4 12V9a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v3Z" fill={gold}/>
  <path d="M7 5h3v18H7Zm11 0h3v18h-3Z" fill={cream}/><rect x="11.5" y="11" width="5" height="6" rx="1.5" fill={cream}/><circle cx="14" cy="14" r="1" fill={pine}/>
 </>,
 garden:<>
  <path d="M14 17v-4" stroke={pine} strokeWidth="2" strokeLinecap="round"/>
  <path d="M14 14c-6 0-9-3-9-7 5 0 9 2 9 7Z" fill={green}/><path d="M14 13c0-6 3-9 9-9 0 5-3 9-9 9Z" fill={leaf}/>
  <path d="M6 17h16l-2.5 6h-11Z" fill={honey}/><rect x="5" y="16" width="18" height="3.5" rx="1.5" fill={gold}/>
 </>,
 cafe:<>
  <path d="M20 9h2a3.5 3.5 0 0 1 0 7h-3" fill="none" stroke={pine} strokeWidth="2.5"/>
  <path d="M5 8h16v7a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6Z" fill={green}/>
  <ellipse cx="13" cy="8" rx="8" ry="2.5" fill={cream}/>
  <path d="M10 15q3-5 7-4-1 4-4 5Z" fill={leaf}/>
  <path d="M5 23h17" stroke={honey} strokeWidth="2" strokeLinecap="round"/>
 </>,
 secret:<>
  <path d="m14 3 3.4 6.7 7.4 1.1-5.4 5.3 1.3 7.4-6.7-3.5-6.7 3.5 1.3-7.4-5.4-5.3 7.4-1.1Z" fill={honey}/>
  <path d="m14 4 3 6.4 7 1-5 4.6 1 6.1-6-3.2-6 3.2 1-6.1-5-4.6 7-1Z" fill={gold}/>
  <path d="m14 8 1.5 3.6 3.9.4-3 2.6.9 3.8-3.3-2-3.3 2 .9-3.8-3-2.6 3.9-.4Z" fill={cream}/>
 </>,
 collection:<>
  <rect x="6" y="5" width="13" height="18" rx="2" fill={pine} transform="rotate(-14 12.5 14)"/>
  <rect x="10" y="5" width="13" height="18" rx="2" fill={leaf} transform="rotate(11 16.5 14)"/>
  <path d="m17 9 1.2 3.8 3.8 1.2-3.8 1.2-1.2 3.8-1.2-3.8-3.8-1.2 3.8-1.2Z" fill={cream}/>
 </>,
 shop:<>
  <path d="M6 11h16v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z" fill={gold}/>
  <path d="M8 4h12l4 7H4Z" fill={green}/><path d="M11 4h3l-1 7H8Zm6 0h3l4 7h-6Z" fill={leaf}/>
  <path d="M4 11h20v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" fill={pine}/>
  <path d="M12 18a2 2 0 0 1 4 0v5h-4Z" fill={pine}/>
 </>,
 profile:<>
  <circle cx="14" cy="14" r="10.5" fill="#e7f1cf"/>
  <path d="M7 20c.3-4 2.8-6.2 7-6.2s6.7 2.2 7 6.2a9 9 0 0 1-14 0Z" fill={green}/>
  <circle cx="14" cy="11" r="4" fill={gold}/>
  <path d="M14 7.5c-1.8-1.3-2.6-2.1-2.5-3.7 1.8 0 2.7 1 2.9 2.8.6-1.5 1.8-2.1 3.1-1.9-.4 1.6-1.7 2.7-3.5 2.8Z" fill={pine}/>
 </>,
 dashboard:<>
  <rect x="3" y="5" width="22" height="18" rx="4" fill={pine}/>
  <path d="M7 9h14v10H7Z" fill="#e7f1cf"/>
  <path d="M9 16h2v2H9Zm4-3h2v5h-2Zm4-2h2v7h-2Z" fill={green}/>
 </>,
 admin:<>
  <path d="m14 3 9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V6Z" fill={pine}/>
  <path d="m14 6 6 2v5c0 4-2.3 7-6 9-3.7-2-6-5-6-9V8Z" fill={leaf}/>
  <path d="m11 14 2 2 4-5" fill="none" stroke={pine} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
 </>,
 logout:<>
  <path d="M8 5h9v18H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z" fill="#f2cba8"/>
  <path d="M11 7h5v14h-5Z" fill="#d88d66"/>
  <path d="M13 14h11m-4-4 4 4-4 4" fill="none" stroke="#985437" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/>
 </>,
 purse:<>
  <path d="M5 9V7a3 3 0 0 1 3-3h12v6Z" fill={pine}/>
  <rect x="4" y="8" width="20" height="15" rx="4" fill={green}/>
  <path d="M19 13h6v6h-6a3 3 0 0 1 0-6Z" fill={pine}/>
  <circle cx="19.5" cy="16" r="1.2" fill={cream}/>
 </>,
 jar:<>
  <rect x="8" y="4" width="12" height="4" rx="1.5" fill={pine}/>
  <path d="M8 8h12l3 5v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-7Z" fill={leaf}/>
  <circle cx="14" cy="16" r="5" fill={honey}/>
  <circle cx="14" cy="15.5" r="4" fill={gold}/>
  <path d="M14 18v-2.5m0 1c-2.3 0-2.9-1.3-2.8-2.6 1.5 0 2.6.5 2.8 1.6.2-1.1 1.3-1.6 2.8-1.6.1 1.3-.5 2.6-2.8 2.6Z" stroke={pine} strokeWidth=".7" fill={pine}/>
 </>,
 wallet:<>
  <ellipse cx="14" cy="15" rx="10" ry="10" fill={honey}/>
  <circle cx="14" cy="12.5" r="10" fill={gold}/>
  <circle cx="14" cy="12.5" r="7.7" fill="#f9d881" stroke={cream} strokeWidth="1.2"/>
  <path d="M14 12q-4.7-.3-4.4-3.6 3.7 0 4.4 3.6Zm0 0q.3-3.5 4.2-3.8.1 3.5-4.2 3.8Z" fill={pine}/>
  <path d="M10.6 14h6.8l-1 3.9h-4.8Z" fill={honey}/>
 </>,
 streak:<>
  <path d="M15.6 3c.8 5 5.6 6.4 6.8 11.2a8.8 8.8 0 1 1-17.1.2c.6-2.6 1.8-4.4 3.8-6.6.5 2.6 1.9 3.1 1.9 3.1.4-2.6 2.4-5.5 4.6-7.9Z" fill="#e49b44"/>
  <path d="M15.2 13c.5 2.3 3.1 3.6 3.1 6a4.4 4.4 0 0 1-8.8 0c0-2.3 1.2-3.5 2.2-4.5.4 1.3 1.1 1.5 1.1 1.5.4-1.3 1.2-2.2 2.4-3Z" fill={cream}/>
 </>,
 level:<>
  <path d="M7 17h14v8l-3.5-2-3.5 2-3.5-2L7 25Z" fill={green}/>
  <path d="m14 2 4.2 2.1 4.4 1.2 1.3 4.4L26 14l-2.1 4.3-4.4 1.3L14 22l-5.5-2.4-4.4-1.3L2 14l2.1-4.3 1.3-4.4 4.4-1.2Z" fill={leaf}/>
  <circle cx="14" cy="12" r="6.6" fill={pine}/>
  <path d="m10.5 13 3.5-4 3.5 4M14 9v7" fill="none" stroke={cream} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
 </>,
 more:<>
  <circle cx="14" cy="14" r="10.5" fill="#e7f1cf"/>
  {[9,14,19].map(x=><circle key={x} cx={x} cy="14" r="1.6" fill={pine}/>)}
 </>,
 elearning:<>
  <rect x="3" y="5" width="22" height="16" rx="4" fill={pine}/>
  <path d="M7 5h14a4 4 0 0 1 4 4H3a4 4 0 0 1 4-4Z" fill={green}/>
  <path d="M12 10v7l6-3.5Z" fill={cream}/>
  <path d="M9 23h10" stroke={green} strokeWidth="2" strokeLinecap="round"/>
 </>,
 resources:<>
  <path d="M3 8a3 3 0 0 1 3-3h5l3 3h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill={green}/>
  <path d="M6 12h17a2 2 0 0 1 2 2.4l-1 5a3 3 0 0 1-3 2.6H6a2 2 0 0 1-2-2.4l1-6A2 2 0 0 1 6 12Z" fill={leaf}/>
  <rect x="10" y="15" width="9" height="2" rx="1" fill={cream}/>
 </>,
 events:<>
  <rect x="4" y="6" width="20" height="17" rx="4" fill={gold}/>
  <path d="M4 11h20v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill={cream}/>
  <path d="M9 4v4m10-4v4" stroke={honey} strokeWidth="2.5" strokeLinecap="round"/>
  <circle cx="14" cy="16.5" r="3.2" fill={green}/>
 </>,
 arena:<>
  <path d="M9 19H8a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-6l-5 4Z" fill={leaf}/>
  <path d="M11 10a3 3 0 1 1 4.5 2.5c-1 .55-1.5 1.15-1.5 2" fill="none" stroke={pine} strokeWidth="1.8" strokeLinecap="round"/>
  <circle cx="14" cy="17" r="1" fill={pine}/>
  <path d="m22 3 .6 1.4L24 5l-1.4.6L22 7l-.6-1.4L20 5l1.4-.6Z" fill={gold}/>
 </>,
} satisfies Record<string,ReactNode>

export type MenuArtKind=keyof typeof shapes

export default function DesktopMenuArt({kind}:{kind:MenuArtKind}){
 return <svg className="desktop-menu-symbol" viewBox="0 0 28 28" aria-hidden="true">{shapes[kind]}</svg>
}
