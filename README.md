# Skovbryn Gårdbutik (Portefølje-case)

En realistisk, dansk demonstrationsside for den fiktive familiedrevne økologiske gårdbutik **Skovbryn Gårdbutik** ved Skanderborg (drevet af Søren og Line Møller).

🔗 **Live demo:** [filip1809.github.io/skovbryn-gaardbutik](https://filip1809.github.io/skovbryn-gaardbutik/)

[![Skovbryn Gårdbutik forhåndsvisning](./images/og-preview.jpg)](https://filip1809.github.io/skovbryn-gaardbutik/)

Bygget fra bunden med ren HTML, CSS og vanilla JavaScript uden frameworks, npm eller build-step, klar til direkte hosting på **GitHub Pages**.

## Hvorfor ingen webshop eller kortbetaling?
Små danske gårdbutikker med direkte salg af kødkasser (1/8 og 1/4 Angus) ønsker sjældent en tung webshop med kortbetaling. Prisen afhænger af den færdige, pakkede vægt (udbenet kød) efter 18 dages krogmodning, og betalingen foregår i praksis via MobilePay ved afhentning eller i det selvbetjente stalddørssalg.

Derfor er brugerrejsen bygget omkring branchens virkelighed:
- 1-klik forudbestilling og slagteliste uden forudbetaling.
- Slagtekalender og kapacitetsoversigt over ledige kasser på næste hold.
- Interaktiv oversigt over indholdet i 1/8 og 1/4 Angus samt fryseplads i fryseskuffer.
- Selvbetjent stalddørssalg med opdaterbare priser, varernes oprindelse, åbningstider og rutevejledning.
- Konkret beskrivelse af dyrevelfærd, §3-naturpleje og krogmodning på `om-gaarden.html`.

## Interaktiv demo: Ejer-panel med 3 faner
Klik på **"Prøv ejer-panelet"** nederst til højre (eller i footeren) på en hvilken som helst side for at teste, hvordan en landmand selv kan opdatere siden uden teknisk hjælp:
1. **Indstillinger:** Ret næste slagtedato, slagtestatus, afhentningsvindue, åbningstider samt pris og status på de tre kødkasser. Ændringerne gemmes lokalt i din browser og slår igennem på alle fire sider.
2. **Stalddørssalg:** Tilføj nye sæsonvarer (f.eks. nye kartofler eller honning), redigér eksisterende varer, skift mellem *På lager* og *Udsolgt i dag*, eller slet varer. Prislisten på både `gaardbutik.html` (inkl. fold-ud *Om varen*) og teasersektionen på `index.html` opdateres med det samme.
3. **Indbakke:** Send en reservation eller slagteliste-tilmelding under `Kødkasser`, og se den lande øverst i indbakken, hvor den kan markeres som *Bekræftet* eller slettes.

## Filstruktur (4 sider, 0 frameworks)
```text
skovbryn-gaardbutik/
├── index.html          # Forside med hero, slagtehold, kødkasser og teasere
├── koedkasser.html     # Slagtekalender, kasser, udskæringer, FAQ og bookingformular
├── gaardbutik.html     # Selvbetjent stalddørssalg, oprindelse og Find vej
├── om-gaarden.html     # Søren og Line, §3-naturpleje, dyrevelfærd og krogmodning
├── styles.css          # Nordisk designsystem (linen, sand, mosgrøn, okker, Fraunces)
├── app.js              # Tværgående state, stalddørssalg-editor, indbakke, FAQ og modals
└── images/             # 5 web-optimerede nordiske gård- og produktfotos
```

## Kør lokalt eller udgiv på GitHub Pages
- **Lokalt:** Åbn `index.html` i browseren, eller start en lokal server i projektmappen.
- **GitHub Pages:** Push `main`-branchen til et GitHub-repository og slå **Settings -> Pages -> Deploy from branch (`main` / root)** til.
- **Tjekliste efter udgivelse:** Udskift de relative `og:image`-stier (`images/hero.jpg` osv.) i de fire HTML-filer med fulde `https://`-URL'er til dit GitHub Pages-domæne, så LinkedIn og andre sociale medier altid henter forhåndsvisningsbilledet korrekt.
