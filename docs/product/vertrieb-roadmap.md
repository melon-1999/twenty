# Novi CRM & Sales Kit — Verbesserungs-Roadmap (Checkliste)

Stand: 2026-12-29. Abgeleitet aus dem 4-Agenten-Abgleich von Novi CRM + Novi Sales Kit mit Pipedrive, HubSpot, Close, Attio und weclapp/CentralStationCRM — mit Schwerpunkt **Liegen-/Medizintechnik-Vertrieb (Riedimed)** sowie allgemeiner B2B-Mittelstand.

Diese Datei dient als lebendige Checkliste: Umgesetzte Punkte werden abgehakt (`[x]`).

---

## Phase 1: Sofort umsetzen — Datenbrüche & Alltagsfehler schließen (Quick Wins)

Diese Punkte verhindern falsche Zahlen, verlorene Kundeninfos und tägliche Workarounds — hoher Nutzen, geringer Aufwand, null Architekturrisiko.

- [x] **1.1 Deal-Betrag automatisch mit Positionssumme synchronisieren**
  - [x] In `recompute-line-items.ts`: `opportunity.amount` automatisch aus `lineItemsTotal` übernehmen, sobald Positionen vorhanden sind (beseitigt Abweichungen in Prognose, Zielen, Trichter und Angeboten wie bei `A26-1102`)
  - [x] Optionales Feld / Schalter `Betrag manuell` (`isAmountManual`), damit manuelle Schätzwerte vor Positionserfassung oder bei aktivem Schalter nicht überschrieben werden
  - [x] Abweichung zwischen `amount` und `lineItemsTotal` im Deal-Übersicht-Widget sichtbar machen, falls manuell überschrieben
- [x] **1.2 Lead-Umwandlung verlustfrei & ohne Firmendubletten (`convert-lead.ts`)**
  - [x] Telefonnummer (`phone`) des Leads auf die Person übernehmen
  - [x] Nachricht (`message`) und Quelle (`source`) als Notiz an den Deal übernehmen
  - [x] Offene Aufgaben/Notizen vom Lead zusätzlich an den neuen Deal verknüpfen
  - [x] Vor dem Anlegen einer neuen Firma bestehende Firmen per Domain (aus E-Mail, ohne Freemail) oder Name suchen und zuordnen bzw. Dublette vermeiden
  - [ ] Nach erfolgreicher Umwandlung direkt den neuen Deal öffnen (Workflow-Aufruf liefert `opportunityId` bereits zurück, UI-Sprung im Workflow-Runner noch offen)
- [x] **1.3 „PDF neu erzeugen“ & Angebots-Aktualisierung vereinfachen**
  - [x] Befehl / Button **„PDF neu erzeugen“** am Entwurfs-Angebot (`DRAFT`), damit der Workaround „Text ändern“ wegfällt
  - [ ] Optional: Bei Änderung an `lineItem` eines Deals offene `DRAFT`-Angebote automatisch neu drucken (oder klar markieren: „Positionen geändert — PDF veraltet“)
  - [x] Eigenes Reihenfolge-Feld (`sortOrder`) an `lineItem`, damit PDF-Positionen gezielt umsortiert werden können (statt starr nach `createdAt`)
- [x] **1.4 Nachfass- & Abwicklungs-Sichtbarkeit reparieren**
  - [x] In `flag-stale-deals.ts`: Nachfass-Aufgabe mit Fälligkeitsdatum (`dueAt = heute 23:59 Europe/Berlin`) anlegen, damit der Deal nicht auf „Keine Aktivität“ stehen bleibt
  - [x] In `deal-overview.front-component.tsx`: Offene Aufgaben auch bei **gewonnenen Deals** als Abschnitt „Abwicklung / Nach dem Verkauf“ anzeigen
  - [x] In `mark-opportunity-lost.front-component.tsx`: Verlustgrund genauso im Dialog abfragen wie im Deal-Übersicht-Widget (einheitlicher Abschlussweg)
- [x] **1.5 Angebotsstatus mit Deal & Nachfassen verdrahten**
  - [x] Angebot auf `SENT` (`Versendet`) → Deal automatisch in Phase `Angebot` schieben (sofern noch davor) und eine Nachfass-Aufgabe anlegen (5 Tage bzw. Tag vor `validUntil`)
  - [x] Angebot auf `ACCEPTED` (`Angenommen`) → Deal automatisch auf `Gewonnen` setzen
  - [x] Angebot auf `DECLINED` (`Abgelehnt`) → Feld `declineReason` am Angebot ergänzt
  - [x] Ansicht **„Offene / bald ablaufende Angebote“** (`open-quotes.view.ts`, Filter: Status `SENT`, sortiert nach `validUntil`)
  - [x] Doppelte Nachfass-Trigger bereinigt (90-Tage-Duplikat nach Gewinn aus `seed-templates.ts` entfernt)
- [x] **1.6 Anrede & Titel für Ärzte/Praxen (`quote-recipient.ts`)**
  - [x] Felder `Anrede` (`salutation`: Herr / Frau / Divers) und `Titel` (`title`: z. B. Dr., Prof. Dr.) an Person
  - [x] Korrekte formelle Briefanrede im Angebots-PDF („Sehr geehrte Frau Dr. Müller,“ statt „Guten Tag Anna Müller,“)

---

## Phase 2: Sofort umsetzen — Oberfläche & Navigation entrümpeln (UX-Quick-Wins)

Aktuell gibt es 22 Kit-Navigationseinträge (ohne Ordner, 4 teilen sich Position 3), ~20 Zusatzfelder am Deal und ~12 Deal-Ansichten. Das wirkt wie eine Datenbank-Verwaltung statt wie ein schnelles Vertriebs-CRM.

- [x] **2.1 Navigation mit Ordnern strukturieren (`navigation-menu-items/`)**
  - [x] `NavigationMenuItemType.FOLDER` genutzt: Ordner **„Einrichtung“** (10 Admin-Einträge) und **„Erweitert“** (6 Team-/Outbound-Einträge)
  - [x] Hauptnavigation für den Vertrieb auf **7 klare Arbeitspunkte** gestrafft (*Heute, Posteingang, Vertrieb, Leads, Angebote, Geräte, Produkte* + Ordner)
  - [x] Positionskollisionen in `navigation-menu-items/` (vier Einträge auf Position 3) vollständig bereinigt & durch Unit-Test abgesichert
- [ ] **2.2 Deal-Ansichten & Zusatzfelder verschlanken**
  - [ ] Deal-Standardansichten auf **4 klare Ansichten** reduzieren (*Offene Deals / Pipeline*, *Handlungsbedarf*, *Prognose*, *Archiv*) — doppelte/überlappende Ansichten (*Nachfassen nötig* vs. *Ohne nächste Aktivität*, *Verlorene Deals* vs. *Archiv*, *Nach Score*, *Wiederkehrender Umsatz*, *Bestandskunden-Pipeline*) ausblenden oder optional machen
  - [ ] SaaS-Ballast-Felder (*Wiederkehrender Betrag, Abrechnungsintervall, Vertragslaufzeit, Kundenstufe, Score/Einstufung*) aus Standard-Ansichten nehmen bzw. per Profil/Modul zuschaltbar machen
  - [ ] Technische Felder in der UI ausblenden bzw. als intern kennzeichnen (`senderKey` am Lead, `inspectionRemindedForDate` am Gerät, `key` und `viewId` an Pipeline)
  - [ ] Phase & Deal-Status im Alltag vereinfachen (Status nicht doppelt in Standardformularen/-ansichten pflegen lassen)
- [ ] **2.3 Shop-Zuständigkeit auf Riedimed sofort absichern (Konfiguration)**
  - [ ] Mindestens einen aktiven Eintrag in `Lead-Verteilung` (z. B. `vertrieb@`) aktivieren und Automation „Neuen Lead kontaktieren“ einschalten, damit Shop-API-Anfragen nie ohne Zuständigen landen

---

## Phase 3: Größter Alltags-Hebel — Durchgängiger Angebotsversand

Beseitigt den größten täglichen Medienbruch (aktuell ~6 manuelle Schritte mit PDF-Download und Re-Upload).

- [x] **3.1 „Angebot senden“ in einem Schritt**
  - [x] Core/SDK-Erweiterung: `SidePanelPages.ComposeEmail` um `defaultBody` und `defaultAttachments` (`{ id, name }[]`) erweitert und durch `twenty-front` verdrahtet
  - [x] Befehl **„Angebot senden“** direkt am Angebot (`send-quote.front-component.tsx` + `send-quote.command-menu-item.ts`):
    - [x] E-Mail-Vorlage („Angebot senden“) automatisch anwenden
    - [x] Neue Angebots-Platzhalter auflösen: `{{quoteNumber}}`, `{{deliveryTime}}`, `{{netTotal}}`, `{{grossTotal}}`, `{{validUntil}}` (in Core + Sales Kit)
    - [x] Angebots-PDF automatisch als Anhang beifügen
    - [x] Beim Öffnen automatisch: Angebotsstatus → `SENT` (löst Phase `Angebot` + Nachfass-Aufgabe aus)
- [x] **3.2 Eigene Angebotspositionen, Varianten & Revisionen**
  - [x] Positionen beim Erstellen eines Angebots als JSON-Snapshot (`itemsSnapshotJson`) am Angebot gespeichert
  - [x] Optionalpositionen (`isOptional`, von Hauptsumme & Deal-Betrag ausgeschlossen, im PDF als „Optional“ markiert) + Gruppenüberschriften (`groupLabel`)
  - [x] Befehl **„Neue Version“** an einem Angebot (`A26-1102-v2` mit `versionNumber` & `previousQuoteId`)
  - [x] Auswahl der Angebotsvorlage (`templateId`) ermöglichen (Fallback auf älteste Vorlage)
  - [x] Abweichende Lieferadresse (`deliveryAddress`) am Angebot und im PDF unterstützen

---

## Phase 4: Größter Branchen-Hebel (Liegen-Vertrieb) — Liegen-Konfigurator

Nutzt die 358 bereits gepflegten „Ausstattungspreise“ direkt im CRM, damit Telefon- und E-Mail-Anfragen genauso fehlerfrei kalkuliert werden wie Shop-Anfragen.

- [x] **4.1 Ausstattungs-Preislogik ins Sales Kit / Konfigurator integrieren**
  - [x] Datenmodell `equipmentPrice` (`Ausstattungspreis`: `baseProduct`, `optionProduct`, `surcharge`, `isIncluded`, `isAvailable`, `category`, `allowedWidths`, `allowedFrameColors`, `allowedUpholsteryColors`) + Ansicht `all-equipment-prices.view.ts`
  - [x] Front-Component / Aktion **„Liege konfigurieren“** am Deal (`configure-bed.front-component.tsx` + `configure-bed.ts`):
    - [x] Liegen-Modell wählen (lädt Artikelnummer, Grundpreis, Angebotstext)
    - [x] Passende Maße, Rahmen- und Polsterfarben (inkl. Aufpreisbreiten 80/85 cm) wählen
    - [x] Modellabhängige Ausstattungen mit „Inklusive“ oder exaktem Aufpreis ankreuzen
    - [x] Lieferart (Standardpauschale / individuell / Selbstabholung) auswählen
    - [x] Live-Vorschau Netto / MwSt. / Brutto
    - [x] Zusammengehörige Positionen gruppiert (`groupLabel` + `sortOrder`) als Positionen am Deal speichern
- [ ] **4.2 Produkt- und Angebotsdaten vervollständigen (Riedimed-Inhalte)**
  - [ ] Angebotstexte für alle 66 Produkte hinterlegen (damit im PDF nicht nur der Produktname steht)
  - [ ] Fehlende Service-Artikelpreise ergänzen
  - [ ] Gemeinsame Datenquelle mit dem Shop sicherstellen, damit Konfigurations- und Preislogik nicht auseinanderlaufen

---

## Phase 5: Größter Folgegeschäft-Hebel — Abschluss → Lieferung → Geräteakte → Service

Hier liegt das größte Differenzierungsmerkmal gegenüber Pipedrive (das gar keine Geräteakte kennt) und das wiederkehrende Service-/Wiederkaufgeschäft.

- [x] **5.1 Auftrags- & Lieferphase am Deal abbilden**
  - [x] Felder am Deal: `manufacturerOrderDate`, `orderConfirmationNumber`, `promisedDeliveryDate`, `actualDeliveryDate`
  - [x] Post-Sale-Zufriedenheitsaufgabe bei „Lieferung bestätigen“ auf 14 Tage nach `actualDeliveryDate` terminiert (verschiebt offene 45-Tage-Aufgabe statt Dublette)
- [x] **5.2 Automatischer Übergang „Lieferung bestätigen“ → Geräteakte**
  - [x] Befehl **„Lieferung bestätigen“** am gewonnenen Deal (`confirm-delivery.front-component.tsx` + `confirm-delivery.ts`):
    - [x] Erzeugt je verkaufter Liege (und Stückzahl) automatisch `Device`-Datensätze mit Produkt, Firma, Standort, Ansprechpartner, Kauf-/Lieferdatum und verknüpft sie per `opportunityDevice` (teillieferungsfähig / idempotent)
    - [x] Fragt im Dialog direkt optionale Seriennummern pro Gerät ab
- [x] **5.3 Mehrere Geräte je Deal & echte Prüfhistorie**
  - [x] Verknüpfung zwischen Deal und Gerät per `opportunityDevice` auf `m:n` erweitert (rückwärtskompatibel zu `device-on-opportunity`)
  - [x] Eigenes Objekt **„Prüfung / Serviceprotokoll“** (`deviceInspection`: `inspectionDate`, `inspectionType`, `inspectorName`, `result`, `notes`, `protocolFile`) + Trigger `on-device-inspection-created.ts` (setzt `lastInspectionDate` bei `PASSED`)
  - [x] Bestandsverzeichnis-Export-Utility je Praxis (`export-device-inventory.ts`, CSV + druckbares HTML; eigener UI-Button noch offen)
- [x] **5.4 Prüferinnerung → Service-Deal & Wiederkauf-Signale**
  - [x] Befehl **„Service-Deal anlegen“** am Gerät (`create-service-deal.front-component.tsx` + `create-service-deal.ts`, auch für mehrere Geräte desselben Kunden)
  - [x] Ansicht **„Geräte nach Alter / Wiederkauf“** (`devices-repurchase.view.ts`, aktive Geräte aufsteigend nach `purchaseDate`)
- [x] **5.5 Praxen mit mehreren Standorten / MVZ**
  - [x] Objekt **„Standort“** (`companyLocation`) an `Company`, auswählbar an Deal (`location`) und Gerät (`companyLocation`) + Ansicht `all-company-locations.view.ts`

---

## Phase 6: Allgemeiner CRM-Komfort (Pipedrive-/Close-Niveau)

Verbesserungen, die für **jedes** B2B-Vertriebsteam (nicht nur Riedimed) die tägliche Arbeitsgeschwindigkeit spürbar erhöhen.

- [x] **6.1 Zentraler Arbeitsplatz „Mein Tag / Heute“**
  - [x] Seite **„Heute“** (`my-day.front-component.tsx` an Position 0 der Sidebar) bündelt: heute fällige & überfällige Aufgaben (inkl. Erledigt-Button), unbeantwortete Mails („Antwort offen“), neue Anfragen (Leads & Deals), offene/ablaufende Angebote und ungelesene Benachrichtigungen (inkl. „Alle gelesen“)
  - [ ] Zähler-Badge für ungelesene Benachrichtigungen direkt in der linken Navigation (erfordert Core-Sidebar-Erweiterung)
- [ ] **6.2 Schnellere tägliche Bedienung (Pipedrive-Stil)**
  - [ ] Nach dem Abhaken einer Aufgabe überall „Nächste Aktivität planen“ anbieten (nicht nur im Deal-Übersicht-Widget)
  - [ ] Direkte Konfigurations-Dialoge statt Freitext-Kommalisten für `Pipelines`, `Phasen-Regeln`, `Aktivitäts-Regeln`, `Automations-Vorlagen` und `Buchungsseiten` (inkl. Kalenderkonto-Dropdown statt manueller UUID)
  - [x] Sichtbare Fehlermeldung statt stillem Ignorieren bei unbekannten Feldnamen in `stage-requirements.ts` und `activity-rules.ts`
  - [x] Klick-zum-Wählen (`tel:`-Link „Jetzt anrufen“) direkt im Anruf-Protokoll (`log-call.front-component.tsx`)
- [x] **6.3 Posteingang-Verbesserungen**
  - [x] Aktualisieren-Knopf + automatisches 60-Sekunden-Refresh im Sales-Posteingang
  - [x] Archivierte Threads bei neuer eingehender Antwort automatisch zurück in den Eingang holen
  - [ ] E-Mail-Anhänge beim Antworten direkt aus dem Sales-Posteingang + Entwürfe
  - [x] Deal-Verknüpfung im Posteingang per `×`-Button wieder lösen (`removeDealFromThread`)
- [ ] **6.4 Online-Angebotslink & einfache ERP-/Rechnungsanbindung**
  - [ ] Öffentlicher Angebotslink mit Lesebestätigung und „Angebot per Klick annehmen“ (ohne aufwendige E-Signatur)
  - [ ] Schnittstelle zu einem Rechnungsprogramm (z. B. Lexware Office / sevDesk) für Übergabe angenommener Angebote/Aufträge (anbinden statt selbst bauen)

---

## Phase 7: Modularisierung & bewusste Abgrenzung (später / nach Bedarf)

- [ ] **7.1 Sales Kit in zuschaltbare Module / Einsatzprofile aufteilen**
  - [ ] **Kern** (Deals, Leads, Posteingang, Deal-Übersicht, Aufgaben-Typen, Basis-Dashboard)
  - [ ] **Angebote** (Produkte, Positionen, PDF-Angebote, Vorlagen)
  - [ ] **Geräteakte & Service** (Geräte, Prüfungen, Service-Pipeline)
  - [ ] **Outbound & Akquise** (Sequenzen, Tracking, Webformulare, Buchungsseiten)
  - [ ] **Team & Steuerung** (Vertriebsziele, Lead-Verteilung, Formelfelder, Scoring, Follower, erweiterte Berichte)
- [ ] **7.2 Bewusst zurückstellen (niedrige Priorität für kleine/mittlere Teams)**
  - [ ] Eingebaute VoIP-Telefonie / Livechat
  - [ ] Vollständige E-Signatur
  - [ ] Eigene native Mobile-App
  - [ ] Komplexere Scoring-Editoren
- [ ] **7.3 Technische Restpunkte aus dem letzten Code-Review (bereits dokumentiert)**
  - [ ] Server-Besitzprüfung für `booking.calendarAccountId` (leere Account-Variable schlägt jetzt in `create-calendar-event.workflow-action.ts` sauber fehl; Feldschutz für fremde Account-UUIDs im Sales Kit noch offen)
  - [ ] API-/Workflow-Sequenz-Teilnahmen: Schutz bei Reaktivierung nach `senderId`-Änderung
  - [ ] Double-Opt-In-Bestätigung bei öffentlichen Terminbuchungen (falls gewünscht)
  - [x] MCP-Snapshot `agent-turn-context.integration-spec.ts.snap` (`search_help_center`) nachgezogen

---

## Offene fachliche Klärungen mit Riedimed

- [ ] Welches Rechnungsprogramm / ERP soll angebunden werden?
- [ ] Gilt das 12-Monats-Prüfintervall pauschal oder hersteller-/modellabhängig (MPBetreibV)?
- [ ] Wie lang ist die typische Lieferzeit je Liegen-Hersteller (für Post-Sale-Fristen)?
- [ ] Wie häufig haben Praxen/Kliniken mehrere Lieferstandorte oder Stationen?
- [ ] Sollen Kataloganfragen weiter als eigene `Leads` laufen oder direkt als Deals in einer Phase „Anfrage“ (ein Eingang statt zwei)?
