# Eurostat: BNP per innbygger i Norge, Sverige og Danmark

Kilde- og metodenotat for `gdp_per_capita` (DEC-024). Hentet og kontrollert mot
Eurostats API 31. desember 2026.

| Felt | Verdi |
|---|---|
| Utgiver | Eurostat (tallene leveres av landenes statistikkbyråer) |
| Tabell | [`nama_10_pc`](https://ec.europa.eu/eurostat/databrowser/view/nama_10_pc/default/table?lang=en) «Gross domestic product (GDP) and main components per capita» |
| Utvalg | `na_item = B1GQ` (BNP i markedspriser), `unit = CP_PPS_EU27_2020_HAB`, `geo = NO, SE, DK` |
| Perioder | 1995–2025 for de tre landene (tabellens tidsakse starter i 1975) |
| Enhet | kjøpekraftsstandard (PPS) per innbygger, løpende priser |
| Tabellen sist oppdatert | 2026-12-23 |
| Vilkår | [Eurostats side om opphavsrett](https://ec.europa.eu/eurostat/help/copyright-notice) |

```text
GET https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_pc
    ?format=JSON&lang=EN&freq=A&unit=CP_PPS_EU27_2020_HAB&na_item=B1GQ&geo=NO&geo=SE&geo=DK
```

| BNP per innbygger (PPS) | 2023 | 2024 | 2025 |
|---|---:|---:|---:|
| Norge | 67 311,7 | 66 969,4 | 67 048,5 |
| Sverige | 42 508,5 | 44 772,2 | 46 389,9 |
| Danmark | 48 240,3 | 51 785,4 | 53 940,8 |
| EU27 (ikke vist i appen) | 38 468,4 | 40 192,4 | 41 774,9 |

## Valg av mål

| Mål | Passer til | Passer ikke til |
|---|---|---|
| PPS per innbygger (valgt) | Sammenligne nivå mellom land samme år | Måle vekst over tid |
| Euro per innbygger (`CP_EUR_HAB`) | Verdi i markedskurs | Sammenligne kjøpekraft; valutakursen slår ut |
| Faste priser (`CLV…_HAB`) | Vekst over tid i hvert land | Sammenligne nivå uten forbehold |

Grafen viser en tidsserie i PPS. Forskjellen mellom landene samme år kan leses
av den, men utviklingen for ett land er ikke ren volumvekst. Det står i
forklaringen ved grafen. Norges tall påvirkes sterkt av petroleumsprisene; BNP
for Fastlands-Norge finnes ikke i denne tabellen.
