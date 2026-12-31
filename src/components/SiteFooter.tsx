import { Logo } from './Brand'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <a className="wordmark" href="#/" aria-label="Norge i tall, til forsiden"><Logo /></a>
      <nav aria-label="Om siden">
        <a href="#/om">Om Norge i tall</a>
        <a href="#/metode">Metode</a>
        <a href="#/kilder">Kilder</a>
      </nav>
    </footer>
  )
}
