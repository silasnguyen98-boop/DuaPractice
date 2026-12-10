import {ChevronDown,Globe,PanelLeftClose,PanelLeftOpen,Trophy} from 'lucide-react'
import {useId,useState} from 'react'
import CompanionArt from './CompanionArt'
import DesktopMenuArt from './DesktopMenuArt'
import NavigationExplore from './NavigationExplore'
import RouteLink from './RouteLink'
import type {LearningRoute} from './routeModel'
import {useAuth} from './authState'

type Section = LearningRoute['section']
const study = [
 {label:'Tự học',href:'/theory',target:'library',sections:['library','knowledge','certification'],art:<DesktopMenuArt kind="library"/>},
 {label:'Thực hành',href:'/practice',target:'practice-library',sections:['practice-library','practice'],art:<DesktopMenuArt kind="practice"/>},
 {label:'Quiz nhanh',href:'/quiz',target:'quiz',sections:['quiz'],art:<DesktopMenuArt kind="arena"/>},
 {label:'Data Challenge',href:'/data-challenges',target:'data-challenges',sections:['data-challenges'],art:<Trophy size={22} aria-hidden="true"/>},
] as const
const community = [
 {label:'Bảng xếp hạng',href:'/leaderboard',target:'leaderboard',sections:['leaderboard','team-battle'],art:<DesktopMenuArt kind="leaderboard"/>},
 {label:'Nhiệm vụ',href:'/missions',target:'missions',sections:['missions','feedback'],art:<DesktopMenuArt kind="missions"/>},
 {label:'Sự kiện',href:'/events',target:'events',sections:['events'],art:<DesktopMenuArt kind="events"/>},
 {label:'Vườn Dứa',href:'/garden',target:'garden',sections:['garden'],art:<DesktopMenuArt kind="garden"/>},
] as const

export default function DesktopNavigation({section,onSection,disabled,compact,onToggle}:{section:Section;onSection:(section:Section)=>void;disabled:boolean;compact:boolean;onToggle:()=>void}){
 const {user,logout}=useAuth()
 const communityId=useId()
 const [communityOpen,setCommunityOpen]=useState(()=>{
  try{return localStorage.getItem('dua-community-menu')!=='closed'}catch{return true}
 })
 function toggleCommunity(){
  const next=!communityOpen
  setCommunityOpen(next)
  try{localStorage.setItem('dua-community-menu',next?'open':'closed')}catch{/* The current menu still works without storage. */}
 }
 const shopTab=section==='shop'?new URLSearchParams(location.search).get('tab'):null
 const toggleLabel=compact?'Mở rộng menu':'Thu gọn menu'
 const ToggleIcon=compact?PanelLeftOpen:PanelLeftClose
 return <aside className="desktop-navigation" aria-label="Menu DUA Edu">
  <a href="/" className="desktop-navigation-brand" aria-label="DUA Edu — Trang chủ" title={compact?'DUA Edu':undefined}>
   <span className="desktop-navigation-mascot" aria-hidden="true"><CompanionArt species="sprout" animated={false}/></span>
   <span className="desktop-navigation-wordmark"><strong>DUA <b>Edu</b></strong><small>Data Upgrade Ability</small></span>
  </a>
  <nav className="desktop-navigation-links" aria-label="Điều hướng chính">
   <div role="group" aria-label="Học tập">
    <span className="desktop-navigation-heading" aria-hidden="true">Học tập</span>
    {study.map(({label,href,target,sections,art})=><RouteLink key={target} href={href} ariaLabel={label} title={compact?label:undefined} className={`desktop-navigation-item is-${target}`} active={(sections as readonly Section[]).includes(section)} disabled={disabled} onNavigate={()=>onSection(target)}><span className="desktop-menu-art" aria-hidden="true">{art}</span><span className="desktop-menu-label">{label}</span></RouteLink>)}
    <NavigationExplore variant="learning" section={section} onSwitch={onSection} disabled={disabled} placement="side" compact={compact} triggerArt={<DesktopMenuArt kind="explore"/>}/>
   </div>
   <div role="group" aria-label="Thế giới Dứa">
    <span className="desktop-navigation-heading" aria-hidden="true">Thế giới Dứa</span>
    {community.map(({label,href,target,sections,art})=><RouteLink key={target} href={href} ariaLabel={label} title={compact?label:undefined} className={`desktop-navigation-item is-${target}`} active={(sections as readonly Section[]).includes(section)} disabled={disabled} onNavigate={()=>onSection(target)}><span className="desktop-menu-art" aria-hidden="true">{art}</span><span className="desktop-menu-label">{label}</span></RouteLink>)}
    <button className="desktop-navigation-group-toggle" type="button" aria-expanded={communityOpen} aria-controls={communityId}
     aria-label="Địa điểm khác" title={compact?'Địa điểm khác':undefined} onClick={toggleCommunity}>
     <Globe className="desktop-navigation-group-icon" size={20} aria-hidden="true"/>
     <span>Địa điểm khác</span><ChevronDown className="desktop-navigation-group-chevron" size={14} aria-hidden="true"/>
    </button>
    <div id={communityId} className="desktop-navigation-group-items" hidden={!communityOpen}>
    <RouteLink href="/tiem-tra-dua" ariaLabel="Tiệm Trà Dứa" title={compact?'Tiệm Trà Dứa':undefined} className="desktop-navigation-item is-pet-room" active={section==='pet-room'} disabled={disabled} onNavigate={()=>onSection('pet-room')}><span className="desktop-menu-art" aria-hidden="true"><DesktopMenuArt kind="cafe"/></span><span className="desktop-menu-label">Tiệm Trà Dứa</span></RouteLink>
    <RouteLink href="/shop" ariaLabel="Cửa hàng" title={compact?'Cửa hàng':undefined} className="desktop-navigation-item is-shop" active={section==='shop'} disabled={disabled} onNavigate={()=>shopTab?location.assign('/shop'):onSection('shop')}><span className="desktop-menu-art" aria-hidden="true"><DesktopMenuArt kind="shop"/></span><span className="desktop-menu-label">Cửa hàng</span></RouteLink>
    </div>
   </div>
   <div role="group" aria-label="Tài khoản">
    <span className="desktop-navigation-heading" aria-hidden="true">Tài khoản</span>
    <RouteLink href="/profile" ariaLabel="Hồ sơ" title={compact?'Hồ sơ':undefined} className="desktop-navigation-item is-profile" active={section==='profile'} disabled={disabled} onNavigate={()=>onSection('profile')}><span className="desktop-menu-art" aria-hidden="true"><DesktopMenuArt kind="profile"/></span><span className="desktop-menu-label">Hồ sơ</span></RouteLink>
    {user&&<NavigationExplore variant="account" section={section} onSwitch={onSection} disabled={disabled} placement="side" compact={compact} triggerArt={<DesktopMenuArt kind="more"/>}/>}
    {user&&<button type="button" className="desktop-navigation-item is-logout" aria-label="Đăng xuất"
     title={compact?'Đăng xuất':undefined} disabled={disabled} onClick={()=>void logout()}>
     <span className="desktop-menu-art" aria-hidden="true"><DesktopMenuArt kind="logout"/></span>
     <span className="desktop-menu-label">Đăng xuất</span>
    </button>}
   </div>
  </nav>
  <button type="button" className="desktop-navigation-toggle" aria-label={toggleLabel} title={compact?toggleLabel:undefined} aria-expanded={!compact} onClick={onToggle}>
   <ToggleIcon size={20} aria-hidden="true"/><span>{toggleLabel}</span>
  </button>
 </aside>
}
