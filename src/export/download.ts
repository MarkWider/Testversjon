import type { IndicatorSeries } from '../contracts/indicator'
import { fileName, workbookSheets } from './workbook'
import { buildXlsx } from './xlsx'

export function downloadSeries(series: IndicatorSeries) {
  const bytes = buildXlsx(workbookSheets(series, window.location.href, new Date()))
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName(series)
  document.body.append(link)
  link.click()
  link.remove()
  // Some browsers read the file after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
