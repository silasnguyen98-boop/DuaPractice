import {appliedMathLessons} from './appliedMathLessons'
import {appliedMathReading} from './appliedMathReading'
import {appliedMathDepth} from './appliedMathDepth'
export const mathEditableLessons=appliedMathLessons.map((lesson,index)=>({...lesson,reading:appliedMathReading[lesson.id],depth:appliedMathDepth[Math.floor(index/3)]}))
