# hemsida

Oskars portfoliosida med små verktyg som gör vardagen smidigare. Projekten går att prova direkt i webbläsaren.

## Filer

```
index.html                  sidans innehåll (HTML)
css/style.css               all design (CSS)
js/tema.js                  väljer ljust eller mörkt läge innan sidan ritas
js/app.js                   projektlistan, projektvyn, menyn, övergångar, ljust/mörkt läge
js/adressboken-demo.js      den klickbara demon av Adressboken (påhittad data)
Tidigare versioner/         sparade steg på vägen, varje version i en enda fil
Designskiss/                första skissen, i Claudes designverktygs format
```

Öppna `index.html` i webbläsaren, det behövs ingen server. Typsnitten (DM Sans och Titan One) hämtas från Google Fonts.

Själva Adressboken-appen (HTA) finns i repot [eggoprog](https://github.com/oggebre/eggoprog).

## Lägga till ett projekt

Sök efter `const PROJECTS` i `js/app.js`. Varje projekt är ett block med id, titel, kategori, år, beskrivning, funktioner, betyg och taggar. `live: true` ger grön prick ("går att prova live"), utan den blir pricken röd.

## Data

All data i demona är påhittad: adresser, verksamheter, dator- och skrivarnummer. Adresserna visas dessutom suddiga.
