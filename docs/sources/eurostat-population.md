# Eurostat: folketall og vekst i Norge, Sverige og Danmark

Kilde- og metodenotat for `population_comparison` og `population_growth` (issue
#39). Hentet og kontrollert mot Eurostats API 31. desember 2026.

| Felt | Verdi |
|---|---|
| Utgiver | Eurostat (tallene leveres av landenes statistikkbyråer) |
| Tabell | [`demo_gind`](https://ec.europa.eu/eurostat/databrowser/view/demo_gind/default/table?lang=en) «Population change - Demographic balance and crude rates at national level» |
| Utvalg | `freq = A`, `indic_de = JAN` («Population on 1 January - total»), `geo = NO, SE, DK` |
| Perioder | 1960–2026, 67 verdier per land, ingen hull |
| Enhet | personer; vekst i prosent |
| Tabellen sist oppdatert | 2026-11-26 |
| Vilkår | [Eurostats side om opphavsrett](https://ec.europa.eu/eurostat/help/copyright-notice) |

```text
GET https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_gind
    ?format=JSON&lang=EN&freq=A&indic_de=JAN&geo=NO&geo=SE&geo=DK
```

## Vekst beregnes av oss

`100 × (folketall 1. januar / folketall 1. januar året før − 1)`

Beregningen gjøres på hele serien før periodevalget, så det første året som
vises, også har vekst. 1960 har ikke noe år før seg og er utelatt. Mangler et år,
blir både det året og året etter et hull.

Eurostat publiserer også en egen vekstrate (`GROWRT`), men den er per 1 000 av
årets gjennomsnittlige folketall. De to skal ikke blandes.

| Vekst til 1. januar (prosent) | 2024 | 2025 | 2026 |
|---|---:|---:|---:|
| Norge | 1,12 | 0,80 | 0,59 |
| Sverige | 0,29 | 0,34 | 0,17 |
| Danmark | 0,48 | 0,53 | 0,55 |

## Valg av tabell

Planen nevnte `demo_pjan`. Den har nøyaktig samme folketall for de tre landene
1960–2025, men mangler 2026. Eurostats
[metodenotat](https://ec.europa.eu/eurostat/cache/metadata/en/demo_pop_esms.htm)
viser til `demo_gind` for det ferskeste folketallet.

## Kontroll

- Norge er lik SSB tabell 05803 alle år 1960–2026, unntatt 1973: SSB oppgir
  3 948 235 og Eurostat 3 948 234. Årsaken er ukjent.
- `pnpm test:live` gjentar kontrollen mot SSB og `demo_pjan`, og feiler hvis
  Eurostat begynner å merke verdier, for eksempel med metodebrudd (DEC-018).
- `pnpm test` bruker den uendrede responsen i
  `src/adapters/__fixtures__/eurostat.population.json`.

## Begrensninger

- Eurostat anbefaler «usually resident population», men land kan levere
  registerbaserte tall. Ingen brudd er merket, men det beviser ikke at
  definisjonen har vært lik i alle år.
- Ett land kan få nytt år før de andre. Visningen må da stoppe på siste felles år.
- Tabell- og utvalgsnavn er på engelsk, som hos Eurostat.
- Eurostat har ingen lesbar lenke til et eksakt utvalg. Tabellenken og utvalget
  vises i stedet.
