import {HandbookCourse} from './InterviewHandbook'
import {cvPortfolioCourse,cvPortfolioTitle,cvPortfolioLessons} from './cvPortfolioLessons'
import type {LearningRoute} from './routeModel'
export default function CvPortfolioCourse(props:{onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 return <HandbookCourse key={cvPortfolioCourse} course={cvPortfolioCourse} title={cvPortfolioTitle} sourceLessons={cvPortfolioLessons} practiceTitle="Tự làm với hồ sơ của bạn" practiceIntro="Viết bản nháp hoặc kiểm tra hồ sơ trước khi mở gợi ý. Chỉ giữ những thông tin đúng với trải nghiệm của bạn." {...props}/>
}
