// Hash routing: direct links survive a reload on GitHub Pages without server
// configuration.
import { useEffect, useState } from 'react'
import { findArea, type Area, type Topic } from './services/navigation'

export const INFO_PAGES = { om: 'Om Norge i tall', metode: 'Metode', kilder: 'Kilder' } as const
export type InfoName = keyof typeof INFO_PAGES

export type Route =
  | { page: 'info'; name: InfoName }
  | { page: 'front' }
  | { page: 'area'; area: Area }
  | { page: 'topic'; area: Area; topic: Topic; params: URLSearchParams }
  | { page: 'notfound' }

export function parseRoute(hash: string): Route {
  const [path, query] = hash.replace(/^#\/?/, '').split('?')
  const [areaSlug, topicSlug, rest] = path.split('/').filter(Boolean)
  if (!areaSlug) return { page: 'front' }
  if (!topicSlug && Object.hasOwn(INFO_PAGES, areaSlug)) return { page: 'info', name: areaSlug as InfoName }
  const area = findArea(areaSlug)
  if (!area || rest) return { page: 'notfound' }
  if (!topicSlug) return { page: 'area', area }
  const topic = area.topics.find((item) => item.slug === topicSlug && item.ready)
  return topic ? { page: 'topic', area, topic, params: new URLSearchParams(query) } : { page: 'notfound' }
}

export function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const sync = () => setHash(window.location.hash)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return hash
}
