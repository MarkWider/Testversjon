import { describe, expect, it } from 'vitest'
import type { IndicatorSeries } from '../contracts/indicator'
import { fileName, workbookSheets } from './workbook'
import { buildXlsx, columnName, crc32 } from './xlsx'

const series: IndicatorSeries = {
  indicator: 'land_arbeid_og_privatokonomi', title: 'Arbeidsledighet', unit: { code: 'prosent', display: 'percent', decimals: 1 },
  source: {
    id: 'eurostat', label: 'Eurostat, une_rt_a', official: true, updatedAt: '2026-12-10T10:00:00Z', fetchedAt: '2027-01-01T10:00:00Z',
    selection: [{ label: 'Sex', value: 'Total' }],
    reference: { publisher: 'Eurostat', tableId: 'une_rt_a', linkText: 'Eurostat, une_rt_a', tableUrl: 'https://example.org/t?a=1&b=2', licenseUrl: 'https://example.org/l' },
  },
  regions: [{ code: 'NO', name: 'Norge' }, { code: 'SE', name: 'Sverige' }],
  points: [
    { region: 'NO', period: '2025', value: 4.5 }, { region: 'NO', period: '2024', value: 4 },
    { region: 'SE', period: '2025', value: 8.8 }, { region: 'SE', period: '2024', value: null },
    { region: 'NO', period: '1990', value: null },
  ],
}
const [numbers, source] = workbookSheets(series, 'https://example.org/side', new Date('2027-01-01T12:00:00Z'))

describe('Excel download', () => {
  it('puts years in columns, earliest first, with the unit in the heading', () => {
    expect(numbers.rows[3]).toEqual([{ text: 'Land (prosent)', bold: true }, { text: '2024', bold: true, right: true }, { text: '2025', bold: true, right: true }])
    expect(numbers.rows.slice(4)).toEqual([['Norge', 4, 4.5], ['Sverige', null, 8.8]])
  })

  it('describes the source on its own sheet', () => {
    const values = new Map(source.rows.filter((row) => row.length === 2).map((row) => [(row[0] as { text: string }).text, row[1]]))
    expect(values.get('Utgiver')).toBe('Eurostat')
    expect(values.get('Utvalg: Sex')).toBe('Total')
    expect(values.get('Periode i filen')).toBe('2024–2025')
    expect(values.get('Tabellen hos utgiveren')).toEqual({ text: 'https://example.org/t?a=1&b=2', link: 'https://example.org/t?a=1&b=2' })
    expect(String(values.get('Definisjon'))).toContain('arbeidsstyrken')
    expect(values.get('Lastet ned')).toBe('1. januar 2027')
  })

  it('writes a zip file with both sheets and escaped links', () => {
    const bytes = buildXlsx([numbers, source])
    const text = new TextDecoder().decode(bytes)
    expect([...bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04])
    expect(text).toContain('<sheet name="Tall" sheetId="1"')
    expect(text).toContain('<sheet name="Kilde" sheetId="2"')
    expect(text).toContain('Target="https://example.org/t?a=1&amp;b=2" TargetMode="External"')
  })

  it('has the helpers a spreadsheet needs', () => {
    expect([columnName(0), columnName(25), columnName(26), columnName(701)]).toEqual(['A', 'Z', 'AA', 'ZZ'])
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
    expect(fileName({ ...series, title: 'Elbilenes andel på vei' })).toBe('norge-i-tall-elbilenes-andel-pa-vei.xlsx')
  })
})
