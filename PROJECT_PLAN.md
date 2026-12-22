# Skovbryn Gårdbutik, Projektplan

En realistisk dansk demonstrationsside for **Skovbryn Gårdbutik** (Skanderborg, drevet af Søren og Line Møller), en familiedrevet økologisk gårdbutik med direkte salg af 100 % græsfodret Angus. Bygget med ren HTML, CSS og vanilla JavaScript uden frameworks eller build-step, klar til GitHub Pages.

## Forretningsmodel
- Ingen tung webshop eller online kortbetaling på kødkasser, da prisen afregnes efter den færdige, udbenede vægt i poser efter 18 dages krogmodning.
- Kunder reserverer kødkasser eller skriver sig på slagtelisten og betaler med MobilePay ved afhentning.
- Selvbetjent stalddørssalg åbent alle dage kl. 07–18 med frostvarer, friske æg, lokal honning og sæsongrønt.

## Gennemførte faser

### Fase 1: Visuelt design, struktur og dansk indhold
- Initialiseret Git-repository på `main`, `.gitignore` og projektplan.
- Genereret og web-optimeret 5 lokale nordiske gård- og produktfotos i `images/` med CSS/JS-fallbacks.
- Bygget et lyst, roligt nordisk designsystem i `styles.css` med Fraunces og Plus Jakarta Sans.

### Fase 2: Interaktivitet i `app.js`
- 1-klik reservation af kødkasser med forudvalg og smooth scroll til `#reserver` (samt URL-parametre fra forsiden).
- Dobbeltfane til forudbestilling og slagteliste med validering og tydelig dansk bekræftelse uden sidegenindlæsning.
- Tilgængelig FAQ-accordion, udskæringsoversigt (1/8 vs. 1/4 Angus), Smiley-modal og mobil-drawer.
- Ejer-panel (Demo) gemt lokalt i browseren (`localStorage`) med 3 faner: Indstillinger, Stalddørssalg og Indbakke.

### Fase 3: 4-siders arkitektur, oprindelse, sprogrensning og klargøring
- Opdelt i 4 fokuserede sider: `index.html`, `koedkasser.html`, `gaardbutik.html` og `om-gaarden.html`.
- Tilføjet redigering af sæsonvarer i Stalddørssalg (tilføj, redigér, skift lagerstatus og slet) synkroniseret mellem `gaardbutik.html` og `index.html`.
- Tilføjet afsnittet "Hvor kommer varerne fra?" på `gaardbutik.html` og uddybet dyrevelfærd på `om-gaarden.html`.
- Gennemført sprogrensning, mobil- og tilgængelighedstjek samt Open Graph-metadata.

## Git-konvention (Conventional Commits)
- `chore:` opsætning, dokumentation og vedligeholdelse
- `assets:` lokale billeder og mediefiler
- `feat:` nye sider og funktioner
- `fix:` fejlrettelser i flow og UI
- `perf:` billedoptimering og hastighedsforbedringer
- `refactor:` sprogrensning og kodeoprydning
