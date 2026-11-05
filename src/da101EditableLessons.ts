import {da101Journey} from './da101Journey'
import {da101Lessons} from './da101Lessons'
import {da101Foundations} from './da101Foundations'
import {da101Cases} from './da101Cases'
import {da101Explanations} from './da101Explanations'
export const da101EditableLessons=da101Lessons.map(lesson=>{
 const {intro,...foundation}=da101Foundations[lesson.id]
 return {id:lesson.id,title:lesson.title,category:lesson.category,intro,foundation,caseStudy:da101Cases[lesson.id],explanations:da101Explanations[lesson.id],...da101Journey[lesson.id]}
})
