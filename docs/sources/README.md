# Kildestandard

Gjelder alle tall i Norge i tall: grafer, nøkkeltall og korte faktasider
(DEC-017). Leseren skal kunne finne igjen tallet hos utgiveren uten å spørre oss.

## Dette viser vi

| Felt | Hvor | Eksempel |
|---|---|---|
| Utgiver og tabell, som klikkbar lenke | Ved tallet eller grafen | [SSB, tabell 14669](https://www.ssb.no/statbank/table/14669/) |
| Periode | Ved tallet eller grafen | 1995–2025 |
| «Oppdatert» (utgiverens dato) | Ved tallet eller grafen | Oppdatert 8. desember 2026 |
| «Hentet» (vår dato) | «Om tallene» | hentet 31. desember 2026 |
| Lenke til akkurat tallene vi bruker | «Om tallene» | [Helse og alle formål, 2024–2025](https://data.ssb.no/api/pxwebapi/v2/tables/14669/data?lang=no&outputFormat=html&valuecodes%5BSektor%5D=C_OFF&valuecodes%5BArt%5D=E&valuecodes%5BFormaal%5D=0,07&valuecodes%5BContentsCode%5D=Belop&valuecodes%5BTid%5D=2024,2025) |
| Tabellens fulle navn, utvalg og enhet | «Om tallene» | Offentlig forvaltning, totale utgifter, mill. kr |
| Egen beregning, hvis tallet er beregnet | «Om tallene» | 100 × helse / alle formål |
| Lisens | «Om tallene» og siden «Kilder» | Vilkårene hos utgiveren |

- Lenketeksten sier hvor lenken går. Skriv «SSB, tabell 14669», ikke «kilde» eller «her».
- Lenken til de eksakte tallene brukes der utgiveren tilbyr en lesbar visning.
  SSB gjør det med `outputFormat=html`. Ellers holder tabellenken og utvalget.
- Et beregnet tall lenker til alle tallene det bygger på.
- Siden «Kilder» lister alle tabeller i bruk og temasidene som bruker dem.
- Når kilden ikke svarer, viser feilmeldingen fortsatt lenken til tabellen.

## Slik holder lenkene følge med dataene

1. **Ett sted.** Tabellkode og utvalg står én gang, i adapteren. Både
   dataforespørselen og lenkene lages derfra. Lenker skrives ikke for hånd i
   grensesnittet.
2. **Én leveranse.** Lenke, tabellkode og datoer følger med tallene fra
   datalaget. Siden «Kilder» bygges av de samme opplysningene.
3. **Samme endring.** Byttes tabell, utvalg eller definisjon, oppdateres
   kildenotatet i denne mappen i samme PR.
4. **Test.** Testene feiler når en indikator mangler lenke, eller når lenken
   peker på en annen tabell enn dataene. `pnpm test:live` kontrollerer at
   lenkene svarer. Verdensbankens nettside avviser automatiske kall (403), så
   den lenken åpnes manuelt.
5. **Korte faktasider.** Tallet er lagret i koden og oppdateres ikke av seg selv.
   Verdi, periode, lenke og kontrolldato lagres derfor samlet og endres samlet.
   Siden viser kontrolldatoen.

## Status

BNP og KPI viser klikkbare lenker ved grafen, under «Om tallene» og i
feilmeldingen når kilden ikke svarer. Siden «Kilder» lister tabellene til alle
indikatorene. Temasidene per tabell og utdragenes tabeller kommer med oppgave G
i [POC-ROADMAP.md](../POC-ROADMAP.md).

| Trenger | Bruk |
|---|---|
| Lenke, tabellnavn, utvalg og datoer ved en graf | `series.source` fra `getIndicatorData()` |
| Lenke når kilden ikke svarer | `getSourceReference(id)` |
| Alle tabeller til siden «Kilder» | `listIndicatorSources()` |

Alle tre ligger i `src/services/indicators.ts`. Lenketeksten er ferdig i
`reference.linkText`.

## Kildenotater

Utdragene har et felles notat: [short-facts.md](short-facts.md). Hver indikator har et notat i denne mappen med tabell, eksakt uttrekk,
definisjon og forbehold. Mal: [ssb-cpi-annual.md](ssb-cpi-annual.md).
