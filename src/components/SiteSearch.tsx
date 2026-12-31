import { useEffect, useRef, useState, type FormEvent } from 'react'
import { search } from '../services/search'
import { asset } from './Brand'

export default function SiteSearch({ open, onToggle, onClose }: { open: boolean; onToggle: () => void; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const hits = search(query)

  useEffect(() => {
    if (open) inputRef.current?.focus()
    else setQuery('')
  }, [open])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const first = hits.find((hit) => hit.href)
    if (!first?.href) return
    onClose()
    window.location.hash = first.href
  }

  const mask = `url(${asset('design/verktoyikoner/sok.svg')}) center / contain no-repeat`

  return (
    <div className="site-search">
      <button type="button" className="search-button" aria-expanded={open} aria-controls="sokefelt" onClick={onToggle}>
        <span className="search-icon" style={{ WebkitMask: mask, mask }} aria-hidden="true" />
        Søk
      </button>
      <div id="sokefelt" className="search-panel" hidden={!open}>
        <form role="search" onSubmit={submit}>
          <label htmlFor="sok">Søk etter tema eller tall</label>
          <input id="sok" ref={inputRef} type="search" value={query} autoComplete="off" placeholder="For eksempel KPI" onChange={(event) => setQuery(event.target.value)} />
        </form>
        <p className="visually-hidden" role="status">{query.trim() ? `${hits.length} treff` : ''}</p>
        {query.trim() && hits.length === 0 && <p>Ingen treff. Prøv et annet ord.</p>}
        {hits.length > 0 && (
          <ul>
            {hits.map((hit) => (
              <li key={`${hit.context}/${hit.label}`}>
                {hit.href
                  ? <a href={hit.href} onClick={onClose}>{hit.label}</a>
                  : <span className="menu-soon">{hit.label} <em>Kommer</em></span>}
                <span className="search-context">{hit.context}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
