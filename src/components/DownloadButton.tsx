import { useState } from 'react'
import type { IndicatorSeries } from '../contracts/indicator'
import { asset } from './Brand'

export default function DownloadButton({ series }: { series: IndicatorSeries }) {
  const [failed, setFailed] = useState(false)
  const mask = `url(${asset('design/verktoyikoner/last-ned.svg')}) center / contain no-repeat`
  const download = () => {
    setFailed(false)
    // Fetched only when someone asks for a file.
    import('../export/download').then(({ downloadSeries }) => downloadSeries(series)).catch(() => setFailed(true))
  }
  return (
    <div className="download">
      <button type="button" className="retry-button download-button" onClick={download} disabled={!series.points.some((point) => point.value !== null)}>
        <span className="download-icon" style={{ WebkitMask: mask, mask }} aria-hidden="true" />
        Last ned til Excel
      </button>
      <p>Valgte land og periode, med et eget ark om kilden.</p>
      {failed && <p role="alert">Filen kunne ikke lages. Last siden på nytt og prøv igjen.</p>}
    </div>
  )
}
