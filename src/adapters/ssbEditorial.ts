// Two multidimensional SSB extracts for the editorial figures. Same JSON-stat
// parser as the time series adapter; these are categories, not country codes.
import { parseSsbPayload } from './ssb'
import type { SourceReference, SourceMeta } from '../contracts/indicator'

const API = 'https://data.ssb.no/api/pxwebapi/v2/tables/'
const housingCodes = ['00','01','02','03','04','05','06','07','08a','09a','10a','11']
export const TENURES = ['Leier','Selveier','Andelseier'] as const
export type Tenure = typeof TENURES[number]
const populationCodes = ['Fodte','Dode','Innflyttinger','Utflyttinger','Folketilvekst'] as const

const specs = {
  housing: { table: '14068', dimension: 'HusholdType', groups: housingCodes, metrics: TENURES, measuringType: 'Average', refPeriod: 'Datainnsamling mellom januar og mai', topic: 'bolig', title: 'Eierform etter husholdningstype' },
  population: { table: '10516', dimension: 'InnvandrKat', groups: ['Ialt'], metrics: populationCodes, measuringType: 'Flow', refPeriod: '31.12.', topic: 'befolkning', title: 'Fødsler, dødsfall og flytting' },
} as const
export type EditorialExtract = keyof typeof specs

export function editorialUrl(kind: EditorialExtract, format = 'json-stat2') {
  const spec = specs[kind]
  const params = new URLSearchParams({lang:'no', outputFormat:format})
  params.set('valuecodes[' + spec.dimension + ']', spec.groups.join(','))
  params.set('valuecodes[ContentsCode]', spec.metrics.join(','))
  params.set('valuecodes[Tid]', '*')
  return API + spec.table + '/data?' + params.toString()
}
export function editorialReference(kind: EditorialExtract): SourceReference {
  const {table} = specs[kind]
  return { publisher:'Statistisk sentralbyrå', tableId:table, linkText:'SSB, tabell ' + table, tableUrl:'https://www.ssb.no/statbank/table/' + table + '/', dataUrl:editorialUrl(kind,'html'), licenseUrl:'https://www.ssb.no/diverse/lisens' }
}
export const editorialSources = () => (Object.keys(specs) as EditorialExtract[]).map(kind => ({reference:editorialReference(kind), topic:specs[kind].topic, title:specs[kind].title}))

export interface EditorialCell { group: string; label: string; metric: string; period: string; value: number | null }
export interface EditorialTable { cells: EditorialCell[]; source: SourceMeta }

/** Locate cells by dimension ID and position, independently of API storage order. */
export function normalizeEditorial(kind: EditorialExtract, payload: unknown, fetchedAt: string): EditorialTable {
  const spec = specs[kind]
  const dataset = parseSsbPayload(payload)
  const ids = [spec.dimension,'ContentsCode','Tid']
  if (dataset.ids.length !== ids.length || !ids.every(id=>dataset.ids.includes(id))) throw new Error('Uventede dimensjoner i SSB-uttrekket.')
  const group = dataset.dimensions[spec.dimension], metric = dataset.dimensions.ContentsCode, time = dataset.dimensions.Tid
  if (group.codes.length !== spec.groups.length || !spec.groups.every(code=>group.codes.includes(code))
    || metric.codes.length !== spec.metrics.length || !spec.metrics.every(code=>metric.codes.includes(code))
    || time.codes.some(code=>!/^\d{4}$/.test(code))) throw new Error('SSB-utvalget er endret.')
  for (const code of spec.metrics) {
    const ext = metric.extension
    if ((ext.measuringType as Record<string,unknown> | undefined)?.[code] !== spec.measuringType
      || (ext.refperiod as Record<string,unknown> | undefined)?.[code] !== spec.refPeriod) throw new Error('SSB har endret måledefinisjonen.')
  }
  const strides = dataset.sizes.map((_,i)=>dataset.sizes.slice(i+1).reduce((a,b)=>a*b,1))
  const stride = (id:string) => strides[dataset.ids.indexOf(id)]
  const cells = group.codes.flatMap((g,i)=>metric.codes.flatMap((m,j)=>time.codes.map((period,k)=>{
    const value = dataset.values[i*stride(spec.dimension)+j*stride('ContentsCode')+k*stride('Tid')]
    if (value !== null && (kind === 'housing' ? value < 0 || value > 100 : !Number.isSafeInteger(value) || (m !== 'Folketilvekst' && value < 0))) throw new Error('Ugyldig verdi i SSB-uttrekket.')
    return {group:g,label:typeof group.labels[g] === 'string' ? group.labels[g] as string : g,metric:m,period,value}
  })))
  return { cells, source:{ id:'ssb',label:'Statistisk sentralbyrå',official:true,fetchedAt,updatedAt:dataset.updated,tableName:dataset.label,reference:editorialReference(kind) } }
}
const pending = new Map<EditorialExtract, Promise<EditorialTable>>()
export function fetchEditorial(kind: EditorialExtract): Promise<EditorialTable> {
  const current = pending.get(kind)
  if (current) return current
  const request = (async()=>{
    const response = await fetch(editorialUrl(kind))
    if (!response.ok) throw new Error('SSB svarte med ' + response.status)
    return normalizeEditorial(kind, await response.json(), new Date().toISOString())
  })().finally(()=>pending.delete(kind))
  pending.set(kind, request)
  return request
}
