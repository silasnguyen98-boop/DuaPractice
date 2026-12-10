export type LearningRoute = { memberId?:string; challengeId?:string; claimToken?:string; elearningCourse?: string; section: 'pet-room' | 'team-battle' | 'data-challenges' | 'gifts' | 'events' | 'shop' | 'world' | 'arena' | 'member' | 'feedback' | 'missions' | 'quiz' | 'claim' | 'garden' | 'elearning' | 'upgrade' | 'profile' | 'home' | 'resources' | 'leaderboard' | 'practice-library' | 'library' | 'my-learning' | 'knowledge' | 'practice' | 'certification' | 'roadmap' | 'community' | 'courses'; language: 'python' | 'sql' | 'power-bi' | 'ai' | 'excel' | 'google-sheets' | 'statistics' | 'da101' | 'machine-learning' | 'data-mindset' | 'data-driven' | 'growth-analytics'; guide?: string; theoryCourse?: 'statistics-with-python' | 'database-foundations' | 'data-storytelling' | 'business-thinking' | 'kpi-metrics' | 'cv-portfolio-da' | 'da-interview-intern' | 'product-analytics' | 'operations-analytics' | 'ecommerce-analytics' | 'banking-analytics' | 'financial-analytics' | 'data-driven-marketing' | 'domain-knowledge' | 'applied-math' | 'sql-advanced' | 'python-data-analyst' | 'python-intermediate' | 'python-data-analyst-intermediate' | 'python-data-analyst-advanced'; practiceCourse?: 'excel-functions' | 'python-excel' | 'sql-banking-fraud' | 'sql-banking-debt-collection' | 'sql-digital-banking' | 'sql-credit' | 'sql-retail-banking' | 'sql-product' | 'sql-marketing' | 'python-data-analyst' | 'python-thinking' | 'python-visualization' | 'sql-advanced' }
export const defaultRoute: LearningRoute = { section: 'home', language: 'python' }


export function normalizeRoute(route: LearningRoute): LearningRoute {
  if(route.section==='practice'&&(route.practiceCourse==='excel-functions'||route.practiceCourse==='python-excel')){const language=route.practiceCourse==='excel-functions'?'excel':'python';return route.language===language?route:normalizeRoute({...route,practiceCourse:undefined})}
  if(route.section==='knowledge'&&route.language==='data-mindset')return normalizeRoute({...route,language:'data-driven'})
  if (route.theoryCourse && (route.section !== 'knowledge' || (['database-foundations','data-storytelling','business-thinking','kpi-metrics','cv-portfolio-da','da-interview-intern','domain-knowledge','data-driven-marketing','financial-analytics','banking-analytics','ecommerce-analytics','operations-analytics','product-analytics'].includes(route.theoryCourse) ? route.language !== 'da101' : ['applied-math','statistics-with-python'].includes(route.theoryCourse) ? route.language !== 'statistics' : route.theoryCourse === 'sql-advanced' ? route.language !== 'sql' : route.language !== 'python'))) return normalizeRoute({ ...route, theoryCourse: undefined })
  if (route.section === 'certification' && route.guide?.startsWith('hackerrank-sql') && route.language !== 'sql') return { ...route, language: 'sql' }
  if (route.section === 'certification' && route.guide === 'power-bi' && route.language !== 'power-bi') return { ...route, language: 'power-bi' }
  if (route.section === 'practice' && route.language !== 'sql' && route.language !== 'python') return { ...route, language: route.language === 'statistics' || route.language === 'machine-learning' || route.language === 'data-mindset' ? 'python' : 'sql' }
  if (route.practiceCourse && (route.section !== 'practice' || (['sql-banking-fraud','sql-banking-debt-collection','sql-digital-banking','sql-advanced','sql-marketing','sql-product','sql-retail-banking','sql-credit'].includes(route.practiceCourse) ? route.language !== 'sql' : route.language !== 'python'))) return { ...route, practiceCourse: undefined }
  return route
}

export function routePath(route: LearningRoute): string {
  const normalized = normalizeRoute(route)
  const { section, language } = normalized
  if(section==='practice'&&(normalized.practiceCourse==='excel-functions'||normalized.practiceCourse==='python-excel'))return `/practice/${normalized.practiceCourse}`
  if (section === 'knowledge' && normalized.theoryCourse) return `/theory/${normalized.theoryCourse}`
  if (section === 'elearning') return normalized.elearningCourse ? `/elearning/${normalized.elearningCourse}` : '/elearning'
  if (section === 'member') return `/members/${normalized.memberId??''}`
  if (section === 'feedback') return '/community/feedback'
  if (section === 'missions') return '/missions'
  if (section === 'quiz') return '/quiz'
  if (section === 'claim') return `/claim/${normalized.claimToken??''}`
  if (section === 'gifts') return '/gifts'
  if (section === 'upgrade') return '/upgrade'
  if (section === 'events') return '/events'
  if (section === 'data-challenges') return normalized.challengeId ? `/data-challenges/${normalized.challengeId}` : '/data-challenges'
  if (section === 'pet-room') return '/tiem-tra-dua'
  if (section === 'shop') return '/shop'
  if (section === 'world') return '/world'
  if (section === 'garden') return '/garden'
  if (section === 'profile') return '/profile'
  if (section === 'home') return '/'
  if (section === 'arena') return '/arena'
  if (section === 'team-battle') return '/team-battle'
  if (section === 'practice' && language === 'sql' && route.practiceCourse && ['sql-banking-fraud','sql-banking-debt-collection','sql-digital-banking','sql-advanced','sql-marketing','sql-product','sql-retail-banking','sql-credit'].includes(route.practiceCourse)) return `/practice/${route.practiceCourse}`
  if (section === 'practice' && language === 'python' && route.practiceCourse && !['sql-banking-fraud','sql-banking-debt-collection','sql-digital-banking','sql-advanced','sql-marketing','sql-product','sql-retail-banking','sql-credit'].includes(route.practiceCourse)) return `/practice/${route.practiceCourse}`
  if (section === 'practice-library') return '/practice'
  if (section === 'library') return '/theory'
  if (section === 'certification' && route.guide) return `/certification/${language}/guide/${route.guide}`
  if (section === 'leaderboard') return '/leaderboard'
  if (section === 'resources' || section === 'my-learning' || section === 'roadmap' || section === 'community' || section === 'courses') return `/${section}`
  return `/${section === 'knowledge' ? 'theory' : section === 'certification' ? 'certification' : 'practice'}/${language}`
}

export function parseRoute(pathname: string): LearningRoute {
  const challenge = /^\/data-challenges(?:\/([1-9][0-9]*))?\/?$/.exec(pathname)
  if (challenge) return {section:'data-challenges',language:'python',challengeId:challenge[1]}
  const excelLab=/^\/practice\/(excel-functions|python-excel)\/?$/.exec(pathname)
  if(excelLab)return normalizeRoute({section:'practice',language:excelLab[1]==='excel-functions'?'excel':'python',practiceCourse:excelLab[1] as 'excel-functions'|'python-excel'})
  const member=/^\/members\/([A-Za-z0-9_-]{1,128})\/?$/.exec(pathname)
  if(member)return {section:'member',language:'python',memberId:member[1]}
  if (/^\/community\/feedback\/?$/.test(pathname)) return {section:'feedback',language:'python'}
  if (/^\/missions\/?$/.test(pathname)) return {section:'missions',language:'python'}
  if (/^\/community\/missions\/?$/.test(pathname)) return {section:'missions',language:'python'}
  const claim=/^\/claim\/([A-Za-z0-9_-]{1,128})\/?$/.exec(pathname)
  if(claim)return {section:'claim',language:'python',claimToken:claim[1]}
  const elearning = /^\/elearning(?:\/([a-z0-9-]+))?\/?$/.exec(pathname)
  if (elearning) return {section:'elearning',language:'power-bi',elearningCourse:elearning[1]}
  if (/^\/theory\/database-foundations\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'database-foundations'}
  const foundation=/^\/theory\/(data-storytelling|business-thinking|kpi-metrics)\/?$/.exec(pathname)
  if(foundation)return {section:'knowledge',language:'da101',theoryCourse:foundation[1] as 'data-storytelling'|'business-thinking'|'kpi-metrics'}
  if (/^\/theory\/cv-portfolio-da\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'cv-portfolio-da'}
  if (/^\/theory\/da-interview-intern\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'da-interview-intern'}
  if (/^\/theory\/product-analytics\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'product-analytics'}
  if (/^\/theory\/operations-analytics\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'operations-analytics'}
  if (/^\/theory\/ecommerce-analytics\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'ecommerce-analytics'}
  if (/^\/theory\/banking-analytics\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'banking-analytics'}
  if (/^\/theory\/financial-analytics\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'financial-analytics'}
  if (/^\/theory\/data-driven-marketing\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'data-driven-marketing'}
  if (/^\/theory\/domain-knowledge\/?$/.test(pathname)) return {section:'knowledge',language:'da101',theoryCourse:'domain-knowledge'}
  if (/^\/theory\/statistics-with-python\/?$/.test(pathname)) return {section:'knowledge',language:'statistics',theoryCourse:'statistics-with-python'}
  if (/^\/theory\/applied-math\/?$/.test(pathname)) return {section:'knowledge',language:'statistics',theoryCourse:'applied-math'}
  if (/^\/theory\/sql-advanced\/?$/.test(pathname)) return { section: 'knowledge', language: 'sql', theoryCourse: 'sql-advanced' }
  if (/^\/theory\/python-data-analyst-advanced\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-data-analyst-advanced' }
  if (/^\/theory\/python-data-analyst-intermediate\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-data-analyst-intermediate' }
  if (/^\/theory\/python-intermediate\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-intermediate' }
  if (/^\/theory\/python-data-analyst\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-data-analyst' }
  if (pathname.replace(/\/$/, '') === '/practice/sql-banking-fraud') return {section:'practice',language:'sql',practiceCourse:'sql-banking-fraud'}
  if (pathname.replace(/\/$/, '') === '/practice/sql-banking-debt-collection') return {section:'practice',language:'sql',practiceCourse:'sql-banking-debt-collection'}
  if (pathname.replace(/\/$/, '') === '/practice/sql-digital-banking') return {section:'practice',language:'sql',practiceCourse:'sql-digital-banking'}
  if (/^\/practice\/sql-credit\/?$/.test(pathname)) return {section:'practice',language:'sql',practiceCourse:'sql-credit'}
  if (/^\/practice\/sql-retail-banking\/?$/.test(pathname)) return {section:'practice',language:'sql',practiceCourse:'sql-retail-banking'}
  if (/^\/practice\/sql-product\/?$/.test(pathname)) return { section:'practice',language:'sql',practiceCourse:'sql-product' }
  if (/^\/practice\/sql-marketing\/?$/.test(pathname)) return { section:'practice',language:'sql',practiceCourse:'sql-marketing' }
  if (/^\/practice\/sql-advanced\/?$/.test(pathname)) return { section: 'practice', language: 'sql', practiceCourse: 'sql-advanced' }
  if (/^\/practice\/python-visualization\/?$/.test(pathname)) return { section: 'practice', language: 'python', practiceCourse: 'python-visualization' }
  if (/^\/practice\/python-thinking\/?$/.test(pathname)) return { section: 'practice', language: 'python', practiceCourse: 'python-thinking' }
  if (/^\/practice\/python-data-analyst\/?$/.test(pathname)) return { section: 'practice', language: 'python', practiceCourse: 'python-data-analyst' }
  if (/^\/practice\/?$/.test(pathname)) return { section: 'practice-library', language: 'python' }
  if (/^\/theory\/?$/.test(pathname)) return { section: 'library', language: 'python' }
  const guide = /^\/certification\/(python|sql|power-bi|ai|google-sheets|statistics|da101|machine-learning|data-mindset|data-driven|growth-analytics)\/guide\/(hackerrank-sql-advanced|hackerrank-sql|power-bi|tableau|datacamp|google-data|ibm|google-advanced)\/?$/.exec(pathname)
  if (guide) return normalizeRoute({ section: 'certification', language: guide[1] as LearningRoute['language'], guide: guide[2] })
  if (/^\/tiem-tra-dua\/?$/.test(pathname)) return { section: 'pet-room', language: 'python' }
  const general = /^\/(pet-room|team-battle|gifts|events|quiz|shop|world|arena|garden|upgrade|profile|resources|leaderboard|my-learning|roadmap|community|courses)\/?$/.exec(pathname)
  if (general) return { section: general[1] as LearningRoute['section'], language: 'python' }
  const match = /^\/(theory|practice|certification)(?:\/(python|sql|power-bi|ai|google-sheets|excel|statistics|da101|machine-learning|data-mindset|data-driven|growth-analytics))?\/?$/.exec(pathname)
  if (!match) return defaultRoute
  return normalizeRoute({ section: match[1] === 'theory' ? 'knowledge' : match[1] === 'certification' ? 'certification' : 'practice', language: (match[2] ?? 'python') as LearningRoute['language'] })
}
