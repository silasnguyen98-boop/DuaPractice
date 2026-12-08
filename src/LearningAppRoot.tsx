import {lazy,Suspense} from 'react'
import type {ComponentProps} from 'react'
import type useLearningRoute from './useLearningRoute'
import {useAuth} from './authState'
import {useCourseEnrollment} from './courseEnrollmentState'
import {courseForPath} from './courseAccess'
import {canUseAction,routeAccess} from './authPolicy'
import AuthGate from './AuthGate'
import AppNavigation from './AppNavigation'
import LoadingScreen from './LoadingScreen'
import type KnowledgePageComponent from './KnowledgePage'
import type {KnowledgeTopic} from './knowledgeTopics'
import type {PythonPracticeData} from './PythonPractice'
type RouteProps={route:ReturnType<typeof useLearningRoute>}
type KnowledgeProps=ComponentProps<typeof KnowledgePageComponent>
function pythonCourse(load:()=>Promise<PythonPracticeData>){
 return lazy(async()=>{const [{default:Page},data]=await Promise.all([import('./PythonPractice'),load()]);return {default:(props:RouteProps)=><Page {...props} data={data}/>}})
}
const BasicPython=pythonCourse(async()=>{const m=await import('./lessons');return {lessons:m.lessons,tracks:m.tracks}})
const AnalystPython=pythonCourse(async()=>{const m=await import('./pythonDataAnalystLessons');return {lessons:m.pythonDataAnalystLessons,tracks:m.pythonDataAnalystTracks,competencies:m.pythonDataAnalystCompetencies}})
const VisualizationPython=pythonCourse(async()=>{const m=await import('./pythonVisualizationLessons');return {lessons:m.pythonVisualizationLessons,tracks:m.pythonVisualizationTracks}})
const ThinkingPython=pythonCourse(async()=>{const m=await import('./pythonThinkingLessons');return {lessons:m.pythonThinkingLessons,tracks:m.pythonThinkingTracks}})
const SqlLab=lazy(()=>import('./SqlLab'))
const Da101Lab=lazy(()=>import('./Da101Lab'))
const ExcelPractice=lazy(()=>import('./ExcelPractice'))
const ExcelLab=lazy(()=>import('./ExcelLab'))
const SheetsLab=lazy(()=>import('./SheetsLab'))
const AppliedMathLab=lazy(()=>import('./AppliedMathLab'))
const AiLab=lazy(()=>import('./AiLab'))
const GrowthLab=lazy(()=>import('./GrowthLab'))
const DataDrivenLab=lazy(()=>import('./DataDrivenLab'))
const MindsetLab=lazy(()=>import('./MindsetLab'))
const MlLab=lazy(()=>import('./MlLab'))
const StatisticsLab=lazy(()=>import('./StatisticsLab'))
const StatisticsPythonCourse=lazy(()=>import('./StatisticsPythonCourse'))
const DatabaseFoundationsCourse=lazy(()=>import('./DatabaseFoundationsCourse'))
const ThinkingFoundationCourse=lazy(()=>import('./ThinkingFoundationCourse'))
const CvPortfolioCourse=lazy(()=>import('./CvPortfolioCourse'))
const InterviewHandbook=lazy(()=>import('./InterviewHandbook'))
const UpcomingSubjectPage=lazy(()=>import('./UpcomingSubjectPage'))
const CertificationPage=lazy(()=>import('./CertificationPage'))
const KnowledgePage=lazy(()=>import('./KnowledgePage'))
function knowledgeCourse(load:()=>Promise<{topics:KnowledgeTopic[];title:string}>,course:string){
 return lazy(async()=>{
  const [{default:Page},data]=await Promise.all([import('./KnowledgePage'),load()])
  return {default:(props:KnowledgeProps)=><Page {...props} courseTopics={data.topics} courseTitle={data.title} courseId={course}/>}
 })
}
const SqlAdvancedTheory=knowledgeCourse(async()=>{const m=await import('./sqlAnalystAdvancedTopics');return {topics:m.sqlAnalystAdvancedTopics,title:m.sqlAnalystAdvancedTitle}},'theory/sql-advanced')
const PythonAnalyst=knowledgeCourse(async()=>{const m=await import('./pythonAnalystTopics');return {topics:m.pythonAnalystTopics,title:m.pythonAnalystTitle}},'theory/python-data-analyst')
const PythonIntermediate=knowledgeCourse(async()=>{const m=await import('./pythonIntermediateTopics');return {topics:m.pythonIntermediateTopics,title:m.pythonIntermediateTitle}},'theory/python-intermediate')
const PythonAnalystIntermediate=knowledgeCourse(async()=>{const m=await import('./pythonAnalystIntermediateTopics');return {topics:m.pythonAnalystIntermediateTopics,title:m.pythonAnalystIntermediateTitle}},'theory/python-data-analyst-intermediate')
const PythonAnalystAdvanced=knowledgeCourse(async()=>{const m=await import('./pythonAnalystAdvancedTopics');return {topics:m.pythonAnalystAdvancedTopics,title:m.pythonAnalystAdvancedTitle}},'theory/python-data-analyst-advanced')
function LearningApp({route}:RouteProps){
 const {language,section,setLanguage,setSection,guide,setGuide}=route
 const common={onLanguage:setLanguage,onSection:setSection}
 let content
 if(section==='certification')content=<CertificationPage guide={guide} onGuide={setGuide} language={language} {...common}/>
 else if(section==='knowledge'&&route.theoryCourse==='applied-math')content=<AppliedMathLab {...common}/>
 else if(section==='knowledge'&&route.theoryCourse==='statistics-with-python')content=<StatisticsPythonCourse {...common}/>
 else if(language==='ai')content=<AiLab section={section} {...common}/>
 else if(language==='growth-analytics')content=<GrowthLab {...common}/>
 else if(language==='data-driven')content=<DataDrivenLab {...common}/>
 else if(language==='data-mindset')content=<MindsetLab {...common}/>
 else if(language==='machine-learning')content=<MlLab {...common}/>
 else if(language==='statistics')content=<StatisticsLab {...common}/>
 else if(section==='knowledge'&&(route.theoryCourse==='data-storytelling'||route.theoryCourse==='business-thinking'||route.theoryCourse==='kpi-metrics'))content=<ThinkingFoundationCourse slug={route.theoryCourse} {...common}/>
 else if(section==='knowledge'&&route.theoryCourse==='database-foundations')content=<DatabaseFoundationsCourse {...common}/>
 else if(section==='knowledge'&&route.theoryCourse==='cv-portfolio-da')content=<CvPortfolioCourse {...common}/>
 else if(section==='knowledge'&&route.theoryCourse==='da-interview-intern')content=<InterviewHandbook {...common}/>
 else if(language==='da101')content=<Da101Lab {...common}/>
 else if(section==='practice'&&(route.practiceCourse==='excel-functions'||route.practiceCourse==='python-excel'))content=<ExcelPractice slug={route.practiceCourse} {...common}/>
 else if(language==='excel')content=<ExcelLab {...common}/>
 else if(language==='google-sheets')content=<SheetsLab {...common}/>
 else if(language==='power-bi')content=<UpcomingSubjectPage section={section} language={language} {...common}/>
 else if(section==='knowledge'){
  const props:KnowledgeProps={...common,language,onPractice:()=>setSection('practice')}
  const course=route.theoryCourse
  if(course==='sql-advanced')content=<SqlAdvancedTheory {...props}/>
  else if(course==='python-data-analyst-advanced')content=<PythonAnalystAdvanced {...props} onPractice={()=>{window.location.href='/practice/python-data-analyst'}}/>
  else if(course==='python-data-analyst-intermediate')content=<PythonAnalystIntermediate {...props} onPractice={()=>{window.location.href='/practice/python-data-analyst'}}/>
  else if(course==='python-intermediate')content=<PythonIntermediate {...props} onPractice={()=>{window.location.href='/practice/python-thinking'}}/>
  else if(course==='python-data-analyst')content=<PythonAnalyst {...props} onPractice={()=>{window.location.href='/practice/python-data-analyst'}}/>
  else content=<KnowledgePage key={language} {...props}/>
 }
 else if(language==='sql')content=<SqlLab key={route.practiceCourse??'basic'} bankingCourse={route.practiceCourse} credit={route.practiceCourse==='sql-credit'} retailBanking={route.practiceCourse==='sql-retail-banking'} product={route.practiceCourse==='sql-product'} marketing={route.practiceCourse==='sql-marketing'} advanced={route.practiceCourse==='sql-advanced'} {...common}/>
 else if(route.practiceCourse==='python-data-analyst')content=<AnalystPython route={route}/>
 else if(route.practiceCourse==='python-visualization')content=<VisualizationPython route={route}/>
 else if(route.practiceCourse==='python-thinking')content=<ThinkingPython route={route}/>
 else content=<BasicPython route={route}/>
 return <Suspense fallback={<LoadingScreen message="Đang mở lớp học…"/>}>{content}</Suspense>
}

function App({ route }: { route: ReturnType<typeof useLearningRoute> }) {
  const { user, loading } = useAuth()
  const { enrollments } = useCourseEnrollment()
  if(route.practiceCourse==='excel-functions')return <AuthGatePage route={route} action="basic-practice"><LearningApp key={`${user?.id||'guest'}:excel-functions`} route={route}/></AuthGatePage>
  if(route.practiceCourse==='python-excel'){
    if(loading)return <LoadingScreen message="Đang kiểm tra quyền truy cập…"/>
    if(user?.role!=='admin')return <div className="app-shell general-shell"><AppNavigation language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail="Quyền truy cập"/><main><h1>Lớp học chưa mở công khai</h1><p>Chỉ quản trị viên có quyền xem lớp này.</p><a href="/practice">Về thư viện thực hành</a></main></div>
    return <LearningApp key={`${user.id}:${route.practiceCourse}`} route={route}/>
  }
  const managed = courseForPath(window.location.pathname)
  const approved = managed && enrollments.some(item => item.course === managed.id && item.status === 'approved')
  const access = approved ? null : routeAccess(route)
  if (access) return <AuthGatePage route={route} action={access}><LearningApp key={`${user?.id || 'guest'}:${route.practiceCourse || 'basic'}`} route={route}/></AuthGatePage>
  return <LearningApp key={`${user?.id || 'guest'}:${route.practiceCourse || 'basic'}`} route={route}/>
}
function AuthGatePage({ route, action, children }: { route: ReturnType<typeof useLearningRoute>; action: NonNullable<ReturnType<typeof routeAccess>>; children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (!loading && canUseAction(user, action)) return children
  return <div className="app-shell general-shell"><AppNavigation language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail={user?.role === 'guest' ? 'Ghi danh lớp học' : 'Đăng nhập'}/><main><AuthGate action={action}>{children}</AuthGate></main></div>
}

export default App
