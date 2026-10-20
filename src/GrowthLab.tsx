import ThinkingCourse from './ThinkingCourse'
import { growthLessons } from './growthLessons'
import { courseTitles } from './courseTitles'
import type { LearningRoute } from './routeModel'
export default function GrowthLab(props: {onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}) {
 return <ThinkingCourse {...props} language="growth-analytics" title={courseTitles['growth-analytics']} lessons={growthLessons}/>
}
