import {useEffect,useState} from 'react'
import {useAuth} from './authState'
type Change={path:string[];value:string}
type Edit={lesson:string;changes:Change[]}
export default function useEditableLessons<T extends {id:string}>(course:string,source:T[]):T[]{
 const {user}=useAuth()
 const userId=user?.id,role=user?.role
 const [state,setState]=useState<{course:string;userId:string;edits:Edit[]}|null>(null)
 useEffect(()=>{
  if(!userId)return
  const controller=new AbortController()
  void fetch(`/api/learning/lesson-content?course=${encodeURIComponent(course)}`,{cache:'no-store',signal:controller.signal}).then(async response=>{
   if(!response.ok)return
   const data=await response.json()
   if(!controller.signal.aborted)setState({course,userId,edits:data.edits??[]})
  }).catch(()=>{})
  return()=>controller.abort()
 },[course,userId,role])
 if(state?.course!==course||state.userId!==userId)return source
 return source.map(lesson=>{
  const edit=state.edits.find(item=>item.lesson===lesson.id)
  if(!edit)return lesson
  const copy=structuredClone(lesson)
  for(const {path,value} of edit.changes){
   let target:unknown=copy
   for(const key of path.slice(0,-1))target=target&&typeof target==='object'?Reflect.get(target,key):undefined
   const key=path.at(-1)
   if(key&&target&&typeof target==='object'&&Object.hasOwn(target,key)&&typeof Reflect.get(target,key)==='string')Reflect.set(target,key,value)
  }
  return copy
 })
}
