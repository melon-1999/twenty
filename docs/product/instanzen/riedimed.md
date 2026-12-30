# Riedimed: Prüfstand

Instanz `https://riedimed.novicode.de`, Novi CRM 0.3.1 (Image `sha-59bd2be`), Stand 30.12.2026.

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
| Website-Anfragen (Shop) | Live-Test am 21. und 22.12.2026: Kataloganfrage legt einen Lead an; Produktanfrage legt Firma, Person, Deal, Positionen und Notiz an, Summe stimmt |
| Angebot als PDF (Sales Kit) | Testangebot am 22.12.2026 gedruckt: Kopf, Fuß, Logo, Breite, Rahmen- und Polsterfarbe richtig, Summen gleich dem Angebot A26-1102 (1.925,00 / 365,75 / 2.290,75 €). Test im Papierkorb. Ganzer Weg am selben Tag durchgespielt: Website-Anfrage, Deal, Formular „Angebot erstellen“, Versand mit Vorlage „Angebot senden“ und PDF im Anhang an service@. Den Eingang im Postfach zeigt das CRM nicht, weil Absender und Empfänger gleich sind |
| Geräteakte (Sales Kit) | Testgerät am 22.12.2026: Name aus Produkt und Seriennummer, nächste Prüfung zwölf Monate nach Kauf, Oberfläche deutsch. Test im Papierkorb |
| Ablauf nach dem Verkauf (Sales Kit) | Zwei Testdeals am 22.12.2026 gewonnen: Der Deal der Standard-Pipeline bekam vier Aufgaben mit richtiger Fälligkeit, der Service-Deal keine. Tests im Papierkorb |
| Twenty-Update vom 22.12.2026 | Image `sha-93a6943` eingespielt, Backup vorher (`/root/backups/riedimed`), alle Upgrade-Befehle abgeschlossen, Datenbestand vorher und nachher gleich. Rückweg: altes Image `sha-ec5da5c` samt Backup einspielen |
| Twenty-Update vom 25.12.2026 | Image `sha-c53c61f` (2.76.0) eingespielt. Upgrade vorher im Container an einer Wegwerf-Kopie der Datenbank geprobt, zwei übersprungene Schritte mit `run-instance-commands` nachgeholt. Datenbestand gleich, Postfächer rufen ab, Oberfläche mit der Rolle Vertrieb geöffnet. Rückweg: Image `sha-93a6943` samt Backup `20261225T094820Z` einspielen |
| Sales Kit und Server vom 25.12.2026 | Image `sha-2836d95` und Sales Kit aus `2836d9530cd` eingespielt (63 neu, 81 geändert, 1 entfernt: Die Pflichtfeld-Prüfung läuft jetzt in `on-opportunity-deal-status-changed`). Vorher lokal ausgerollt und durchgespielt: Lead umwandeln, Pflichtfelder, Positionen, Angebot als PDF, Gewinn, Sequenz-Mail mit Erfolg und Fehlschlag, zwei gleichzeitige Buchungen. Live geprüft: Datenbestand gleich, Postfächer rufen ab, Deals und Posteingang mit der Rolle Vertrieb geöffnet, keine Fehler in den Logs. Rückweg: Image `sha-c53c61f` samt Backup `20261225T150450Z` einspielen |
| Sales Kit und Server vom 30.12.2026 | Image `sha-59bd2be` und Sales Kit aus `59bd2be0206` eingespielt. Live mit der Rolle Vertrieb durchgespielt: Seite „Heute“, Ordner „Einrichtung“ und „Erweitert“, Liege konfigurieren (Riedi Premium 3 mit 80 cm und Fußpedal: 2.620,00 / 497,80 / 3.117,80 €), Angebot A26-1103 als PDF, „Angebot senden“ öffnet das Schreibfenster mit Text und PDF, Deal wechselt in die Phase „Angebot“ und bekommt eine Nachfass-Aufgabe. Entwurf verworfen, keine Mail verschickt. Tests im Papierkorb, die nächste Angebotsnummer ist 1104. Rückweg: Image `sha-2836d95` samt Backup `20261230T192444Z` einspielen, dieses Backup enthält schon das neue Sales Kit; Stand davor: `20261230T034501Z` |
| IP-Limit für öffentliche Seiten | Am 25.12.2026 gemessen: von 150 Anfragen auf einmal kamen 30 durch, 120 bekamen `429`, auch bei anderer Schreibweise des Pfads. Das übrige CRM blieb erreichbar |
| Rolle „Vertrieb“ | Am 22.12.2026 im Konto `vertrieb@` angesehen: Service-Mails mit Text lesbar, Produkte ohne Anlegen, Befehlsmenü der Pipelines ohne Export und endgültiges Löschen, keine Rechtefehler beim Öffnen von Deals, Pipelines und Posteingang. Danach den Ablauf durchgespielt: Firma, Person, Deal, Phasenwechsel, Position und Angebot als PDF (200,00 / 38,00 / 238,00 €), Angebot in den Papierkorb gelegt. Dabei gefunden und behoben: Ohne Schreibrecht auf die Angebotsvorlage bekam das Angebot weder Nummer noch PDF, die App zählt die Nummer jetzt mit eigenen Rechten hoch. Nächste Nummer danach auf 1103 zurückgesetzt. Tests im Papierkorb |
| Tägliches Backup | Läuft seit dem 23.12.2026 automatisch, Prüfsummen in Ordnung. Datenbank-Dump am 25.12.2026 in eine Wegwerf-Datenbank eingespielt, ohne Fehler. Vollständige Rücksicherung mit Dateien nicht geprobt |

Alle Testdatensätze liegen im Papierkorb.

## Betrieb

- Backup: `/etc/cron.d/riedimed-backup` startet täglich um 03:45 UTC `/docker/riedimed/backup.sh` (Datenbank, Dateien, `.env`). Ablage `/root/backups/riedimed`, 14 Tage, Log `/var/log/riedimed-backup.log`. Die Sicherungen liegen auf demselben Server.
- Öffentliche Seiten (`/s/*`: Formulare, Buchung, Tracking, Abmeldung): Traefik lässt je IP 60 Anfragen pro Minute zu, kurzzeitig 30 auf einmal, darüber kommt `429`. Bei IPv6 zählt das `/64`-Netz. Eingestellt über die Labels `riedimed-public` in `/docker/riedimed/docker-compose.yml`. Login, Oberfläche und `/rest` sind nicht begrenzt.
- Website-Anfragen: Der Shop schreibt über den API-Key „Website“ mit der gleichnamigen Rolle (Datensätze lesen und ändern, kein Löschen, keine Einstellungen). Der Key steht in Amplify als `NOVI_CRM_API_KEY`.
- Benutzer: `service@` (Admin) und seit 22.12.2026 `vertrieb@` mit der eigenen Rolle „Vertrieb“. Die Rolle bearbeitet alle Kundendaten, Angebote, E-Mail-Vorlagen und Vertriebsziele und legt sie in den Papierkorb. Nur lesen: Produkte, Ausstattungspreise, Angebotsvorlagen, Pipelines, Phasen-Regeln, Aktivitäts-Regeln, Automations-Vorlagen, Sequenzen samt Schritten und Teilnahmen, Kampagnen und Verteiler, Dashboards, Webformulare, Buchungsseiten, Lead-Verteilung, Formelfelder, Sequenz- und Erinnerungs-E-Mails. Gesperrt: endgültiges Löschen, CSV-Import und -Export, gemeinsame Ansichten, KI, Einstellungen des Arbeitsbereichs.
- Sequenz-Teilnahmen sind für „Vertrieb“ gesperrt, weil man dort jedes Mitglied als Absender wählen kann und die Mail dann aus dessen Postfach geht.
- Beide Postfächer (`service@`, `vertrieb@`, Strato) sind auf Sichtbarkeit „Alles“ gestellt: Betreff, Text und Anlagen sind für alle Benutzer lesbar, nicht änder- oder löschbar.

## Noch nicht getestet

| Bereich | Grund |
| --- | --- |
| Workflow „Sequenz-E-Mail senden“ | Nicht einzeln ausgelöst; nutzt denselben Versandschritt wie die Aufgaben-Erinnerung |
| Workflow „Buchung in den Kalender eintragen“ | Kein Kalender verbunden (CalDAV beim Postfach leer gelassen) |
| Buchungsseiten | Hängen am Kalender, siehe oben |
| System-Mails (Einladung, Passwort zurücksetzen) | `EMAIL_DRIVER=LOGGER`; dafür fehlt noch ein SMTP-Postfach, z. B. crm@riedimedvertrieb.de |
| Erinnerung an Prüftermine | Aufgaben nur lokal geprüft, dort per Skript gestartet; der tägliche Lauf (05:30 UTC) ist noch nicht beobachtet |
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
- Neues Objekt „Ausstattungspreise“ (Liege, Ausstattung, Aufpreis, Inklusive) mit 358 Einträgen: welche Ausstattung es bei welcher Liege gibt, zu welchem Preis und ob sie inklusive ist. Der Listenpreis am Ausstattungs-Produkt ist nur der häufigste Wert. Seit dem 30.12.2026 gehört das Objekt zum Sales Kit, die Felder heißen `baseProduct`, `optionProduct` und `surcharge` (vorher `bed`, `equipment`, `price`). Alle 358 Einträge gegen das Backup vom selben Tag verglichen: gleich. Der Shop liest das Objekt nicht.
- Am 21.12.2026 live gegen die Shop-Datenbank (DynamoDB) abgeglichen: Produkte und Ausstattungspreise stimmen.
- Kategorie „Service“ mit Produkt „Lieferung pauschal“ (200 € netto) angelegt.
- Positionen an den Angeboten A26-1101 und A26-1102 aus den Angebots-PDFs übernommen, jeweils Liege, Ausstattung und Lieferung. Deal-Betrag A26-1102 von 1.725 € auf 1.925 € netto korrigiert, weil die Transportkosten fehlten.
- Positionen haben die Felder „Polsterfarbe“ (12 Farben, Wert `COLOR_<Code>`), „Rahmenfarbe“ (14 RAL-Farben, Wert z. B. `RAL9016`) und „Liegenbreite (cm)“, wie im Shop. An beiden Angeboten befüllt.
- Pipeline „Service“ am 22.12.2026 angelegt: Anfrage, Rückfrage, Kostenvoranschlag, Termin, Reparatur, Abgerechnet. Die frühere Ansicht „Service“ ist jetzt ihr Board. Die sechs Service- und Ersatzteil-Deals sind zugeordnet. Abgeschlossen wird über den Deal-Status, eine Gewonnen-Phase hat die Pipeline nicht.
- Angebotsvorlage „Riedimed Standard“ am 22.12.2026 angelegt: Logo, Fußzeile und Texte wie im Angebot A26-1102, 19 % MwSt., 30 Tage gültig, nächste Nummer A26-1103.
- LinkedIn-Feld bei Personen und Unternehmen deaktiviert.
- Ersteller und Zeitleiste der importierten Datensätze auf Janis Melon gesetzt.

## Offen

### Noch nicht eingerichtet

| Was | Was fehlt | Wer |
| --- | --- | --- |
| System-Mails (Einladung, Passwort zurücksetzen) | SMTP-Postfach, z. B. crm@riedimedvertrieb.de | Janis |
| Kollegen einladen | Erst System-Mails. Bisher gibt es einen Benutzer | Janis |
| Kalender und Buchungsseiten | CalDAV-Adresse aus dem STRATO-Webmail; ob der Tarif CalDAV enthält, ist offen | Janis |
| Service-Artikel | Preise für Wartung, Anfahrt, Arbeitsstunde, Ersatzteile | Janis |
| Angebotstexte | Feld „Angebotstext“ ist bei allen Produkten leer, im PDF steht bis dahin nur der Produktname | offen |
| KI (Chat, Agenten) | API-Key eines Anbieters, Auftragsverarbeitungsvertrag, Ergänzung der Datenschutzerklärung | Janis |
| Lead-Verteilung | Erst mit mehreren Benutzern sinnvoll | später |
| Backup außerhalb des Servers | Zweiter Speicherort | offen |
| Nächste Aktivität an den offenen Deals | Keiner der 9 offenen Deals hat eine geplante Aufgabe (Stand 22.12.2026) | Janis |

### Sinnvolle Erweiterungen

Begründung im [Pipedrive-Vergleich](../pipedrive-vergleich.md), Abschnitt „Fünfter Abgleich“.

1. Geräteakte je Kunde mit nächstem Prüftermin und Erinnerung: ausgerollt am 22.12.2026. Offen: Prüfintervall mit Riedimed klären (voreingestellt sind 12 Monate) und Bestandsgeräte erfassen.
2. Aufgaben nach dem Verkauf (Bestellung, Liefertermin, Gerät erfassen, Nachfrage): ausgerollt und eingeschaltet am 22.12.2026. Offen: Fristen (1, 7, 30 und 45 Tage nach Gewinn) an die übliche Lieferzeit anpassen.
3. Rechnungsprogramm anbinden; welches genutzt wird, ist offen.

### Noch zu testen

Webformulare, Sequenzen, Vertriebsziele, Deal gewonnen/verloren, Pflichtfelder je Phase, Formelfelder, Benachrichtigungen, Rücksicherung eines Backups.
