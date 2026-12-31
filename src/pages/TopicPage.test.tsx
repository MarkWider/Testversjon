import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AREAS } from '../services/navigation'
import TopicPage from './TopicPage'

describe('every theme page', () => {
  it.each(AREAS.flatMap((area) => area.topics.map((topic) => [topic.slug, area, topic] as const)))('renders %s', (_, area, topic) => {
    const markup = renderToStaticMarkup(<TopicPage area={area} topic={topic} params={new URLSearchParams()} />)
    expect(markup).toContain(topic.name)
    expect(markup).toMatch(/Laster grafen|fact-statement/)
  })
})
