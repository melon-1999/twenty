# Novi CRM gegen Pipedrive Growth: Lücken und Vorschläge

Stand: 2026-12-20. Novi CRM auf Twenty 2.75.

## Welcher Pipedrive-Plan ist gemeint

Preise laut pipedrive.com/de/pricing, pro Nutzer und Monat, Jahreszahlung, ohne MwSt.:

| Plan | Preis | Kern |
|---|---|---|
| Lite | 14 € | Pipelines, Kontakte, Kalender, Import, 500+ Integrationen |
| Growth | 39 € | plus E-Mail-Sync mit Tracking, Automationen, E-Mail-Sequenzen, Forecast, Terminplaner |
| Premium | 59 € | plus Lead-Erfassung und -Verteilung, Scoring, Anreicherung, Angebote mit E-Signatur, Pflichtfelder, feine Rechte |
| Ultimate | 79 € | plus Sicherheitsregeln, IP-Beschränkung, Sandbox |

Einen Plan für 49 € zeigt die Seite bei Jahreszahlung nicht. 49 ist laut mehreren Drittquellen der Growth-Preis bei Monatszahlung. Dieses Dokument nimmt deshalb **Growth** als Mindestziel. Premium-Funktionen stehen getrennt, weil einige davon günstig mitzunehmen sind. Vor einer Preisentscheidung den Monatspreis in Euro direkt bei Pipedrive prüfen.

## Wie geprüft wurde

Der Novi-Stand kommt aus dem Code (Standardobjekte, Module, Workflow-Typen, Feature-Flags), nicht aus einem Klicktest jeder Funktion. "Enterprise" heißt: die Funktion steckt in Dateien mit Twentys Enterprise-Lizenz und darf ohne Lizenz von Twenty nicht genutzt werden.

## Vergleich mit Growth (Mindestziel)

| Funktion in Pipedrive Growth | Novi CRM heute | Lücke |
|---|---|---|
| Deals in Kanban-Pipeline | Vorhanden. Opportunities mit Stufen und Betrag, Ansichten Tabelle, Kanban, Kalender, Liste | keine |
| Mehrere Pipelines | Vorhanden im Sales Kit. Objekt Pipeline mit eigenen Phasen und eigenem Kanban-Board je Pipeline | keine Gewonnen-Phase je Pipeline (Status entscheidet), Trichter nur für die Standard-Pipeline |
| Leads getrennt von Deals, Umwandlung | Fehlt | Lead-Objekt und "in Deal umwandeln" |
| Kontakte, Firmen, eigene Felder und Objekte | Vorhanden, stärker als Pipedrive (eigene Objekte frei definierbar) | keine |
| Aktivitäten: Aufgaben, Notizen, Anrufe, Termine | Vorhanden | keine |
| Erinnerungen bei Fälligkeit | Fehlt. Push-Benachrichtigungen existieren, sind aber nicht an Aufgaben gekoppelt | Erinnerung per Push und E-Mail |
| E-Mail-Sync (Gmail, Outlook, IMAP) | Vorhanden | keine |
| Sales-Posteingang | Vorhanden im Sales Kit. Seite Posteingang mit Threads, Filtern, Antworten, Deal-Verknüpfung, Deal oder Lead aus E-Mail | kein Gelesen-Status, keine Anhänge, nur die 200 neuesten Nachrichten |
| E-Mail aus dem Datensatz senden | Vorhanden | keine |
| E-Mail-Vorlagen für Einzelmails | Fehlt | gespeicherte Vorlagen mit Platzhaltern |
| Massen-E-Mail mit Öffnungs- und Klick-Tracking | Vorhanden (Kampagnen, Abmeldung, Sperrliste). Tracking-Inhalte und E-Mail-Gruppen teils Enterprise | Tracking selbst bauen |
| Automationen | Vorhanden, stärker als Pipedrive: Auslöser Datensatz, Zeitplan, Webhook, manuell. Schritte Bedingung, Schleife, Verzögerung, HTTP, Code, E-Mail, KI | keine |
| E-Mail-Sequenzen | Teilweise. Baubar aus Verzögerung plus E-Mail-Schritt, aber ohne eigene Oberfläche, ohne "Stopp bei Antwort" | Sequenz-Vorlage mit Antwort-Erkennung |
| Kalender-Sync | Vorhanden seit dem Update auf 2.75. Lesen und Termin anlegen: Google, Microsoft, CalDAV | keine |
| Terminplaner mit öffentlichem Buchungslink | Vorhanden im Sales Kit | Feiertage, Puffer, Absage durch den Gast |
| Berichte und Dashboards | Teilweise. Kennzahl, Kreis, Balken, Linie | Trichter, Ziele |
| Umsatzprognose (Forecast) | Vorhanden im Sales Kit. Wahrscheinlichkeit, gewichteter Betrag, Ansicht Prognose und Zeitleiste nach Abschlussmonat im Dashboard | Karten nicht ziehbar, nur monatsweise per Pfeil; kein Filter nach Besitzer |
| Hinweis auf liegengebliebene Deals | Fehlt | Markierung nach X Tagen ohne Aktivität |
| Wiederkehrender Umsatz | Fehlt | Felder und Bericht für Abos |
| Produkte am Deal | Fehlt im Standard. Auf `feat/product-catalog` liegt ein eigenes Produkt-Objekt (Stand Twenty 2.37) | portieren, Positionen am Deal |
| Dubletten finden und zusammenführen | Vorhanden | keine |
| Import und Export (CSV, Excel) | Vorhanden | keine |
| Mobile App | Teilweise. Installierbare Web-App mit Push, keine native App | native App oder PWA polieren |
| API, Webhooks, Integrationen | Vorhanden: REST, GraphQL, Webhooks, MCP, Zapier, App-Marktplatz. Weniger fertige Integrationen als Pipedrive | Auswahl der wichtigsten Apps kuratieren |
| KI | Vorhanden: Chat, Agenten, KI-Schritte in Workflows, Gesprächszusammenfassungen | keine |

## Premium-Funktionen (59 €), getrennt

| Funktion | Novi CRM heute |
|---|---|
| Webformulare zur Lead-Erfassung | Fehlt. Externe Formulare können den Webhook-Auslöser ansprechen |
| Automatische Lead-Verteilung | Baubar als Workflow |
| Lead- und Deal-Scoring | Fehlt. Baubar mit KI-Klassifizierung im Workflow |
| Firmendaten-Anreicherung | Vorhanden über People Data Labs (eigener API-Schlüssel nötig) |
| Angebote, Verträge, E-Signatur | Fehlt. Eine Beispiel-App erzeugt PDFs, wird aber nicht ausgeliefert |
| Pflichtfelder je Stufe | Vorhanden als Validierungsregeln, aber Enterprise |
| Rechte für Gruppen und einzelne Nutzer | Rollen und Objekt-/Feldrechte frei. Sichtbarkeit je Datensatz ist Enterprise |
| Gemeinsame Postfächer | nicht geprüft |

## Lizenz: entschieden

Entscheidung vom 2026-12-20: keine Enterprise-Lizenz von Twenty. Was gebraucht wird, baut Novi selbst.

Bei Twenty liegen hinter der Enterprise-Lizenz: Tracking-Inhalte im E-Mail-Versand, Validierungsregeln (Pflichtfelder), Sichtbarkeit je Datensatz, SSO, Audit-Log. Ohne Abrechnung ist im Selbstbetrieb nur "eigene Rollen" frei.

Regeln für den Eigenbau:

- Dateien mit `/* @license Enterprise */` nicht ändern, nicht kopieren, nicht als Vorlage abschreiben. Keine Lizenzprüfung umgehen oder abschalten.
- Eigene Funktionen unabhängig entwerfen, in eigenen Modulen oder als App, mit eigenen Namen.
- Wo möglich mit freien Bausteinen lösen (Workflows, eigene Objekte, Rollen), statt Kernfunktionen nachzubauen.

Was das für die betroffenen Funktionen heißt:

| Funktion | Eigener Weg | Aufwand |
|---|---|---|
| Pflichtfelder je Stufe | Workflow bei Stufenwechsel prüft Felder und setzt zurück oder erzeugt Aufgabe. Später eigene Prüfregel im Formular | klein, später mittel |
| Öffnungs- und Klick-Tracking | Eigener Zählpixel und Weiterleitungs-Link in eigenem Modul, DSGVO-Einwilligung beachten | mittel |
| Sichtbarkeit je Datensatz | Zunächst Objekt- und Feldrechte über eigene Rollen. Echte Sichtbarkeit je Datensatz ist ein großer Eingriff | groß, zurückstellen |
| SSO, Audit-Log | Kein Growth-Bestandteil, zurückstellen | - |

## Vorschläge, nach Nutzen und Aufwand

Aufwand ist eine grobe Schätzung: klein = Tage, mittel = 1 bis 3 Wochen, groß = über einen Monat.

### Stufe 1: ohne neue Kernfunktion erreichbar

Alles hier lässt sich mit vorhandenen Bausteinen liefern (eigene Objekte, Felder, Ansichten, Workflows, Dashboards), am besten als vorinstallierte Standardausstattung jeder Novi-Instanz.

| Vorschlag | Aufwand |
|---|---|
| Lead-Objekt mit eigener Ansicht plus Workflow "in Deal umwandeln" | klein |
| Zweite Pipeline als Vorlage (z. B. Bestandskunden) | klein |
| Workflow "Deal liegt seit X Tagen": Markierung und Aufgabe für den Besitzer | klein |
| Workflow "Aufgabe fällig": E-Mail-Erinnerung | klein |
| Fertige Sequenz-Workflows (3 bis 5 Mails mit Wartezeit) als Vorlagen | klein |
| Standard-Dashboard Vertrieb: offene Deals je Stufe, Abschlussquote, Umsatz je Monat | klein |
| Abo-Felder am Deal (Betrag je Monat, Laufzeit) plus Bericht | klein |
| Workflow-Vorlage Lead-Verteilung (reihum) | klein |

### Stufe 2: echte Lücken zu Growth

| Vorschlag | Aufwand | Anmerkung |
|---|---|---|
| Produktkatalog mit Positionen am Deal | mittel | `feat/product-catalog` als Ausgangspunkt, auf 2.75 portieren |
| E-Mail-Vorlagen für Einzelmails | mittel | Vorlagen-Objekt, Platzhalter, Auswahl im Schreibfenster |
| Erinnerungen per Push an Aufgaben koppeln | klein bis mittel | Push-Infrastruktur ist da |
| Sequenzen mit "Stopp bei Antwort" | mittel | erledigt im Sales Kit: Sequenz, Schritte, Teilnahme, Versand per Workflow über das Postfach des Absenders. Mit echtem Postfach noch nicht getestet |
| Prognose-Ansicht | mittel | Wahrscheinlichkeit je Stufe, Summe je Monat |
| Trichter-Diagramm und Ziele im Dashboard | mittel | erledigt im Sales Kit: Objekt Vertriebsziel, zwei Dashboard-Widgets als App-Komponenten, kein Eingriff in den Kern |
| Terminplaner mit Buchungslink | groß | erledigt im Sales Kit: öffentliche Buchungsseite je Mitarbeiter, freie Zeiten aus Buchungen und Kalender, Kalendereintrag per Workflow. Limits je E-Mail-Adresse, Absender und Seite gegen Missbrauch. Mit echtem Kalender noch nicht getestet |
| Gewonnen/Verloren mit Verlustgrund, deutsche Phasen | klein | erledigt im Sales Kit: Feld Deal-Status, Befehle am Deal, Ansicht Offene Deals, Phasen per Setup-Funktion deutsch. Ergebnis des Abgleichs mit Pipedrive im Browser |
| Deal-Seite mit Phasenleiste und nächster Aktivität | mittel | erledigt im Sales Kit: Widget Deal-Übersicht, Felder In Phase seit und Nächste Aktivität, Ansicht Ohne nächste Aktivität. Aktivitätstypen als Feld an der Aufgabe mit Ansichten. Farbiger Aktivitätsstatus auf der Karte |
| Termine in Microsoft-Kalender anlegen | entfällt | kommt mit Twenty 2.75 (`microsoft-calendar-create-event.service.ts`), mit echtem Microsoft-Konto noch nicht getestet |

### Stufe 3: Premium-Niveau und darüber

| Vorschlag | Aufwand | Anmerkung |
|---|---|---|
| Öffentliche Webformulare | mittel | Formular-Schritt existiert im Workflow, es fehlt die öffentliche Seite |
| Angebote als PDF aus Vorlage | mittel | Beispiel-App `document-generator` als Grundlage |
| E-Signatur | groß | besser Anbieter anbinden (z. B. DocuSign, Skribble) |
| Scoring | klein | KI-Klassifizierung als Workflow-Vorlage |
| Native Mobile-App | groß | erst PWA ausreizen |
| Telefonie mit Wählfunktion, SMS | groß | Anbieter anbinden (Allo-App für Anrufprotokoll gibt es schon) |

## Empfehlung

1. Lizenz ist entschieden: Eigenbau, siehe oben.
2. Stufe 1 komplett als "Novi-Standardausstattung" bauen. Das schließt die sichtbarsten Lücken in wenigen Wochen ohne Eingriff in den Twenty-Kern, bleibt also updatefest.
3. Aus Stufe 2 zuerst Produktkatalog, E-Mail-Vorlagen, Erinnerungen und Prognose. Damit ist Growth im Vertriebsalltag erreicht.
4. Terminplaner und E-Signatur über Anbindung lösen statt selbst bauen.

Wo Novi CRM schon vorn liegt und das im Vertrieb zählt: frei definierbare Objekte, stärkere Automationen (Code, HTTP, KI-Schritte), KI-Assistent mit MCP, eigene Instanz je Kunde statt geteilter Cloud.

## Quellen

- https://www.pipedrive.com/de/pricing
- https://techpresso.co/blog/pipedrive-pricing
- https://officeatlas.org/software/pipedrive-pricing/
- https://realcostlabs.com/pipedrive-pricing/
