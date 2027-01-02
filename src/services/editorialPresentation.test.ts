import {describe,expect,it} from 'vitest'
import {AREAS} from './navigation'
import {annualPopulationGrowth,featuredTopic,shareCount,populationHeadline} from './editorialPresentation'
import {parseRoute} from '../router'
import type {IndicatorSeries} from '../contracts/indicator'
describe('editorial presentation',()=>{
  it('preserves the established four areas and their exact topic slugs',()=>{
    expect(AREAS.map(a=>[a.slug,a.topics.map(t=>t.slug)])).toEqual([
      ['mennesker-og-hverdag',['befolkning','arbeid-og-privatokonomi','bolig','utdanning','helse-og-omsorg','kultur-og-fritid']],
      ['okonomi-og-naringsliv',['norsk-okonomi','bedrifter-og-naringer','handel-med-utlandet','teknologi-og-innovasjon','transport-og-infrastruktur']],
      ['stat-og-samfunn',['offentlig-okonomi','skatter-og-avgifter','velferdsordninger','kommuner-og-tjenester','demokrati-og-deltakelse','trygghet-og-beredskap']],
      ['natur-og-energi',['energi-og-kraft','olje-og-gass','klima-og-utslipp','natur-og-arealbruk','ressursbruk-og-avfall']]
    ])
    for(const a of AREAS)expect(parseRoute(featuredTopic(a).href).page).toBe('topic')
  })
  it('uses adjacent 1 January observations and the earlier calendar year',()=>{
    const series:IndicatorSeries={indicator:'population_total',title:'Folketall',unit:{code:'personer',display:'number'},source:{id:'ssb',label:'SSB',official:true},regions:[{code:'NO',name:'Norge'}],points:[{region:'NO',period:'2021',value:100},{region:'NO',period:'2022',value:110},{region:'NO',period:'2024',value:105},{region:'NO',period:'2025',value:100},{region:'NO',period:'2026',value:null}]}
    expect(annualPopulationGrowth(series).points).toEqual([{region:'NO',period:'2021',value:10},{region:'NO',period:'2024',value:-5}])
    expect(populationHeadline(-5,'2024')).toBe('Vi ble 5 færre i 2024')
    expect(populationHeadline(0,'2024')).toBe('Folketallet var uendret i 2024')
  })
  it('rounds only the visual count and rejects invalid percentages',()=>{
    expect(shareCount(25.6)).toBe(26)
    expect(shareCount(100)).toBe(100)
    expect(shareCount(101)).toBeUndefined()
    expect(shareCount(NaN)).toBeUndefined()
  })
})
