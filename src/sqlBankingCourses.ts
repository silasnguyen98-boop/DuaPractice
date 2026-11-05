import data from './sqlBankingCourses.json' with {type:'json'}
import type {SqlLesson} from './sqlLessons'
export const sqlBankingCourses = data.map(course => ({...course, lessons: course.lessons as SqlLesson[]}))
export const getBankingCourse = (id?:string) => sqlBankingCourses.find(course => course.id === id || course.datasetId === id)
