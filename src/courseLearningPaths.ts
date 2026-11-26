import {resolveRoadmapResource,type RoadmapCatalogState} from './roadmapResources'
import type {LearningPathDefinition} from '../shared/learning-paths'
export function resolveCourseLearningPath(path:LearningPathDefinition,state:RoadmapCatalogState,entries:{course:string;lesson:string;completed:boolean;updatedAt?:number}[]){
 const levels=path.levels.flatMap((item,index)=>{
  const nodes=item.nodes.flatMap(node=>{
   const resource=resolveRoadmapResource({course:node.course},state)
   if(!resource)return []
   const validIds=new Set(resource.lessonIds)
   const completed=new Set(entries.filter(e=>e.course===node.course&&e.completed&&validIds.has(e.lesson)).map(e=>e.lesson))
   const latest=entries.filter(e=>e.course===node.course&&validIds.has(e.lesson)).sort((a,b)=>(b.updatedAt??0)-(a.updatedAt??0))[0]
   const nextLesson=latest&&!completed.has(latest.lesson)?latest.lesson:resource.lessonIds.find(id=>!completed.has(id))??resource.lessonIds[0]
   return [{...resource,id:node.id,kind:node.kind,done:completed.size,total:validIds.size,nextLesson,complete:validIds.size>0&&completed.size===validIds.size}]
  })
  return nodes.length?[{...item,level:index+1,nodes,complete:nodes.every(n=>n.complete),done:nodes.reduce((sum,n)=>sum+n.done,0),total:nodes.reduce((sum,n)=>sum+n.total,0)}]:[]
 })
 return {...path,levels,done:levels.reduce((sum,l)=>sum+l.done,0),total:levels.reduce((sum,l)=>sum+l.total,0),completedLevels:levels.filter(l=>l.complete).length,nodeCount:levels.reduce((sum,l)=>sum+l.nodes.length,0)}
}
