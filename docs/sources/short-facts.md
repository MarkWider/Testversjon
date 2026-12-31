# Korte utdrag til 18 temasider

Utdragene ligger samlet i [`src/services/facts.ts`](../../src/services/facts.ts):
spørsmål, opplysning, periode, enhet, verdi, tabell, eksakt utvalg og
kontrolldato. Alle er fra SSB, kontrollert 31. desember 2026.

Tallene oppdateres ikke av seg selv. Ved oppdatering endres verdi, periode,
setning og kontrolldato i samme endring, etter [kildestandarden](README.md).
`pnpm test:live` sammenligner hver verdi med SSB (tar omtrent ett minutt på grunn
av SSBs kallgrense).

`pnpm check:facts` feiler når SSB har publisert en nyere periode enn den lagrede.
GitHub kjører begge kontrollene hver mandag
([`facts.yml`](../../.github/workflows/facts.yml)). En feilet kjøring betyr at et
utdrag bør oppdateres; GitHub varsler etter kontoens varslingsinnstillinger.

## Forbehold

Hver opplysning har `explanation` og `caveat` i `facts.ts`, og temasiden viser
begge. Beløp i løpende priser kan ikke sammenlignes over tid uten å ta hensyn til
prisvekst.
