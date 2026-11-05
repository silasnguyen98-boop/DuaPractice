import ThinkingCourse from './ThinkingCourse'
import { mergedThinkingLessons } from './mergedThinkingLessons'
import { courseTitles } from './courseTitles'
import type { LearningRoute } from './routeModel'
export default function DataDrivenLab(props: {onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}) {
 return <ThinkingCourse {...props} language="data-driven" title={courseTitles['data-driven']} lessons={mergedThinkingLessons}/>
}
