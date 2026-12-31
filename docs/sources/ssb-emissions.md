# SSB: norske klimagassutslipp

Indikatoren `greenhouse_gas_emissions`. Kontrollert mot SSBs API 31. desember 2026.

| Felt | Verdi |
|---|---|
| Utgiver | Statistisk sentralbyrå (offisiell statistikk) |
| Tabell | [13931](https://www.ssb.no/statbank/table/13931/), klimagasser etter utslippskilde, energiprodukt og komponent (AR5) |
| Utvalg | `UtslpTilLuft = 0` (alle kilder), `UtslpEnergivare = VT0`, `UtslpKomp = A10`, `ContentsCode = UtslippCO2ekvival` |
| Enhet | 1 000 tonn CO2-ekvivalenter |
| Perioder | 1990–2025 |
| Tabellen sist oppdatert | 2026-11-04 |
| Kontrollverdi | 2025: 43 963 |

Forbehold: utenriks sjøfart og luftfart er ikke med. SSB kan revidere tidligere
år. Tallene viser utslipp i Norge, ikke klimaavtrykket av forbruket vårt.

Tester: `src/adapters/ssb.budget.test.ts` (lagret svar) og
`ssb.budget.live.test.ts` (`pnpm test:live`).
