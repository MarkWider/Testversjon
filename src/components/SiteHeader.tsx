import { useEffect, useRef, useState } from 'react'
import { AREAS, areaPath, topicPath, type Area } from '../services/navigation'
import { Logo } from './Brand'
import SiteSearch from './SiteSearch'

export function TopicLinks({ area }: { area: Area }) {
  return (
    <ul className="menu-topics">
      <li><a className="menu-overview" href={areaPath(area)}>Oversikt: {area.name}</a></li>
      {area.topics.map((topic) => (
        <li key={topic.slug}>
          {topic.ready
            ? <a href={topicPath(area, topic)}>{topic.name}</a>
            : <span className="menu-soon">{topic.name} <em>Kommer</em></span>}
        </li>
      ))}
    </ul>
  )
}

export default function SiteHeader({ path }: { path: string }) {
  const [openArea, setOpenArea] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)

  const close = () => { setOpenArea(null); setMobileOpen(false); setSearchOpen(false) }
  useEffect(close, [path])

  useEffect(() => {
    if (!openArea && !mobileOpen && !searchOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const toggle = headerRef.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
      close()
      toggle?.focus()
    }
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [openArea, mobileOpen, searchOpen])

  const toggle = (slug: string) => {
    setSearchOpen(false)
    setOpenArea((current) => (current === slug ? null : slug))
  }

  return (
    <header className="site-header" ref={headerRef}>
      <a className="wordmark" href="#/" aria-label="Norge i tall, til forsiden" onClick={close}><Logo /></a>

      <button type="button" className="menu-button" aria-expanded={mobileOpen} aria-controls="hovedmeny"
        onClick={() => { setMobileOpen((open) => !open); setOpenArea(null); setSearchOpen(false) }}>
        {mobileOpen ? 'Lukk' : 'Meny'}
      </button>

      <nav id="hovedmeny" className={mobileOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Hovedmeny">
        <ul className="menu-areas">
          {AREAS.map((area) => {
            const open = openArea === area.slug
            return (
              <li key={area.slug}>
                <button type="button" aria-expanded={open} aria-controls={`meny-${area.slug}`}
                  className={path.startsWith(areaPath(area)) ? 'is-current' : undefined}
                  onClick={() => toggle(area.slug)}>
                  {area.name}
                </button>
                <div id={`meny-${area.slug}`} className="menu-panel" hidden={!open}
                  onClick={(event) => { if ((event.target as HTMLElement).closest('a')) close() }}>
                  <p className="menu-tagline">{area.tagline}</p>
                  <TopicLinks area={area} />
                </div>
              </li>
            )
          })}
        </ul>
      </nav>

      <SiteSearch open={searchOpen} onClose={close}
        onToggle={() => { setSearchOpen((open) => !open); setOpenArea(null); setMobileOpen(false) }} />
    </header>
  )
}
