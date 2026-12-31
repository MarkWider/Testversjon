# Norge i tall: design for logo, linje og ikoner

Denne filen er skrevet for en AI-koder eller utvikler som skal bygge siden. Les hele før du starter. Bildene i `kart/` viser hvordan alt skal se ut.

## Designet i ord

Lag designet rolig, varmt og troverdig, som et godt magasin om samfunnet. Mye luft, få farger og stor, lettlest tekst.

Kjennetegnet er en rett linje som ender i en rund korallprikk. Linja betyr tid. Prikken betyr det nyeste.

Bruk linja og prikken under logoen og under hovedoverskrifter. I grafer og tidslinjer er siste punkt korall, og alt annet er marineblått.

Ikoner er enkle strektegninger med runde ender. Motivet står på linja, og prikken sitter til høyre for den.

Lys versjon har varm hvit bakgrunn og marineblå strek. Mørk versjon har marineblå bakgrunn og varm hvit strek. Prikken er lik i begge.

Store titler er i Newsreader. All annen tekst er i Inter.

## Hva siden er

Norge i tall er et sted folk kommer tilbake til for å følge utviklingen i Norge. Tallene kommer fra SSB og Eurostat. Siden forklarer hva tallene betyr og viser alltid hvor de kommer fra. Den er for folk flest, ikke for eksperter, og den er partipolitisk uavhengig. Uavhengigheten skal ikke brukes som reklame.

## Logoen

Logoen er navnet «Norge i tall» med en rett linje under. Linja ender i en rund korallprikk.

- **Navnet** er satt i Newsreader, vekt 500, med litt tett bokstavavstand (-0.02em).
- **Linja** er tida. Den er helt flat, fordi vi ikke tar stilling til om noe går opp eller ned. Tykkelsen er 7 % av skriftstørrelsen, og endene er runde.
- **Prikken** er det nyeste. Diameteren er 25 % av skriftstørrelsen. Den står til høyre for linja med et lite mellomrom (11 %), og høyre kant flukter med navnet.
- **Luft:** hold minst to prikkbredder fri plass på alle sider.
- **Minste bredde:** 110 px. Trenger du noe mindre, bruk appikonet.

Bruk de ferdige filene. Bokstavene er tegnet som former, så logoen trenger ingen skrift.

| Fil | Brukes på |
|---|---|
| `logo/logo-lys.svg` | Lys bakgrunn |
| `logo/logo-mork.svg` | Mørk bakgrunn |
| `logo/logo-en-farge-marine.svg` | Trykk i én farge |
| `logo/logo-en-farge-hvit.svg` | Én farge på mørk bunn |
| `appikon/appikon-mork.svg` | Appikon og profilbilde |
| `appikon/favicon.svg` | Nettleserfane |

I appikonet har linja to knekk. En flat strek med en prikk ser ut som en av/på-bryter når den blir liten.

## Farger

| Rolle | Lys | Mørk |
|---|---|---|
| Bakgrunn | `#FDFBF7` | `#112946` |
| Kort | `#FFFDFA` | `#1A3557` |
| Tekst, linje og ikon | `#112946` | `#FDFBF7` |
| Dempet tekst | `#40566C` | `#C9D3DE` |
| Kanter | `#E5E0D8` | `#33496A` |
| Prikken | `#E97057` | `#E97057` |

Alle verdiene ligger som CSS-variabler i `farger-og-linje.css`.

Temafarger på lys bunn: folk `#7D4E78`, bolig `#507D58`, økonomi `#B87920`, natur `#277F8D`. Bruk dem på ikoner og flater, ikke på liten tekst. På mørk bunn er ikonene varm hvite, for temafargene blir for mørke.

## Regler for korallprikken

Prikken brukes til:

- Sist på en linje: i logoen, under titler, i grafer og i ikoner.
- Foran «Oppdatert [dato]» og «Nye tall».

Prikken brukes ikke til:

- Vanlige kulepunkter og pynt. De er marineblå.
- Feil, advarsler eller dårlige tall.
- Tekst. Korall er for lys til å leses på hvitt.

Skriv alltid ord sammen med prikken, for eksempel «Oppdatert 3. mars». Prikken alene er usynlig for skjermlesere og for den som ikke kjenner tegnet.

## Hvor linja brukes på siden

- **Hovedoverskrift:** linja går under hele overskriften og ender i prikken. Et temaikon kan stå på samme linje som overskriften. Da tegnes bare motivet, uten egen linje og prikk.
- **Graf:** linja er marineblå (varm hvit på mørk bunn). Siste punkt er korall. Ingen andre punkter er korall.
- **Tidslinje:** hvert år er en liten marineblå prikk. Siste år er en større korallprikk.
- **Under hvert tall:** korallprikk, «Oppdatert [dato]», og så kilden.

## Skrift

- **Newsreader** (vekt 500): logo, titler og store tall.
- **Inter:** all annen tekst. Brødtekst er minst 18 px med linjeavstand 1.5.

Begge finnes gratis på Google Fonts.

## Temaikoner

Alle ikonene er tegnet etter samme regel:

- Rutenettet er 64 × 64.
- Streken er 3 tykk, med runde ender og hjørner. Ingen skygger eller overganger.
- Motivet står på en linje som går fra x = 5 til x = 47, på høyde y = 52.
- Prikken har sentrum i (56, 52) og radius 4,5.
- Vis ikonene i 32 px eller større. Skriv navnet på temaet ved siden av.

Nye ikoner tegnes på samme måte: velg én hverdagsting folk kjenner igjen, tegn den med få streker, og sett den på linja. Ikke bruk piler eller annet som antyder at noe går opp eller ned.

Ferdige filer ligger i `temaikoner-lys/` og `temaikoner-mork/`. Koden under bruker `currentColor`, så streken følger tekstfargen når du limer SVG-en rett inn i siden.

### Befolkning (`befolkning.svg`)

To personer ved siden av hverandre, den ene litt foran.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="19.5" r="6.5"/><path d="M9 52V44A11 11 0 0 1 31 44V52"/><circle cx="38" cy="25" r="5"/><path d="M36.5 36.500A9 9 0 0 1 46 45.500V52"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Bolig (`bolig.svg`)

Et enkelt hus med saltak og dør.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 52V30.500L27 15L44 30.500V52"/><path d="M22 52V40H32V52"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Økonomi (`okonomi.svg`)

En krone med hull i midten og en liten stabel mynter.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="38" r="12.5"/><circle cx="20" cy="38" r="3.6"/><path d="M37 52V34.500H47V52"/><path d="M37 40.300H47M37 46.200H47"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Industri (`industri.svg`)

En fabrikk med sagtak og én pipe, uten røyk.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M34 32V52H8V32L18.5 24V32L29 24V32Z"/><path d="M34 52V13H43V52"/><path d="M15 42H18M24 42H27"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Arbeid (`arbeid.svg`)

En vernehjelm som ligger på linja.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 52V46A17 17 0 0 1 44 46V52"/><path d="M22.300 41V29.700A4.700 4.700 0 0 1 31.700 29.700V41"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Priser (`priser.svg`)

En handlepose med hank.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M11 52L14 27H40L43 52"/><path d="M20 33V21.500A7 7 0 0 1 34 21.500V33"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Stat og skatt (`stat.svg`)

En offentlig bygning med søyler.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 27.500L27 14L46 27.500Z"/><path d="M13 28V52M22.300 28V52M31.700 28V52M41 28V52"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Helse (`helse.svg`)

Et hjerte som står på linja.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M27 51.500L12.600 37A9.300 9.300 0 0 1 27 25.200A9.300 9.300 0 0 1 41.400 37Z"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Utdanning (`utdanning.svg`)

En oppslått bok.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M27 51C22 46 14 45 8 46V21C14 20 22 21 27 26C32 21 40 20 46 21V46C40 45 32 46 27 51Z"/><path d="M27 26V51"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Energi (`energi.svg`)

En strømmast med to tverrarmer.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 52L25 13H29L37 52"/><path d="M12 24H42M12 24V28.500M42 24V28.500M15 35H39M20.600 35L35.200 43.500M33.400 35L18.800 43.5"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Natur og klima (`natur.svg`)

Et grantre.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M23.5 52V46H11.500L20 34.500H15L27 14L39 34.500H34L42.5 46H30.500V52"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Fiskeri og hav (`fiskeri.svg`)

En sjark. Linja er vannflata.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 40H47L41.5 52H13Z"/><path d="M17 40V29H29V40"/><path d="M35.5 40V15L45.5 40"/></g><path d="M5 52H47" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="56" cy="52" r="4.5" fill="var(--prikk, #E97057)"/></svg>
```

### Fire måter å vise dem på

1. **Strek** er standard.
2. **Med flate:** samme strek, og motivet fylles med `#D6DFEA`. Brukes stort på temasider.
3. **Med temafarge:** motivet får temafargen. Linja er marineblå, og prikken er korall.
4. **Rund knapp:** varm hvit strek på en sirkel i temafargen. Her er prikken hvit.

## Verktøyikoner

Søk, last ned og lignende er vanlige strekikoner uten linje og prikk. Rutenettet er 24 × 24, og streken er 1,8.

- **Søk:** `verktoyikoner/sok.svg`
- **Kilde:** `verktoyikoner/kilde.svg`
- **Neste oppdatering:** `verktoyikoner/kalender.svg`
- **Sammenlign:** `verktoyikoner/sammenlign.svg`
- **Last ned:** `verktoyikoner/last-ned.svg`
- **Del:** `verktoyikoner/del.svg`
