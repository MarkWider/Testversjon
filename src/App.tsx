import { useEffect, useRef } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import SiteFooter from './components/SiteFooter'
import SiteHeader from './components/SiteHeader'
import AreaPage from './pages/AreaPage'
import FrontPage from './pages/FrontPage'
import InfoPage from './pages/InfoPage'
import TopicPage from './pages/TopicPage'
import { INFO_PAGES, parseRoute, useHash, type Route } from './router'

export function pageTitle(route: Route) {
  const name = route.page === 'topic' ? route.topic.name
    : route.page === 'area' ? route.area.name
      : route.page === 'info' ? INFO_PAGES[route.name]
        : route.page === 'notfound' ? 'Fant ikke siden' : undefined
  return name ? `${name} | Norge i tall` : 'Norge i tall | Tall som forklarer Norge'
}

function Page({ route }: { route: Route }) {
  if (route.page === 'front') return <FrontPage />
  if (route.page === 'info') return <InfoPage key={route.name} name={route.name} />
  if (route.page === 'area') return <AreaPage key={route.area.slug} area={route.area} />
  if (route.page === 'topic') return <TopicPage key={route.topic.slug} area={route.area} topic={route.topic} params={route.params} />
  return (
    <section className="page-head">
      <h1>Fant ikke siden</h1>
      <p className="intro">Siden finnes ikke ennå. <a className="source-link" href="#/">Gå til forsiden</a>.</p>
    </section>
  )
}

export default function App() {
  const hash = useHash()
  const route = parseRoute(hash)
  const path = hash.split('?')[0]
  const title = pageTitle(route)
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(path)

  useEffect(() => { document.title = title }, [title])
  // A new page starts at the top with focus on its content.
  useEffect(() => {
    if (previousPath.current === path) return
    previousPath.current = path
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [path])

  return (
    <div className="site">
      <button type="button" className="skip-link" onClick={() => mainRef.current?.focus()}>Hopp til innholdet</button>
      <SiteHeader path={path} />
      <main ref={mainRef} tabIndex={-1}><ErrorBoundary key={path}><Page route={route} /></ErrorBoundary></main>
      <SiteFooter />
    </div>
  )
}
