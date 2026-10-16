import {appliedMathCourseLessons} from './appliedMathLessons'
import {appliedMathTitle} from './appliedMathCurriculum'
import { sqlAnalystAdvancedTopics, sqlAnalystAdvancedTitle } from './sqlAnalystAdvancedTopics'
import { pythonAnalystAdvancedTopics, pythonAnalystAdvancedTitle } from './pythonAnalystAdvancedTopics'
import { pythonAnalystIntermediateTopics, pythonAnalystIntermediateTitle } from './pythonAnalystIntermediateTopics'
import { pythonIntermediateTopics, pythonIntermediateTitle } from './pythonIntermediateTopics'
import { pythonAnalystTopics, pythonAnalystTitle } from './pythonAnalystTopics'
import { sqlAdvancedLessons } from './sqlAdvancedLessons'
import { pythonVisualizationLessons } from './pythonVisualizationLessons'
import { pythonThinkingLessons } from './pythonThinkingLessons'
import { courseTitles } from './courseTitles'
import { pl300Catalog } from './pl300Catalog'
import { lessons } from './lessons'
import { pythonDataAnalystLessons } from './pythonDataAnalystLessons'
import { sqlLessons } from './sqlLessons'
import { knowledgeTopics } from './knowledgeTopics'
import { da101Lessons } from './da101Lessons'
import { sheetsLessons } from './sheetsLessons'
import { aiTheoryLessons } from './aiTheoryLessons'
import { mlLessons } from './mlLessons'
import { mindsetLessons } from './mindsetLessons'
import { visualizationTopics } from './dataVisualizationLessons'
type LearningCourse = { id: string; title: string; kind: string; lessons: { id: string; title: string }[]; path?: string }
export const learningCourses: LearningCourse[] = [
  {id:'theory/applied-math',title:appliedMathTitle,kind:'Lý thuyết',lessons:appliedMathCourseLessons},
  { id: 'theory/sql-advanced', title: sqlAnalystAdvancedTitle, kind: 'Lý thuyết', lessons: sqlAnalystAdvancedTopics },
  { id: 'theory/python-data-analyst-advanced', title: pythonAnalystAdvancedTitle, kind: 'Lý thuyết', lessons: pythonAnalystAdvancedTopics },
  { id: 'theory/python-data-analyst-intermediate', title: pythonAnalystIntermediateTitle, kind: 'Lý thuyết', lessons: pythonAnalystIntermediateTopics },
  { id: 'theory/python-intermediate', title: pythonIntermediateTitle, kind: 'Lý thuyết', lessons: pythonIntermediateTopics },
  { id: 'theory/python-data-analyst', title: pythonAnalystTitle, kind: 'Lý thuyết', lessons: pythonAnalystTopics },
  { id: 'certification/power-bi', title: 'PL-300 · Power BI', kind: 'Hướng dẫn chứng chỉ', lessons: pl300Catalog, path: '/certification/power-bi/guide/power-bi' },
  { id: 'practice/python', title: 'Python cơ bản', kind: 'Thực hành', lessons },
  { id: 'practice/python-data-analyst', title: 'Python cho Data Analyst', kind: 'Thực hành', lessons: pythonDataAnalystLessons },
  { id: 'practice/python-thinking', title: '150 bài tập luyện tư duy với Python', kind: 'Thực hành', lessons: pythonThinkingLessons },
  { id: 'practice/python-visualization', title: 'Trực quan hóa dữ liệu bằng Python', kind: 'Thực hành', lessons: pythonVisualizationLessons },
  { id: 'practice/sql', title: 'SQL Cơ bản', kind: 'Thực hành', lessons: sqlLessons },
  { id: 'practice/sql-advanced', title: 'SQL nâng cao', kind: 'Thực hành', lessons: sqlAdvancedLessons },
  ...(['python', 'sql'] as const).map(language => ({ id: `theory/${language}`, title: courseTitles[language], kind: 'Lý thuyết', lessons: knowledgeTopics.filter(topic => topic.language === language && !topic.id.startsWith('statistics-')) })),
  { id: 'theory/da101', title: courseTitles['da101'], kind: 'Lý thuyết', lessons: da101Lessons },
  { id: 'theory/google-sheets', title: courseTitles['google-sheets'], kind: 'Lý thuyết', lessons: sheetsLessons },
  { id: 'theory/statistics', title: courseTitles['statistics'], kind: 'Lý thuyết', lessons: [...knowledgeTopics.filter(topic => topic.id.startsWith('statistics-')), ...visualizationTopics] },
  { id: 'theory/machine-learning', title: courseTitles['machine-learning'], kind: 'Lý thuyết', lessons: mlLessons },
  { id: 'theory/data-mindset', title: courseTitles['data-mindset'], kind: 'Lý thuyết', lessons: mindsetLessons },
  { id: 'theory/ai', title: courseTitles['ai'], kind: 'Lý thuyết', lessons: aiTheoryLessons },
]
