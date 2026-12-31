import { Logo } from './Brand'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <a className="wordmark" href="#/" aria-label="Norge i tall, til forsiden"><Logo /></a>
      <p>Data om Norge, forklart.</p>
    </footer>
  )
}
