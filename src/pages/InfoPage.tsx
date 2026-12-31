import type { ReactNode } from 'react'
import { INFO_PAGES, type InfoName } from '../router'
import { listSourceTables } from '../services/sourceList'

function Link({ href, children }: { href: string; children: ReactNode }) {
  return <a className="source-link" href={href} target="_blank" rel="noopener noreferrer">{children}<span className="visually-hidden"> (åpnes i ny fane)</span></a>
}

function About() {
  return (
    <>
      <p>Norge i tall viser hvordan Norge utvikler seg, med tall du kan sjekke selv. Vi forklarer hva tallene viser, og hva de ikke kan fortelle alene. Siden er partipolitisk uavhengig.</p>
      <p>Dette er en prøveversjon. Temasidene viser utviklingen i Norge med tall fra SSB, og sammenligner med andre land med tall fra Eurostat.</p>
      <p>Bildene på forsiden er AI-genererte illustrasjoner. De dokumenterer ikke bestemte steder eller personer.</p>
    </>
  )
}

function Method() {
  return (
    <>
      <p>Tallene i grafene hentes direkte fra utgiveren når du åpner siden. Vi lagrer ikke egne kopier av tidsseriene. De korte opplysningene under grafene er lagret hos oss, med datoen vi kontrollerte dem, og oppdateres ikke automatisk.</p>
      <p>«Oppdatert» er datoen utgiveren sist endret tabellen. «Hentet» vises når utgiveren ikke oppgir en slik dato.</p>
      <p>Når vi regner selv, står det ved tallet. Prisvekst og befolkningsvekst beregnes som 100 × (verdi i år / verdi året før − 1). Mangler et år, lar vi det stå tomt.</p>
      <p>Hver tidsserie har én kilde. Land sammenlignes bare når kilde, definisjon, enhet og periode er like.</p>
    </>
  )
}

function Sources() {
  return (
    <>
      <p>Dette er tabellene Norge i tall henter tall fra, og sidene som bruker dem.</p>
      <ul className="source-list">
        {listSourceTables().map(({ reference, uses }) => (
          <li key={reference.tableUrl}>
            <h2><Link href={reference.tableUrl}>{reference.linkText}</Link></h2>
            <ul>
              {uses.map((use) => (
                <li key={use.label}>
                  <a className="source-link" href={use.href}>{use.label}</a>
                  {use.dataUrl && <> · <Link href={use.dataUrl}>tallene<span className="visually-hidden"> for {use.label}</span></Link></>}
                </li>
              ))}
            </ul>
            <p><Link href={reference.licenseUrl}>Vilkår for bruk hos {reference.publisher}</Link></p>
          </li>
        ))}
      </ul>
    </>
  )
}

export default function InfoPage({ name }: { name: InfoName }) {
  return (
    <section className="page-head info-page" aria-labelledby="page-title">
      <h1 id="page-title">{INFO_PAGES[name]}</h1>
      <div className="linje" aria-hidden="true" />
      {name === 'om' ? <About /> : name === 'metode' ? <Method /> : <Sources />}
    </section>
  )
}
