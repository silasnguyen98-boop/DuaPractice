import {readFileSync} from 'node:fs'
export const excelLabs=new Map(['excel-functions','python-excel'].map(slug=>[slug,JSON.parse(readFileSync(new URL(`./${slug}-lab.json`,import.meta.url),'utf8'))]))
export const excelLabCourse=course=>excelLabs.get(course?.replace(/^practice\//,''))
export const excelLabExercises=course=>excelLabCourse(course)?.modules.flatMap(m=>m.lessons.flatMap(l=>l.exercises))??[]
