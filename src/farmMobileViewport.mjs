// Reframe only on entering the farm or changing its viewport size. Manual pans
// and pet movement must not cause the camera to jump back to the field.
const mobileFarm=()=>matchMedia('(max-width:700px), (max-width:1000px) and (max-height:600px)').matches
let current=null,resize=null,fields=null,pending=0,lastSize='',lastField=null
function reframe(){
 pending=0
 const viewport=current?.querySelector('.garden-world-viewport'),field=viewport?.querySelector('.garden-field-grid')
 if(!viewport||!field||!mobileFarm())return
 const size=`${viewport.clientWidth}:${viewport.clientHeight}`
 if(size===lastSize&&field===lastField)return
 lastSize=size;lastField=field
 const box=viewport.getBoundingClientRect(),grid=field.getBoundingClientRect()
 viewport.scrollTo({left:viewport.scrollLeft+grid.left-box.left-(viewport.clientWidth-grid.width)/2,top:viewport.scrollTop+grid.top-box.top-16,behavior:'instant'})
}
function schedule(){if(!pending)pending=requestAnimationFrame(reframe)}
function connect(){
 const root=document.querySelector('.garden-explore-shell')
 if(root===current)return
 resize?.disconnect();fields?.disconnect();if(pending)cancelAnimationFrame(pending)
 pending=0;current=root;lastSize='';lastField=null
 if(!root)return
 const viewport=root.querySelector('.garden-world-viewport')
 if(!viewport)return
 resize=new ResizeObserver(schedule);resize.observe(viewport)
 fields=new MutationObserver(schedule);fields.observe(viewport,{childList:true,subtree:true})
 schedule()
}
if(typeof document!=='undefined'){
 const mounts=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))connect()})
 mounts.observe(document.documentElement,{childList:true,subtree:true});connect()
}
