import { describe, expect, it } from 'vitest'
import { SSB_INDICATORS } from '../adapters/ssb'
import { WORLD_BANK_INDICATORS } from '../adapters/worldBank'
import { ECONOMY_MENU } from './economyMenu'

describe('ECONOMY_MENU', () => {
  it('has the agreed label, choices and order', () => {
    expect(ECONOMY_MENU.label).toBe('Økonomi')
    expect(ECONOMY_MENU.items).toEqual([
      { id: 'gdp_per_capita', label: 'BNP per innbygger' },
      { id: 'cpi_annual_total', label: 'Konsumprisindeks (KPI)' },
    ])
  })

  it('only offers ids that an active source serves', () => {
    for (const { id } of ECONOMY_MENU.items) {
      expect(Object.hasOwn(SSB_INDICATORS, id) || Object.hasOwn(WORLD_BANK_INDICATORS, id), id).toBe(true)
    }
  })
})
