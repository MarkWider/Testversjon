# Norge i tall - Agent Pilot

En liten React-applikasjon og samarbeids-pilot for AI-basert produktutvikling. Den henter offisiell statistikk fra åpne API-er og viser den som interaktive grafer.

## Hva appen viser

| Indikator | Kilde | Geografi | Enhet |
|---|---|---|---|
| BNP per innbygger (`gdp_per_capita`) | Verdensbanken (`NY.GDP.PCAP.CD`) | Norge, Sverige, Danmark | Løpende USD |
| Konsumprisindeks, årsgjennomsnitt (`cpi_annual_total`) | SSB, tabell 14701 | Norge | Indeks (2025=100) |

Appen har også:

- Økonomi-meny i toppfeltet for å velge indikator
- lys og mørk modus etter enhetens innstilling
- valg av periode: 10 år, 25 år eller hele perioden
- valg av sammenligningsland (BNP)
- kort tolkning av grafen, datatabell og «Om tallene»

Tallene hentes direkte fra kilden når siden åpnes. Det finnes ingen backend, database eller mellomlagring, så appen trenger nettilgang. Dette er en teknisk pilot, ikke en offentlig lansering.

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

`pnpm test` bruker lagrede eksempelsvar og trenger ikke nett. `pnpm test:live` kontrollerer tall og kildelenker mot SSB, Verdensbanken og Eurostat.

## Stack

- React + TypeScript + Vite
- Apache ECharts for visualisering
- Vitest for tester

## Struktur

```text
src/
  adapters/    Henter og normaliserer data fra eksterne kilder
  contracts/   Det felles dataformatet
  services/    getIndicatorData() og menydata - inngangen til datalaget for frontend
  data/        Delte datahjelpere, og eldre eksempeldata som appen ikke bruker
  charts/      ECharts-graf og tallformatering
  components/  Innhold, kontroller og tabell
  design/      Fargevariabler og linjestiler
public/design/ Logo, ikoner og appikoner
docs/          Arkitektur, beslutninger, status og kildenotater
AGENTS.md      Agentkontrakt og Git-regler
```

## Samarbeid

`main` er siste godkjente versjon og endres gjennom reviewet pull request. Codex implementerer på `codex/<task>`, Claude Code på `claude/<task>`, og ChatGPT Work på `work/<task>`. Rene reviews uten filendringer rapporteres i PR-en og trenger ingen egen branch. Se [AGENTS.md](AGENTS.md) og [arbeidsmodellen](docs/WORKING_MODEL.md) for oppgaver og overlevering.

## Design

Logo, ikoner, typografi og figurer følger [designpakken for Norge i tall](docs/design/DESIGN.md). [Designgrunnlaget](docs/DESIGN_SYSTEM.md) forklarer hvordan pakken brukes og lenker til visuelle eksempler, SVG-filer og fargevariabler. Disse filene er prosjektets felles referanse for mennesker og AI-agenter.
