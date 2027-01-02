# Project status

## Current state

Appen er publisert på <https://markwider.github.io/Testversjon/> (DEC-012) med
forsiden fra forslag C, de fire hovedmenyene, søk og infosider (DEC-020).
Alle 22 temasider har grafer: utviklingen i Norge fra SSB og sammenligning med
valgbare land fra Eurostat (DEC-026). «Demokrati og deltakelse» mangler
sammenligning. Hver graf kan lastes ned til Excel med et kildeark (DEC-027).
Beløp vises som andel av BNP eller i faste priser, sammenligninger er merket med
om de måler det samme, og bolig, arbeid og privatøkonomi og norsk økonomi har
flere indikatorer (DEC-028).

Oppgave A–H i POC-planen (DEC-016) er levert. Etter planen er disse lagt til:
[lesertest](LESERTEST.md), ukentlig ferskhetskontroll av de korte utdragene,
test og bygg på alle PR-er, grafbiblioteket lastes ved behov, og
[tilgjengelighetskontroll](TILGJENGELIGHET.md) (DEC-023). Codex har gjennomgått `main` (issue #54); de fem funnene er rettet
og bekreftet. BNP sammenlignes nå med Eurostats tall (DEC-024), og hver agent
kan merge egne PR-er (DEC-025).

**Neste er milepæl 5: lesertesten**
med tre personer.

A, B, D, E, F og G er merget av Claude Code på fullmakt fra Human Owner uten
uavhengig review (DEC-020).

Pilotens visuelle profil følger [designpakken](design/DESIGN.md) for logo,
ikoner, farger og figurer (DEC-011). De samme ressursene brukes i appen og som
referanse for videre utvikling.

Baseline (#1), data-kontrakt-proposal (#2), foundation-laget (#3),
frontend-migreringen (#4), World Bank-adapteren (#5) og World Bank-aktiveringen
(#8) er merget til `main`. Designgrunnlaget (`docs/DESIGN_SYSTEM.md`, #9) er også
merget.

`getIndicatorData('gdp_per_capita')` serveres av **Eurostat** (DEC-024).

`periodMode`-utvidelsen (#10) og første UX-sprint (#11) er merget til `main`.
BNP-siden bruker hele serien i frontend for periodevelgeren og viser data fra
Eurostat. Dette er en teknisk pilot, ikke en bekreftet offentlig lansering.

## Completed

- React/TypeScript/ECharts-baseline merget (#1).
- Uavhengig Claude-review av baseline: PASS etter tre blocker-fikser.
- Data-kontrakt-proposal godkjent av Codex (APPROVE) og merget (#2).
- Foundation-lag merget (#3): `src/contracts/`, `src/services/getIndicatorData`,
  `sampleSource`, med tester.
- Frontend-migrering merget (#4): App og grafkomponenter bruker kun
  `getIndicatorData()` / `IndicatorSeries`; generisk `IndicatorChart`,
  `formatValue(value, unit)`, loading/error/success-tilstander.
  Claude cross-review: APPROVE.
- World Bank-adapter merget (#5): `src/adapters/worldBank.ts` bak kontrakten,
  fixture-baserte tester + live-API-verifikasjon.
- World Bank aktivert som kilde for `gdp_per_capita` merget (#8, DEC-007):
  standard periodevindu 2015–2023, `IndicatorError`-koder bevart fra kilden.
- Designgrunnlag merget (#9): `docs/DESIGN_SYSTEM.md` — visuelt/redaksjonelt
  system, typografi, UX-arkitektur, interaktiv graf, første UX-sprint.
- `periodMode` merget (#10): kildeuavhengig `periodMode: 'default' | 'all'` i
  `getIndicatorData`, uten kontrakt- eller adapterendring.
- Første UX-sprint merget (#11): interaktiv graf med periode- og landvalg,
  datadrevne funn og tilgjengelig tabell. Siste verifisering i PR-en: 79 tester
  og produksjonsbygg bestått.
- Samarbeidsmodellen (DEC-009) er merget i PR #13, merge-commit
  `48210d1953a0e1406e1015e041cce38fc717bbab`.
- SSBs årlige KPI-totalindeks er tilgjengelig gjennom tjenestelaget etter
  uavhengig Codex-review og merge av PR #17 (DEC-010).

## In progress

- Human Owner har videreformidlet at Codex bekrefter arbeidsmodellen, og en
  Claude Code-review av `c8edeff3a33feaf8f8b44b0ff2de8e18bf2a1432` uten
  blockers, med oppfølgingspunkter. Reviewet kom etter merge og ble ikke
  publisert i GitHub. Dette oppfyller ikke kravet om review før merge; årsaken
  til den tidlige mergen er ikke avklart. Ifølge egen øktlogg opprettet
  Chief of Staff PR-en uten å utføre merge. GitHub viser kontoen MarkWider;
  kontonavnet alene skiller ikke mellom eier og agentmiljøer.
- Tidligere Claude Code-forsøk på kommentar og review ble avvist med HTTP 403.
  Etter installasjon av Claude-appen publiserte Claude Code en testkommentar
  og et review som kommentar på PR #14. Chief of Staff har lest begge i GitHub:
  [skrivetest](https://github.com/MarkWider/Testversjon/pull/14#issuecomment-6543518393)
  og [review](https://github.com/MarkWider/Testversjon/pull/14#issuecomment-6543521979).
  Reviewet godkjenner commit `1aad7eb00c366f4fb1660defcc40d989894e5e73`
  uten blockers. Denne statusoppdateringen følger opp de to lave funnene.
  Kommentarer er dermed verifisert; formell review og issue-oppretting fra
  Claude Code er ikke testet. Tilgang til å pushe kode er heller ikke bekreftet
  av kommentartesten.
- Human Owner bekrefter 31. oktober 2026 at Codex Cloud er testet fra en annen
  enhet mens PC-en var avslått, og at Claude Code har lest prosjektfilene fra et
  skymiljø. Dette er eierbekreftede tester, ikke en ny teknisk verifikasjon her.
- Hele arbeidsflyten fra issue via implementasjon til uavhengig review er ennå
  ikke bekreftet gjennomført i skyen. Automatisk delegering er ikke etablert.
- Issue #16 (Codex): frontend for `cpi_annual_total` er under utvikling på
  `codex/ssb-cpi-view` og skal gjennomgås av Claude Code før merge.

## Next

- Lesertesten i [POC-ROADMAP.md](POC-ROADMAP.md), milepæl 5.
- Uavhengig gjennomgang fra Codex av #37, #38 og alle fra #40 når det er kapasitet.
- Human Owner leser tekstene på «Om», «Metode», temasidene og utdragene, og tar
  stilling til temafargen for «Stat og samfunn».

## Known issues

- `src/data/gdpPerCapita.ts` finnes fortsatt som legacy-sampledata (bare importert
  av sin egen test). Fjernes i en koordinert opprydding.
- `sampleSource` er ikke lenger koblet inn i `getIndicatorData`, men beholdt i
  koden for reversibilitet.
- `worldBankSource` bruker global `fetch` ved runtime. Tester stubber `fetch`.
  En senere build-time snapshot injiserer `fetchJson` via
  `createWorldBankSource({ fetchJson })`.
- `source.fetchedAt` er hentetid og `source.updatedAt` er utgiverens dato, for alle
  kilder (DEC-018).
- SSB-indikatoren returnerer hele serien som standard (ingen pilotvindu). SSB
  bruker 2025=100 (COICOP 2018); endres basisår, feiler adapteren med `invalid`.
- `src/data/sampleSource.ts` slår opp id med `SERIES_BY_ID[id]` (arvede navn som
  `toString` er ikke avvist). Kilden er ikke koblet inn i tjenesten, så ingen
  effekt i dag; ikke endret her (utenfor avtalt scope).
- `pnpm test:live` (nettverk mot kildene) er ikke del av `pnpm test`. I
  Claude Code-skyen kreves `NODE_USE_ENV_PROXY=1` for at Node `fetch` skal bruke
  miljøets proxy.
- Lokal runtime er Node 24.19.0 LTS + pnpm 11.19.0 (via Corepack).

Temasidene og de fire områdeoversiktene bruker nå magasinvisning (DEC-029). Bolig har interaktiv eierform og husholdningstype, Befolkning har kalenderårsvekst og avstemte bidrag fra SSB. Alle 22 temasider beholder grafvalg og kilder. Forsiden er uendret.
