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
| Mehrere Pipelines | Vorhanden im Sales Kit. Objekt Pipeline mit eigenen Phasen und eigenem Kanban-Board je Pipeline | keine Gewonnen-Phase je Pipeline (Status entscheidet) |
| Leads getrennt von Deals, Umwandlung | Vorhanden im Sales Kit. Objekt Lead, Workflow Lead umwandeln, öffentliche Webformulare legen Leads an | kein Livechat, Chatbot, Prospektor (bei Pipedrive Zusatzpakete) |
| Kontakte, Firmen, eigene Felder und Objekte | Vorhanden, stärker als Pipedrive (eigene Objekte frei definierbar) | keine |
| Aktivitäten: Aufgaben, Notizen, Anrufe, Termine | Vorhanden. Im Sales Kit Aktivitätstyp, Priorität, Ergebnis, Kalenderansicht der offenen Aufgaben, Anruf protokollieren mit Rückruf und Ergebnisabfrage beim Erledigen in der Deal-Übersicht | Ergebnis wird beim Abhaken in Twentys eigenen Listen nicht abgefragt, keine Wählfunktion |
| Erinnerungen bei Fälligkeit | Vorhanden als Push und im Sales Kit als tägliche E-Mail mit überfälligen und heute fälligen Aufgaben. Aufgaben-Ansichten Heute, Diese Woche, Überfällig | E-Mail-Erinnerung nur über ein gemeinsames Absender-Postfach, Uhrzeit fest |
| E-Mail-Sync (Gmail, Outlook, IMAP) | Vorhanden | keine |
| Sales-Posteingang | Vorhanden im Sales Kit. Seite Posteingang mit Threads, Filtern, Antworten, Deal-Verknüpfung, Deal oder Lead aus E-Mail | Gelesen-Status, Archiv und Labels nur in Novi, ältere Nachrichten erst auf Knopfdruck |
| Kontakt-Zeitleiste (wer wurde wie lange nicht angesprochen) | Vorhanden im Sales Kit. Seite Kontakt-Zeitleiste mit Wochenraster, letztem Kontakt und Sortierung nach längster Zeit ohne Kontakt | höchstens 2000 Einträge je Quelle, kein Filter nach Zuständigem |
| E-Mail aus dem Datensatz senden | Vorhanden | keine |
| E-Mail-Vorlagen für Einzelmails | Vorhanden. Objekt im Sales Kit, Auswahl im Schreibfenster | nur Text, keine Anhänge |
| Massen-E-Mail mit Öffnungs- und Klick-Tracking | Vorhanden (Kampagnen, Abmeldung, Sperrliste). Tracking-Inhalte und E-Mail-Gruppen teils Enterprise | Öffnungs- und Klick-Tracking mit Einwilligung im Sales Kit, aber nur für Sequenz-E-Mails |
| Automationen | Vorhanden, stärker als Pipedrive: Auslöser Datensatz, Zeitplan, Webhook, manuell. Schritte Bedingung, Schleife, Verzögerung, HTTP, Code, E-Mail, KI | keine |
| E-Mail-Sequenzen | Vorhanden im Sales Kit mit Stopp bei Antwort, Sammelaufnahme aus der Personenliste und Abmeldelink | kein List-Unsubscribe-Header, mit echtem Postfach nicht getestet |
| Kalender-Sync | Vorhanden seit dem Update auf 2.75. Lesen und Termin anlegen: Google, Microsoft, CalDAV | keine |
| Terminplaner mit öffentlichem Buchungslink | Vorhanden im Sales Kit mit Puffer, Feiertagen je Bundesland, gesperrten Tagen und Absage durch den Gast | Verlegen durch den Gast, Absage löscht den Kalendertermin nicht |
| Berichte und Dashboards | Vorhanden. Dashboard Vertrieb mit Trichter und Zielen im Sales Kit | kein Bericht aus Textfrage, Diagramme von Twenty nicht filterbar (nur die App-Widgets) |
| Umsatzprognose (Forecast) | Vorhanden im Sales Kit. Wahrscheinlichkeit, gewichteter Betrag, Ansicht Prognose und Zeitleiste nach Abschlussmonat im Dashboard, beide filterbar nach Zuständigem und Pipeline | Karten nicht ziehbar, nur monatsweise per Pfeil |
| Hinweis auf liegengebliebene Deals | Vorhanden im Sales Kit. Markierung nach 14 Tagen oder Tagen je Phase, Aktivitätsstatus auf der Karte | Frist zählt ab letzter Änderung, nicht ab letzter Aktivität |
| Wiederkehrender Umsatz | Vorhanden im Sales Kit als Felder und Ansicht | keine MRR-Kennzahl, keine Umrechnung auf Monat oder Jahr |
| Produkte am Deal | Vorhanden im Sales Kit. Produkt, Positionen, Positionssumme | keine Preisstaffeln, keine Steuer, keine Varianten |
| Dubletten finden und zusammenführen | Vorhanden | keine |
| Import und Export (CSV, Excel) | Vorhanden | keine |
| Mobile App | Teilweise. Installierbare Web-App mit Push, keine native App | native App oder PWA polieren |
| API, Webhooks, Integrationen | Vorhanden: REST, GraphQL, Webhooks, MCP, Zapier, App-Marktplatz. Weniger fertige Integrationen als Pipedrive | Auswahl der wichtigsten Apps kuratieren |
| KI | Vorhanden: Chat, Agenten, KI-Schritte in Workflows, Gesprächszusammenfassungen | keine |

## Was nach dem zweiten Abgleich noch fehlt

Zweiter Abgleich am 2026-12-20 im Browser, Pipedrive-Konto gegen die lokale Novi-Instanz mit Sales Kit. Geprüft wurden die Bereiche Kontakte, Aktivitäten, Deals, Leads, Einblicke, Sales-Posteingang und die Menüpunkte dahinter. Nicht geprüft: Einstellungen, Rechte, Import-Assistent, Mobil-App, Automations-Editor im Detail.

Growth-Niveau, noch offen:

| Lücke | Aufwand | Anmerkung |
|---|---|---|
| Öffnungs- und Klick-Tracking für E-Mails | mittel | bei Twenty Enterprise, also Eigenbau mit Zählpixel und Weiterleitungs-Link |
| Posteingang: Anhänge, mehr als 1000 Nachrichten | mittel | Gelesen-Status erledigt im dritten Abgleich |
| Native Mobil-App | groß | Novi hat eine installierbare Web-App |

Premium und Zusatzpakete, offen:

| Lücke | Aufwand |
|---|---|
| Dokumente: Angebot als PDF, E-Signatur | mittel bis groß |
| Livechat, Chatbot, Prospektor, Webbesucher | groß, bei Pipedrive Zusatzpakete |
| Projekte nach dem Abschluss | mittel, bei Pipedrive Zusatzpaket |
| Telefonie mit Wählfunktion | groß |

Noch nicht mit echten Konten getestet und deshalb ein Risiko vor dem ersten Kunden: Sequenz-Versand und Antwort-Erkennung, Kalendereintrag aus dem Terminplaner, Sichtbarkeit privater Postfächer im Posteingang, Buchungs- und Formularlimit hinter einem Reverse-Proxy, Installation des Sales Kit als Paket.

## Dritter Abgleich

Dritter Abgleich am 2026-12-21 im Browser, nur lesend im Pipedrive-Konto, gegen den Code der lokalen Novi-Instanz mit Sales Kit. Neu angesehen: Pulse, Sequenzen, Automations-Vorlagen, Dokumente, Daten wiederherstellen, Deal-Detailseite, Aktivitäten-Kalender, Einblicke, Sales-Posteingang, Datenfelder, Unternehmenseinstellungen.

Bereits abgedeckt: vordefinierte Verlustgründe (Auswahlfeld im Sales Kit), Aktivitäten als Liste und Wochenkalender, Ansicht Verlorene Deals.

Neue Lücken:

| Lücke | Pipedrive | Aufwand | Anmerkung |
|---|---|---|---|
| Nachfassen, wenn der Kontakt nicht antwortet | Pulse und Filter Follow-up-Status im Posteingang: "hat nicht geantwortet seit 0-3, 4-7, 8-30 Tagen" | klein | erledigt im Sales Kit: Filter Keine Antwort vom Kontakt mit denselben Zeiträumen. Kein Feed wie Pulse |
| Sequenzen mit Aufgaben-Schritten und Antwort im selben Thread | Schritte automatische E-Mail, Antwort mit "Re:", manueller Entwurf, Aktivität | mittel | erledigt im Sales Kit: Schritt-Art E-Mail oder Aufgabe mit Aktivitätstyp, Haken Im selben Verlauf antworten. Kein manueller Entwurf; Antwort im Verlauf ohne echtes Postfach nicht geprüft |
| Sequenz-Vorlagen | fertige Vorlagen zum Übernehmen | klein | erledigt im Sales Kit: drei Vorlagen und Befehl Sequenz kopieren |
| Automations-Vorlagen mit einem Klick | 6 Vorlagen, u. a. Aktivität bei Phasenwechsel, erste Aktivität für neuen Deal, nächste Aktivität nach Erledigen, Willkommens-E-Mail | klein bis mittel | erledigt im Sales Kit für die vier Aktivitäts-Vorlagen (neuer Deal, Phasenwechsel, nach Erledigen, neuer Lead) als Seite Automations-Vorlagen mit Schalter. E-Mail-Vorlagen und Feld-Folgeänderungen bleiben bei Twentys Workflows |
| Berichte nach Typ | Deal-Berichte Performance, Konversion, Dauer des Zyklus, Fortschritt durch die Pipeline, Produkte; dazu Aktivitäts- und Lead-Berichte | mittel | erledigt im Sales Kit: Widget Abschlussquote und Verkaufszyklus (Quote nach Anzahl und Wert, Dauer bis Gewinn und Verlust, Verweildauer je Phase, Verlustgründe). Keine frei baubaren Berichte, keine Produkt- und Aktivitätsberichte |
| Follower an Deals | weitere Nutzer folgen einem Deal und sehen Änderungen | mittel | erledigt im Sales Kit: Befehl Folgen oder entfolgen, tägliche E-Mail mit Änderungen. Keine Benachrichtigung in Novi selbst |
| Angeheftete Notizen | Fokus-Bereich mit geplanten Aktivitäten, angehefteten Notizen, Entwürfen | klein bis mittel | erledigt im Sales Kit: Befehl Anheften oder lösen, angeheftete Notizen oben in der Deal-Übersicht. Nur für Deals |
| Posteingang: Ordner Gesendet, Entwürfe, Archiv und Labels | vorhanden | mittel | erledigt im Sales Kit: Ordner Eingang, Gesendet, Archiv, ein Label je Thread, Gelesen-Status je Mitarbeiter. Keine Entwürfe, keine Anhänge, Zustand nur in Novi |
| Formelfelder | Felder aus anderen Feldern berechnet | mittel | erledigt im Sales Kit: Seite Formelfelder, Formel mit Feldnamen und Grundrechenarten schreibt in ein Zahl- oder Währungsfeld am Deal. Keine Funktionen, nur Deals |
| Wichtige Felder | Felder als wichtig markieren, leer hervorgehoben | klein | erledigt im Sales Kit: Haken Nur Hinweis an den Pflichtfeldern, Phase Alle, Hinweis in der Deal-Übersicht. Keine Markierung in Tabelle und Formular |
| Daten wiederherstellen | Löschungen, Massenbearbeitungen und Massenumwandlungen der letzten 30 Tage zurücknehmen | groß | Twenty stellt nur gelöschte Datensätze wieder her, keine Massenbearbeitung |
| Deal-Archiv | geschlossene Deals aus der Pipeline in eigene Ansicht | klein | erledigt im Sales Kit: Ansicht Archiv mit gewonnenen und verlorenen Deals |

Nicht im geprüften Pipedrive-Plan enthalten und deshalb nur gesehen, nicht verglichen: Automatische Zuweisung (Premium), Smart Docs (Testphase), Projekte (Zusatzpaket), LeadBooster (Livechat, Chatbot, Prospektor, Webbesucher), Scores in Pulse (Beta).

Zum Testen in Pipedrive hätte etwas angelegt werden müssen und wurde deshalb nicht geprüft: ein Bericht in Einblicke, eine Sequenz, eine Automation aus Vorlage, ein Verlustgrund.

## Vierter Abgleich

Vierter Abgleich am 2026-12-21 im Browser, nur lesend: Deal-Board, Menü Mehr, Setup-Guide und die Einstellungen (Allgemein, Aktivitäten, Lead-Inbox, Benachrichtigungen, Kontakt-Synchronisierung, Zustimmung zum E-Mail-Tracking, Interface). Alle Lücken aus dem dritten Abgleich außer Daten wiederherstellen sind im Sales Kit erledigt.

Neue oder noch offene Lücken, ohne Daten wiederherstellen:

| Lücke | Pipedrive | Aufwand | Anmerkung |
|---|---|---|---|
| Hinweis "Antworten?" auf der Deal-Karte | Karte zeigt, wenn eine E-Mail des Kontakts unbeantwortet ist | klein | erledigt im Sales Kit: Feld Antwort mit Kennzeichen Antworten? auf der Karte, alle 15 Minuten geprüft. Nur der Ansprechpartner des Deals zählt |
| Aktivität nach Gewonnen | Pop-up schlägt nach Gewonnen eine Aufgabe in 3 Monaten vor | klein | erledigt im Sales Kit: Automations-Vorlage Deal gewonnen, Anruf in 90 Tagen. Kein Pop-up, die Aufgabe entsteht direkt |
| Stagnierende Leads | Markierung nach einstellbaren Tagen ohne Aktivität | klein | erledigt im Sales Kit: Felder Letzte Aktivität und Stagniert seit, Tage in den App-Einstellungen |
| Archivierungsgründe für Leads | Auswahlliste, wahlweise Pflicht | klein | erledigt im Sales Kit: Auswahlfeld Disqualifizierungsgrund. Nicht verpflichtend |
| Frist für liegengebliebene Deals je Phase | Rotting-Tage je Phase | klein | erledigt im Sales Kit: Nachfassen nach Tagen je Phase in den Phasen-Regeln, sonst 14 |
| Pflichtfelder je Aktivitätstyp | Felder je Typ anzeigen oder verlangen | klein | erledigt im Sales Kit: Seite Aktivitäts-Regeln, Aktivität mit leeren Pflichtfeldern wird wieder geöffnet. Felder werden nicht je Typ ein- oder ausgeblendet |
| Benachrichtigungen in der App | Feed und Desktop-Hinweise bei Änderungen | mittel | erledigt im Sales Kit: Seite Benachrichtigungen mit Ungelesen und Alle, für Änderungen an gefolgten Deals, Zuweisungen und Antwort erwartet. Keine Desktop- oder Push-Hinweise, dafür wäre eine Kernänderung nötig |
| Öffnungs- und Klick-Tracking mit Einwilligung | Tracking je Kontakt, Link zu den Tracking-Einstellungen in der Fußzeile | mittel | erledigt im Sales Kit für Sequenz-E-Mails: Feld E-Mail-Tracking an der Person, Standard kein Tracking, Zählpixel, Klick-Weiterleitung nur auf gespeicherte Links, Einstellungsseite aus der Fußzeile. Einzelmails und Kampagnen ohne Tracking |
| Posteingang: Anhänge, mehr als 1000 Nachrichten | vorhanden | mittel | erledigt im Sales Kit: Anhänge als Links je Nachricht, Knopf Ältere E-Mails laden. Kein Anhängen beim Antworten |
| Smart BCC | E-Mails per BCC-Adresse an den CRM-Datensatz hängen | mittel bis groß | braucht eingehende Mailadresse je Instanz |
| Kontakt-Sync mit Google- und Outlook-Adressbuch | Ein- oder Zwei-Wege-Sync | groß | Twenty legt Kontakte nur aus E-Mails und Terminen an |
| WhatsApp Business, KI-Notetaker | vorhanden bzw. Zusatz | groß | eher Integrationen als Eigenbau |

Vor dem ersten Kunden wichtiger als neue Funktionen: der Test mit echten Konten (Sequenz-Versand und Antwort-Erkennung, Antwort im selben Verlauf, Aufgaben-Erinnerung und Follower-Mail, Kalendereintrag aus dem Terminplaner, Installation des Sales Kit als Paket auf einer frischen Instanz).

## Fünfter Abgleich: Blick auf Riedimed

Fünfter Abgleich am 2026-12-22 im Browser, nur lesend, diesmal mit der Frage, was Riedimed im Alltag braucht: Therapieliegen verkaufen, Angebote schreiben, Liegen reparieren und prüfen. Neu angesehen: Produktformular und Produkteinstellungen, Dokumente (Smart Docs), Projects, Import, Export, Datenfelder, Nutzer mit Berechtigungssets und Sichtbarkeitsgruppen, Nutzung, Reiter Dokumente und Rechnung am Deal. Smart Docs und Projects sind im geprüften Konto nicht gebucht, deshalb nur die Übersichtsseiten gesehen.

Ausgangslage auf der Instanz: 10 Deals, davon 6 Service oder Ersatzteil und 4 Liegenkauf. Die beiden bisherigen Angebote sind von Hand als HTML-Datei entstanden.

| Bedarf | Pipedrive | Novi CRM heute | Empfehlung | Aufwand |
|---|---|---|---|---|
| Angebot als PDF aus dem Deal | Smart Docs mit Vorlagen, E-Signatur und Tracking, im geprüften Konto nur als Testphase | Positionen mit Menge, Rabatt, Farben und Breite vorhanden, kein Dokument | gebaut am 22.12.2026 im Sales Kit, ohne E-Signatur und Tracking | mittel |
| Steuer je Produkt | Feld Steuer % am Produkt, Standard inklusive oder exklusive | fehlt, alle Preise netto | gebaut: MwSt. (%) am Produkt, sonst Satz der Angebotsvorlage | klein |
| Service getrennt vom Verkauf | mehrere Pipelines | vorhanden, Pipeline Service am 2026-12-22 eingerichtet | erledigt | - |
| Geräteakte: welche Liege steht bei welchem Kunden, nächster Prüftermin | nicht vorhanden, nur über eigene Felder | fehlt, als eigenes Objekt möglich | bauen: Objekt Gerät mit Modell, Seriennummer, Kaufdatum, letzter und nächster Prüfung, Aufgabe vor dem Prüftermin. Riedimed vergibt Prüfplaketten mit nächstem Termin, daraus wird wiederkehrendes Geschäft | klein bis mittel |
| Ablauf nach dem Verkauf | Projects, Zusatzpaket 20 € je Nutzerprofil und Monat | Aufgaben und Automations-Vorlage Deal gewonnen | einrichten: Aufgaben für Bestellung, Liefertermin und Nachfrage. Kein eigenes Projekt-Modul | klein |
| Rechnung | nur über die QuickBooks-App | fehlt | nicht nachbauen, sondern das vorhandene Rechnungsprogramm anbinden. Welches genutzt wird, ist offen | offen |
| Import und Export | Excel und CSV, Importverlauf | vorhanden, ohne Importverlauf | nichts tun | - |
| Rechte | Berechtigungssets, Sichtbarkeitsgruppen | Rollen mit Objekt- und Feldrechten | nichts tun, für ein kleines Team genug | - |

Für Riedimed nicht nötig: Livechat, Prospektor, Telefonie, Campaigns, Einmalanmeldung, Sicherheitsregeln. WhatsApp erst, wenn Kunden darüber anfragen.

Reihenfolge: Geräteakte mit Prüftermin, Ablauf nach dem Verkauf.

## Premium-Funktionen (59 €), getrennt

| Funktion | Novi CRM heute |
|---|---|
| Webformulare zur Lead-Erfassung | Vorhanden im Sales Kit. Objekt Webformular mit öffentlichem Link, auch per iframe einbettbar. Legt Lead und Aufgabe für den Zuständigen an, mit Einwilligungs-Kästchen und Link zur Datenschutzerklärung. Keine eigenen Felder, kein Formular-Baukasten |
| Automatische Lead-Verteilung | Vorhanden im Sales Kit. Seite Lead-Verteilung: neue Leads und Deals ohne Zuständigen gehen reihum an die eingetragenen Mitarbeiter, getrennt für Leads und Deals, mit Urlaubsschalter. Manuell angelegte bleiben beim Ersteller. Keine Regeln nach Region, Quelle oder Pipeline |
| Lead- und Deal-Scoring | Vorhanden im Sales Kit. Score 0 bis 100 und Einstufung Heiß, Warm, Kalt an Lead und Deal aus festen Regeln, Ansichten Nach Score. Regeln nicht einstellbar, keine KI |
| Firmendaten-Anreicherung | Vorhanden über People Data Labs (eigener API-Schlüssel nötig) |
| Angebote, Verträge, E-Signatur | Fehlt. Eine Beispiel-App erzeugt PDFs, wird aber nicht ausgeliefert |
| Pflichtfelder je Stufe | Vorhanden im Sales Kit als eigene Funktion (Twentys Validierungsregeln sind Enterprise). Seite Phasen-Regeln, Deal-Übersicht verhindert den Wechsel, andere Wechsel setzt die App zurück und legt eine Aufgabe an. Kein Dialog zum Ausfüllen beim Ziehen im Board |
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
| Pflichtfelder je Stufe | erledigt im Sales Kit: Prüfung bei Stufenwechsel setzt zurück und erzeugt Aufgabe, die Deal-Übersicht prüft vorher. Eigene Prüfregel im Formular steht aus | klein, später mittel |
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
| Workflow-Vorlage Lead-Verteilung (reihum) | klein, erledigt im Sales Kit als eigene Funktion statt Workflow |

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
| Öffentliche Webformulare | mittel | erledigt im Sales Kit: Formular je Link mit festen Feldern (Name, E-Mail, wahlweise Firma, Telefon, Nachricht), Einwilligung, Limits gegen Missbrauch |
| Angebote als PDF aus Vorlage | erledigt | Sales Kit, Befehl „Angebot erstellen“ |
| E-Signatur | groß | besser Anbieter anbinden (z. B. DocuSign, Skribble) |
| Scoring | klein | erledigt im Sales Kit mit festen Regeln; KI-Einstufung als Workflow-Vorlage bleibt möglich |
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
