import type { ReactNode } from 'react'
import { factReference, type Fact } from '../services/facts'

const dateFormat = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

function Link({ href, children }: { href: string; children: ReactNode }) {
  return <a className="source-link" href={href} target="_blank" rel="noopener noreferrer">{children}<span className="visually-hidden"> (åpnes i ny fane)</span></a>
}

export default function FactCard({ fact }: { fact: Fact }) {
  const reference = factReference(fact)
  return (
    <section className="fact" aria-label="Kontrollert opplysning">
      <p className="fact-statement">{fact.statement}</p>
      <p>{fact.explanation}</p>
      <p><strong>Forbehold:</strong> {fact.caveat}</p>
      <p><strong>Periode:</strong> {fact.period}. <strong>Enhet:</strong> {fact.unit}.</p>
      <p><strong>Kilde:</strong> <Link href={reference.tableUrl}>{reference.linkText}</Link> · <Link href={reference.dataUrl!}>Akkurat tallene vi bruker</Link> · <Link href={reference.licenseUrl}>Vilkår for bruk</Link></p>
      <p className="fersk">Kontrollert {dateFormat.format(new Date(fact.checked))}. Tallet oppdateres ikke automatisk.</p>
    </section>
  )
}
