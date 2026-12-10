import thinkingMerge from '../server/thinking-course-merge.json'
import { useEffect, useState } from 'react'
import { normalizeRoute, parseRoute, routePath, type LearningRoute } from './routeModel'

export default function useLearningRoute() {
  function readRoute(){
    const pathname=window.location.pathname
    if(/^\/theory\/(data-mindset|data-driven)\/?$/.test(pathname)){
      const url=new URL(window.location.href),course=pathname.includes('data-mindset')?thinkingMerge.source:thinkingMerge.target
      const lesson=url.searchParams.get('lesson'),map=thinkingMerge.mapping[course as keyof typeof thinkingMerge.mapping] as Record<string,string>
      if(lesson&&map[lesson])url.searchParams.set('lesson',map[lesson])
      url.pathname='/theory/data-driven'
      if(url.pathname+url.search!==pathname+window.location.search)window.history.replaceState(null,'',url.pathname+url.search+url.hash)
    }
    if(/^\/community\/missions\/?$/.test(window.location.pathname)){
      const url=new URL(window.location.href);url.pathname='/missions';url.searchParams.set('tab','events');url.searchParams.set('mission','threads')
      window.history.replaceState(null,'',url.pathname+url.search+url.hash)
    }
    return parseRoute(window.location.pathname)
  }
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const readLocation = () => {
      const next = readRoute()
      const canonical = routePath(next)
      if (window.location.pathname !== canonical) window.history.replaceState(null, '', canonical + window.location.search + window.location.hash)
      setRoute(next)
    }
    readLocation()
    window.addEventListener('popstate', readLocation)
    return () => window.removeEventListener('popstate', readLocation)
  }, [])
  const navigate = (requested: LearningRoute) => {
    const next = normalizeRoute(requested)
    const path = routePath(next)
    if (path === window.location.pathname) return
    window.history.pushState(null, '', path)
    window.dispatchEvent(new Event('dua-route-changed'))
    setRoute(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  return {
    ...route,
    setGuide: (guide?: string) => navigate({ ...route, section: 'certification', language: guide === 'hackerrank-sql' ? 'sql' : guide === 'power-bi' ? 'power-bi' : route.language, guide }),
    setLanguage: (language: LearningRoute['language']) => navigate({ ...route, language, guide: undefined }),
    setSection: (section: LearningRoute['section']) => navigate({ ...route, section, guide: undefined, elearningCourse: undefined, challengeId: undefined }),
    setChallenge: (challengeId?: number) => navigate({section:'data-challenges',language:route.language,challengeId:challengeId?.toString()}),
  }
}
