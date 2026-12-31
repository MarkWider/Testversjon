import { asset, ThemeBadge } from '../components/Brand'
import KeyFigures from '../components/KeyFigures'
import { AREAS, areaPath } from '../services/navigation'

export default function FrontPage() {
  return (
    <>
      <section className="front-hero" aria-labelledby="page-title">
        <picture>
          <source media="(max-width: 620px)" srcSet={asset('bilder/forside-800.jpg')} />
          <img className="front-image" src={asset('bilder/forside.jpg')} alt="" width="1536" height="1024" />
        </picture>
        <div className="front-intro">
          <p className="eyebrow">VELKOMMEN TIL NORGE I TALL</p>
          <h1 id="page-title">Tall som forklarer Norge</h1>
          <div className="linje front-line" aria-hidden="true" />
          <p className="intro">Utforsk utviklingen i samfunnet vårt gjennom tall, forklaringer og kilder du kan sjekke selv.</p>
          <button type="button" className="coral-button" onClick={() => document.getElementById('temaer')?.scrollIntoView()}>Utforsk temaene <span aria-hidden="true">→</span></button>
        </div>
        <p className="image-credit">AI-generert illustrasjon</p>
      </section>

      <section id="temaer" className="area-cards" aria-label="Fire områder">
        {AREAS.map((area) => (
          <a key={area.slug} className="area-card" href={areaPath(area)}>
            <img src={asset(`bilder/${area.image}.jpg`)} alt="" loading="lazy" width="640" height="960" />
            <span className="area-card-copy">
              <ThemeBadge icon={area.icon} color={area.color} />
              <span className="area-card-name">{area.name}</span>
              <span className="area-card-headline">{area.headline}</span>
              <span className="area-card-teaser">{area.teaser}</span>
              <span className="area-card-more">Utforsk <span aria-hidden="true">→</span></span>
            </span>
          </a>
        ))}
      </section>
      <p className="image-note">Bildene er AI-genererte illustrasjoner, ikke dokumentasjon av bestemte steder eller personer.</p>

      <KeyFigures />
    </>
  )
}
