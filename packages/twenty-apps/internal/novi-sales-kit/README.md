# Novi Sales Kit

Standardausstattung für den Vertrieb in Novi CRM, als Twenty-App. Ändert keine Kernpakete und bleibt deshalb bei Twenty-Updates unberührt.

## Inhalt

- Objekt **Lead** mit Name, Vorname, Nachname, Firmenname, E-Mail, Telefon, Quelle, Status, Zuständig, Opportunity
- Ansichten "Alle Leads" (Tabelle) und "Nach Status" (Kanban), Eintrag in der Navigation
- Workflow **Lead umwandeln**: Knopf am ausgewählten Lead. Legt Firma, Person und Opportunity an, verknüpft sie und setzt den Lead auf "Umgewandelt"

- Feld **Nachfassen nötig** an der Opportunity und Ansicht "Nachfassen nötig"
- Workflow **Liegengebliebene Deals markieren**: täglich 05:00 UTC. Offene Opportunities ohne Änderung seit 14 Tagen bekommen die Markierung und eine verknüpfte Aufgabe "Nachfassen: …" für den Zuständigen
- Workflow **Nachfass-Markierung bei Stufenwechsel entfernen**
- Aufgaben-Ansichten "Heute fällig" und "Überfällig"

- Abo-Felder an der Opportunity: **Wiederkehrender Betrag**, **Abrechnungsintervall** (monatlich, vierteljährlich, jährlich), **Vertragslaufzeit (Monate)**, dazu die Ansicht "Wiederkehrender Umsatz" (alle Opportunities mit gesetztem Intervall)
- Zweite Pipeline: Feld **Kundenstufe** (Einführung, Aktiv, Verlängerung fällig, Ausbau, Gekündigt) und Kanban-Ansicht "Bestandskunden-Pipeline" für gewonnene Opportunities
- Seite **Posteingang** in der Navigation: die neuesten E-Mail-Threads aus den verbundenen Postfächern mit Kontakt, Betreff, Vorschau und verknüpften Deals. Filter Alle, Antwort offen (letzte Nachricht kam von außen) und Ohne Deal, dazu Suche. Rechts der Verlauf des gewählten Threads mit den Aktionen Antworten (öffnet Twentys Schreibfenster mit Empfänger, Betreff und Vorlagen), Person öffnen, Lead anlegen bei unbekanntem Absender, Neuer Deal aus E-Mail und Mit Deal verknüpfen (offene Deals der Person oder ihrer Firma)
- Prognose-Zeitleiste im Dashboard Vertrieb: offene und gewonnene Deals in Spalten nach Abschlussmonat, sechs Monate ab dem laufenden, vor- und zurückblättern. Je Monat offener Betrag, gewichteter Betrag und gewonnener Betrag. Die Pfeile an einer Karte verschieben das Abschlussdatum um einen Monat, ein Klick auf den Namen öffnet den Deal. Offene Deals mit Abschlussdatum vor dem laufenden Monat stehen in der Spalte Überfällig, offene ohne Datum in einer eigenen Spalte
- Mehrere Pipelines: Objekt **Pipeline** (Name, Phasen als Liste mit Komma) mit Eintrag in der Navigation. Beim Speichern legt die App die Phasen am Deal an ("Phase (Pipeline)") und eine Kanban-Ansicht mit dem Namen der Pipeline, die nur deren Spalten und offene Deals zeigt, mit Summe je Phase. Alle anderen Kanban-Ansichten nach Phase blenden die fremden Spalten aus. Das Feld **Pipeline** am Deal folgt der Phase; wer es von Hand ändert, schiebt den Deal in die erste Phase der gewählten Pipeline. Die Deal-Übersicht zeigt die Phasen der jeweiligen Pipeline
- Dashboard **Vertrieb** in der Navigation: offener Pipeline-Wert, gewonnener Umsatz, offene Leads, Nachfassen nötig, Opportunities nach Stufe und nach Zuständigem, Leads nach Status und nach Quelle

- Objekt **Produkt** (Name, Artikelnummer, Listenpreis, Beschreibung, Aktiv) mit Eintrag in der Navigation
- Objekt **Position**: Produkt, Menge, Einzelpreis, Rabatt in Prozent und Summe an einer Opportunity. Einzelpreis und Name kommen vom Produkt, wenn sie leer bleiben. Die Summe je Position und die **Positionssumme** an der Opportunity werden automatisch gerechnet. Das Feld Betrag der Opportunity bleibt von Hand gepflegt
- Prognose: Felder **Wahrscheinlichkeit (%)** und **Gewichteter Betrag** an der Opportunity, Ansicht "Prognose", im Dashboard "Prognose nach Abschlussmonat" und "Gewichteter Pipeline-Wert". Die Wahrscheinlichkeit wird bei Stufenwechsel vorbelegt (Neu 10, Screening 25, Meeting 50, Angebot 75, Kunde 100) und lässt sich überschreiben
- Nächtlicher Nachtrag 04:30 UTC: Opportunities ohne Wahrscheinlichkeit bekommen den Wert ihrer Stufe (200 je Lauf)

- Objekt **E-Mail-Vorlage** (Name, Betreff, Text) mit Eintrag in der Navigation. Das Schreibfenster für Einzelmails bietet die Vorlagen in der Zeile "Vorlage" an. Platzhalter im Betreff und Text: `{{firstName}}`, `{{lastName}}`, `{{companyName}}`, `{{opportunityName}}`. Die Auswahl im Schreibfenster ist Teil von Novi CRM, nicht der App: auf einem unveränderten Twenty gibt es nur das Objekt

## Installieren

Voraussetzungen: laufende Instanz ab Twenty 2.74, laufender Worker, API-Schlüssel eines Admins. Die CLI liegt im Repo unter `packages/twenty-cli` (`npx nx build twenty-cli`).

```bash
yarn install
export TWENTY_API_URL=https://<instanz>
export TWENTY_API_KEY=<schlüssel>
node ../../../twenty-cli/dist/cli.cjs app apply --create --yes
```

Spätere Änderungen: derselbe Befehl ohne `--create`.

Positionen und Prognose rechnen über Logic Functions. Die sind in Produktion ab Werk abgeschaltet. Die Instanz braucht `LOGIC_FUNCTION_TYPE=LOCAL` (oder `LAMBDA`) und registrierte Cron-Jobs (`cron:register:all`), sonst bleiben Summe, Positionssumme, Wahrscheinlichkeit und gewichteter Betrag leer. `LOCAL` führt den Code der App im Server-Container aus, deshalb nur eigene Apps installieren.

- Objekt **Vertriebsziel** (Name, Startdatum, Enddatum, Zielbetrag, Zuständig) mit Eintrag in der Navigation. **Erreichter Betrag** und **Fortschritt (%)** werden automatisch gerechnet: Summe der gewonnenen Opportunities mit Abschlussdatum im Zeitraum. Mit Zuständigem zählen nur dessen Opportunities, ohne zählt das ganze Team. Neuberechnung bei Änderungen an Ziel oder Opportunity und nachts 04:45 UTC
- Dashboard-Widget **Vertriebstrichter**: je Stufe Anzahl und Wert der Opportunities, die die Stufe erreicht haben, dazu die Quote zur Vorstufe
- Dashboard-Widget **Vertriebsziele**: laufende Ziele mit Fortschrittsbalken

- **Sequenzen**: Objekt **Sequenz** mit **Sequenz-Schritten** (Reihenfolge, Wartezeit in Tagen, Betreff, Text mit `{{firstName}}`, `{{lastName}}`, `{{companyName}}`). Eine **Sequenz-Teilnahme** verbindet Person, Sequenz und Absender. Alle 15 Minuten prüft eine Funktion die aktiven Teilnahmen: hat die Person seit der Aufnahme geantwortet, endet die Teilnahme mit Status "Beantwortet". Sonst wird der fällige Schritt als **Sequenz-E-Mail** übergeben, die der Workflow **Sequenz-E-Mail senden** über das erste Postfach des Absenders verschickt. Status: Aktiv, Abgeschlossen, Beantwortet, Pausiert, Fehlgeschlagen

- **Terminplaner**: Objekt **Buchungsseite** je Mitarbeiter (Linkname, Dauer, erste und letzte Stunde, Mindestvorlauf, buchbare Tage im Voraus, Zeitzone, Einleitung). Öffentlicher Link ohne Anmeldung: `<Server>/s/book?page=<Linkname>`. Die Seite zeigt freie Zeiten von Montag bis Freitag und lässt Zeiten weg, in denen der Mitarbeiter schon eine Buchung oder einen Kalendertermin hat. Eine Buchung legt eine **Buchung** an, sucht die Person über die E-Mail-Adresse oder legt sie neu an und erstellt dem Mitarbeiter eine Aufgabe zum Terminbeginn. Ist an der Seite eine **Kalenderkonto-ID** gesetzt, trägt der Workflow **Buchung in den Kalender eintragen** den Termin in den Kalender ein und lädt den Gast ein. Die Seite ist deutsch, bei englischer Browsersprache englisch
- **Gewonnen und Verloren**: Feld **Deal-Status** (Offen, Gewonnen, Verloren) und Feld **Verlustgrund** an der Opportunity. Zwei Befehle am Deal und in der Listenauswahl: **Als gewonnen markieren** setzt Status und Phase auf Gewonnen, **Als verloren markieren** setzt den Status auf Verloren und lässt die Phase stehen. Phase und Status gleichen sich ab: wer einen Deal in die Phase Gewonnen zieht, setzt den Status mit, und umgekehrt. Ansichten **Offene Deals** (Kanban ohne gewonnene und verlorene Deals) und **Verlorene Deals**. Prognose, Dashboard und die Nachfass-Markierung lassen verlorene Deals weg
- **Deutsche Phasen**: Die Funktion `setup-deals` benennt die Phasen um (Neu, Qualifizierung, Termin, Angebot, Gewonnen). Die Werte bleiben englisch (`NEW` bis `CUSTOMER`), damit Filter und Workflows weiter greifen. Sie läuft bei der Installation als Paket und jede Nacht, und setzt dabei auch den Status alter Deals in der Phase Gewonnen. Dieselbe Funktion benennt für die deutsche Oberfläche das Objekt Opportunity in **Deal / Deals** um, samt der gleichnamigen Verknüpfungsfelder an Unternehmen und Person. Das läuft über Twentys Übersetzungs-Overrides, der Name im Datenmodell und in der API bleibt `opportunity`
- **Deal-Übersicht**: Widget auf der Startseite jedes Deals, unter den Feldern. Phasenleiste zum Anklicken, Tage in der aktuellen Phase, Knöpfe **Gewonnen** und **Verloren** (Verloren fragt den Verlustgrund ab), **Wieder öffnen** für geschlossene Deals, Hinweis auf die nächste Aktivität (orange ohne Aktivität, rot bei überfälliger) und ein Kurzformular, das eine Aufgabe mit Fälligkeit am Deal anlegt. Dazu zwei automatisch gepflegte Felder: **In Phase seit** und **Nächste Aktivität** (früheste Fälligkeit einer offenen Aufgabe am Deal). Die Ansicht **Offene Deals** zeigt die nächste Aktivität auf der Karte, die Ansicht **Ohne nächste Aktivität** listet offene Deals ohne geplante Aufgabe
- **Aktivitätstypen**: Feld **Aktivitätstyp** an der Aufgabe (Aufgabe, Anruf, Meeting, E-Mail, Frist, Mittagessen), Vorgabe Aufgabe. Das Kurzformular in der Deal-Übersicht fragt den Typ ab und zeigt ihn bei der nächsten Aktivität. Aufgaben-Ansichten **Nach Aktivitätstyp** (Kanban der offenen Aufgaben) und **Diese Woche fällig**, die Ansichten Heute fällig und Überfällig zeigen den Typ als Spalte
- **Priorität und Ergebnis**: Felder **Priorität** (Hoch, Mittel, Niedrig, Vorgabe Mittel) und **Ergebnis** (Erreicht, Nicht erreicht, Rückruf vereinbart, Termin vereinbart, Kein Interesse) an der Aufgabe. Das Kurzformular in der Deal-Übersicht fragt die Priorität ab. Die Ansichten Heute fällig, Diese Woche fällig und Überfällig zeigen beide Felder als Spalte, das Board Nach Aktivitätstyp die Priorität auf der Karte und die Anzahl Aufgaben je Spalte. Ansicht **Kalender**: offene Aufgaben nach Fälligkeit, Wochenansicht
- **Aktivitätsstatus**: Feld an der Opportunity mit farbigem Kennzeichen: **Keine Aktivität** (orange), **Überfällig** (rot), **Geplant** (grün). Es steht auf jeder Karte der Ansicht Offene Deals und folgt den Aufgaben am Deal. Gewonnene und verlorene Deals haben keinen Status. Die Funktion `refresh-activity-status` setzt alle 15 Minuten Deals auf Überfällig, deren geplante Aktivität abgelaufen ist

## Bekannte Grenzen

- Die Umwandlung legt immer eine neue Firma und eine neue Person an, ohne Dublettenprüfung.
- Ein bereits umgewandelter Lead kann erneut umgewandelt werden.
- Auswahlwerte und Workflow-Namen sind fest deutsch. Feld- und Objektnamen sind über `locales/` übersetzt (Englisch, Deutsch).
- "Offen" heißt beim Markieren: Deal-Status Offen und Stufe nicht `CUSTOMER`.
- Die Frist von 14 Tagen steht fest im Workflow (`STALE_AFTER_DAYS`). Pro Lauf werden höchstens 200 Opportunities geprüft.
- Die Markierung verschwindet nur bei Stufenwechsel oder von Hand, nicht bei anderen Änderungen.
- Die Kundenstufe wird nicht automatisch gesetzt. Gewonnene Opportunities stehen zuerst in der Spalte ohne Wert und werden von Hand einsortiert.
- Der wiederkehrende Betrag wird nicht auf Monats- oder Jahreswerte umgerechnet. Es gibt deshalb keine MRR-Kennzahl im Dashboard.
- Die Summen im Dashboard addieren Beträge ohne Währungsumrechnung.
- Die Positionssumme addiert ohne Währungsumrechnung und trägt die Währung der ersten Position. Höchstens 200 Positionen je Opportunity.
- Die Vorbelegung der Wahrscheinlichkeit kennt nur die fünf Standardstufen (`src/utils/stage-probability.ts`). Bei eigenen Stufen bleibt der Wert leer, bis ihn jemand einträgt.
- Ein Stufenwechsel überschreibt eine von Hand gesetzte Wahrscheinlichkeit.
- Die berechneten Felder sind nicht schreibgeschützt. Wer sie von Hand ändert, sieht den Wert bis zur nächsten Neuberechnung.
- E-Mail-Vorlagen sind reiner Text ohne Formatierung und ohne Anhänge. Eine Vorlage ersetzt Betreff und Text im Schreibfenster vollständig. Platzhalter ohne Wert fallen weg. Beim Schreiben aus einer Firma heraus gibt es keinen Vor- und Nachnamen.
- Der Trichter kennt nur die fünf Standardstufen. Twenty führt keine Stufenhistorie: eine Opportunity zählt für alle Stufen bis zu ihrer aktuellen. Verlorene Deals ohne eigene Stufe bleiben in ihrer letzten Stufe stehen. Gelesen werden höchstens 2000 Opportunities, Beträge in fremder Währung zählen beim Wert nicht mit.
- Ein Vertriebsziel zählt nur Opportunities in der Währung des Zielbetrags und nur den Deal-Status Gewonnen. Höchstens 100 Ziele werden neu berechnet, das Widget zeigt bis zu 6 laufende.
- Sequenzen brauchen ein verbundenes Postfach des Absenders mit laufender Synchronisierung: ohne Postfach schlägt der Versand-Workflow fehl, ohne Synchronisierung wird keine Antwort erkannt. Als Antwort zählt jede eingehende E-Mail der Person seit der Aufnahme, auch zu einem anderen Thema. Die Funktion muss die Nachrichten lesen dürfen; mit echtem Postfach ist das noch nicht geprüft.
- Eine Teilnahme wird von Hand angelegt, eine Sammelaufnahme aus einer Liste gibt es nicht. Wartezeiten zählen in Kalendertagen ohne Rücksicht auf Wochenenden. Schlägt der Versand im Workflow fehl, zählt der Schritt trotzdem als gesendet; der Fehler steht im Workflow-Lauf. Je Lauf höchstens 200 Teilnahmen, je Sequenz 50 Schritte. Sequenz-E-Mails sind reiner Text ohne Abmeldelink.
- Terminplaner: Der Gast bekommt nur dann eine Einladung, wenn eine Kalenderkonto-ID gesetzt ist und das Konto Kalender-Sync mit Schreibrecht hat. Die ID des verbundenen Kontos muss von Hand eingetragen werden. Ohne sie gibt es keine Bestätigungsmail. Freie Zeiten sind fest Montag bis Freitag in einem Zeitfenster je Tag, ohne Feiertage, ohne Puffer zwischen Terminen, ohne Absage oder Verlegung durch den Gast. Der Linkname wird nicht auf Eindeutigkeit geprüft. Die Seite ist öffentlich. Gegen Missbrauch gibt es ein verstecktes Feld gegen Bots und feste Limits je Buchungsseite (`check-booking-limits.ts`): höchstens 2 kommende Termine je E-Mail-Adresse, 3 Buchungen je Absender in 24 Stunden, 10 Buchungen je Stunde insgesamt. Der Absender ist die letzte Adresse im Header `X-Forwarded-For`, gespeichert wird nur ein gekürzter Hash im Feld **Absenderschlüssel**. Das Limit je Absender setzt genau einen Reverse-Proxy vor dem Server voraus: ohne Proxy fehlt der Header und das Limit entfällt, hinter zwei Stufen (z. B. CDN plus Proxy) teilen sich alle Gäste einen Absender. Es gibt kein Captcha und keine Bestätigung der E-Mail-Adresse. Das Lesen der Kalendertermine durch die App ist mit echtem Kalender noch nicht geprüft.
- Gewonnen und Verloren: Die Befehle in der Kopfzeile und in der Listenauswahl fragen den Verlustgrund nicht ab, nur das Widget Deal-Übersicht. Die Standardansicht "Nach Phase" zeigt verlorene Deals weiter in ihrer letzten Phase, dafür gibt es die Ansicht Offene Deals. Der Trichter zählt verlorene Deals bis zu ihrer letzten Phase mit.
- Deal-Übersicht: Das Widget steht unter den Feldern, weiter oben lässt Twenty App-Widgets nicht zu. Die Phasenleiste kennt die fünf Phasen von Twenty und die Phasen eigener Pipelines, von Hand im Datenmodell angelegte Phasen fehlen darin. "In Phase seit" ist für Deals von vor der Installation der Zeitpunkt der letzten Änderung. Aufgaben ohne Fälligkeit zählen nicht als nächste Aktivität. Kalendertermine zählen nicht mit.
- Priorität und Ergebnis: Das Ergebnis wird beim Erledigen einer Aufgabe nicht abgefragt, es wird von Hand gesetzt. Die Kalenderansicht zeigt nur Aufgaben mit Fälligkeit, Kalendertermine aus verbundenen Konten nicht. Twentys eigenes Board "Nach Status" bei Aufgaben zeigt in der Spaltenzahl eine fremde Kennzahl, bis dort eine Kennzahl gewählt wird.
- Aktivitätsstatus: Das Kennzeichen steht nur in Ansichten, die das Feld zeigen, in der Standardansicht "Nach Phase" muss man es selbst einblenden. Überfällig erscheint bis zu 15 Minuten nach dem Fälligkeitszeitpunkt.
- Aktivitätstypen: Ein Typ ist nur ein Feld an der Aufgabe. Ein Anruf wird nicht gewählt oder protokolliert, ein Meeting legt keinen Kalendertermin an. Twentys eigene Aufgaben-Formulare fragen den Typ nicht ab, dort bleibt es bei Aufgabe, bis man das Feld ändert.
- Deals: Nur die Namen des Objekts und der Felder "Opportunity" und "Opportunities" werden umbenannt. Feldbeschreibungen und einzelne Twenty-Texte wie "Eigene Opportunities" am Mitarbeiter bleiben. Ältere Abschnitte dieser Datei sagen noch Opportunity.
- Posteingang: Gelesen werden die 200 neuesten Nachrichten, ältere Threads fehlen. Es gibt keinen Gelesen-Status, keine Anhänge, kein Archivieren und keine Aktualisierung ohne Neuladen. Angezeigt wird der reine Text. Eine Verknüpfung zum Deal lässt sich hier nicht wieder lösen. Welche Nachrichten jemand sieht, bestimmt die Sichtbarkeit der Postfächer in Twenty; mit einem privaten Postfach und zweitem Nutzer ist das noch nicht geprüft. Antworten braucht ein eigenes verbundenes Postfach. Twentys eigene Funktion "Inbox" ist ein KI-Chat und hat damit nichts zu tun.
- Prognose-Zeitleiste: Karten lassen sich nicht ziehen, nur per Pfeil monatsweise verschieben. Je Spalte erscheinen die acht größten Deals, die Summen zählen alle. Gezählt wird nur die häufigste Währung, ohne Umrechnung; das gilt jetzt auch für den Trichter. Gelesen werden höchstens 2000 Deals, alle Pipelines zusammen, ohne Filter nach Besitzer.
- Mehrere Pipelines: Eine eigene Pipeline hat keine Gewonnen-Phase, dort zählt allein der Deal-Status. Der Phasenschlüssel entsteht aus dem Phasennamen: Umbenennen legt eine neue Phase an, die alte bleibt als Spalte stehen, solange Deals darin liegen, und verschwindet danach beim nächsten Speichern. Im Auswahlfeld Phase stehen die Phasen aller Pipelines. Wahrscheinlichkeiten steigen gleichmäßig von der ersten zur letzten Phase. Trichter und Ansicht "Bestandskunden-Pipeline" kennen nur die Standard-Pipeline; Ziele, Dashboard und Prognose zählen alle Pipelines zusammen. Wer eine Spalte im Board einer Pipeline von Hand ausblendet, sieht sie nach der nächsten Änderung der Pipeline wieder. Speichern zwei Personen gleichzeitig zwei Pipelines, kann eine Einrichtung scheitern; der nächtliche Lauf holt sie nach. Die App-Rolle braucht die Rechte Datenmodell und Ansichten. Das Board gehört nicht zur App und bleibt bei einer Deinstallation stehen.
- Deutsche Phasen: Umbenannt werden nur Phasen, die noch den englischen Namen von Twenty tragen. Nach einem Sync ohne Paket-Installation sind die Phasen bis zum nächtlichen Lauf englisch. Die App-Rolle braucht dafür das Recht Datenmodell.
- Keine E-Mail-Erinnerung für fällige Aufgaben: der E-Mail-Schritt braucht ein verbundenes Postfach der jeweiligen Instanz und lässt sich nicht fertig ausliefern. Ersatz sind die beiden Aufgaben-Ansichten.

## Übersetzungen pflegen

```bash
node ../../../twenty-cli/dist/cli.cjs app translations extract --locale de-DE
```
