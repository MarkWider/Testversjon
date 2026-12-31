# SSB: offentlige utgifter til helse

Indikatorene `health_expenditure`, `public_expenditure_total` og
`health_expenditure_share`. Kontrollert mot SSBs API 31. desember 2026.

| Felt | Verdi |
|---|---|
| Utgiver | Statistisk sentralbyrå (offisiell statistikk) |
| Tabell | [14669](https://www.ssb.no/statbank/table/14669/), offentlig forvaltnings utgifter etter sektor, art og formål |
| Utvalg | `Sektor = C_OFF`, `Art = E` (totale utgifter), `Formaal = 07` (helse) og `0` (alle formål) |
| Enhet | mill. kroner, løpende priser; andelen i prosent |
| Perioder | 1995–2025 |
| Tabellen sist oppdatert | 2026-12-08 |
| Kontrollverdi | Andel 2025: 14,63 % |

Andelen beregnes av oss: 100 × helse / alle formål. Mangler et beløp, eller er
totalen null, blir året tomt.

Forbehold: tallene gjelder hele offentlig forvaltning (stat og kommuner), ikke
bare statsbudsjettet. Beløpene er i løpende priser, så endring over tid
inneholder prisvekst.

Tester: `src/adapters/ssb.budget.test.ts` (lagret svar) og
`ssb.budget.live.test.ts` (`pnpm test:live`).
