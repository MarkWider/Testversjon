# Norge i tall - Agent Pilot

En liten React-applikasjon og samarbeidspilot for AI-basert produktutvikling. Den visualiserer BNP per innbygger for Norge, Sverige og Danmark fra Verdensbanken og årlig konsumprisindeks for Norge fra SSB.

## Kom i gang

Krever Node.js 20 eller nyere.

```bash
pnpm install
pnpm dev
```

Kjør tester og produksjonsbygg:

```bash
pnpm test
pnpm build
```

## Stack

- React + TypeScript + Vite
- Apache ECharts for visualisering
- Vitest for en liten datasjekk

## Struktur

```text
src/
  components/      ECharts-komponenter
  data/            Lokale eksempeldata og fremtidig dataadapter-grense
docs/              Arkitektur, beslutninger og prosjektstatus
AGENTS.md          Agentkontrakt og Git-regler
```

## Samarbeid

`main` er siste godkjente versjon. Codex implementerer på `codex/<task>`, Claude Code på `claude/<task>`, og ChatGPT Work på `work/<task>`. Rene reviews uten filendringer rapporteres i PR-en og trenger ingen egen branch. Se [AGENTS.md](AGENTS.md) og [arbeidsmodellen](docs/WORKING_MODEL.md) for oppgaver og overlevering.

## Design

Logo, ikoner, typografi og figurer følger [designpakken for Norge i tall](docs/design/DESIGN.md). [Designgrunnlaget](docs/DESIGN_SYSTEM.md) forklarer hvordan pakken brukes og lenker til visuelle eksempler, SVG-filer og fargevariabler. Disse filene er prosjektets felles referanse for mennesker og AI-agenter.
