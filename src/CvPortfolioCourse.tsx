import {HandbookCourse} from './InterviewHandbook'
import {cvPortfolioCourse,cvPortfolioTitle,cvPortfolioLessons} from './cvPortfolioLessons'
import type {LearningRoute} from './routeModel'
export default function CvPortfolioCourse(props:{onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 return <HandbookCourse key={cvPortfolioCourse} course={cvPortfolioCourse} title={cvPortfolioTitle} sourceLessons={cvPortfolioLessons} showPractice={false} {...props}/>
}
