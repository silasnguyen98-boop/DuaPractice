import summaries from './courseSummaries.json'
import {resolveRoadmapResource,type RoadmapCatalogState} from './roadmapResources'

type Lesson=(typeof summaries)[number]['lessons'][number]
export type HomeCourse={id:string;title:string;href:string;lessons:Lesson[]}
export type HomeProgress={course:string;lesson:string;completed:boolean;updatedAt:number}

export function homeCourses(state:RoadmapCatalogState):HomeCourse[]{
 return summaries.flatMap(source=>{
  const resource=resolveRoadmapResource({course:source.id},state)
  return resource?[{id:source.id,title:resource.courseTitle,href:resource.href,lessons:source.lessons}]:[]
 })
}

export function lessonHref(course:HomeCourse,lesson:Lesson){
 const [path,query]=course.href.split('?')
 const params=new URLSearchParams(query)
 params.set('lesson',lesson.id)
 return `${path}?${params}`
}

export function activeHomeCourse(courses:HomeCourse[],progress:HomeProgress[],prefix:string){
 const tracks=courses.filter(course=>course.id.startsWith(prefix)).flatMap(course=>{
  const ids=new Set(course.lessons.map(lesson=>lesson.id))
  const entries=progress.filter(entry=>entry.course===course.id&&ids.has(entry.lesson))
  if(!entries.length)return []
  const done=new Set(entries.filter(entry=>entry.completed).map(entry=>entry.lesson))
  const unfinished=entries.find(entry=>!entry.completed)
  const next=course.lessons.find(lesson=>lesson.id===unfinished?.lesson)??course.lessons.find(lesson=>!done.has(lesson.id))
  return [{...course,done,next,last:entries[0].updatedAt}]
 }).sort((a,b)=>b.last-a.last)
 return tracks.find(track=>track.done.size<track.lessons.length)??tracks[0]
}
