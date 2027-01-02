# Decisions

## DEC-001

Decision:
Bruke React, TypeScript, Vite og Apache ECharts.

Reason:
Liten, moderne frontend-stack som oppfyller pilotens behov for en robust responsiv graf uten a introdusere backend-kompleksitet.

Alternatives:
Ren HTML/JavaScript, eller en annen grafbibliotek.

Consequences:
Prosjektet krever Node.js for lokal utvikling og bygg.

## DEC-002

Decision:
Bruke lokalt eksempeldata for BNP per innbygger i første versjon.

Reason:
Piloten tester samarbeidsflyt og visualisering, ikke datapipeline eller statistisk kvalitet.

Alternatives:
Direkte henting fra SSB, OECD, Eurostat eller Verdensbanken.

Consequences:
Appen merker dataene tydelig som ikke-offisielle. En adapter kan byttes inn senere.

## DEC-003

Decision:
`main` er godkjent hovedgren; implementasjon leveres fra `codex/agent-pilot-mvp` som pull request.

Reason:
Gjor review-loopen med Claude Code eksplisitt og holder godkjent kode adskilt fra arbeid.

Alternatives:
Direkte commits til hovedgren.

Consequences:
Alle substansielle endringer ma ga gjennom PR-review.

## DEC-004

Decision:
Innfor en stabil frontend <-> datalag-kontrakt som et foundation-lag:
`IndicatorSeries` i `src/contracts/`, en async `getIndicatorData(id, options?)` i
`src/services/`, og en sample-kilde i `src/data/` som leverer samme kontrakt som
framtidige adaptere. Basert pa godkjent forslag i
`docs/proposals/data-contract.md` (#2).

Reason:
Lar frontend (Codex) og datakilder (Claude) utvikles parallelt uten a endre
hverandres filer. Frontend importerer kun `src/services/` og `src/contracts/`,
aldri `src/data/`.

Alternatives:
Beholde dagens direkte import av `src/data/gdpPerCapita.ts` fra komponentene.

Consequences:
`src/contracts/` er delt og endres kun via forslag + cross-review + notat her.
`getIndicatorData` er async fra dag en. Tjenesten garanterer at `points` er
sortert (periode stigende, deretter `regions`-rekkefolge) og at data er validert
mot kontrakten. SSB/OECD/Eurostat er ikke implementert enna - kun sample-kilden.
`src/data/gdpPerCapita.ts` beholdes til frontend er migrert til `getIndicatorData`
(forslagets "Migration"-seksjon), deretter kan den slettes.

## DEC-005

Decision:
`RegionCode` holdes som fri streng (i praksis ISO 3166-1 alpha-2 na), og
`SourceMeta` er inntil videre en enkelt kilde per serie.

Reason:
De to apne sporsmalene fra proposalet (geografisk granularitet;
en-vs-flere-kilder) ble markert som ikke-blokkerende av Codex. Fri streng og
enkelt-kilde er de enkleste valgene som ikke laser oss: a utvide til
fylker/kommuner krever ingen typeendring, og `source` kan senere bli
`SourceMeta | SourceMeta[]` uten a bryte eksisterende konsumenter.

Alternatives:
Innfore `RegionLevel`-markor og/eller kilde-array na.

Consequences:
Revurderes nar forste indikator faktisk trenger sub-nasjonal geografi eller
flere kilder. Ingen kode bygget rundt de avviste alternativene.

## DEC-006

Decision:
Forste ekte eksterne datakilde-adapter er World Bank
(`NY.GDP.PCAP.CD`, BNP per innbygger, lopende USD) for NO/SE/DK. Adapteren legges
i `src/adapters/worldBank.ts` bak kontrakten, men aktiveres IKKE som default i
`getIndicatorData` i denne omgang - `sampleSource` er fortsatt aktiv standard.

Reason:
World Bank er valgt som forste kilde fordi den dekker alle tre land, har apent
API uten nokkel, og lar dagens trelandsvisualisering sta uendret. Aktivering
holdes tilbake sa Codex sin frontend-migrering og denne adapteren kan merges og
verifiseres uavhengig for det lille integrasjonssteget der ekte data slas pa.

Alternatives:
SSB forst (kun Norge - ville endret grafen); aktivere World Bank i samme PR.

Consequences:
`src/adapters/` og de interne modulene `src/data/source.ts` (flyttet
`IndicatorSource`) og `src/data/period.ts` (delte periode-hjelpere) finnes na.
`IndicatorError` importeres av adapteren fra `src/services/` - kan flyttes til
`src/contracts/` senere (ikke-brytende). For World Bank kan bli default ma
`getIndicatorData` slippe gjennom `IndicatorError` fra kilden i stedet for a pakke
alt som `source_unavailable`.

## DEC-007

Decision:
Aktiver World Bank-adapteren som kilde for `gdp_per_capita` i `getIndicatorData`.
Standard periodevindu er 2015-2023 nar caller ikke oppgir `from`/`to` (fylles per
grense; eksplisitte verdier vinner alltid). `getIndicatorData` sender
`IndicatorError` fra kilden videre uendret; kun ukjente feil oversettes til
`source_unavailable`.

Reason:
Piloten skal vise ekte offentlige tall. `NY.GDP.PCAP.CD` dekker NO/SE/DK i
lopende USD og passer dagens `IndicatorSeries`-kontrakt uten frontend-endring.
2015-2023 bevarer pilotens navaerende visuelle omfang (World Bank uten range gir
ellers hele historikken, ~1960-).

Alternatives:
Beholde `sampleSource`; aktivere uten default-vindu.

Consequences:
`NY.GDP.PCAP.CD` er valgt for den *tekniske* piloten, ikke som endelig metodisk
produktindikator. `sampleSource` og `src/data/sample/gdpPerCapita.ts` beholdes i
koden (ikke lenger koblet inn i `getIndicatorData`) for reversibilitet. Ingen
registry/resolver/caching/config - neste kilde-lag (SSB m.fl.) er egne PR-er.
`getIndicatorData` kaller `worldBankSource`, som ved runtime bruker global
`fetch`; tester stubber `fetch` mot den fangede fixturen.

## DEC-008

Decision:
`getIndicatorData` far et kildeuavhengig service-valg `periodMode: 'default' |
'all'`, via `GetIndicatorDataOptions extends GetIndicatorOptions` i
`src/services/indicators.ts`.
- `'default'` / utelatt: dagens pilotvindu 2015-2023, med per-grense-fyll av
  manglende `from`/`to`.
- `'all'`: ingen automatiske `from`/`to`; kilden returnerer hele tilgjengelige
  historikken. Eksplisitte `from`/`to` beholdes, og motsatt grense fylles ikke.
`periodMode` fjernes fra options for datakilden kalles.

Reason:
Forste UX-sprint (docs/DESIGN_SYSTEM.md, "Teknisk dependency for
frontendimplementering") trenger et periodevalg "Hele perioden" uten a hardkode
World Banks start-/sluttar i frontend.

Alternatives:
Egen `getFullHistory`-funksjon; la frontend sende en veldig lav `from`; utvide
`GetIndicatorOptions` i kontrakten (ville lekket service-begrep til adapterne).

Consequences:
`IndicatorSeries` og World Bank-adapteren er uendret. `periodMode` er
tjenestespesifikt og nar aldri `IndicatorSource`/adapteren. Liten og reversibel:
utvidelsen er én ny type og én gren i `getIndicatorData`. Frontend-periodevalgene
"10 ar"/"25 ar" bruker eksplisitte grenser; "Hele perioden" bruker
`periodMode: 'all'`.

## DEC-009

Decision:
Bruk Human Owners eksisterende Codex Cloud og Claude Code, med ChatGPT Work
som Chief of Staff og GitHub Issues som felles oppgavebok. Oppgaver adresseres
til én agent med `[Codex]` eller `[Claude Code]` i tittelen og
`Recommended agent` i beskrivelsen. Human Owner starter agentene med en kort
henvisning til issue-nummeret. Resultater og review dokumenteres i GitHub.

Reason:
Reduserer kopiering mellom chatter, beholder eksisterende agentmiljøer og gir
sporbare oppgaver uten å bygge egen automatisering eller kreve en separat
Copilot-agentintegrasjon.

Alternatives:
Manuell kopiering av hele oppgaver/resultater; separate GitHub-integrerte
agenter; egen automatisering som starter agentene.

Consequences:
Manuell oppstart er fortsatt nødvendig. Tekstlig adressering er ikke en
automatisk trigger eller teknisk tildeling til en GitHub-konto. Direkte
delegering, automatisk varsling og bakgrunnsoppfølging er ikke etablert.
Den samlede issue–implementasjon–review-flyten må fortsatt testes.
Rollefordelingen og kravet om reviewet PR til main gjelder fortsatt.

## DEC-010

Decision:
Første SSB-kilde er `cpi_annual_total`: SSBs offisielle **årsgjennomsnitt** av
konsumprisindeksen, totalindeks (`VareTjenesteGrp 00`), Norge, fra **tabell 14701**
(2025=100), som indeksnivå. `getIndicatorData` ruter etter indikator-id: ids i
`SSB_INDICATORS` går til `ssbSource`, alle andre til World Bank som før.
Pilotvinduet 2015-2023 gjelder bare World Bank-ruten; SSB-indikatoren returnerer
hele serien (2000-2025) som standard. Eksplisitte `from`/`to` vinner alltid.

Reason:
Issue #15. Tabell 14700 (nevnt i issuen) er månedlig; 14701 er SSBs egen årsserie,
så ingen egen beregning av månedsmiddel trengs. Uten routing ville KPI arvet
BNP-vinduet utilsiktet.

Alternatives:
Beregne årsmiddel fra 14700 (avvist: egen metode); bruke desemberindeks (avvist:
ikke årsgjennomsnitt); legge SSB-standardvindu i adapteren; endre kontrakten med
`updatedAt` og kildevalg (utsatt, se under).

Consequences:
`IndicatorSeries` og `IndicatorSource` er uendret. `source.fetchedAt` er faktisk
hentetid for SSB (World Bank bruker kildens `lastupdated`, DEC-007); SSBs
`updated` ligger kun på adapterens parse-resultat. Adapteren feiler med `invalid`
hvis SSB endrer basisår eller målingstype. Fler-kilde-resolver er fortsatt ikke
bygget; `routeFor` er en enkel id-oppslag. Forslag til senere kontraktendring
(`SourceMeta.updatedAt`) krever eget forslag og cross-review (DEC-004).
Frontend er ikke endret; se `docs/sources/ssb-cpi-annual.md`.

Presisering etter Codex-review av PR #17: SSB-adapteren godtar nøyaktig
dimensjonssettet `VareTjenesteGrp`/`ContentsCode`/`Tid` (rekkefølgen er fri) og
avviser alt annet som `invalid`, i stedet for å velge kategori 0 i en uventet
dimensjon. Indikator-id slås opp med egne nøkler (`Object.hasOwn`) i SSB-adapteren,
tjenestens routing og, som avgrenset og koordinert tillegg, World Bank-adapteren,
slik at arvede navn som `toString` er ukjente id-er (`not_found`, ingen
nettverkskall). Ingen bredere refaktorering.

## DEC-011

Human Owner har valgt [designpakken for Norge i tall](design/DESIGN.md) som
visuell standard for logo, temaikoner, farger, typografi og figurer. Bruk
pakkeressursene direkte og hent fargene fra de felles CSS-variablene.

Pilotens tidsserier bruker heltrukken linje for Norge, stiplet for Sverige og
prikket for Danmark. Korallpunktet markerer siste periode med tilgjengelige
data i visningen. Kildens oppdateringsdato vises der den finnes. For SSB
vises hentedatoen som hentedato, slik at den ikke antyder ny publisering.

## DEC-012

Decision:
Publiser piloten på GitHub Pages, bygget og lagt ut av GitHub Actions etter
hver merge til `main`.

Reason:
Human Owner vil se appen på mobilen. Repoet er allerede offentlig, og løsningen
krever ingen ny leverandør, server eller hemmelighet.

Alternatives:
Netlify, Vercel eller Cloudflare Pages; manuell publisering.

Consequences:
Siden er åpent tilgjengelig. Den er fortsatt en teknisk pilot. Basisstien settes
ved bygging, så lokal utvikling er uendret. Data hentes direkte fra kildene i
nettleseren.

## DEC-013

Decision:
Human Owner har valgt forslag C (visuelt datamagasin, utforsket i PR #21) som
retning for forsiden. Forslag A og B videreføres ikke.

Reason:
C ga best inntrykk av de tre forslagene.

Alternatives:
A (redaksjonell introduksjon og fem temakort); B (temakart).

Consequences:
C bygges i den ordentlige appen, ikke ved å merge utkastet i PR #21. Designpakken
(DEC-011) går foran der utkastet avviker. Ingen oppdiktede tall publiseres; tema
uten data merkes «Kommer». A, B og C kan hentes fram fra branchen
`codex/ux-exploration` så lenge den beholdes.

## DEC-014

Decision:
Navigasjonen har fire faste hovedmenyer: Mennesker og hverdag, Økonomi og
næringsliv, Stat og samfunn, Natur og energi. Undertemaer og oppførsel står i
`docs/NAVIGATION.md`.

Reason:
Få valg på øverste nivå, med en fast plass for hvert nytt datasett. Utarbeidet
av Human Owner sammen med ChatGPT.

Alternatives:
De fem temaene i forslag C; temalisten i tidligere designgrunnlag.

Consequences:
Forslag C (DEC-013) gir visuell stil; navigasjonen følger denne beslutningen.
Menyen «Økonomi» (issue #23) erstattes når den nye navigasjonen bygges.

## DEC-015

Decision:
`population_total` hentes fra SSB tabell 05803 (folketall 1. januar, hele
landet), publisert fra 1816.

Reason:
05803 er den lange nasjonale serien. Tabell 06913 avviker fra den i 14 av årene
1952–1970. Tall før 1816 har en annen definisjon (beregnet middelfolkemengde).

Alternatives:
06913 (1951–, med regioner); hele 05803 fra 1735.

Consequences:
Bare hele landet. Fylker og kommuner krever eget kildevalg. SSB-adapteren er
generalisert til å velge verdier per tabell; kontrakten er uendret.

## DEC-016

Decision:
POC-planen i `docs/POC-ROADMAP.md` er vedtatt: forside, fire oversiktssider, 22
temasider og fem interaktive indikatorer, i rekkefølgen planen beskriver.

Reason:
Leseren skal se hele bredden av nettstedet, mens den avanserte funksjonaliteten
samles på fire temasider. Vedtatt av Human Owner.

Alternatives:
Interaktive grafer på alle temaer fra start; bare ett tema i POC-en.

Consequences:
Oppgavene A–H opprettes som egne issues når de skal startes. Human Owner
godkjenner fortsatt det visuelle utkastet i #31 før det bygges.

## DEC-017

Decision:
Alle tall har en klikkbar lenke til tabellen de kommer fra, etter
`docs/sources/README.md`. Lenkene lages av samme tabellkode og utvalg som henter
dataene.

Reason:
Leseren skal kunne finne igjen tallet. Når lenke og data har samme opphav, kan
ikke den ene oppdateres uten den andre. Krav fra Human Owner.

Alternatives:
Kildenavn som tekst (dagens løsning); lenker skrevet for hånd i grensesnittet.

Consequences:
`SourceMeta` utvides i oppgave H, med forslag og gjennomgang etter DEC-004.
Nye indikatorer merges ikke uten kildelenke når utvidelsen er på plass.

## DEC-018

Decision:
`SourceMeta` får fire valgfrie felt: `updatedAt` (utgiverens dato), `tableName`,
`selection` og `reference` (tabellkode, lenketekst, lenker og lisens).
`fetchedAt` betyr nå hentetid for alle kilder. Metodebrudd får ikke eget felt nå.
Beløpene bak helseandelen leveres som egne indikatorer.

Reason:
DEC-017 krever lenker som følger dataene. `fetchedAt` betydde utgiverens dato for
Verdensbanken og hentetid for SSB. Eurostat `demo_pjan` har ingen statusmerking
for Norge, Sverige og Danmark 1960–2025 (kontrollert 31. desember 2026), så et
felt for metodebrudd ville stått tomt.

Alternatives:
Lenker i grensesnittet; flere kilder per serie (DEC-005); et bruddfelt på forhånd.

Consequences:
Bare tillegg i kontrakten. Grensesnittet leser «Oppdatert» fra `updatedAt`. Et
bruddfelt foreslås når en kilde faktisk oppgir brudd.

## DEC-019

Decision:
Folketall for Norge, Sverige og Danmark hentes fra Eurostat `demo_gind` som
`population_comparison`. `population_growth` beregnes av oss fra samme tall.
`IndicatorSeries` får det valgfrie feltet `calculation` med formelen.

Reason:
`demo_gind` har samme folketall som `demo_pjan` for 1960–2025, og i tillegg 2026.
Leseren skal kunne se når et tall er beregnet av oss (DEC-017), og helseandelen i
oppgave E trenger det samme.

Alternatives:
`demo_pjan`, som planen nevnte; Eurostats egen vekstrate `GROWRT`, som er per
1 000 av gjennomsnittlig folketall.

Consequences:
`population_total` (SSB) består som egen serie for Norge. Sammenligninger mellom
land bruker bare Eurostat. Planens eksempel er oppdatert til 2026.

## DEC-020

Decision:
Forsiden i forslag C er bygget inn i appen med de fire hovedmenyene. Sidene har
hash-adresser (`#/område/tema`). «Stat og samfunn» får temafargen `#4A6491`
(foreløpig, kan endres av Human Owner). Claude Code har på Owners oppdrag
overtatt sak #31 og oppgavene A, B, D, E og F, og merger uten review fra Codex.

Reason:
Codex har brukt opp kapasiteten. Hash-adresser virker etter omlasting på GitHub
Pages uten serveroppsett.

Alternatives:
Vente på Codex; egne filstier med 404-omvei.

Consequences:
Menyer, forside og oversikter leser fra én liste i `src/services/navigation.ts`.
Tallene «Illustrasjonstall» fra utkastet er ikke tatt med. Forsiden viser bare
tall fra kildene. Codex har ikke gjennomgått disse endringene.

## DEC-021

Decision:
Helseandelen og beløpene bak leveres som `health_expenditure`,
`public_expenditure_total` og `health_expenditure_share` (SSB 14669), utslipp som
`greenhouse_gas_emissions` (SSB 13931). Andelen beregnes i SSB-adapteren og har
`calculation`.

Reason:
Leseren skal se begge beløpene bak andelen (POC-planen, DEC-017).

Alternatives:
Beregne andelen i frontend; lagre ferdige tall.

Consequences:
Ingen endring i datakontrakten. Indikatorene står på siden «Kilder», men vises
ikke i grafer før oppgave G.

## DEC-022

Decision:
Temasider uten graf viser spørsmål, én lagret opplysning, forklaring, forbehold,
periode, kildelenker og kontrolldato. «Kommer» er fjernet. «Se også»-lenker
ligger i `src/services/related.ts`. Claude Code har utført oppgave G (planen ga
den til Codex) på oppdrag fra Human Owner.

Reason:
Planen krever meningsfullt innhold på alle 22 temasider.

Alternatives:
Vente på Codex; hente alle 18 tall direkte fra SSB ved sidevisning.

Consequences:
De 18 tallene må oppdateres manuelt. `pnpm test:live` sier fra når SSB har endret
et tall for den lagrede perioden, men ikke når en nyere periode finnes.

## DEC-023

Decision:
GitHub kjører test og bygg på hver PR, og kontrollerer hver mandag om de lagrede
utdragene stemmer og om SSB har nyere perioder.

Reason:
Claude Code merger på fullmakt uten uavhengig review, og 18 tall oppdateres for
hånd.

Alternatives:
Bare lokale kontroller; hente utdragene direkte fra SSB.

Consequences:
PR-kontrollen blokkerer ikke merge før Human Owner slår på branch-beskyttelse for
`main`. En feilet mandagskjøring krever at noen oppdaterer `facts.ts`.

## DEC-024

Decision:
Sammenligninger mellom land bruker Eurostat. BNP per innbygger hentes fra
`nama_10_pc` i kjøpekraftsstandard (PPS). Verdensbank-adapteren er fjernet.
Erstatter DEC-007.

Reason:
Human Owner vil ha Eurostats harmoniserte tall fremfor OECD eller Verdensbanken.
PPS er valgt av Claude Code fordi det korrigerer for prisnivå mellom landene.

Alternatives:
Verdensbanken (løpende USD), OECD, Eurostat i euro eller faste priser.

Consequences:
Sammenligninger begrenser seg i praksis til Europa. Trengs land utenfor
Eurostats dekning, må kildevalget tas opp på nytt. PPS egner seg ikke til å
måle vekst over tid.

## DEC-025

Decision:
Agenten som lager en PR, kan selv kontrollere og merge den når test og bygg på
PR-en er grønne. Review fra den andre agenten skjer når Human Owner ber om det.

Reason:
Human Owner vurderer at kryssreview tar for mye tid i denne fasen.

Alternatives:
Kryssreview av hver PR; etterkontroll av flere PR-er samlet.

Consequences:
Færre feil fanges. Gjennomgangen i issue #54 fant fem feil forfatteren ikke
hadde sett. Egen gjennomgang skal ikke kalles uavhengig review. Vurderes på nytt
før en offentlig lansering.

## DEC-026

Decision:
Temasidene bruker SSB for utviklingen i Norge og Eurostat for sammenligning med
andre land. Sverige og Danmark vises fra start; andre land velges i en liste
bygget fra datasettet, inntil fem samtidig. Alle linjer har tekstfargen og
skilles med mønster og navn (designpakken). DEC-022 gjelder fortsatt for det
kontrollerte utdraget, som nå står under grafene.

Reason:
Human Owner vil ha trend og sammenligning på alle temaer, med valg av land.

Alternatives:
Ubegrenset antall linjer; søylediagram for siste år; farge per land.

Consequences:
Datasettene i sammenligningene er valgt av Claude Code og bør vurderes av Human
Owner. Flere måler noe litt annet enn SSB-tallet på samme side. Flere enn fem
land samtidig krever en annen visning.

## DEC-027

Decision:
Hver graf kan lastes ned som Excel-fil (.xlsx) med arket «Tall» (valgte land og
periode, år i kolonner fra eldst til nyest, enheten i overskriften) og arket
«Kilde» (definisjon, forbehold, utvalg, datoer og lenker). Filen lages i
nettleseren av egen kode (`src/export/`), uten nytt bibliotek.

Reason:
Human Owner vil at leserne enkelt kan ta ut tallene, med kilden godt beskrevet.

Alternatives:
CSV (kan ikke ha eget kildeark); et regnearkbibliotek (stort for dette behovet).

Consequences:
Vi vedlikeholder filformatet selv. Utvalgsnavnene fra Eurostat er på engelsk,
slik utgiveren skriver dem.

## DEC-028

Decision:
Beløp som ellers ville vokst med prisene alene, vises som andel av BNP eller i
faste priser. Hver sammenligning sier om den måler det samme som Norge-grafen
(samme, nesten samme eller annet mål). Sammenligningene har én rangert
liste for siste godt dekkede år: valgte land, med alle bak en knapp. Bolig, arbeid og privatøkonomi og norsk økonomi
har flere indikatorer. Prisvekst hentes fra `prc_hicp_ainr`.

Reason:
Human Owner ba om et mer representativt bilde av trend og utvikling.

Alternatives:
Faste priser for alle beløp (gir ikke samme mål som Eurostat); BNP
Fastlands-Norge som nevner (gir ikke samme mål som andre land).

Consequences:
Andelene bruker samlet BNP og svinger derfor med olje- og gassprisene.
Beregnede serier henter to tabeller fra SSB. Indikatorvalget for de tre sidene
er Claude Codes og bør vurderes av Human Owner.

## DEC-029

Decision:
Human Owner har godkjent innføring av det nordiske datamagasinet på
temasidene og områdesidene. Fire hovedområder, alle 22 undertemaer og
eksisterende grafadresser beholdes. Forsiden beholdes. Felles React-mal gir
redaksjonell ingress, bilde på hovedspørsmål, grafvalg, forklaringer og
les-videre-kort. Utvalgte andeler visualiseres som av 100, sammenligninger
viser valgte land samme år, og pilotene Bolig og Befolkning får egne
interaktive figurer med SSB-data.

Reason:
Human Owner godkjente HTML-utkastene og ba om implementering og merge uten
ekstern review. Egne kontroller kjøres før merge.

Consequences:
Gjenbruk av tema- og grafdefinisjonene, ingen tredje meny. To ekstra
SSB-uttrekk, dokumentert i kildenotatet. Standard boliggraf er fortsatt
realboligpriser; leiesaken nås direkte via grafvalget og områdets hovedsak.
Befolkning åpnes med kalenderårets vekst; folketall er tilgjengelig i grafvalget.
