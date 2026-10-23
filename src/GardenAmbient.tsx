import {useId} from 'react'
import './GardenAmbient.css'
export default function GardenAmbient(){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 return <svg className="garden-ambient" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>
  <clipPath id={`${id}-pond`}><path d="M161 676q111-7 143 77 4 49-61 79-35 17-74 26l-44-35-17-60 53-28Z"/></clipPath>
  <clipPath id={`${id}-tree`}><path d="M493 165q-11-30 16-43-4-27 31-30 18-32 48-16 27-2 37 27 31 3 24 32 16 32-9 48-5 30-43 35l-49-1q-41-6-55-52Z"/></clipPath>
  <clipPath id={`${id}-right-tree`}><path d="M1561 166q-10-39 23-51 0-26 31-23 30-20 57 1v132q-34 16-57-2-43-1-54-57Z"/></clipPath>
 </defs>
 <g className="garden-ambient-cloud cloud-drift-one" fill="#ffffff" opacity=".75"><path d="M679 76q-12-19 7-27 1-23 22-21 20-10 32 10 21-3 24 18 18 0 18 20Z"/></g>
 <g className="garden-ambient-cloud cloud-drift-two" fill="#fff" opacity=".58"><path d="M964 116q-13-17 8-23 0-22 21-20 15-19 35-6 23-1 26 25 23 1 23 24Z"/></g>
 <g className="garden-ambient-cloud cloud-drift-three" fill="#fff" opacity=".65"><path d="M1370 55q-10-15 8-20 2-18 20-15 15-17 33-2 20-1 22 19 19 0 19 18Z"/></g>
 <g className="garden-ambient-tree tree-sway-one"><image href="/images/garden/world-shop-v5.png" width="1672" height="941" clipPath={`url(#${id}-tree)`}/></g>
 <g className="garden-ambient-tree tree-sway-two"><image href="/images/garden/world-shop-v5.png" width="1672" height="941" clipPath={`url(#${id}-right-tree)`}/></g>
 <g clipPath={`url(#${id}-pond)`} fill="none" strokeLinecap="round"><g className="garden-water-shimmer"><path d="M179 721q25-5 44 0m-42 34q30-5 60 0m-60 49q28-5 50-1m-1-22q22-4 38 0" stroke="#d5f6ff" strokeWidth="3" opacity=".6"/><path d="M157 781q18-3 36 0m33-39q15-3 29 0" stroke="#68caff" strokeWidth="3" opacity=".7"/></g><ellipse className="garden-water-ring ring-one" cx="226" cy="770" rx="24" ry="7" stroke="#e2faff" strokeWidth="2"/><ellipse className="garden-water-ring ring-two" cx="177" cy="815" rx="19" ry="5" stroke="#d7f8ff" strokeWidth="2"/></g>
 </svg>
}
