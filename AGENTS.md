# Agent guide

Les `docs/WORKING_MODEL.md` før oppgaver planlegges, fordeles eller eskaleres.
Dokumentet beskriver samarbeidsformen med Human Owner og gjelder på tvers av
agenter og modeller.

Ved arbeid med grensesnitt, grafikk eller figurer, les
[`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) og den autoritative
[designpakken](docs/design/DESIGN.md). Bruk de versjonerte ressursene og
fargevariablene som designgrunnlaget lenker til.

## Roller

- Human Owner: produktretning, prioritering og viktige irreversible valg.
- ChatGPT Work: Chief of Staff / Product & Engineering Orchestrator.
- Codex: Frontend / UX / Visualization Engineer.
- Claude Code: Data / Platform Engineer.

Codex og Claude Code har begge produksjonsansvar i hvert sitt fagområde. Review
er en sekundærrolle.

## Samarbeidsregler

- GitHub er prosjektets felles minne. Ikke anta delt agentkontekst.
- Les styringsfiler og åpne PR-er før arbeid starter.
- Oppgaver adresseres i GitHub Issues med `[Codex]` eller `[Claude Code]` i
  tittelen og én utførende agent i `Recommended agent`. Les hele issuen og
  kommentarene. Human Owner starter agentene manuelt i sine eksisterende miljøer;
  en GitHub-oppgave starter dem ikke automatisk.
- Rapporter oppstart, blockers og resultat i GitHub; lenk PR og oppgi kontrollert
  commit-SHA. Se `docs/WORKING_MODEL.md` for oppgave- og overleveringsformat.
- Arbeid på egen branch: `codex/<task>` for Codex, `claude/<task>` for Claude
  Code og `work/<task>` for ChatGPT Work.
- `main` er siste godkjente versjon og endres kun via reviewet pull request.
- Hold ansvar og filer tydelig adskilt slik at arbeid kan foregå parallelt.
- Ikke overskriv en annen agents arbeid uten å dokumentere hvorfor.
- Dokumenter konflikter og eskaler bare vesentlige uenigheter.

## Definition of Done

- Funksjonaliteten virker og relevante tester er kjørt.
- Akseptansekriterier og mobil/desktop-adferd er kontrollert når relevant.
- Når tall eller datakilder endres, er kildelenker og kildenotat oppdatert i
  samme PR etter [`docs/sources/README.md`](docs/sources/README.md).
- Dokumentasjon, beslutninger og status er oppdatert.
- Kjente problemer og risikoer er eksplisitte.
- Endringen er forståelig for en uavhengig reviewer.

## Oppgaveformat og modellrouting

Den autoritative oppgavemalen og modellroutingen finnes i
`docs/WORKING_MODEL.md`. Bruk malen der, inkludert Reviewer og Dependencies.
Eskaler produkt- eller arkitekturvalg til Chief of Staff, og viktige
irreversible valg til Human Owner.
