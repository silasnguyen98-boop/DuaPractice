import {excelLabCourses} from './excelLabCatalog'
import {sqlBankingCourses} from './sqlBankingCourses'
import {databaseFoundationsCourse,databaseFoundationsTitle,databaseFoundationsLessons} from './databaseFoundations'
import {statisticsPythonCourse,statisticsPythonTitle} from './statisticsPythonCatalog'
import {statisticsPythonLessons} from './statisticsPythonLessons'
import {thinkingFoundationCourses} from './thinkingFoundationCourses'
import {cvPortfolioCourse,cvPortfolioTitle,cvPortfolioLessons} from './cvPortfolioLessons'
import {interviewHandbookCourse,interviewHandbookTitle,interviewHandbookLessons} from './interviewHandbookLessons'
import {sqlCreditLessons,sqlCreditTitle} from './sqlCreditLessons'
import {sqlRetailBankingLessons,sqlRetailBankingTitle} from './sqlRetailBankingLessons'
import {sqlProductLessons,sqlProductTitle} from './sqlProductLessons'
import {excelCourse,excelTitle,excelLessons} from './excelLessons'
import {sqlMarketingLessons,sqlMarketingTitle} from './sqlMarketingLessons'
import elearningCatalog from './elearningCatalog.json'
import {productAnalyticsCourse,productAnalyticsTitle,productAnalyticsLessons} from './productAnalyticsCatalog'
import {operationsAnalyticsCourse,operationsAnalyticsTitle,operationsAnalyticsLessons} from './operationsAnalyticsCatalog'
import {ecommerceAnalyticsCourse,ecommerceAnalyticsTitle,ecommerceAnalyticsLessons} from './ecommerceAnalyticsCatalog'
import {bankingAnalyticsCourse,bankingAnalyticsTitle,bankingAnalyticsLessons} from './bankingAnalyticsCatalog'
import {financialAnalyticsCourse,financialAnalyticsTitle,financialAnalyticsLessons} from './financialAnalyticsCatalog'
import {dataDrivenMarketingCourse,dataDrivenMarketingTitle,dataDrivenMarketingLessons} from './dataDrivenMarketingCatalog'
import {domainKnowledgeCourse,domainKnowledgeTitle,domainKnowledgeLessons} from './domainKnowledgeCatalog'
import { growthLessons } from './growthLessons'
import { mergedThinkingLessons } from './mergedThinkingLessons'
import hackerRankLessons from './hackerRankTutorialData.json'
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
import { sqlLessons, sqlBasicPracticeTitle } from './sqlLessons'
import { knowledgeTopics } from './knowledgeTopics'
import { da101Lessons } from './da101Lessons'
import { sheetsLessons } from './sheetsLessons'
import { aiTheoryLessons } from './aiTheoryLessons'
import { mlLessons } from './mlLessons'
import { visualizationTopics } from './dataVisualizationLessons'
type LearningCourse = { id: string; title: string; kind: string; lessons: { id: string; title: string }[]; path?: string }
export const learningCourses: LearningCourse[] = [
  ...excelLabCourses,
  {id:databaseFoundationsCourse,title:databaseFoundationsTitle,kind:'Lý thuyết',lessons:databaseFoundationsLessons},
  {id:statisticsPythonCourse,title:statisticsPythonTitle,kind:'Lý thuyết',lessons:statisticsPythonLessons},
  ...thinkingFoundationCourses.map(({id,title,lessons})=>({id,title,kind:'Lý thuyết',lessons})),
  {id:cvPortfolioCourse,title:cvPortfolioTitle,kind:'Tự học',lessons:cvPortfolioLessons},
  {id:interviewHandbookCourse,title:interviewHandbookTitle,kind:'Tự học',lessons:interviewHandbookLessons},
  {id:excelCourse,title:excelTitle,kind:'Lý thuyết',lessons:excelLessons},
  {id:productAnalyticsCourse,title:productAnalyticsTitle,kind:'Lý thuyết',lessons:productAnalyticsLessons},
  {id:operationsAnalyticsCourse,title:operationsAnalyticsTitle,kind:'Lý thuyết',lessons:operationsAnalyticsLessons},
  {id:ecommerceAnalyticsCourse,title:ecommerceAnalyticsTitle,kind:'Lý thuyết',lessons:ecommerceAnalyticsLessons},
  {id:bankingAnalyticsCourse,title:bankingAnalyticsTitle,kind:'Lý thuyết',lessons:bankingAnalyticsLessons},
  {id:financialAnalyticsCourse,title:financialAnalyticsTitle,kind:'Lý thuyết',lessons:financialAnalyticsLessons},
  {id:dataDrivenMarketingCourse,title:dataDrivenMarketingTitle,kind:'Lý thuyết',lessons:dataDrivenMarketingLessons},
  {id:domainKnowledgeCourse,title:domainKnowledgeTitle,kind:'Lý thuyết',lessons:domainKnowledgeLessons},
  { id: 'theory/growth-analytics', title: courseTitles['growth-analytics'], kind: 'Lý thuyết', lessons: growthLessons },
  { id: 'theory/data-driven', title: courseTitles['data-driven'], kind: 'Lý thuyết', lessons: mergedThinkingLessons },
  {id:'theory/applied-math',title:appliedMathTitle,kind:'Lý thuyết',lessons:appliedMathCourseLessons},
  { id: 'theory/sql-advanced', title: sqlAnalystAdvancedTitle, kind: 'Lý thuyết', lessons: sqlAnalystAdvancedTopics },
  { id: 'theory/python-data-analyst-advanced', title: pythonAnalystAdvancedTitle, kind: 'Lý thuyết', lessons: pythonAnalystAdvancedTopics },
  { id: 'theory/python-data-analyst-intermediate', title: pythonAnalystIntermediateTitle, kind: 'Lý thuyết', lessons: pythonAnalystIntermediateTopics },
  { id: 'theory/python-intermediate', title: pythonIntermediateTitle, kind: 'Lý thuyết', lessons: pythonIntermediateTopics },
  { id: 'theory/python-data-analyst', title: pythonAnalystTitle, kind: 'Lý thuyết', lessons: pythonAnalystTopics },
  {id:'certification/hackerrank-sql',title:'HackerRank SQL (Cơ bản)',kind:'Hướng dẫn chứng chỉ',lessons:hackerRankLessons.filter(lesson=>lesson.round==='basic'),path:'/certification/sql/guide/hackerrank-sql'},
  {id:'certification/hackerrank-sql-advanced',title:'HackerRank SQL (Nâng cao)',kind:'Hướng dẫn chứng chỉ',lessons:hackerRankLessons.filter(lesson=>lesson.round==='intermediate'),path:'/certification/sql/guide/hackerrank-sql-advanced'},
  { id: 'certification/power-bi', title: 'PL-300 · Power BI', kind: 'Hướng dẫn chứng chỉ', lessons: pl300Catalog, path: '/certification/power-bi/guide/power-bi' },
  { id: 'practice/python', title: 'Python cơ bản', kind: 'Thực hành', lessons },
  { id: 'practice/python-data-analyst', title: 'Python cho Data Analyst', kind: 'Thực hành', lessons: pythonDataAnalystLessons },
  { id: 'practice/python-thinking', title: '150 bài tập luyện tư duy với Python', kind: 'Thực hành', lessons: pythonThinkingLessons },
  { id: 'practice/python-visualization', title: 'Trực quan hóa dữ liệu bằng Python', kind: 'Thực hành', lessons: pythonVisualizationLessons },
  { id: 'practice/sql', title: sqlBasicPracticeTitle, kind: 'Thực hành', lessons: sqlLessons },
  ...sqlBankingCourses.map(c => ({id:'practice/'+c.id,title:c.title,kind:'Thực hành' as const,lessons:c.lessons})),
  {id:'practice/sql-credit',title:sqlCreditTitle,kind:'Thực hành',lessons:sqlCreditLessons},
  {id:'practice/sql-retail-banking',title:sqlRetailBankingTitle,kind:'Thực hành',lessons:sqlRetailBankingLessons},
  {id:'practice/sql-product',title:sqlProductTitle,kind:'Thực hành',lessons:sqlProductLessons},
  {id:'practice/sql-marketing',title:sqlMarketingTitle,kind:'Thực hành',lessons:sqlMarketingLessons},
  { id: 'practice/sql-advanced', title: 'Thực chiến SQL nâng cao', kind: 'Thực hành', lessons: sqlAdvancedLessons },
  ...(['python', 'sql'] as const).map(language => ({ id: `theory/${language}`, title: courseTitles[language], kind: 'Lý thuyết', lessons: knowledgeTopics.filter(topic => topic.language === language && !topic.id.startsWith('statistics-')) })),
  { id: 'theory/da101', title: courseTitles['da101'], kind: 'Lý thuyết', lessons: da101Lessons },
  { id: 'theory/google-sheets', title: courseTitles['google-sheets'], kind: 'Lý thuyết', lessons: sheetsLessons },
  { id: 'theory/statistics', title: courseTitles['statistics'], kind: 'Lý thuyết', lessons: [...knowledgeTopics.filter(topic => topic.id.startsWith('statistics-')), ...visualizationTopics] },
  { id: 'theory/machine-learning', title: courseTitles['machine-learning'], kind: 'Lý thuyết', lessons: mlLessons },
  { id: 'theory/ai', title: courseTitles['ai'], kind: 'Lý thuyết', lessons: aiTheoryLessons },
  ...elearningCatalog.map(course => ({id:course.id,title:course.title,kind:'E-learning',path:course.path,lessons:course.lessons})),
]
