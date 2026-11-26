import {ThinkingLessonBody} from './ThinkingCourse'
import {growthJourney} from './growthJourney'
import {thinkingCharacterStories} from './thinkingCharactersContent'
import './GrowthJourney.css'
export default function GrowthLessonBody({lesson}:{lesson:Parameters<typeof ThinkingLessonBody>[0]['lesson']}) {
 const journey={...growthJourney[lesson.id],...lesson}
 const index=Number(lesson.id.slice(-2))-1
 const story={...thinkingCharacterStories[lesson.id],question:journey.question,answer:journey.reply}
 return <>
  <ThinkingLessonBody lesson={lesson} story={story}/>
  <aside className="growth-lesson-bridge" aria-label={index===23?'Sau lớp Growth Analytics':'Nối sang bài tiếp theo'}><p>{journey.bridge}</p></aside>
 </>
}
