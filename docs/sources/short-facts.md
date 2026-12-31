# Korte utdrag til 18 temasider

Utdragene ligger samlet i [`src/services/facts.ts`](../../src/services/facts.ts):
spørsmål, opplysning, periode, enhet, verdi, tabell, eksakt utvalg og
kontrolldato. Alle er fra SSB, kontrollert 31. desember 2026.

Tallene oppdateres ikke av seg selv. Ved oppdatering endres verdi, periode,
setning og kontrolldato i samme endring, etter [kildestandarden](README.md).
`pnpm test:live` sammenligner hver verdi med SSB (tar omtrent ett minutt på grunn
av SSBs kallgrense).

## Forbehold å ha med når sidene bygges (oppgave G)

| Tema | Forbehold |
|---|---|
| Arbeid og privatøkonomi | AKU er en utvalgsundersøkelse med brudd i 2006 og 2021 |
| Utdanning | Kort og lang høyere utdanning er to kategorier; fagskole er ikke med |
| Teknologi og innovasjon | 2024 er siste år med tall; 2025 var ikke publisert |
| Transport og infrastruktur | Fra 2025 plasseres leasede biler hos leietakeren |
| Trygghet og beredskap | Anmeldelser er ikke det samme som begåtte lovbrudd |
| Olje og gass | Bare naturgass; olje og NGL er ikke med |
| Natur og arealbruk | Gjelder land, inkludert Svalbard (41 558 km²) |

Beløpene er i løpende priser og kan ikke sammenlignes over tid uten å ta hensyn
til prisvekst.
