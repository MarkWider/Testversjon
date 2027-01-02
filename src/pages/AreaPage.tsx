import { asset, ThemeBadge } from '../components/Brand'
import { topicPath, type Area } from '../services/navigation'
import { featuredTopic, editorialImage, topicQuestion } from '../services/editorialPresentation'

export default function AreaPage({ area }: { area: Area }) {
  const featured=featuredTopic(area)
  return <section className="editorial-area" aria-labelledby="page-title">
    <div className="page-head">
      <p className="eyebrow topic"><ThemeBadge icon={area.icon} color={area.color}/>OVERSIKT</p>
      <h1 id="page-title">{area.name}</h1><div className="linje" aria-hidden="true"/>
      <p className="intro">{area.tagline}.</p>
    </div>
    <a className="area-feature" href={featured.href}>
      <figure className="editorial-image"><img src={asset('bilder/'+editorialImage(area,featured.topic)+'.jpg')} alt="" width="640" height="960"/><figcaption>KI-illustrasjon</figcaption></figure>
      <div><p className="eyebrow">{featured.topic.name}</p><h2>{featured.question}</h2><p>{featured.topic.covers}</p><span>Utforsk tallene →</span></div>
    </a>
    <h2 className="area-all-title">Alle temaer</h2>
    <ul className="topic-grid editorial-topic-grid">
      {area.topics.map(topic=><li key={topic.slug} className="editorial-topic-card"><h3><a href={topicPath(area,topic)}>{topic.name}</a></h3><p>{topicQuestion(topic)}</p><span>{topic.covers}</span></li>)}
    </ul>
  </section>
}
