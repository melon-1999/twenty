# Novi Sales Kit

Standardausstattung für den Vertrieb in Novi CRM, als Twenty-App. Ändert keine Kernpakete und bleibt deshalb bei Twenty-Updates unberührt.

## Inhalt

- Objekt **Lead** mit Name, Vorname, Nachname, Firmenname, E-Mail, Telefon, Quelle, Status, Zuständig, Opportunity
- Ansichten "Alle Leads" (Tabelle) und "Nach Status" (Kanban), Eintrag in der Navigation
- Workflow **Lead umwandeln**: Knopf am ausgewählten Lead. Legt Firma, Person und Opportunity an, verknüpft sie und setzt den Lead auf "Umgewandelt"

- Feld **Nachfassen nötig** an der Opportunity und Ansicht "Nachfassen nötig"
- Workflow **Liegengebliebene Opportunities markieren**: täglich 05:00 UTC. Offene Opportunities ohne Änderung seit 14 Tagen bekommen die Markierung und eine verknüpfte Aufgabe "Nachfassen: …" für den Zuständigen
- Workflow **Nachfass-Markierung bei Stufenwechsel entfernen**
- Aufgaben-Ansichten "Heute fällig" und "Überfällig"

- Abo-Felder an der Opportunity: **Wiederkehrender Betrag**, **Abrechnungsintervall** (monatlich, vierteljährlich, jährlich), **Vertragslaufzeit (Monate)**, dazu die Ansicht "Wiederkehrender Umsatz" (alle Opportunities mit gesetztem Intervall)
- Zweite Pipeline: Feld **Kundenstufe** (Einführung, Aktiv, Verlängerung fällig, Ausbau, Gekündigt) und Kanban-Ansicht "Bestandskunden-Pipeline" für gewonnene Opportunities
- Dashboard **Vertrieb** in der Navigation: offener Pipeline-Wert, gewonnener Umsatz, offene Leads, Nachfassen nötig, Opportunities nach Stufe und nach Zuständigem, Leads nach Status und nach Quelle

## Installieren

Voraussetzungen: laufende Instanz ab Twenty 2.74, laufender Worker, API-Schlüssel eines Admins. Die CLI liegt im Repo unter `packages/twenty-cli` (`npx nx build twenty-cli`).

```bash
yarn install
export TWENTY_API_URL=https://<instanz>
export TWENTY_API_KEY=<schlüssel>
node ../../../twenty-cli/dist/cli.cjs app apply --create --yes
```

Spätere Änderungen: derselbe Befehl ohne `--create`.

## Bekannte Grenzen

- Die Umwandlung legt immer eine neue Firma und eine neue Person an, ohne Dublettenprüfung.
- Ein bereits umgewandelter Lead kann erneut umgewandelt werden.
- Auswahlwerte und Workflow-Namen sind fest deutsch. Feld- und Objektnamen sind über `locales/` übersetzt (Englisch, Deutsch).
- "Offen" heißt beim Markieren: Stufe ist nicht `CUSTOMER`. Wer eigene Stufen für verlorene Deals anlegt, muss den Filter im Workflow anpassen.
- Die Frist von 14 Tagen steht fest im Workflow (`STALE_AFTER_DAYS`). Pro Lauf werden höchstens 200 Opportunities geprüft.
- Die Markierung verschwindet nur bei Stufenwechsel oder von Hand, nicht bei anderen Änderungen.
- Die Kundenstufe wird nicht automatisch gesetzt. Gewonnene Opportunities stehen zuerst in der Spalte ohne Wert und werden von Hand einsortiert.
- Der wiederkehrende Betrag wird nicht auf Monats- oder Jahreswerte umgerechnet. Es gibt deshalb keine MRR-Kennzahl im Dashboard.
- Die Summen im Dashboard addieren Beträge ohne Währungsumrechnung.
- Keine E-Mail-Erinnerung für fällige Aufgaben: der E-Mail-Schritt braucht ein verbundenes Postfach der jeweiligen Instanz und lässt sich nicht fertig ausliefern. Ersatz sind die beiden Aufgaben-Ansichten.

## Übersetzungen pflegen

```bash
node ../../../twenty-cli/dist/cli.cjs app translations extract --locale de-DE
```
