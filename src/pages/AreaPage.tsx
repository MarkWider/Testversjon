import { ThemeBadge } from '../components/Brand'
import { topicPath, type Area } from '../services/navigation'

export default function AreaPage({ area }: { area: Area }) {
  return (
    <>
      <section className="page-head" aria-labelledby="page-title">
        <p className="eyebrow topic"><ThemeBadge icon={area.icon} color={area.color} />OVERSIKT</p>
        <h1 id="page-title">{area.name}</h1>
        <div className="linje" aria-hidden="true" />
        <p className="intro">{area.tagline}.</p>
      </section>
      <ul className="topic-grid">
        {area.topics.map((topic) => (
          <li key={topic.slug} className={topic.ready ? 'topic-card' : 'topic-card topic-card--soon'} style={{ borderTopColor: `var(${area.color})` }}>
            <h2>{topic.ready ? <a href={topicPath(area, topic)}>{topic.name}</a> : topic.name}</h2>
            <p>{topic.covers}</p>
            {!topic.ready && <p className="soon-label">Kommer</p>}
          </li>
        ))}
      </ul>
    </>
  )
}
