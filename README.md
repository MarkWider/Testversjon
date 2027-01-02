# Norge i tall - Agent Pilot

En nettside som viser utviklingen i Norge med offisiell statistikk, forklaringer og kilder leseren kan sjekke selv. Den er en prøveversjon (POC), bygget av AI-agenter etter en [vedtatt plan](docs/POC-ROADMAP.md).

## Hva appen viser

Forside, fire områder med 22 temasider, søk og sidene «Om Norge i tall», «Metode» og «Kilder». De fire områdeoversiktene og 22 temasidene har magasinvisning med redaksjonelle spørsmål. Bolig har interaktiv eierformfordeling, og Befolkning har årsendring og bidrag til veksten fra SSB. Alle 22 temasider har grafer, og hver graf kan lastes ned til Excel med et eget kildeark. Beløp vises som andel av BNP eller i faste priser, og sammenligningene sier om de måler det samme som Norge-grafen. Disse fire hadde grafer først:

| Temaside | Indikator | Kilde | Geografi | Enhet |
|---|---|---|---|---|
| Befolkning | Folketall | SSB, tabell 05803 | Norge | Personer |
| Befolkning | Årlig befolkningsvekst (beregnet) | Eurostat `demo_gind` | Norge, Sverige, Danmark | Prosent |
| Norsk økonomi | BNP per innbygger | Eurostat, `nama_10_pc` | Norge, Sverige, Danmark | PPS (kjøpekraftsjustert) |
| Norsk økonomi | Konsumprisindeks, årsgjennomsnitt | SSB, tabell 14701 | Norge | Indeks (2025=100) |
| Offentlig økonomi | Helsens andel av offentlige utgifter (beregnet) | SSB, tabell 14669 | Norge | Prosent |
| Klima og utslipp | Klimagassutslipp | SSB, tabell 13931 | Norge | 1 000 tonn CO2-ekvivalenter |

De andre temasidene har en SSB-trend, en sammenligning med Eurostat-tall der det finnes, og [én kontrollert opplysning](docs/sources/short-facts.md). Alle grafer er beskrevet i [kildenotatet for temasidene](docs/sources/theme-trends-and-comparisons.md).

Tallene til grafene hentes direkte fra kilden når siden åpnes. Det finnes ingen backend, database eller mellomlagring. Bildene på forsiden er AI-genererte illustrasjoner.

## Publisert versjon

<https://markwider.github.io/Testversjon/>

Adressen er åpen for alle. Siden bygges og publiseres automatisk etter hver merge til `main` (`.github/workflows/pages.yml`).

## Slik henger det sammen

```text
Kilde (API) -> adapter -> tjenestelag + datakontrakt -> React-komponenter -> ECharts
```

Datakontrakten er det faste formatet alle kilder oversettes til. Frontend kjenner bare dette formatet, slik at datalag og brukergrensesnitt kan utvikles hver for seg. Se [arkitekturen](docs/ARCHITECTURE.md).

## Kom i gang

Krever Node.js 22.13 eller nyere og pnpm 11.

```bash
pnpm install
pnpm dev
```

Kjør tester og produksjonsbygg:

```bash
pnpm test
pnpm build
```

`pnpm test` bruker lagrede eksempelsvar og trenger ikke nett. `pnpm test:live` kontrollerer tall og kildelenker mot SSB og Eurostat.

## Stack

- React + TypeScript + Vite
- Apache ECharts for visualisering
- Vitest for tester

## Struktur

```text
src/
  pages/       Forside, oversikter, temasider og infosider
  components/  Meny, søk, graf med kontroller og tekster
  charts/      ECharts-graf og tallformatering
  services/    Menyliste, søk, utdrag og getIndicatorData() - frontendens inngang til data
  adapters/    Henter og normaliserer data fra eksterne kilder
  contracts/   Det felles dataformatet
  data/        Delte datahjelpere, og eldre eksempeldata som appen ikke bruker
  design/      Fargevariabler og linjestiler
public/        Logo, ikoner og bilder
docs/          Arkitektur, beslutninger, status og kildenotater
AGENTS.md      Agentkontrakt og Git-regler
```

## Samarbeid

`main` er siste godkjente versjon og endres gjennom reviewet pull request. Codex implementerer på `codex/<task>`, Claude Code på `claude/<task>`, og ChatGPT Work på `work/<task>`. Rene reviews uten filendringer rapporteres i PR-en og trenger ingen egen branch. Se [AGENTS.md](AGENTS.md) og [arbeidsmodellen](docs/WORKING_MODEL.md) for oppgaver og overlevering.

## Design

Logo, ikoner, typografi og figurer følger [designpakken for Norge i tall](docs/design/DESIGN.md). [Designgrunnlaget](docs/DESIGN_SYSTEM.md) forklarer hvordan pakken brukes og lenker til visuelle eksempler, SVG-filer og fargevariabler. Disse filene er prosjektets felles referanse for mennesker og AI-agenter.
