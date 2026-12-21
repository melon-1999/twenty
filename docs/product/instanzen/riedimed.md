# Riedimed: Prüfstand

Instanz `https://riedimed.novicode.de`, Novi CRM 0.3.1 (Image `sha-ec5da5c`), Stand 21.12.2026.

## Getestet und funktioniert

| Bereich | Wie geprüft |
| --- | --- |
| Instanz läuft | Healthcheck 200, gültiges TLS-Zertifikat |
| Deutsch als Standard | `DEFAULT_LOCALE=de-DE`; Login-Seite in einem frischen Browser auf Deutsch |
| Postfach service@ (Strato, IMAP/SMTP) | Verbunden, Sync aktiv, 58 Mails importiert, neue Mails kommen an |
| Workflow „Firma zu neuer Person anlegen“ | 13 Läufe ohne Fehler; Firmenadresse legt Firma an, Freemail (z. B. t-online.de) nicht |
| Workflow „Schnell-Lead anlegen“ | Testlauf über das Befehlsmenü: Firma, Person, Position und Firmenzuordnung korrekt |
| Workflow „Lead umwandeln“ | Test-Lead umgewandelt: Firma, Person und Deal angelegt, Lead auf „Umgewandelt“ |
| Workflow „Nachfass-Markierung bei Stufenwechsel entfernen“ | Phase eines Test-Deals geändert, Markierung entfernt |
| Workflow „Aufgaben-Erinnerung senden“ | Test-Mail von service@ an service@ verschickt und im Postfach angekommen |
| Lead-Scoring (Sales Kit) | Neuer Test-Lead bekam Score und Einstufung |
| Tracking-Pixel | Antwortet mit 200 und GIF, auch bei unbekannter ID |
| Anfrageart Liegen/Service | Feld am Deal, Ansichten „Liegen“ und „Service“ filtern richtig |

Alle Testdatensätze liegen im Papierkorb.

## Noch nicht getestet

| Bereich | Grund |
| --- | --- |
| Workflow „Sequenz-E-Mail senden“ | Nicht einzeln ausgelöst; nutzt denselben Versandschritt wie die Aufgaben-Erinnerung |
| Workflow „Buchung in den Kalender eintragen“ | Kein Kalender verbunden (CalDAV beim Postfach leer gelassen) |
| Buchungsseiten | Hängen am Kalender, siehe oben |
| System-Mails (Einladung, Passwort zurücksetzen) | `EMAIL_DRIVER=LOGGER`; dafür fehlt noch ein SMTP-Postfach, z. B. crm@riedimedvertrieb.de |
| Webformulare, Sequenzen, Vertriebsziele, Produkte/Positionen | Eingerichtet, aber nicht mit echten Daten durchgespielt |

## Von Hand angepasst (nicht über ein Update)

- Twenty-Beispiel-Workflows auf Deutsch umbenannt, inklusive Schritten und Formularfeldern.
- Freemail-Liste im Workflow „Firma zu neuer Person anlegen“ um deutsche Anbieter ergänzt.
- Twenty-Demodaten (Firmen, Personen, Deals) und automatisch angelegte Spam-Kontakte gelöscht.
- Demo-Dashboard „My First Dashboard“ (mit Börsen-Iframe einer fremden Seite) in den Papierkorb gelegt.
- Beim Anlegen des Arbeitsbereichs erzeugte Ansichten mit festen englischen Namen eingedeutscht: „Alle Unternehmen“, „Alle Personen“, „Alle Aufgaben“, „Alle Notizen“, „Alle Dashboards“ sowie die Posteingang-Ansichten (Offen, Antwort nötig, Erwähnungen, Mir zugewiesen, Nicht zugewiesen, Zurückgestellt, Erledigt).
- Aufgabenstatus auf „Offen“, „In Arbeit“, „Erledigt“ umbenannt (Auswahlwerte übersetzt Twenty nicht).
- Ersteller der importierten Firmen, Personen, Deals und E-Mail-Vorlagen von „Sales Kit“ (Name des API-Keys) auf Janis Melon gesetzt.
- Sechs E-Mail-Vorlagen angelegt: Liegen-Anfrage bestätigen, Angebot senden, Angebot nachfassen, Reparatur-Rückfragen, Kostenvoranschlag und Termin, Katalog versenden. Eckige Klammern wie „[Lieferzeit]“ füllt man vor dem Senden von Hand.
- 66 Produkte aus dem Shop-Export vom 06.12.2026 importiert (42 Therapieliegen, 5 Hocker, 19 Zubehör), Listenpreis netto in EUR. Neues Auswahlfeld „Kategorie“ am Produkt. Einkaufspreise bewusst nicht übernommen.
- Ausstattung mit Aufpreis als 17 Produkte der Kategorie „Ausstattung“ angelegt: 10 Zubehörteile aus dem Export vom 06.12.2026 und 7 Optionen mit Aufpreis (Fußpedal, Konturform, Mundhöhlenfüllung, Breite 80/85 cm) aus dem Shop-Backup vom 31.08.2026, weil der neuere Export keine Optionen enthält. Farben und übrige Breiten kosten nichts extra und fehlen deshalb.
- Neues Objekt „Ausstattungspreise“ (Liege, Ausstattung, Aufpreis, Inklusive) mit 358 Einträgen: welche Ausstattung es bei welcher Liege gibt, zu welchem Preis und ob sie inklusive ist. Der Listenpreis am Ausstattungs-Produkt ist nur der häufigste Wert.
- Am 21.12.2026 live gegen die Shop-Datenbank (DynamoDB) abgeglichen: Produkte und Ausstattungspreise stimmen.
- Kategorie „Service“ mit Produkt „Lieferung pauschal“ (200 € netto) angelegt.
- Positionen an den Angeboten A26-1101 und A26-1102 aus den Angebots-PDFs übernommen, jeweils Liege, Ausstattung und Lieferung. Deal-Betrag A26-1102 von 1.725 € auf 1.925 € netto korrigiert, weil die Transportkosten fehlten.
- Positionen haben die Felder „Polsterfarbe“ (12 Farben, Wert `COLOR_<Code>`), „Rahmenfarbe“ (14 RAL-Farben, Wert z. B. `RAL9016`) und „Liegenbreite (cm)“, wie im Shop. An beiden Angeboten befüllt.
- LinkedIn-Feld bei Personen und Unternehmen deaktiviert.
- Ersteller und Zeitleiste der importierten Datensätze auf Janis Melon gesetzt.

## Offen

- Website-Anfragen automatisch ins CRM und Spam-Schutz für die Formulare: Auftrag in [riedimed-shop-anbindung-prompt.md](riedimed-shop-anbindung-prompt.md).
- Service-Artikel (Wartung, Anfahrt, Arbeitsstunde, Ersatzteile): Preise fehlen.
- System-Mails: SMTP-Postfach, z. B. crm@riedimedvertrieb.de.
- Kalender verbinden für Buchungsseiten.
