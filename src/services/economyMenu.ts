// Menu data for the «Økonomi» dropdown (issue #23). Data only — the dropdown
// itself belongs to the frontend. Lives in services/ because the frontend never
// imports from data/ (DEC-004).

export type EconomyIndicatorId = 'gdp_per_capita' | 'cpi_annual_total'

export interface EconomyMenuItem {
  readonly id: EconomyIndicatorId
  readonly label: string
}

export interface EconomyMenu {
  readonly label: string
  /** In display order. */
  readonly items: readonly EconomyMenuItem[]
}

export const ECONOMY_MENU: EconomyMenu = {
  label: 'Økonomi',
  items: [
    { id: 'gdp_per_capita', label: 'BNP per innbygger' },
    { id: 'cpi_annual_total', label: 'Konsumprisindeks (KPI)' },
  ],
}
