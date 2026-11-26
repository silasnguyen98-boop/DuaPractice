import learningCourses from './courseSummaries.json'
import {certificationCourses} from './certificationCoursesModel'
import defaultTheoryCards from '../server/theory-catalog.json'
import defaultPracticeCards from '../server/practice-catalog.json'
import {isAdminOnlyCourse,isUpcomingDomainCourse} from './courseAccess'
import type {CoursePolicy,TheoryCourseInfo} from './courseEnrollmentState'
import type {RoadmapResource,RoadmapPair} from './roadmapLearning'

export type RoadmapCatalogState={role?:string;courses?:CoursePolicy[];theoryCards?:TheoryCourseInfo[];practiceCards?:TheoryCourseInfo[];loading?:boolean;error?:string}
const defaultCards:{id:string;course:string;title:string;visible?:boolean;group?:string;description?:string;level?:string;graphic?:string|null}[]=[...defaultTheoryCards,...defaultPracticeCards]
export function resolveRoadmapResource(ref:RoadmapResource,state:RoadmapCatalogState={}){
 if(state.loading||state.error)return undefined
 const source=learningCourses.find(c=>c.id===ref.course)
 if(!source||!source.lessons.length)return undefined
 const card=defaultCards.find(c=>c.course===ref.course&&!['practice','cases'].includes(c.group??''))
 const overrides=(ref.course.startsWith('practice/')?state.practiceCards:state.theoryCards)?.find(c=>c.id===card?.id)
 if((overrides?.visible??card?.visible)===false)return undefined
 if(state.role!=='admin'&&(isAdminOnlyCourse(ref.course)||isUpcomingDomainCourse(ref.course)))return undefined
 const lesson=ref.lesson?source.lessons.find(l=>l.id===ref.lesson):undefined
 if(ref.lesson&&!lesson)return undefined
 const certificate=certificationCourses.find(c=>c.course===ref.course)
 const courseTitle=certificate?.title??overrides?.title??state.courses?.find(c=>c.id===ref.course)?.title??card?.title??source.title
 const path=certificate?.path||source.path||`/${source.id}`
 return {description:overrides?.description??card?.description??'',level:overrides?.level??card?.level??'',graphic:overrides?.graphic??card?.graphic,ref,source,courseTitle,title:lesson?.title??courseTitle,href:lesson?`${path}${path.includes('?')?'&':'?'}lesson=${encodeURIComponent(lesson.id)}`:path,lessonIds:lesson?[lesson.id]:source.lessons.map(l=>l.id),label:ref.embedded?'Bài vận dụng trong lớp':ref.course.startsWith('practice/')?'Thực hành':ref.course.startsWith('certification/')?'Tự học · Chứng chỉ':'Tự học'}
}
export function roadmapResources(pairs:RoadmapPair[],side:'study'|'practice',state:RoadmapCatalogState={}){
 const seen=new Set<string>()
 return pairs.flatMap(p=>p[side]).flatMap(ref=>{
  const resource=resolveRoadmapResource(ref,state),key=ref.course+':'+(ref.lesson??'')
  if(!resource||seen.has(key))return []
  seen.add(key);return [resource]
 })
}
export function roadmapProgress(pairs:RoadmapPair[],entries:{course:string;lesson:string;completed:boolean}[],state:RoadmapCatalogState={}){
 const targets=new Set([...roadmapResources(pairs,'study',state),...roadmapResources(pairs,'practice',state)].flatMap(r=>r.lessonIds.map(id=>r.source.id+':'+id)))
 const completed=new Set(entries.filter(e=>e.completed&&targets.has(e.course+':'+e.lesson)).map(e=>e.course+':'+e.lesson))
 return {done:completed.size,total:targets.size}
}
