import { describe, expect, it } from 'vitest'
import housing from './__fixtures__/editorial-housing.json'
import population from './__fixtures__/editorial-population.json'
import { normalizeEditorial, editorialUrl, editorialReference } from './ssbEditorial'
import { housingRows, populationBalance } from '../services/editorialPresentation'

describe('editorial SSB extracts',()=>{
  it('reads all 12 group codes, all three tenure types and years from the controlled extract',()=>{
    const table=normalizeEditorial('housing',housing,'2027-01-02T10:00:00Z')
    expect(table.cells).toHaveLength(540)
    const rows=housingRows(table,'Leier','2025')
    expect(rows[0]).toMatchObject({group:'00',value:25.6})
    expect(rows[1]).toMatchObject({group:'01',value:62.1})
    expect(rows).toHaveLength(12)
    expect(housingRows(table,'Selveier','2025')[0].value).toBe(58.8)
    expect(table.source.reference?.tableId).toBe('14068')
    expect(table.source.updatedAt).toBe(housing.updated)
  })
  it('reconciles the four demographic flows against stock growth for the same year',()=>{
    const table=normalizeEditorial('population',population,'2027-01-02T10:00:00Z')
    expect(populationBalance(table,'2025',33060)).toMatchObject({net:22324,natural:10361,remainder:375,growth:33060,published:33060})
    expect(populationBalance(table,'2000',1)).toBeUndefined()
    expect(populationBalance(table,'2025',33061)?.remainder).toBe(376)
  })
  it('preserves nulls, rejects wrong measurement and invalid shares',()=>{
    const missing=structuredClone(housing) as Omit<typeof housing,'value'>&{value:(number|null)[]}
    missing.value[14]=null
    const table=normalizeEditorial('housing',missing,'2027-01-02T10:00:00Z')
    expect(housingRows(table,'Leier','2025').some(c=>c.group==='00')).toBe(false)
    const invalid=structuredClone(housing);invalid.value[14]=101
    expect(()=>normalizeEditorial('housing',invalid,'2027-01-02T10:00:00Z')).toThrow()
    const wrong=structuredClone(housing);wrong.dimension.ContentsCode.extension.measuringType.Leier='Flow'
    expect(()=>normalizeEditorial('housing',wrong,'2027-01-02T10:00:00Z')).toThrow()
  })
  it('links to exactly the batch selection',()=>{
    for(const kind of ['housing','population'] as const){
      const api=new URL(editorialUrl(kind)),html=new URL(editorialReference(kind).dataUrl!)
      api.searchParams.set('outputFormat','html')
      expect(api.toString()).toBe(html.toString())
    }
  })
})
