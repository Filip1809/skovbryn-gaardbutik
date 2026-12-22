# Skovbryn Gårdbutik — Nordisk gårdbutik & direkte kødsalg (Portefølje-case)

En realistisk, dansk portefølje-case for den fiktive familiedrevne økologiske gårdbutik **Skovbryn Gårdbutik** ved Skanderborg (drevet af Søren & Line Møller).

Bygget fra bunden med **ren HTML, CSS og vanilla JavaScript** — helt uden frameworks, npm eller build-step — klar til direkte hosting på **GitHub Pages**.

---

## Hvorfor ingen webshop eller kortbetaling?
Små danske gårdbutikker med direkte salg af kødkasser (1/8 og 1/4 Angus) ønsker sjældent en tung webshop med kortbetaling. Prisen afhænger af den **færdige, pakkede kød-vægt (udbenet)** efter 18 dages krogmodning, og betalingen foregår i praksis via **MobilePay ved afhentning** eller i det selvbetjente stalddørssalg.

Derfor er brugerrejsen designet omkring branchens virkelighed:
- **1-klik forudbestilling & slagteliste** uden forudbetaling (erstatter rodede Facebook-tråde og SMS'er).
- **Slagtekalender & levende kapacitetsindikator** (viser hvor mange kasser der er tilbage på næste hold).
- **"Hvad er der i kassen?"** — interaktiv udskæringsoversigt for 1/8 vs. 1/4 Angus samt fryseplads i fryseskuffer.
- **Selvbetjent stalddørssalg** med faste priser (inkl. enkeltudskæringer på frost som smagsprøve), åbningstider og rutevejledning.

---

## Interaktiv demo: Ejer-panel & live indbakke (`localStorage`)
Klik på den flydende **"Prøv ejer-panelet"**-knap nederst til højre på en hvilken som helst side for at teste, hvordan en landmand selv kan styre siden på 10 sekunder uden teknisk hjælp:
1. **Redigér live på tværs af alle 4 sider:** Skift næste slagtedato, slagtestatus (opdaterer kapacitetsbaren automatisk), åbningstider samt priser og status (*Kan bestilles / Få tilbage / Udsolgt*) på alle 3 kødkasser.
2. **Test hele kunde → ejer-flowet:** Reservér en kødkasse eller skriv dig på slagtelisten under `Kødkasser`, og åbn derefter fanen **Indbakke** i ejer-panelet — din egen henvendelse lander direkte i indbakken, hvor den kan markeres som *Bekræftet* eller slettes.
3. **Nulstil med ét klik:** Gendanner alle standarddata og demo-henvendelser øjeblikkeligt.

---

## Arkitektur (4 sider · 0 frameworks)
```text
skovbryn-gaardbutik/
├── index.html          # Redaktionel forside, hero, slagtehold & teasere
├── koedkasser.html     # Slagtekalender, kasser, udskæringer, FAQ & bookingformular
├── gaardbutik.html     # Selvbetjent stalddørssalg, fuld prisliste & Find vej
├── om-gaarden.html     # Søren & Line, §3-naturpleje, Ø-mærke & krogmodning
├── styles.css          # Nordisk designsystem (linen, sand, mosgrøn, okker, Fraunces)
├── app.js              # Tværgående state, URL-pre-fill, FAQ, Smiley-modal & ejer-panel
└── images/             # 5 web-optimerede nordiske gård- og produktfotos
```

---

## Kør lokalt eller udgiv på GitHub Pages
- **Lokalt:** Åbn `index.html` direkte i browseren, eller start en lokal server i mappen (f.eks. VS Code Live Server).
- **GitHub Pages:** Push `main`-branchen til et GitHub-repository og slå **Settings → Pages → Deploy from branch (`main` / root)** til. Ingen build-konfiguration er nødvendig.
