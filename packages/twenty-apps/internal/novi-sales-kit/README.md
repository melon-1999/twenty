# Novi Sales Kit

Standardausstattung für den Vertrieb in Novi CRM, als Twenty-App. Ändert keine Kernpakete und bleibt deshalb bei Twenty-Updates unberührt.

## Inhalt

- Objekt **Lead** mit Name, Vorname, Nachname, Firmenname, E-Mail, Telefon, Quelle, Status, Zuständig, Opportunity
- Ansichten "Alle Leads" (Tabelle) und "Nach Status" (Kanban), Eintrag in der Navigation
- Workflow **Lead umwandeln**: Knopf am ausgewählten Lead. Legt Firma, Person und Opportunity an, verknüpft sie und setzt den Lead auf "Umgewandelt"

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

## Übersetzungen pflegen

```bash
node ../../../twenty-cli/dist/cli.cjs app translations extract --locale de-DE
```
