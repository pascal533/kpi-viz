# KPI Goal Tracker — Looker Studio Community Visualization

Een custom visualisatie die een statistiek toont ten opzichte van een doelstelling, met kleurcodering en voortgangsindicator.

---

## Bestanden

| Bestand | Doel |
|---|---|
| `manifest.json` | Metadata van de visualisatie |
| `config.json` | Datavelden en stijlopties in Looker Studio |
| `index.js` | Visualisatiecode (dscc API) |
| `index.css` | Opmaak |
| `preview.html` | Lokale testpagina (geen Looker Studio nodig) |

---

## Lokaal testen

Open `preview.html` in een browser (of via een lokale server zoals `npx serve .`). Pas de waarden aan in het formulier en klik op **Bijwerken**.

---

## Deployen naar Looker Studio

### Stap 1 — Upload bestanden naar Google Cloud Storage

1. Ga naar [console.cloud.google.com](https://console.cloud.google.com)
2. Maak een bucket aan (bijv. `mijn-looker-viz`) met **publieke leesrechten**
3. Upload alle bestanden: `manifest.json`, `config.json`, `index.js`, `index.css`
4. Zet de bucket-instellingen op **Uniform bucket-level access: Allgemeen leesbaar**

### Stap 2 — Voeg toe in Looker Studio

1. Open een rapport in [Looker Studio](https://lookerstudio.google.com)
2. Klik op **Invoegen → Community-visualisatie**
3. Klik op **Meer opties → Eigen visualisatie maken**
4. Voer de URL in van jouw `manifest.json`, bijv.:
   `https://storage.googleapis.com/mijn-looker-viz/manifest.json`
5. Klik op **Opslaan en toevoegen**

### Stap 3 — Datavelden koppelen

In het zijpaneel koppel je:
- **Statistiek (actuele waarde)** → je meetwaarde (bijv. omzet, conversieratio)
- **Doelstelling** → een berekend veld of constante (bijv. `100000`)
- **Label / Naam KPI** *(optioneel)* → een dimensie voor de naam

### Stap 4 — Stijl instellen

Via het **Stijl**-tabblad kun je instellen:
- Naam, eenheid, prefix (bijv. `€`)
- Drempelwaarden voor groen/oranje/rood
- Kleuren per status
- Achtergrondkleur

---

## Stijlopties

| Optie | Standaard | Beschrijving |
|---|---|---|
| Naam statistiek | "Statistiek" | Label boven de waarde |
| Label doelstelling | "Doel" | Tekst vóór de doelwaarde |
| Eenheid | leeg | Achter de waarde, bijv. `stuks` |
| Prefix | leeg | Vóór de waarde, bijv. `€` |
| Decimalen | 0 | Aantal decimalen |
| Goed vanaf | 100% | % van doel voor groene status |
| Waarschuwing vanaf | 85% | % van doel voor oranje status |
| Kleur: gehaald | #1D9E75 | Groen |
| Kleur: bijna | #BA7517 | Oranje |
| Kleur: niet gehaald | #E24B4A | Rood |
| Achtergrondkleur | #FFFFFF | Wit |

---

## Technische details

- Gebouwd met de [dscc (Data Studio Community Components)](https://developers.google.com/looker-studio/visualization/library) bibliotheek
- Geen externe afhankelijkheden
- Animaties via CSS transitions
- Responsive: past zich aan de grootte van het component aan
