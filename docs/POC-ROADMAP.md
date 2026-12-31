# Norge i tall – roadmap for POC

**Vedtatt av Human Owner 31. desember 2026 ([DEC-016](DECISIONS.md#dec-016))** · Skrevet med ChatGPT, gjennomgått av Claude Code  
De fire hovedmenyene er vedtatt i [DEC-014](DECISIONS.md#dec-014). [NAVIGATION.md](NAVIGATION.md) er den felles referansen for menyene.

**Kan leseren finne et tema, forstå utviklingen i Norge og kontrollere tallene selv?** Det tester vi med en forside, fire oversiktssider og 22 temasider. Fire av temasidene viser til sammen fem interaktive indikatorer.

## Det leseren skal kunne utforske

| Hovedmeny og oversiktsside | Undertemaer | Første temaside med graf | Spørsmål og kilder |
|---|---:|---|---|
| **Mennesker og hverdag** | 6 | Befolkning | Vokser folketallet raskere i Norge enn i Sverige og Danmark? [SSB 05803](https://www.ssb.no/statbank/table/05803/) og [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/demo_pjan/default/table?lang=en). |
| **Økonomi og næringsliv** | 5 | Norsk økonomi | Hvordan utvikler BNP per innbygger og prisene seg? Bytt mellom BNP per innbygger i løpende USD fra [Verdensbanken](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) og årlig KPI fra [SSB 14701](https://www.ssb.no/statbank/table/14701/). |
| **Stat og samfunn** | 6 | Offentlig økonomi | Hvor stor andel av offentlige utgifter går til helse? Vis begge beløp bak beregningen fra [SSB 14669](https://www.ssb.no/statbank/table/14669/). |
| **Natur og energi** | 5 | Klima og utslipp | Hvordan har norske klimagassutslipp endret seg siden 1990? Vis utslipp i tusen tonn CO₂-ekvivalenter fra [SSB 13931](https://www.ssb.no/statbank/table/13931/). |

Alle 22 temasider skal kunne åpnes i den ferdige POC-en. På de 18 enklere sidene viser vi ett spørsmål, en kort forklaring og én kontrollert opplysning med periode og lenke til kilden. Det holder med et datert utdrag. En ny API-kobling for hver side kan vente. Underveis merkes undertemaer uten innhold **«Kommer»** og kan ikke klikkes.

Alle 22 undertemaene og innholdet på hver temaside står i [NAVIGATION.md](NAVIGATION.md#innhold-på-temasidene).

## Slik finner leseren frem

- **Desktop.** Logoen til venstre leder hjem. De fire hovedmenyene står i midten på alle sider. Hvert valg åpner en romslig nedtrekksmeny med lenke til områdets oversikt og fem eller seks undertemaer. Søk ligger til høyre.
- **Mobil.** De samme fire områdene kan utvides. Navn, rekkefølge og lenker er de samme som på stor skjerm.
- **To menynivåer.** Hovedområde og undertema er de eneste nivåene. På «Norsk økonomi» velger leseren BNP eller KPI inne på siden. Artikler og innsikt vises på forsiden og i relevante temaer.
- **Flere veier til samme tall.** «Helse og omsorg» lenker til helseutgiftene på «Offentlig økonomi». «Arbeid og privatøkonomi» lenker til KPI på «Norsk økonomi». Hver graf har én fast adresse, én definisjon og én beregning.
- **Bunnmeny.** «Om Norge i tall», «Metode» og «Kilder» er tilgjengelige fra alle sider. Leseren finner også originalkilden rett ved grafen.

## Slik finner leseren kilden

Hvert tall har en klikkbar lenke til tabellen det kommer fra, med utgiver og tabellnummer i lenketeksten. «Om tallene» lenker i tillegg til akkurat tallene vi bruker, der utgiveren tilbyr det. Lenkene lages av samme tabellkode og utvalg som henter dataene, slik at de oppdateres sammen. Hele regelen står i [kildestandarden](sources/README.md).

## Fem milepæler

| Steg | Hva vi skal kunne vise |
|---|---|
| 1. Vurder menyen | Gjennomgå [utkastet i sak #31](https://github.com/MarkWider/Testversjon/issues/31) med lukket meny og én åpen meny på desktop og mobil. Vurder plass, lange navn og søk før videre bygging. |
| 2. Bygg navigasjonen | Åpne alle fire oversiktssider, gå til «Norsk økonomi» og bytt mellom de to eksisterende grafene. Åpne kildetabellen fra begge. Søk etter temaer og indikatorer. |
| 3. Sammenlign folketall | Sammenlign veksten i tre land. Kontroller deretter folketallet for Norge på samme dato hos SSB og Eurostat. |
| 4. Fyll ut alle fire områdene | Vis helseutgifter og utslipp. Sjekk at alle 22 temasider har meningsfullt innhold, at relaterte lenker går til riktig graf, at alle kildelenker åpner riktig tabell og at ingen «Kommer»-valg står igjen. |
| 5. Test med lesere | La tre personer finne helseutgifter fra «Helse og omsorg» og undersøke befolkningsveksten uten hjelp. Målet er at minst to finner riktig graf, forklarer hvorfor seriene slutter i ulike år og åpner originalkilden. |

## Slik skal Befolkning fungere

**Mennesker og hverdag → Befolkning** åpner med spørsmålet «Hvor raskt vokser befolkningen?» Leseren kan undersøke dette på tre måter.

1. **Norge.** 1. januar 2026 hadde Norge **5 627 400 innbyggere**, opp 33 060 på ett år ifølge [SSB 05803](https://www.ssb.no/statbank/table/05803/). Vis antall, årsendring og utvikling over tid.
2. **Sammenlign land.** Bytt til [Eurostat `demo_pjan`](https://ec.europa.eu/eurostat/databrowser/view/demo_pjan/default/table?lang=en) for alle tre land. Vis årlig vekst i prosent slik at vi kan sammenligne land av ulik størrelse. Fra 1. januar 2024 til 1. januar 2025 økte folketallet med **0,80 % i Norge**, **0,34 % i Sverige** og **0,53 % i Danmark**.
3. **Hvorfor slutter grafen i 2025?** Forklar ved grafen at 2025 er siste felles år i uttrekket. «Sjekk kildene» viser folketallet for Norge på samme dato hos begge. 1. januar 2025 oppgir begge **5 594 340**. La leseren åpne tabellene selv.

Eksemplet bygger på uttrekk kontrollert 31. desember 2026. Claude Code har kontrollert SSB-tallene mot kilden. Eurostat-tallene (vekstratene for tre land, 2025-tallet og 1973-tallet) er **ikke** kontrollert av Claude Code, fordi `ec.europa.eu` er sperret i skymiljøet. Oppdater årstall og forklaringer når nye tall kommer eller leseren endrer utvalget. Hvis Eurostat er utilgjengelig, skal SSB-visningen fortsatt virke.

<details>
<summary>Arbeidsplan for Codex og Claude Code med avhengigheter og kontroller</summary>

### Arbeid som allerede er i gang

Ved [`6f3b698`](https://github.com/MarkWider/Testversjon/tree/6f3b69848a1b909ffb2fef9f4c1f41d5d6f408d6) er [piloten](https://markwider.github.io/Testversjon/) publisert med BNP og KPI. [PR #30](https://github.com/MarkWider/Testversjon/pull/30) dokumenterer designvalget og menyene. Sjekk nyeste status før oppstart.

- **Codex · [#31](https://github.com/MarkWider/Testversjon/issues/31).** Menyutkastet er påbegynt. Vis «Tall som forklarer Norge» og fire innganger i stilen fra [forslag C](https://github.com/MarkWider/Testversjon/pull/21). [Designpakken](design/DESIGN.md) har forrang. Bruk utkastet i #21 som referanse, og la grenen være umerget. Vurder særlig 768–1024 px og foreslå temafarge for «Stat og samfunn». Sett av plass til søk i skissen. Vis søkekontrollen når den virker.
- **Claude Code · [#32](https://github.com/MarkWider/Testversjon/issues/32) og [PR #33](https://github.com/MarkWider/Testversjon/pull/33).** `population_total` fra SSB 05803 ligger i et PR-utkast for gjennomgang. Bruk denne leveransen når den er godkjent. [Kildenotatet](https://github.com/MarkWider/Testversjon/blob/f5c14c5d40b949ae9b9be6aed724135de0f89d32/docs/sources/ssb-population-annual.md) forklarer hvorfor serien starter i 1816. «Befolkning» trenger egen introduksjon, tolkning og kildevisning i appen.

### Videre oppgaver

Følg [AGENTS.md](../AGENTS.md) og [oppgavemalen](WORKING_MODEL.md). A–H er lokale referanser. H kan starte nå, parallelt med #31. Hver oppgave har én utfører, og den andre agenten gjennomgår leveransen. Kontroller eksisterende saker før nye opprettes.

| ID | Oppgave | Avhenger av | Ferdig når |
|---|---|---|---|
| H | [Claude Code] Utvid datakontrakten med kildelenker | Ingen. Codex gjennomgår | Punktene under «Datakontrakten må avklares først» er avklart og notert i `docs/DECISIONS.md`. BNP og KPI leverer tabellkode, lenker og begge datoer etter [kildestandarden](sources/README.md), med tester. Folketall fra #33 tas med når den er merget. |
| A | [Codex] Bygg forside, felles meny og fire oversikter | Eier godkjenner #31 | Meny, oversikter og enkelt søk bruker én liste over områder og temaer. Bunnmenyen leder til «Om Norge i tall», «Metode» og «Kilder». Tastatur og berøring virker. Dagens Økonomi-meny erstattes. |
| B | [Codex] Lag felles temaside | A og H | `src/App.tsx` og `src/components/` viser `gdp_per_capita` og `cpi_annual_total` på Norsk økonomi, med klikkbar kildelenke ved grafen og i «Om tallene». Direkte lenker åpner riktig indikator også etter omlasting under `/Testversjon/`. Samordne med [#20](https://github.com/MarkWider/Testversjon/issues/20). |
| C | [Claude Code] Hent folketall fra Eurostat | H, #33 og nettverkstilgang til `ec.europa.eu` | Behold separate serier i `src/adapters/` og `src/services/`. Bruk `demo_pjan` med `freq=A, unit=NR, age=TOTAL, sex=T, geo=NO/SE/DK`. Lever folketall og beregnet årsvekst. Dokumenter uttrekk i `docs/sources/`. |
| D | [Codex] Vis Befolkning | B, C og #33 på hovedgrenen | Demoen over virker med `getIndicatorData()`. Vis siste felles år for valgte land og de to norske kildetallene for samme dato. |
| E | [Claude Code] Beregn helseandel og hent utslipp | H. Samordne endringer i SSB-adapteren med #33 | For 14669 brukes sektor `C_OFF` og art `E`. Beregn 100 × beløp for formål `07` / beløp for `0`. Kontroll for 2025 er 14,63 %. For 13931 brukes `0`, `VT0`, `A10`, `UtslippCO2ekvival`. |
| F | [Claude Code] Dokumenter 18 korte utdrag | Temalisten i NAVIGATION.md | Hvert utdrag har en etterprøvbar opplysning med periode, enhet, lenke til tabellen og kontrolldato, lagret samlet. Gjenbruk eksisterende tall der de passer. |
| G | [Codex] Fullfør de øvrige temasidene | B, D, E og F | Vis begge nye grafer og 18 korte sider. «Kilder» lister alle tabeller i bruk, bygget av samme opplysninger som grafene. Sjekk alle 22 inngangene, søk på «KPI» og «helseutgifter», og følg relaterte lenker fra begge områdene. |

**Datakontrakten må avklares først (oppgave H)**

`IndicatorSeries` i `src/contracts/` er formatet appen får data i. Det endres bare etter forslag og gjennomgang ([DEC-004](DECISIONS.md#dec-004)). Planen krever fire ting formatet ikke har i dag:

- **Kildelenker.** Formatet har kildens navn som tekst. Det trenger egne felt for tabellkode, lenke til tabellen og lenke til de eksakte tallene.
- **«Oppdatert» hos utgiver.** Formatet har bare hentetidspunktet (`fetchedAt`), og for Verdensbanken inneholder det feltet utgiverens dato.
- **Metodebrudd.** Et datapunkt har ingen merking for brudd.
- **Begge beløpene bak helseandelen.** En serie har én verdi per land og periode. Beløpene kan leveres som egne indikatorer uten å endre formatet.

Folketall for tre land kan leveres som en egen indikator ved siden av `population_total`. Det krever ingen endring av formatet.

**Felles krav til grafene**

- Vis ett spørsmål, kort ingress, siste norske verdi med enhet og dato, trend og «Hva viser dette?». Graf, forklaring og tilgjengelig tabell følger aktiv periode og land. Tilby 10 år, 25 år og hele serien når det finnes dekning.
- Forklar hva løpende USD betyr for BNP, og skill KPI-nivå (2025 = 100) fra prisvekst. Vis at helseandelen gjelder hele offentlig forvaltning. Utslippene i 13931 utelater utenriks sjøfart og luftfart.
- Vis Norge med heltrukken linje, Sverige stiplet og Danmark prikket. Merk linjene med navn og siste observasjon med korallpunkt. Vis bare landvalg der landene har samme kilde, definisjon, enhet og periode.
- Beregn årlig vekst som `100 × (verdi i år / verdi året før − 1)` før periodevalget avgrenser grafen. Manglende år eller null i nevneren gir et hull. Marker metodebrudd.
- Test kildeavvik med 1. januar 1973. [SSB](https://data.ssb.no/api/pxwebapi/v2/tables/05803/data?lang=no&outputFormat=json-stat2&valuecodes%5BContentsCode%5D=Personer&valuecodes%5BTid%5D=1973) oppgir 3 948 235 og [Eurostat](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/demo_pjan?freq=A&unit=NR&geo=NO&age=TOTAL&sex=T&time=1973) oppgir 3 948 234. Vis begge. Årsaken er ukjent. Ved ulike definisjoner skal siden forklare forskjellen og utelate direkte rangering.
- Følg [kildestandarden](sources/README.md) for lenker, datoer og periode. «Om tallene» viser også definisjon og forbehold. Behold én kilde per serie etter [DEC-004 og DEC-005](DECISIONS.md).
- Kjør `pnpm test` og `pnpm build`. Test nye kilder mot lagrede svar og kontroller dem separat mot originalene. Sjekk tastatur, berøring, lys og mørk visning ved 390, 768, 1024 og 1440 px. Rapporter kontroller, begrensninger og commit-SHA i PR-en.

</details>

**Etter POC-en** bruker vi lesertesten til å prioritere hvilke korte sider som får interaktive grafer. Innlogging, database, avansert søk og politiske tidslinjer kan vente.
