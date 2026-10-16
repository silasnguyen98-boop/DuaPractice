export type LearningRoute = { section: 'home' | 'leaderboard' | 'practice-library' | 'library' | 'my-learning' | 'knowledge' | 'practice' | 'certification' | 'roadmap' | 'community' | 'courses'; language: 'python' | 'sql' | 'power-bi' | 'ai' | 'google-sheets' | 'statistics' | 'da101' | 'machine-learning' | 'data-mindset'; guide?: string; theoryCourse?: 'applied-math' | 'sql-advanced' | 'python-data-analyst' | 'python-intermediate' | 'python-data-analyst-intermediate' | 'python-data-analyst-advanced'; practiceCourse?: 'python-data-analyst' | 'python-thinking' | 'python-visualization' | 'sql-advanced' }
export const defaultRoute: LearningRoute = { section: 'home', language: 'python' }


export function normalizeRoute(route: LearningRoute): LearningRoute {
  if (route.theoryCourse && (route.section !== 'knowledge' || (route.theoryCourse === 'applied-math' ? route.language !== 'statistics' : route.theoryCourse === 'sql-advanced' ? route.language !== 'sql' : route.language !== 'python'))) return normalizeRoute({ ...route, theoryCourse: undefined })
  if (route.section === 'certification' && route.guide === 'hackerrank-sql' && route.language !== 'sql') return { ...route, language: 'sql' }
  if (route.section === 'certification' && route.guide === 'power-bi' && route.language !== 'power-bi') return { ...route, language: 'power-bi' }
  if (route.section === 'practice' && route.language !== 'sql' && route.language !== 'python') return { ...route, language: route.language === 'statistics' || route.language === 'machine-learning' || route.language === 'data-mindset' ? 'python' : 'sql' }
  if (route.practiceCourse && (route.section !== 'practice' || (route.practiceCourse === 'sql-advanced' ? route.language !== 'sql' : route.language !== 'python'))) return { ...route, practiceCourse: undefined }
  return route
}

export function routePath(route: LearningRoute): string {
  const normalized = normalizeRoute(route)
  const { section, language } = normalized
  if (section === 'knowledge' && normalized.theoryCourse) return `/theory/${normalized.theoryCourse}`
  if (section === 'home') return '/'
  if (section === 'practice' && language === 'sql' && route.practiceCourse === 'sql-advanced') return '/practice/sql-advanced'
  if (section === 'practice' && language === 'python' && route.practiceCourse && route.practiceCourse !== 'sql-advanced') return `/practice/${route.practiceCourse}`
  if (section === 'practice-library') return '/practice'
  if (section === 'library') return '/theory'
  if (section === 'certification' && route.guide) return `/certification/${language}/guide/${route.guide}`
  if (section === 'leaderboard') return '/leaderboard'
  if (section === 'my-learning' || section === 'roadmap' || section === 'community' || section === 'courses') return `/${section}`
  return `/${section === 'knowledge' ? 'theory' : section === 'certification' ? 'certification' : 'practice'}/${language}`
}

export function parseRoute(pathname: string): LearningRoute {
  if (/^\/theory\/applied-math\/?$/.test(pathname)) return {section:'knowledge',language:'statistics',theoryCourse:'applied-math'}
  if (/^\/theory\/sql-advanced\/?$/.test(pathname)) return { section: 'knowledge', language: 'sql', theoryCourse: 'sql-advanced' }
  if (/^\/theory\/python-data-analyst-advanced\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-data-analyst-advanced' }
  if (/^\/theory\/python-data-analyst-intermediate\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-data-analyst-intermediate' }
  if (/^\/theory\/python-intermediate\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-intermediate' }
  if (/^\/theory\/python-data-analyst\/?$/.test(pathname)) return { section: 'knowledge', language: 'python', theoryCourse: 'python-data-analyst' }
  if (/^\/practice\/sql-advanced\/?$/.test(pathname)) return { section: 'practice', language: 'sql', practiceCourse: 'sql-advanced' }
  if (/^\/practice\/python-visualization\/?$/.test(pathname)) return { section: 'practice', language: 'python', practiceCourse: 'python-visualization' }
  if (/^\/practice\/python-thinking\/?$/.test(pathname)) return { section: 'practice', language: 'python', practiceCourse: 'python-thinking' }
  if (/^\/practice\/python-data-analyst\/?$/.test(pathname)) return { section: 'practice', language: 'python', practiceCourse: 'python-data-analyst' }
  if (/^\/practice\/?$/.test(pathname)) return { section: 'practice-library', language: 'python' }
  if (/^\/theory\/?$/.test(pathname)) return { section: 'library', language: 'python' }
  const guide = /^\/certification\/(python|sql|power-bi|ai|google-sheets|statistics|da101|machine-learning|data-mindset)\/guide\/(hackerrank-sql|power-bi|tableau|datacamp|google-data|ibm|google-advanced)\/?$/.exec(pathname)
  if (guide) return normalizeRoute({ section: 'certification', language: guide[1] as LearningRoute['language'], guide: guide[2] })
  const general = /^\/(leaderboard|my-learning|roadmap|community|courses)\/?$/.exec(pathname)
  if (general) return { section: general[1] as LearningRoute['section'], language: 'python' }
  const match = /^\/(theory|practice|certification)(?:\/(python|sql|power-bi|ai|google-sheets|excel|statistics|da101|machine-learning|data-mindset))?\/?$/.exec(pathname)
  if (!match) return defaultRoute
  return normalizeRoute({ section: match[1] === 'theory' ? 'knowledge' : match[1] === 'certification' ? 'certification' : 'practice', language: (match[2] === 'excel' ? 'google-sheets' : match[2] ?? 'python') as LearningRoute['language'] })
}
