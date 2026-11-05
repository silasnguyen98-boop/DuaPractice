import {createContext} from 'react'
export const CourseOutlineContext=createContext<{collapsed:boolean;toggle:()=>void}|null>(null)
