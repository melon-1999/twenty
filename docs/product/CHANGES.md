# Novi CRM: Änderungen gegenüber Twenty

Stand: 2026-12-20. Verglichen wird `product/rebrand` (`6e9955d221b`) mit dem offiziellen Twenty (`upstream/main`, `67e09a35574`, Version 2.74.0+54). Am 2026-12-22 wurde `upstream/main` bis `c8697a61d92` übernommen, am 2026-12-25 bis `99b21350166` (Version 2.76.0), die Unterschiede in dieser Datei haben sich dadurch nicht geändert.

Diese Datei beschreibt, was Novi CRM anders macht als Twenty, und warum. Sie ist aus `git diff upstream/main product/rebrand` abgeleitet. Die technische Detailtiefe (Konfliktrisiko je Datei, Merge-Hinweise) steht in [rebranding.md](rebranding.md). Die vollständige Dateiliste steht am Ende.

Neu erzeugen der Rohdaten:

```bash
git diff --name-status upstream/main product/rebrand
```

## Auf einen Blick

| | Anzahl |
|---|---|
| Geänderte Dateien gesamt | 526 |
| davon neu | 51 |
| davon gelöscht | 3 |
| davon geändert | 472 |
| Übersetzungskataloge (generiert) | 212 |
| Icons und Markenbilder (generiert) | 143 |
| Quellcode, Tests, CI, Doku | 170 |
| `yarn.lock` | 1 |

Rund zwei Drittel der Dateien sind also generiert (Kataloge, Bilder). Die eigentliche Produktarbeit steckt in etwa 170 Dateien, meist mit Änderungen von 1 bis 5 Zeilen.

Was sich **nicht** geändert hat: Datenmodell, Datenbankschema, CRM-Funktionen (Personen, Unternehmen, Opportunities, Aufgaben, Notizen, Workflows, Dashboards, KI). Novi CRM kann fachlich genau das, was Twenty kann. Es gibt keine eigene Migration und keinen eigenen Upgrade-Befehl.

## 1. Name, Logo und Auftritt

**Was der Kunde sieht:** Überall steht "Novi CRM" statt "Twenty", mit eigenem Logo (dunkle Kachel, weißes N).

- **Eine zentrale Stelle für die Marke.** `PRODUCT_BRANDING` in `twenty-shared` enthält Name, Kurzname, Website, Support-Adresse, Rechts-Links, Logo-URLs. Oberfläche, Server und E-Mails lesen alle von dort. Ein Namenswechsel ist damit eine Änderung in einer Datei.
- **Browser und Installation als App.** Seitentitel, Vorschau beim Teilen eines Links, Name und Icons der installierbaren Web-App (Android, iOS, Windows, PWA) tragen die Novi-Marke.
- **Logos werden generiert.** Ein Skript erzeugt aus einer einzigen Logo-Datei alle rund 140 Bilddateien und die Vorschaukarte. Neues Logo heißt: eine Datei tauschen, Skript starten.
- **Texte in der Oberfläche.** Anmeldeseite ("Willkommen ..."), 404-Seite, Onboarding, Erste-Schritte-Bereich, Benachrichtigungs-Einstellungen, App-Beschreibungen, KI-Einstellungen, Import-Dialog, Fehlermeldungen: der Produktname kommt überall aus `PRODUCT_BRANDING`.
- **Systemnachrichten.** Der Autor automatischer Einträge in der Aktivitäten-Timeline heißt nicht mehr "Twenty".
- **Zwei-Faktor-Anmeldung.** In der Authenticator-App erscheint der Eintrag unter "Novi CRM".
- **Kalendereinladungen.** Der technische Absender in erzeugten Terminen (ICS) nennt Novi CRM.

## 2. E-Mails an Kunden

**Was der Kunde sieht:** Alle System-Mails (Einladung, E-Mail-Bestätigung, Passwort geändert, Konto gesperrt) kommen von "Novi CRM", mit Novi-Logo und Novicode-Fußzeile.

- Absendername ist standardmäßig "Novi CRM" statt "Felix from Twenty".
- Betreffzeilen und Texte nennen Novi CRM.
- Fußzeile: Links auf Novicode (Website, Support, Datenschutz) statt auf Twenty, Dokumentation und GitHub. Der Quellcode-Link zeigt auf einen Download von der eigenen Domain.

## 3. Ein Unternehmen pro Instanz

**Was der Kunde sieht:** Jede Instanz gehört genau einem Unternehmen. Niemand kann sich selbst registrieren oder ein zweites Unternehmen anlegen. Neue Kollegen kommen nur über eine persönliche Einladung herein.

Twenty ist als Plattform für viele Arbeitsbereiche gebaut. Novi CRM läuft als eine Instanz pro Kunde. Dafür wurde abgesichert:

- **Kein zweites Unternehmen.** Der erste Benutzer richtet das Unternehmen ein. Danach lehnt der Server jede weitere Erstellung ab. Die Kachel "Arbeitsbereich erstellen" erscheint nur noch bei der Ersteinrichtung.
- **Kein öffentlicher Einladungslink.** Twenty erzeugt für jeden Arbeitsbereich einen Link, über den sich jeder mit dem Link selbst eintragen kann. Dieser Link steckt in jeder Einladungs-Mail. Novi CRM schaltet ihn bei der Erstellung ab und lehnt ihn zusätzlich auf dem Server ab, unabhängig vom Datenbankwert.
- **Kein Beitritt über "genehmigte Domains".** In Twenty darf jede Adresse einer freigegebenen Domain beitreten. Im Ein-Unternehmen-Modus ist das abgeschaltet.
- **Passende Oberfläche.** Die Schalter und Abschnitte für Einladungslink und genehmigte Domains sind ausgeblendet (Einstellungen Sicherheit, Einstellungen Mitglieder).
- **Schalter nicht im Produkt umstellbar.** Die Einstellung, die diesen Modus steuert (`IS_MULTIWORKSPACE_ENABLED`), lässt sich nur noch über die Server-Konfiguration ändern, nicht mehr über das Admin-Panel.
- **Deutsches Wording.** In der deutschen Oberfläche heißt es bei Anmeldung und Einrichtung "Unternehmen" statt "Arbeitsbereich".

## 4. Datenschutz: keine Daten an Twenty

**Was der Kunde davon hat:** Die Instanz sendet von sich aus keine Kundendaten an Server von Twenty.

- **Telemetrie aus.** Twenty sendet standardmäßig Name und E-Mail jedes neuen Benutzers an einen eigenen Dienst. Bei Novi CRM ist das standardmäßig abgeschaltet.
- **Kein Hilfe-Such-Dienst.** Der KI-Assistent konnte Suchanfragen an Twentys Hilfecenter-Dienst schicken. Das Werkzeug wird nicht mehr angeboten.
- **Firmenlogos.** Twenty lädt Firmenlogos von `twenty-icons.com` und verrät dabei Kundendomains. Alle Stellen in Oberfläche und Server respektieren jetzt den Schalter `ALLOW_REQUESTS_TO_TWENTY_ICONS`. Ist er aus, erscheinen Initialen. Vorher ignorierten mehrere Stellen den Schalter.
- **Kein automatischer App-Import.** Twenty lädt regelmäßig seinen App-Katalog von npm nach. Das ist abgeschaltet, der Marktplatz ist kuratiert.
- **Beispieldaten ohne Fremdaufrufe.** Beispielpersonen luden Profilbilder von einer Twenty-Adresse. Jetzt ohne Bild.

## 5. Sicherheit

- **Schutz vor fremden Webseiten (CORS).** Die GraphQL-Schnittstellen antworteten in Twenty jeder fremden Seite so, dass ein angemeldeter Browser Daten hätte preisgeben können, wenn die Seite auf einer Schwester-Subdomain liegt. Jetzt entscheidet allein die Liste erlaubter Adressen.
- **Die Absicherungen aus Abschnitt 3** (Einladungslink, genehmigte Domains, Modus-Schalter) sind ebenfalls Sicherheitsänderungen.
- **Tests dazu.** Für alle diese Punkte gibt es eigene automatische Tests, die bei einem künftigen Twenty-Update Alarm schlagen, falls sich das Verhalten ändert.

## 6. Aufgeräumte Einstellungen

**Was der Kunde sieht:** Keine Hinweise auf Twenty als Open-Source-Projekt, keine Links zu GitHub, Discord oder Twenty-Doku.

- **"Community" entfernt, "Rechtliches" neu.** Die Seite mit GitHub-, Discord- und Changelog-Links ist gelöscht. Stattdessen gibt es "Rechtliches" mit Datenschutz, Lizenzhinweis (AGPL) und Quellcode-Download der laufenden Version. Alte Adressen leiten dorthin um.
- **Twentys Auftragsverarbeitungsvertrag nicht erreichbar.** Die Seiten erzeugten Rechtsdokumente der Twenty-Firma. Sie leiten jetzt auf "Rechtliches" um.
- **Menüpunkt "Dokumentation" entfernt.** Kontextuelle "Mehr erfahren"-Links führen auf die Novicode-Kontaktseite, weil es noch keine eigene Doku gibt.
- **Erklärvideos entfernt.** Die Twenty-Videos in den Einstellungen (Datenmodell, Layout, Mitglieder, KI, Apps) sind weg.
- **Abrechnungsseiten nur mit Abrechnung.** Tarifauswahl und Nutzungsseiten leiten um, wenn keine Abrechnung aktiv ist. Im Selbstbetrieb sieht der Kunde sie nie.
- **Entwickler-Bereich.** Der Tab für Twentys Kommandozeilen-Werkzeug ist ausgeblendet.
- **Apps.** Unter "Verbinden" steht nur noch Claude, mit Novi-Texten. ChatGPT (Twentys eigene ChatGPT-App) und Twenty CLI sind entfernt.
- **Beispielwerte neutral.** Beispiel-E-Mails und -Links in Felddefinitionen und Workflows zeigen auf neutrale Adressen statt auf `twenty.com`.
- **Weitere Kleinigkeiten.** "Beta"-Marke und nicht belegte SOC2/DSGVO-Siegel im Onboarding entfernt. Der Befehlsmenü-Eintrag "Community" heißt "Rechtliches".
- **Mobile Bedienung repariert.** Auf dem Handy war die Einstellungs-Navigation nach direktem Aufruf nicht erreichbar. Der Öffnen-Knopf erscheint jetzt auch mobil. Das ist ein Fehler in Twenty, hier behoben.

## 7. KI und Schnittstellen

- **KI-Assistent.** Die Grundanweisungen an den Assistenten, an KI-Agenten und an Workflow-KI-Schritte nennen Novi CRM.
- **MCP (Anbindung an Claude und andere KI-Programme).** Servername, Beschreibung, Einrichtungsanleitungen für die verschiedenen Programme und die öffentliche Server-Karte tragen den Novi-Namen. Kein Verweis auf das GitHub-Repository.
- **API-Beschreibung (OpenAPI).** Titel, Kontakt und Doku-Link zeigen auf Novi. Der Lizenz-Link auf Twenty bleibt, weil er rechtlich korrekt ist.
- **OAuth.** Meldet sich Novi CRM bei fremden Diensten an, stellt es sich mit Novi-Namen und Novicode-Adresse vor.

## 8. Technik im Hintergrund

Für Kunden unsichtbar, für den Betrieb wichtig.

- **Markenschutz beim Bauen.** Ein Produktions-Build bricht ab, wenn noch Platzhalter wie `example.com` in der Markenkonfiguration stehen.
- **Leck-Tests.** Automatische Tests durchsuchen kundensichtbare Dateien und Beispieldaten nach "twenty.com", GitHub, Discord und Ähnlichem.
- **Standardsprache je Instanz.** `DEFAULT_LOCALE` (z. B. `de-DE`) legt die Sprache für alle fest, die noch keine gewählt haben, auch auf Login und Registrierung. Reihenfolge: Sprache im Link, eigene Wahl im Browser, Instanz-Standard, Browsersprache. Ohne die Variable verhält sich Novi wie Twenty. Server: `config-variables.ts` und Client-Config, Front: `initialI18nActivate.ts` liest den Wert aus der ins HTML eingebetteten Client-Config.
- **Eigene Versionsnummer.** `PRODUCT_VERSION` (aktuell 0.3.1) unabhängig von der Twenty-Version, mit passendem Release-Tag `product/v<version>`.
- **Eigene Pipelines.** Drei GitHub-Workflows: Prüfung bei jedem Push auf `product/**`, Bau des Docker-Images nach `ghcr.io/<owner>/novi-crm`, Release bei Tags `product/v*`.
- **Übersetzungen.** Alle Kataloge sind neu erzeugt, weil sich Texte geändert haben. Gepflegt ist Deutsch, andere Sprachen fallen bei Novi-eigenen Texten auf Englisch zurück.
- **Eine zusätzliche Abhängigkeit.** `sharp` im Frontend, nur für das Logo-Skript.

## 9. Bewusst nicht geändert

- **Enterprise-Dateien.** Keine Datei mit `/* @license Enterprise */` wurde angefasst, nichts freigeschaltet.
- **Lizenz und Copyright.** Unverändert. AGPL-Pflichten bleiben: der Quellcode der laufenden Version muss für Nutzer abrufbar sein.
- **Interne Namen.** Paketnamen (`twenty-server`, `twenty-front`), Datenbanknamen, Klassennamen, Log-Meldungen bleiben, damit Twenty-Updates einfach bleiben.
- **Nur in Twentys Cloud sichtbare Seiten.** Datenschutz-Seiten für Mehr-Arbeitsbereich-Betrieb und Abrechnungs-Mails nennen weiter Twenty. Im Selbstbetrieb erscheinen sie nicht.
- **Farben.** Kein eigener Farbton, es gilt Twentys Blau.
- **Marketing-Website** (`packages/twenty-website`). Steht auf Twenty-Stand, wird nicht ausgeliefert.

## 10. Offen

- Nutzungsbedingungen und Auftragsverarbeitungsvertrag von Novicode fehlen. Die Links sind bis dahin ausgeblendet.
- Titelbilder im Entwickler-Bereich zeigen noch `api.twenty.com` und `twentyMCP`.
- Eigene Dokumentation fehlt.
- Einzelne deutsche Texte fehlen bei Twenty selbst ("Last name" im Onboarding).
- Eigene Markenfarbe ist nicht entschieden.

## 11. Vertriebsfunktionen (nach dem Rebranding)

Die Vertriebsfunktionen liegen als App in `packages/twenty-apps/internal/novi-sales-kit` und ändern den Twenty-Kern nicht. Inhalt und Grenzen stehen im README der App. Der Anhang unten zählt diese Dateien nicht mit.

Zwei Ausnahmen greifen in den Kern ein:

- **E-Mail-Vorlagen im Schreibfenster.** Das Schreibfenster für Einzelmails zeigt eine Zeile "Vorlage", sobald das Objekt `emailTemplate` aus dem Sales Kit installiert ist und mindestens eine Vorlage existiert. Die Auswahl setzt Betreff und Text und füllt `{{firstName}}`, `{{lastName}}`, `{{companyName}}` und `{{opportunityName}}` aus dem Datensatz, von dem aus geschrieben wird. Ohne das Objekt bleibt das Schreibfenster wie bei Twenty. Geändert: `EmailComposerFields.tsx`. Neu: Ordner `packages/twenty-front/src/modules/activities/emails/templates/`.
- **Push-Erinnerung für fällige Aufgaben.** Wird eine offene Aufgabe fällig, bekommt der Zuständige eine Push-Nachricht mit dem Titel der Aufgabe. Ein Klick öffnet die Aufgabe. Ein Server-Job läuft alle 5 Minuten und deckt jeweils die Zeit seit dem letzten Lauf ab, nach einem Ausfall höchstens eine Stunde zurück. Bei Twenty hängt Push vollständig am Labs-Schalter "KI-Chat-Inbox". Hier ist die Anmeldung des Browsers davon gelöst: jeder Nutzer kann unter Einstellungen, Erlebnis, Benachrichtigungen Push erlauben. Die Inbox-Einstellungen dort erscheinen weiter nur mit KI-Inbox. Neu: `packages/twenty-server/src/modules/task/task-reminder/`, `useIsWebPushAvailable.ts`. Geändert: `web-push.resolver.ts`, `web-push-notification.type.ts`, `cron-register-all.command.ts`, `jobs.module.ts`, `database-command.module.ts`, `InboxEffects.tsx`, `SettingsExperience.tsx`, `SettingsExperienceNotificationsTab.tsx`, `public/service-worker.js`, `useSendBrowserTestNotification.tsx`, `BrowserNotificationSetupDialog.tsx` (Testbenachrichtigung spricht von Benachrichtigungen statt von Inbox-Nachrichten). Nach dem Update einmal `cron:register:all` ausführen.

## Anhang: vollständige Dateiliste

Stand des Vergleichs siehe oben. `docs/product/CHANGES.md` selbst ist jünger als der Vergleich und fehlt deshalb in der Liste.

### Markenkonfiguration und Prüfungen (twenty-shared) (10)

- `packages/twenty-shared/src/constants/DocumentationBaseUrl.ts` (geändert)
- `packages/twenty-shared/src/constants/ProductBranding.ts` (neu)
- `packages/twenty-shared/src/constants/ProductReleaseTag.ts` (neu)
- `packages/twenty-shared/src/constants/ProductVersion.ts` (neu)
- `packages/twenty-shared/src/constants/__tests__/ProductBranding.test.ts` (neu)
- `packages/twenty-shared/src/constants/index.ts` (geändert)
- `packages/twenty-shared/src/utils/branding/__tests__/customerVisibleBrandingLeaks.test.ts` (neu)
- `packages/twenty-shared/src/utils/branding/__tests__/findPlaceholderBrandingViolations.test.ts` (neu)
- `packages/twenty-shared/src/utils/branding/findPlaceholderBrandingViolations.ts` (neu)
- `packages/twenty-shared/src/utils/index.ts` (geändert)

### Oberfläche (twenty-front) (94)

- `packages/twenty-front/index.html` (geändert)
- `packages/twenty-front/package.json` (geändert)
- `packages/twenty-front/public/images/integrations/twenty-logo.svg` (geändert)
- `packages/twenty-front/public/manifest.json` (geändert)
- `packages/twenty-front/scripts/generate-brand-assets.mjs` (neu)
- `packages/twenty-front/src/config/assertProductionBrandingPlugin.ts` (neu)
- `packages/twenty-front/src/modules/activities/timeline-activities/utils/__tests__/getTimelineActivityAuthorFullName.test.ts` (geändert)
- `packages/twenty-front/src/modules/activities/timeline-activities/utils/getTimelineActivityAuthorFullName.ts` (geändert)
- `packages/twenty-front/src/modules/ai-chat/tool-calls/components/AiChatToolCallApprovalApplicationDetails.tsx` (geändert)
- `packages/twenty-front/src/modules/app/components/SettingsRoutes.tsx` (geändert)
- `packages/twenty-front/src/modules/applications/components/AuthorizeClientIdentityNotice.tsx` (geändert)
- `packages/twenty-front/src/modules/applications/utils/getCustomApplicationReadme.ts` (geändert)
- `packages/twenty-front/src/modules/applications/utils/getStandardApplicationDescription.ts` (geändert)
- `packages/twenty-front/src/modules/applications/utils/getStandardApplicationReadme.ts` (geändert)
- `packages/twenty-front/src/modules/auth/sign-in-up/components/FooterNote.tsx` (geändert)
- `packages/twenty-front/src/modules/auth/sign-in-up/components/SignInUpGlobalScopeForm.tsx` (geändert)
- `packages/twenty-front/src/modules/auth/sign-in-up/components/__tests__/FooterNote.test.tsx` (neu)
- `packages/twenty-front/src/modules/auth/sign-in-up/components/__tests__/SignInUpGlobalScopeForm.test.tsx` (geändert)
- `packages/twenty-front/src/modules/getting-started/components/GettingStartedBookCallSummary.tsx` (geändert)
- `packages/twenty-front/src/modules/getting-started/components/GettingStartedKeepPlanButton.tsx` (geändert)
- `packages/twenty-front/src/modules/getting-started/components/step-preview/GettingStartedImportPreview.tsx` (geändert)
- `packages/twenty-front/src/modules/getting-started/constants/GettingStartedImportPrompt.ts` (geändert)
- `packages/twenty-front/src/modules/marketplace/components/SettingsApplicationInstallPermissionValidationModal.tsx` (geändert)
- `packages/twenty-front/src/modules/navigation-menu-item/display/link/components/LinkIconWithLinkOverlay.tsx` (geändert)
- `packages/twenty-front/src/modules/navigation-menu-item/display/link/components/__tests__/LinkIconWithLinkOverlay.test.tsx` (neu)
- `packages/twenty-front/src/modules/navigation-menu-item/edit/hooks/useNavigationMenuItemAddOptions.tsx` (geändert)
- `packages/twenty-front/src/modules/navigation/components/MultiWorkspaceDropdown/internal/__tests__/MultiWorkspaceDropdownDefaultComponents.test.tsx` (neu)
- `packages/twenty-front/src/modules/object-record/record-table-widget/components/RecordTableWidgetRelationPickerDropdownContent.tsx` (geändert)
- `packages/twenty-front/src/modules/object-record/record-table-widget/components/__tests__/RecordTableWidgetRelationPickerDropdownContent.test.tsx` (neu)
- `packages/twenty-front/src/modules/onboarding/components/OnboardingInviteTeamSkipDialog.tsx` (geändert)
- `packages/twenty-front/src/modules/onboarding/components/import-contacts/OnboardingImportPreviewCompanies.tsx` (geändert)
- `packages/twenty-front/src/modules/onboarding/components/import-contacts/__tests__/OnboardingImportPreviewCompanies.test.tsx` (neu)
- `packages/twenty-front/src/modules/settings/applications/components/SettingsApplicationIframeMediaPermissionsSection.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/applications/utils/__tests__/getSettingsApplicationsTableRowItems.test.ts` (geändert)
- `packages/twenty-front/src/modules/settings/billing/components/AddPaymentMethodForm.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/billing/components/SettingsBillingPartnerCodeForm.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/billing/constants/SettingsBillingPlanComparisonRows.ts` (geändert)
- `packages/twenty-front/src/modules/settings/billing/hooks/useBillingPortalSession.ts` (geändert)
- `packages/twenty-front/src/modules/settings/billing/hooks/useEndSubscriptionTrialPeriod.ts` (geändert)
- `packages/twenty-front/src/modules/settings/billing/hooks/useHandleCheckoutSession.ts` (geändert)
- `packages/twenty-front/src/modules/settings/billing/hooks/useSubmitSubscriptionPayment.ts` (geändert)
- `packages/twenty-front/src/modules/settings/data-model/constants/SettingsCompositeFieldTypeConfigs.ts` (geändert)
- `packages/twenty-front/src/modules/settings/experience/components/BrowserNotificationSetupDialog.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/experience/components/SettingsExperienceNotificationsTab.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/experience/hooks/useSendBrowserTestNotification.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/hooks/useSettingsNavigationItems.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/mcp/constants/McpSetup.ts` (geändert)
- `packages/twenty-front/src/modules/settings/mcp/utils/__tests__/mcpSetup.test.ts` (geändert)
- `packages/twenty-front/src/modules/settings/mcp/utils/buildMcpSetupCategories.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/mcp/utils/mcpSetup.ts` (geändert)
- `packages/twenty-front/src/modules/settings/search/constants/SettingsSearchPageDefinitions.ts` (geändert)
- `packages/twenty-front/src/modules/settings/security/components/SettingsSecurityAuthProvidersOptionsList.tsx` (geändert)
- `packages/twenty-front/src/modules/settings/security/components/__tests__/SettingsSecurityAuthProvidersOptionsList.test.tsx` (neu)
- `packages/twenty-front/src/modules/settings/workspace/components/ClickTrackingSwitch.tsx` (geändert)
- `packages/twenty-front/src/modules/sign-in-background-mock/components/BackgroundMockTableRow.tsx` (geändert)
- `packages/twenty-front/src/modules/sign-in-background-mock/components/__tests__/BackgroundMockTableRow.test.tsx` (neu)
- `packages/twenty-front/src/modules/spreadsheet-import/steps/components/MatchColumnsStep/components/ColumnGrid.tsx` (geändert)
- `packages/twenty-front/src/modules/ui/layout/page/components/PageCardHeader.tsx` (geändert)
- `packages/twenty-front/src/modules/ui/layout/page/components/__tests__/PageCardHeader.test.tsx` (neu)
- `packages/twenty-front/src/modules/ui/navigation/navigation-drawer/constants/DefaultWorkspaceLogo.ts` (geändert)
- `packages/twenty-front/src/modules/web-push/utils/__tests__/getSystemNotificationSettings.test.ts` (geändert)
- `packages/twenty-front/src/modules/web-push/utils/getSystemNotificationSettings.ts` (geändert)
- `packages/twenty-front/src/modules/workflow/workflow-steps/workflow-actions/form-action/components/WorkflowEditActionFormBuilder.tsx` (geändert)
- `packages/twenty-front/src/pages/auth/SignInUp.tsx` (geändert)
- `packages/twenty-front/src/pages/not-found/NotFound.tsx` (geändert)
- `packages/twenty-front/src/pages/onboarding/ChooseYourPlan.tsx` (geändert)
- `packages/twenty-front/src/pages/onboarding/ImportContacts.tsx` (geändert)
- `packages/twenty-front/src/pages/onboarding/SyncEmails.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/ai/SettingsAI.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/ai/components/SettingsAiModelTiersPreview.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/ai/components/SettingsAiModelsTab.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/applications/SettingsApplications.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/applications/SettingsAvailableApplicationDetails.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/applications/__tests__/SettingsAvailableApplicationDetails.test.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/applications/tabs/SettingsApplicationsAvailableTab.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/applications/tabs/__tests__/SettingsApplicationsAvailableTab.test.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/billing/SettingsUsage.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/billing/SettingsUsageUserDetail.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/communications/SettingsWorkspaceCommunicationGroupChannelDetail.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/community/SettingsCommunity.tsx` (gelöscht)
- `packages/twenty-front/src/pages/settings/community/assets/cover-dark.png` (gelöscht)
- `packages/twenty-front/src/pages/settings/community/assets/cover-light.png` (gelöscht)
- `packages/twenty-front/src/pages/settings/data-model/SettingsObjects.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/developers/SettingsDevelopers.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/enterprise/SettingsEnterprise.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/layout/SettingsLayout.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/legal/SettingsLegal.tsx` (neu)
- `packages/twenty-front/src/pages/settings/legal/__tests__/SettingsLegal.test.tsx` (neu)
- `packages/twenty-front/src/pages/settings/members/SettingsWorkspaceMembers.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/members/tabs/SettingsWorkspaceMembersInviteTab.tsx` (geändert)
- `packages/twenty-front/src/pages/settings/members/tabs/__tests__/SettingsWorkspaceMembersInviteTab.test.tsx` (neu)
- `packages/twenty-front/src/testing/mock-data/generated/metadata/command-menu-items/mock-command-menu-items-data.ts` (geändert)
- `packages/twenty-front/src/utils/__tests__/title-utils.test.ts` (geändert)
- `packages/twenty-front/src/utils/title-utils.ts` (geändert)
- `packages/twenty-front/vite.config.ts` (geändert)

### Server (twenty-server) (52)

- `packages/twenty-server/src/engine/api/common/common-args-processors/data-arg-processor/validator-utils/validate-links-field-or-throw.util.ts` (geändert)
- `packages/twenty-server/src/engine/api/graphql/__tests__/graphql-yoga-cors.spec.ts` (neu)
- `packages/twenty-server/src/engine/api/graphql/admin-panel.module-factory.ts` (geändert)
- `packages/twenty-server/src/engine/api/graphql/graphql-config/graphql-config.service.ts` (geändert)
- `packages/twenty-server/src/engine/api/graphql/metadata.module-factory.ts` (geändert)
- `packages/twenty-server/src/engine/api/mcp/constants/mcp-server-info.constant.ts` (geändert)
- `packages/twenty-server/src/engine/api/mcp/utils/__tests__/build-mcp-server-instructions.util.spec.ts` (geändert)
- `packages/twenty-server/src/engine/api/mcp/utils/build-mcp-generic-mode-instructions.util.ts` (geändert)
- `packages/twenty-server/src/engine/api/mcp/utils/build-mcp-server-instructions.util.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/application/application-marketplace/constants/marketplace-connect-listings.constant.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/application/application-marketplace/utils/__tests__/find-marketplace-connect-listing.util.spec.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/application/application-oauth/verified-oauth-client/utils/__tests__/find-marketplace-connect-listing-for-registration.util.spec.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/application/application-package/application-version-validation.service.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/application/application-registration/application-registration.exception.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/application/application.exception.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/application/connection-provider/oauth-discovery/utils/build-oauth-discovery-client-metadata.util.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/approved-access-domain/services/approved-access-domain.service.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/auth/services/auth.service.spec.ts` (neu)
- `packages/twenty-server/src/engine/core-modules/auth/services/auth.service.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/auth/services/sign-in-up.service.spec.ts` (neu)
- `packages/twenty-server/src/engine/core-modules/auth/services/sign-in-up.service.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/email-verification/services/email-verification.service.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/email/__tests__/email-templates-rendering.spec.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/getting-started/constants/getting-started-step-content.constant.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/open-api/utils/__tests__/base-schema.util.spec.ts` (neu)
- `packages/twenty-server/src/engine/core-modules/open-api/utils/base-schema.util.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/public-domain/public-domain.exception.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/tool-provider/constants/common-preload-tools.const.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/tool-provider/providers/action-tool.provider.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/tool/tools/code-interpreter-tool/twenty-mcp-helper.constant.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/twenty-config/config-variables.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/twenty-config/utils/__tests__/is-env-only-config-var.util.spec.ts` (neu)
- `packages/twenty-server/src/engine/core-modules/two-factor-authentication/two-factor-authentication.service.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/user-workspace/user-workspace.service.spec.ts` (neu)
- `packages/twenty-server/src/engine/core-modules/user-workspace/user-workspace.service.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/well-known/utils/__tests__/build-api-catalog.util.spec.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/well-known/utils/__tests__/build-mcp-server-card.util.spec.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/well-known/utils/build-mcp-server-card.util.ts` (geändert)
- `packages/twenty-server/src/engine/core-modules/workspace-invitation/services/workspace-invitation.service.ts` (geändert)
- `packages/twenty-server/src/engine/metadata-modules/ai/ai-agent-execution/constants/agent-run-base-system-prompt.constant.ts` (geändert)
- `packages/twenty-server/src/engine/metadata-modules/ai/ai-agent-trigger/constants/agent-trigger-base-system-prompt.constant.ts` (geändert)
- `packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/constants/chat-system-prompts.constant.ts` (geändert)
- `packages/twenty-server/src/engine/metadata-modules/index-metadata/services/index-metadata.service.ts` (geändert)
- `packages/twenty-server/src/engine/workspace-manager/dev-seeder/core/utils/__tests__/customer-visible-branding.spec.ts` (neu)
- `packages/twenty-server/src/engine/workspace-manager/dev-seeder/core/utils/get-navigation-menu-item-data-seeds.util.ts` (geändert)
- `packages/twenty-server/src/engine/workspace-manager/dev-seeder/core/utils/get-page-layout-widget-data-seeds.util.ts` (geändert)
- `packages/twenty-server/src/engine/workspace-manager/standard-objects-prefill-data/utils/prefill-people.util.ts` (geändert)
- `packages/twenty-server/src/engine/workspace-manager/standard-objects-prefill-data/utils/prefill-workflows.util.ts` (geändert)
- `packages/twenty-server/src/engine/workspace-manager/twenty-standard-application/constants/standard-command-menu-item.constant.ts` (geändert)
- `packages/twenty-server/src/engine/workspace-manager/twenty-standard-application/utils/page-layout-widget/compute-my-first-dashboard-widgets.util.ts` (geändert)
- `packages/twenty-server/src/modules/calendar/calendar-event-creation-manager/drivers/caldav/services/caldav-create-event.service.ts` (geändert)
- `packages/twenty-server/src/modules/workflow/workflow-executor/workflow-actions/ai-agent/constants/workflow-base-system-prompt.constant.ts` (geändert)

### E-Mails (twenty-emails) (10)

- `packages/twenty-emails/src/components/BaseHead.tsx` (geändert)
- `packages/twenty-emails/src/components/Footer.tsx` (geändert)
- `packages/twenty-emails/src/components/Logo.tsx` (geändert)
- `packages/twenty-emails/src/components/WhatIsTwenty.tsx` (geändert)
- `packages/twenty-emails/src/constants/DefaultWorkspaceLogo.ts` (geändert)
- `packages/twenty-emails/src/emails/billing-trial-converting.email.tsx` (geändert)
- `packages/twenty-emails/src/emails/clean-suspended-workspace.email.tsx` (geändert)
- `packages/twenty-emails/src/emails/password-update-notify.email.tsx` (geändert)
- `packages/twenty-emails/src/emails/send-email-verification-link.email.tsx` (geändert)
- `packages/twenty-emails/src/emails/send-invite-link.email.tsx` (geändert)

### CI, Doku, Sonstiges (5)

- `.github/workflows/build-product-image.yml` (neu)
- `.github/workflows/ci-product.yaml` (neu)
- `.github/workflows/release-product.yaml` (neu)
- `docs/product/rebranding.md` (neu)
- `yarn.lock` (geändert)

### Generierte Dateien

Nicht von Hand gepflegt. Kataloge entstehen durch `lingui extract` und `lingui compile`, Bilder durch `generate-brand-assets.mjs`.

- `packages/twenty-emails/src/locales/`: 35 Dateien
- `packages/twenty-emails/src/locales/ generated/`: 35 Dateien
- `packages/twenty-front/public/images/brand/`: 18 Dateien
- `packages/twenty-front/public/images/icons/android/`: 6 Dateien
- `packages/twenty-front/public/images/icons/ios/`: 26 Dateien
- `packages/twenty-front/public/images/icons/pwa/`: 13 Dateien
- `packages/twenty-front/public/images/icons/windows11/`: 80 Dateien
- `packages/twenty-front/src/locales/`: 36 Dateien
- `packages/twenty-front/src/locales/ generated/`: 35 Dateien
- `packages/twenty-server/src/engine/core-modules/i18n/locales/`: 36 Dateien
- `packages/twenty-server/src/engine/core-modules/i18n/locales/ generated/`: 35 Dateien
