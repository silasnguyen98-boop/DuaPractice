export const themeKey='dua-color-theme'
export const themeEvent='dua-theme-changed'
export function applyTheme(preferredDark?:boolean){
 const root=document.documentElement
 if(preferredDark===undefined){
  let preference:string|null=null
  try{preference=localStorage.getItem(themeKey)}catch{/* Fall back to the system preference. */}
  preferredDark=preference==='dark'||(preference!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches)
 }
 root.dataset.navigationTheme=preferredDark?'dark':'light'
 const active=preferredDark&&root.dataset.darkContent==='true'
 root.dataset.theme=active?'dark':'light'
 root.style.colorScheme=active?'dark':'light'
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',active?'#141b18':'#f7f8f5')
 window.dispatchEvent(new Event(themeEvent))
}
