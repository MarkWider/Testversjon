# SSB: folketall per 1. januar

Kilde- og metodenotat for indikatoren `population_total` (issue #32). Hentet og
kontrollert mot SSBs API 31. desember 2026.

| Felt | Verdi |
|---|---|
| Utgiver | Statistisk sentralbyrå (offisiell statistikk) |
| Tabell | 05803 «Endringer i befolkningen i løpet av året 1735-2026» |
| Statistikkvariabel | `ContentsCode = Personer` («Befolkning 1. januar») |
| Geografi | Hele landet, vises som `NO` |
| Perioder | 1816–2026, 211 verdier |
| Enhet | personer, ingen desimaler |
| Måletidspunkt | Beholdning 1. januar (`measuringType: Stock`, `refperiod: 1.1.`) |
| Tabellen sist oppdatert | 2026-04-15T06:00:00Z |

Verdien for 2026 er folketallet 1. januar 2026, altså ved inngangen til året.

## Valg av tabell og startår

Serien starter i 1816. SSB oppgir at tallene før 1816 er beregnet
middelfolkemengde, altså en annen definisjon, så de publiseres ikke.

Tabell 06913 (1951–, med regioner) ble vurdert og forkastet: den avviker fra
05803 i 14 av årene 1952–1970 (største avvik 3 294 personer i 1969). 06913 oppgir
at sammenslåtte tidsserier er summert fra enkeltkommuner. Fylker og kommuner må
derfor vurderes særskilt senere.

## Kontroll

`pnpm test` bruker den uendrede responsen i
`src/adapters/__fixtures__/ssb.populationTotal.json`. `pnpm test:live` kontrollerer
registrerte verdier og sammenligner med 06913 fra 1971.

Adapteren gir `invalid` hvis måletidspunkt, målingstype eller dimensjonssett
endres.

## Begrensninger

- Bare hele landet. `source.fetchedAt` er hentetid; SSBs dato er `source.updatedAt`.
- Lang serie: endringer i grenser og registreringsmetode over 200 år er ikke
  korrigert av oss.
- «Hele perioden» gir 211 punkter; frontend bør velge et fornuftig standardutsnitt.
- Frontend har i dag egne tekster bare for BNP og KPI. Indikatoren må få egne
  tekster før den vises.
