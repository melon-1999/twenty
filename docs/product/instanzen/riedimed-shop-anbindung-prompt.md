# Prompt: Riedimed-Shop an das CRM anbinden

Diesen Text als Auftrag in einen neuen Chat im Projekt `~/Documents/riedimed_shop` geben.

---

Ziel: Jede echte Anfrage von der Website riedimedvertrieb.de soll zusätzlich zur bisherigen E-Mail automatisch im CRM landen (Novi CRM, eine Twenty-Instanz unter https://riedimed.novicode.de). Außerdem soll Spam gar nicht erst ankommen.

## Ausgangslage

- Formulare im Shop: Produktanfrage (Tabelle `RiedimedInquiry` mit `RiedimedInquiryItem` und `RiedimedInquiryItemOption`) und Kontakt-/Katalog-Anfrage (`RiedimedContactRequest`, Feld `art` = `kontakt` oder `katalog`). Heute geht nur eine Mail an service@riedimedvertrieb.de.
- Von 76 Kontakt-/Katalog-Anfragen waren 66 Spam (Zufallsnamen und Zufallstext, fast alle über das Katalogformular, gehäuft am 11. bis 14.09.2026).
- Im CRM sind Produkte, Ausstattung und Preise je Liege bereits 1:1 aus der Shop-Datenbank übernommen (Stand 21.12.2026).

## Aufgabe 1: Spam abwehren

Serverseitig, bevor gespeichert, gemailt oder ans CRM geschickt wird:
- Honeypot-Feld (unsichtbar, muss leer bleiben).
- Mindestzeit zwischen Laden und Absenden (z. B. 3 Sekunden), signiert prüfen, nicht nur im Client.
- Plausibilität: Name und Ort nicht als zufällige Groß-/Kleinbuchstabenfolge, Nachricht nicht ein einzelnes Zufallswort, PLZ fünfstellig bei Land DE.
- Abgelehnte Anfragen still verwerfen (Erfolg anzeigen), aber zählen/loggen.

## Aufgabe 2: Anfragen ans CRM schicken

Serverseitig nach dem erfolgreichen Speichern, nie aus dem Browser. Ein Fehler beim CRM darf die Anfrage des Kunden nicht scheitern lassen: Mail und Speichern laufen wie bisher, der CRM-Aufruf wird geloggt und darf einmal wiederholt werden.

### Zugang

- REST-API: `https://riedimed.novicode.de/rest/<objekte>`, Header `Authorization: Bearer <API-Key>`.
- Den API-Key legt der Inhaber im CRM unter Einstellungen → APIs & Webhooks an (Name z. B. „Website“). Er kommt als Secret in die Umgebung (z. B. `NOVI_CRM_API_KEY`), nie ins Repo und nie in den Client.
- Filter: `GET /rest/products?filter=code[eq]:"1005.013"`, `GET /rest/people?filter=emails.primaryEmail[eq]:"kunde@example.de"`. Anlegen per `POST`, ändern per `PATCH /rest/<objekte>/<id>`.
- Geldbeträge immer als `{ "amountMicros": <Euro × 1.000.000>, "currencyCode": "EUR" }`, netto.

### Kontakt- und Katalog-Anfrage → Lead

`POST /rest/leads` mit:
- `firstName`, `lastName`, `companyName` (Firma plus Zusatz), `email: { primaryEmail }`, `phone: { primaryPhoneNumber, primaryPhoneCallingCode: "+49" }`
- `source: "WEBSITE"`, `status: "NEW"`
- `message`: Art (Kontakt/Katalog), Betreff, Nachricht, Adresse, Formularsprache

Das CRM vergibt Score, Zuständigkeit und Benachrichtigung selbst.

### Produktanfrage → Firma, Person, Deal mit Positionen

1. Person per E-Mail suchen (`people`, Filter auf `emails.primaryEmail`). Gibt es sie nicht: Firma per Name suchen oder anlegen (`POST /rest/companies` mit `name`), dann Person anlegen (`POST /rest/people` mit `name: { firstName, lastName }`, `emails: { primaryEmail }`, `phones`, `companyId`). Freemail-Adressen (gmail, gmx, web.de, t-online usw.) nie als Firmendomain verwenden.
2. Deal anlegen: `POST /rest/opportunities` mit
   - `name`: z. B. „Riedi Bobath 1e LOW (Anfrage D7ABF0D8)“
   - `stage: "NEW"`, `inquiryType: "BED_PURCHASE"` (Ersatzteil wäre `SPARE_PART`, Reparatur `REPAIR_SERVICE`)
   - `companyId`, `pointOfContactId`
   - `amount`: Summe der Positionen netto
3. Je Liege eine Position: `POST /rest/lineItems` mit
   - `opportunityId`, `productId` (Produkt per `code` suchen), `name`, `quantity`, `unitPrice` (Listenpreis netto)
   - `bedWidth` (Zahl in cm), `frameColor` (Wert wie im Shop: `RAL9016`, `RAL7035`, …), `upholsteryColor` (`COLOR_<Code>`, z. B. `COLOR_4` für mintgrau)
4. Je gewähltem Zubehör oder Aufpreis-Option eine eigene Position mit `productId` des Ausstattungs-Produkts:
   - Zubehör hat im CRM denselben Code wie im Shop (`1901.011` Gesichtsausschnitt mit Abdeckung usw.).
   - Optionen mit Aufpreis heißen im CRM: „Fußpedalsteuerung“, „Liegenbreite 80 cm“, „Liegenbreite 85 cm“, „Ergonomische Konturform“, „Ergonomische Konturform am Fuß“, „Ergonomische Konturform am Kopf“, „Geformte Füllung der Mundhöhle“ (Suche per `name`).
   - Preis: der Aufpreis dieser Liege aus `RiedimedProductAccessory.priceDifference` bzw. `RiedimedProductOption.priceDifference` (sonst `defaultPriceDifference`). Bei „inklusive“ keine Position anlegen.
   - Optionen ohne Aufpreis (Farben, übrige Breiten, Handsteuerung, Basis) nur als Felder an der Liegen-Position, nicht als eigene Position.
5. Die Nachricht des Kunden als Notiz am Deal: `POST /rest/notes` mit `title` und `bodyV2: { markdown }`, dann `POST /rest/noteTargets` mit `noteId` und `opportunityId`.

Das CRM rechnet die Positionssumme selbst nach.

## Aufgabe 3: Prüfen

- Je ein Test für Produktanfrage, Kontakt und Katalog gegen das CRM, mit eindeutig markierten Testdaten. Danach die Testdatensätze im CRM wieder löschen (`DELETE` legt sie in den Papierkorb).
- Spam-Fälle aus der Shop-Tabelle `RiedimedContactRequest` vom 11. bis 14.09.2026 als Testfälle für den Filter nehmen.

## Regeln

- Keine Secrets ins Repo, keine Kundendaten in Logs außer der Anfrage-ID.
- Nichts pushen oder deployen ohne Freigabe.
