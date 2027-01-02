// Definition and reservation for the trends and comparisons (DEC-026).
export const INDICATOR_TEXTS: Record<string, { definition: string; caveat: string }> = {
  land_arbeid_og_privatokonomi: {
    definition: 'Arbeidsledige i prosent av arbeidsstyrken, 15–74 år, fra arbeidskraftundersøkelsene.',
    caveat: 'Små forskjeller mellom land kan være utvalgsusikkerhet.',
  },
  land_bolig: {
    definition: 'Andelen av befolkningen som bor i leid bolig.',
    caveat: 'Eurostat teller personer, mens SSB-tallet teller husholdninger. De to kan ikke sammenlignes direkte.',
  },
  land_utdanning: {
    definition: 'Andelen av befolkningen 25–64 år med høyere utdanning (ISCED 5–8).',
    caveat: 'Alder og inndeling er en annen enn i SSB-tallene, og utdanningssystemene er ulike.',
  },
  land_helse_og_omsorg: {
    definition: 'Forventet levealder ved fødselen for begge kjønn samlet.',
    caveat: 'Levealder sier ikke hvor mange leveår som er med god helse.',
  },
  land_kultur_og_fritid: {
    definition: 'Sysselsatte i kulturnæringer og kulturyrker i prosent av alle sysselsatte.',
    caveat: 'Dette er sysselsetting, ikke kinobesøk eller kulturbruk. Eurostat har ikke sammenlignbare tall for kinobesøk.',
  },
  land_bedrifter_og_naringer: {
    definition: 'Antall konkurser som indeks, der 2021 er satt til 100 i hvert land.',
    caveat: 'Indeksen viser endring i hvert land, ikke hvor mange konkurser landet har. Konkursreglene er ulike.',
  },
  land_handel_med_utlandet: {
    definition: 'Eksport av varer og tjenester i prosent av BNP.',
    caveat: 'Små land har gjerne høyere andel. Priser på olje og gass slår sterkt ut for Norge.',
  },
  land_teknologi_og_innovasjon: {
    definition: 'Samlede utgifter til forskning og utvikling i prosent av BNP.',
    caveat: 'Høy BNP fra petroleum gjør den norske andelen lavere.',
  },
  land_transport_og_infrastruktur: {
    definition: 'Elektriske personbiler i prosent av alle registrerte personbiler.',
    caveat: 'Ladbare hybrider er ikke regnet som elbiler.',
  },
  land_skatter_og_avgifter: {
    definition: 'Inntekter fra merverdiavgift i prosent av BNP.',
    caveat: 'Andelen avhenger av satser, fritak og forbruk, og av størrelsen på BNP.',
  },
  land_velferdsordninger: {
    definition: 'Offentlige utgifter til sosial beskyttelse (COFOG 10) i prosent av BNP.',
    caveat: 'Land fordeler ansvaret ulikt mellom offentlige og private ordninger. Høy BNP gir lavere andel.',
  },
  land_kommuner_og_tjenester: {
    definition: 'Samlede utgifter i lokalforvaltningen i prosent av BNP.',
    caveat: 'Oppgavefordelingen mellom stat, region og kommune er svært ulik mellom land.',
  },
  land_offentlig_okonomi: {
    definition: 'Offentlige utgifter til helse i prosent av alle offentlige utgifter.',
    caveat: 'Land organiserer og finansierer helsetjenester ulikt.',
  },
  land_trygghet_og_beredskap: {
    definition: 'Politiregistrerte forsettlige drap per 100 000 innbyggere.',
    caveat: 'Drap er det mest sammenlignbare lovbruddet, men sier lite om annen kriminalitet. Små tall svinger mye.',
  },
  land_energi_og_kraft: {
    definition: 'Fornybar elektrisitet i prosent av strømforbruket, etter EUs fornybardirektiv.',
    caveat: 'Andelen kan bli over 100 prosent når et land produserer mer fornybar strøm enn det bruker.',
  },
  land_olje_og_gass: {
    definition: 'Egenproduksjon av naturgass i gigawattimer (GWh).',
    caveat: 'Tallene viser mengde, ikke verdi. Land uten produksjon står med null.',
  },
  land_natur_og_arealbruk: {
    definition: 'Vernede områder i prosent av landarealet, slik de er rapportert til Eurostat.',
    caveat: 'Vernekategoriene er ulike, og serien er kort. Vern sier ikke noe om tilstanden i naturen.',
  },
  land_klima_og_utslipp: {
    definition: 'Klimagassutslipp i tonn CO2-ekvivalenter per innbygger, uten utenriks transport.',
    caveat: 'Tallene gjelder utslipp fra eget territorium, ikke klimaavtrykket av forbruket.',
  },
  land_ressursbruk_og_avfall: {
    definition: 'Kommunalt avfall (husholdningsavfall og lignende) i kilo per innbygger.',
    caveat: 'Dette er et mindre utvalg enn SSB-tallet for alt avfall til behandling.',
  },
  land_prisvekst: {
    definition: 'Årlig endring i den harmoniserte konsumprisindeksen (HICP), årsgjennomsnitt.',
    caveat: 'HICP beregnes noe annerledes enn den norske KPI-en, blant annet for boligkostnader.',
  },
  trend_arbeid_og_privatokonomi: {
    definition: 'Arbeidsledige er de som er uten arbeid, har søkt jobb og kan begynne. Arbeidsstyrken er de sysselsatte og de ledige.',
    caveat: 'Tallet kommer fra en utvalgsundersøkelse, og måten å måle på ble endret i 2006 og 2021. NAVs tall over registrerte ledige er noe annet.',
  },
  trend_bolig: {
    definition: 'Andelen viser hvor mange husholdninger som leier, av alle husholdninger.',
    caveat: 'Andelen husholdninger er ikke det samme som andelen personer, og den varierer mye med alder og bosted.',
  },
  trend_utdanning: {
    definition: 'Kort høyere utdanning er til og med fire år, lang er mer enn fire år.',
    caveat: 'Fagskole og videregående opplæring er ikke med i disse to andelene.',
  },
  trend_utdanning_lang: {
    definition: 'Kort høyere utdanning er til og med fire år, lang er mer enn fire år.',
    caveat: 'Fagskole og videregående opplæring er ikke med i disse to andelene.',
  },
  trend_helse_og_omsorg: {
    definition: 'Forventet levealder er hvor mange år et nyfødt barn ville levd hvis dødeligheten i året holdt seg uendret.',
    caveat: 'Tallet er ikke en spådom om hvor gammel et barn født dette året faktisk blir.',
  },
  trend_helse_og_omsorg_menn: {
    definition: 'Forventet levealder er hvor mange år et nyfødt barn ville levd hvis dødeligheten i året holdt seg uendret.',
    caveat: 'Tallet er ikke en spådom om hvor gammel et barn født dette året faktisk blir.',
  },
  trend_kultur_og_fritid: {
    definition: 'Ett besøk er én billett til én forestilling.',
    caveat: 'Tallet viser ikke hvor mange forskjellige personer som gikk på kino.',
  },
  trend_bedrifter_og_naringer: {
    definition: 'En konkurs åpnes av retten når en virksomhet eller person ikke kan betale gjelden sin.',
    caveat: 'Antallet sier ikke hvor store virksomhetene var eller hvor mange som mistet jobben.',
  },
  trend_handel_med_utlandet: {
    definition: 'Eksport av varer og tjenester i prosent av BNP, beregnet av oss fra SSBs nasjonalregnskap.',
    caveat: 'Priser på olje og gass slår sterkt ut, både i eksporten og i BNP.',
  },
  trend_teknologi_og_innovasjon: {
    definition: 'Samlede utgifter til forskning og utvikling i prosent av BNP, beregnet av oss.',
    caveat: '2024 er det siste året med publiserte tall. Høy BNP fra petroleum gjør andelen lavere.',
  },
  trend_transport_og_infrastruktur: {
    definition: 'Personbiler registrert med elektrisitet som drivstoff.',
    caveat: 'Ladbare hybrider er ikke med. Fra 2025 plasseres leasede biler hos leietakeren.',
  },
  trend_skatter_og_avgifter: {
    definition: 'Merverdiavgiften til det offentlige i prosent av BNP, beregnet av oss.',
    caveat: 'Andelen endres både med avgiften og med størrelsen på BNP, som svinger med olje- og gassprisene.',
  },
  trend_velferdsordninger: {
    definition: 'Offentlige utgifter til sosial beskyttelse (pensjon, sykdom og uførhet, familie, arbeidsledighet med mer) i prosent av BNP, beregnet av oss.',
    caveat: 'Andelen faller når BNP vokser raskt, for eksempel med høye olje- og gasspriser, selv om utgiftene ikke går ned.',
  },
  trend_kommuner_og_tjenester: {
    definition: 'Utgiftene i kommuner og fylkeskommuner i prosent av BNP, beregnet av oss.',
    caveat: 'Andelen svinger med BNP og sier ingenting om hvor gode tjenestene er eller om forskjeller mellom kommuner.',
  },
  trend_demokrati_og_deltakelse: {
    definition: 'Andelen av de stemmeberettigede som stemte.',
    caveat: 'Tallet sier ikke hvorfor folk stemte eller lot være.',
  },
  trend_trygghet_og_beredskap: {
    definition: 'Lovbrudd som er anmeldt til politiet i løpet av året.',
    caveat: 'Endringer kan skyldes anmeldelser og politiets prioriteringer, ikke bare antall lovbrudd.',
  },
  trend_energi_og_kraft: {
    definition: 'All elektrisk kraft produsert i Norge i løpet av året.',
    caveat: 'Produksjonen varierer mye med nedbør og vind. Den er ikke det samme som forbruket.',
  },
  trend_olje_og_gass: {
    definition: 'Produksjonen av naturgass målt som energiinnhold.',
    caveat: 'Olje og andre væsker fra sokkelen er ikke med i tallet.',
  },
  trend_natur_og_arealbruk: {
    definition: 'Areal på land som er vernet etter naturvernlovgivningen.',
    caveat: 'Tallet inkluderer Svalbard, og sier ikke noe om naturen utenfor verneområdene.',
  },
  trend_ressursbruk_og_avfall: {
    definition: 'Avfall som ble levert til behandling i Norge, etter SSBs avfallsregnskap.',
    caveat: 'Forurensede masser er ikke med. Mengden sier ikke hvor mye som gjenvinnes.',
  },
  gdp_current: {
    definition: 'Verdien av alt som produseres i Norge i løpet av året, i løpende priser.',
    caveat: 'Brukes til å regne andeler av BNP.',
  },
  mainland_growth: {
    definition: 'Volumendring i BNP utenom olje- og gassutvinning og utenriks sjøfart.',
    caveat: 'De siste årene kan bli revidert.',
  },
  employment_rate: {
    definition: 'Sysselsatte i prosent av befolkningen 20–64 år, fra arbeidskraftundersøkelsen.',
    caveat: 'Sier ikke om folk jobber heltid eller deltid. Målemåten ble endret i 2006 og 2021.',
  },
  housing_price_real: {
    definition: 'SSBs prisindeks for brukte boliger delt på konsumprisindeksen. 100 tilsvarer 2015.',
    caveat: 'Viser om boliger er blitt dyrere enn andre varer, ikke om de er dyrere i forhold til inntekt. Forskjellene mellom byer og distrikter er store.',
  },
  median_income_real: {
    definition: 'Den midterste husholdningens inntekt etter skatt, regnet om til 2025-kroner med konsumprisindeksen.',
    caveat: 'Husholdningene er blitt ulike i størrelse, og renteutgifter er ikke trukket fra. 2024 er siste år.',
  },
  land_boligkostnader: {
    definition: 'Andelen av befolkningen i husholdninger som bruker over 40 % av disponibel inntekt på å bo.',
    caveat: 'Tallet bygger på en utvalgsundersøkelse, og avdrag på lån regnes ikke med.',
  },
  land_trangboddhet: {
    definition: 'Andelen av befolkningen som har for få rom etter EUs definisjon.',
    caveat: 'Normen er lik for alle land, men boliger og husholdninger er ulike.',
  },
  land_sysselsetting: {
    definition: 'Sysselsatte i prosent av befolkningen 20–64 år, fra arbeidskraftundersøkelsene.',
    caveat: 'Sier ikke om folk jobber heltid eller deltid.',
  },
  land_unge_utenfor: {
    definition: 'Andelen 15–29 år som verken er i arbeid, utdanning eller opplæring (NEET).',
    caveat: 'Aldersgruppen er bred, og små forskjeller kan være utvalgsusikkerhet.',
  },
  land_ulikhet: {
    definition: 'Gini-koeffisienten for disponibel inntekt per forbruksenhet. 0 er full likhet, 100 er størst mulig ulikhet.',
    caveat: 'Tallet gjelder inntekt, ikke formue.',
  },
  land_vekst: {
    definition: 'Volumendring i samlet BNP fra året før.',
    caveat: 'Gjelder hele økonomien. For Norge svinger tallet med olje- og gassproduksjonen.',
  },
  land_produktivitet: {
    definition: 'Endring i verdiskaping per utført arbeidstime fra året før, i faste priser.',
    caveat: 'Gjelder hele økonomien, og svinger mye fra år til år.',
  },
  land_konsum: {
    definition: 'Det husholdningene faktisk forbruker, også tjenester betalt av det offentlige, justert for prisnivå.',
    caveat: 'Egner seg til å sammenligne land samme år, ikke til å måle vekst over tid.',
  },
}

export type Comparability = 'same' | 'close' | 'different'

export const COMPARABILITY_LABEL: Record<Comparability, string> = {
  same: 'Samme mål som i Norge-grafen',
  close: 'Nesten samme mål som i Norge-grafen',
  different: 'Et annet mål enn i Norge-grafen',
}

/** How each comparison relates to the Norwegian chart on the same page (DEC-028). */
export const COMPARABILITY: Record<string, { level: Comparability; note: string }> = {
  land_arbeid_og_privatokonomi: { level: 'same', note: 'Samme aldersgruppe og samme undersøkelse.' },
  land_bolig: { level: 'close', note: 'Her telles personer, i Norge-grafen husholdninger.' },
  land_utdanning: { level: 'close', note: 'Her er aldersgruppen 25–64 år, og kort og lang utdanning er slått sammen.' },
  land_helse_og_omsorg: { level: 'close', note: 'Her er kvinner og menn slått sammen.' },
  land_kultur_og_fritid: { level: 'different', note: 'Norge-grafen viser kinobesøk, denne viser sysselsatte i kultur.' },
  land_bedrifter_og_naringer: { level: 'close', note: 'Begge viser konkurser, men her som indeks, ikke antall.' },
  land_handel_med_utlandet: { level: 'same', note: 'Eksport i prosent av BNP i begge.' },
  land_teknologi_og_innovasjon: { level: 'same', note: 'Forskning og utvikling i prosent av BNP i begge.' },
  land_transport_og_infrastruktur: { level: 'close', note: 'Her som andel av personbilene, i Norge-grafen som antall.' },
  land_skatter_og_avgifter: { level: 'same', note: 'Merverdiavgift i prosent av BNP i begge.' },
  land_velferdsordninger: { level: 'same', note: 'Sosial beskyttelse i prosent av BNP i begge.' },
  land_kommuner_og_tjenester: { level: 'same', note: 'Lokalforvaltningens utgifter i prosent av BNP i begge.' },
  land_offentlig_okonomi: { level: 'same', note: 'Helsens andel av offentlige utgifter i begge.' },
  land_trygghet_og_beredskap: { level: 'different', note: 'Norge-grafen viser alle anmeldte lovbrudd, denne bare forsettlige drap.' },
  land_energi_og_kraft: { level: 'different', note: 'Norge-grafen viser strømproduksjon, denne fornybar andel av forbruket.' },
  land_olje_og_gass: { level: 'same', note: 'Produksjon av naturgass i GWh i begge.' },
  land_natur_og_arealbruk: { level: 'close', note: 'Her som andel av landarealet, i Norge-grafen i km².' },
  land_klima_og_utslipp: { level: 'close', note: 'Her per innbygger, i Norge-grafen samlede utslipp.' },
  land_ressursbruk_og_avfall: { level: 'different', note: 'Norge-grafen viser alt avfall, denne husholdningsavfall og lignende.' },
  land_sysselsetting: { level: 'same', note: 'Samme aldersgruppe og samme undersøkelse.' },
  land_vekst: { level: 'close', note: 'Her er olje og gass med, Norge-grafen viser Fastlands-Norge.' },
  land_prisvekst: { level: 'close', note: 'Her brukes EUs harmoniserte indeks, ikke den norske KPI-en.' },
}
