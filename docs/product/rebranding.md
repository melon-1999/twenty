# Product Rebranding

Stand: 2026-09-12, Branch `product/rebrand` (Basis: upstream `twentyhq/twenty` main `b782836bca`, = Release `twenty/v2.40.0` + 5 Commits).

Prinzip: **Upstream-Kompatibilität > kosmetische Abstraktion.** So wenig Core-Diff wie möglich, so viel sichtbares Rebranding wie nötig. Interne technische Namen (`twenty-server`, `twenty-front`, Paketnamen, Imports, DB-Namen, Klassen) bleiben unverändert.

## Architektur

Twenty besitzt **keinen** eingebauten White-Label-/Branding-Mechanismus (verifiziert auf v2.40: keine `appName`/`brandName`/`whiteLabel`-Felder in ClientConfig, keine Appearance-Einstellungen außer Dark/Light). Deshalb eine minimale eigene Schicht:

### Zentrale Branding-Konfiguration

**`packages/twenty-shared/src/constants/ProductBranding.ts`** (neue Datei, kein Konfliktpotenzial)

Exportiert `PRODUCT_BRANDING` mit: `name`, `shortName`, `description`, `websiteUrl`, `supportUrl`, `sourceCodeUrl`, `legalTermsUrl`, `legalPrivacyUrl`, `legalDpaUrl`, `supportEmail`, `emailLogoUrl`, `defaultWorkspaceLogoUrl`, `legalEntityLine`, `legalEntityLocationLine`.

`twenty-shared` wird von `twenty-front`, `twenty-server` und `twenty-emails` konsumiert — eine Quelle für alle drei Oberflächen. Nach Änderung: `npx nx build twenty-shared` (regeneriert auch den Barrel-Export).

Produktname ist final: **Novi CRM by Novicode** (`name: 'Novi CRM'`, `shortName: 'Novi'`, `slug: 'novi'`, `legalEntityLine: 'Novicode'`). Verbotene Schreibweisen (NoviCRM, Novicode CRM, "Novi CRM CRM") werden vom Leak-Test erzwungen. Die Domains sind jetzt real: `websiteUrl`/`supportUrl`/`supportEmail`/`legalPrivacyUrl` zeigen auf `novicode.de` (verifiziert: `/impressum`, `/datenschutz`, `/kontakt`), `emailLogoUrl`/`defaultWorkspaceLogoUrl`/`sourceDownloadUrl` auf `assets.melondevsolutions.cloud`. `legalTermsUrl`/`legalDpaUrl` sind noch leer (`''`) — es existieren keine Nutzungsbedingungen/DPA-Dokumente; Konsumenten blenden die Links aus, solange die URLs leer sind (siehe unten). Der Production Guard blockt weiterhin bei `YourCRM`/`example.com`/`support@example.com`/beweglichen `raw.githubusercontent.com`-Refs, ist aber durch die echten Domains nicht mehr aktiv (kein offener Platzhalter mehr in `ProductBranding.ts`).

### Statische Dateien (können nicht aus TS lesen)

- `packages/twenty-front/index.html` — `<title>`, Meta/OpenGraph/Twitter-Tags (Titel auf `Novi CRM` gesetzt; Descriptions generisch, og:image/twitter:image auf `assets.melondevsolutions.cloud/novi/brand/social-card.png`)
- `packages/twenty-front/public/manifest.json` — PWA `name: Novi CRM`/`short_name: Novi`
- `packages/twenty-website/public/llms.txt` und `public/.well-known/mcp/server-card.json` — auf Novi CRM/`com.novi/novi` gesetzt

`index.html` og:image/twitter:image ist jetzt auf `assets.melondevsolutions.cloud/novi/brand/social-card.png` gesetzt. Weiterhin offen (eigene Surface, `twenty-website`, nicht Teil dieses Rebrandings): `server-card.json` `websiteUrl` (www.example.com); siehe auch Open Item 14 (`com.novi`-Namespace).

### Assets

Kanonische Austauschstelle: **`packages/twenty-front/public/images/brand/logo.svg`** (trägt jetzt die finale Novi-Marke: dunkle Kachel + weißes N, kein Platzhalter mehr).

Generator: **`packages/twenty-front/scripts/generate-brand-assets.mjs`** — regeneriert aus `logo.svg`:

- alle PWA-/App-Icons in `public/images/icons/{android,ios,windows11}/` (~120 PNGs, Pfade unverändert, in-place ersetzt)
- `public/images/integrations/twenty-logo.svg` (In-App-Marke: Onboarding-Header, Splash-Loader, Import-Badge, OAuth-Consent — Dateiname bewusst beibehalten, damit kein Code-Diff entsteht)
- `public/images/brand/social-card.png` (og:image/twitter:image) — wird jetzt aus `brand/wordmark-horizontal.png` zusammengesetzt, nicht mehr aus `logo.svg`

Workflow beim finalen Logo: `logo.svg` ersetzen → bei geänderten Wortmarken-SVGs zuerst `node packages/twenty-front/scripts/generate-brand-assets.mjs --brand-pngs-only` (regeneriert `wordmark-horizontal.png` & Co.) → dann `node packages/twenty-front/scripts/generate-brand-assets.mjs` im vollen Modus → committen.

`packages/twenty-website/src/app/favicon.ico` und `packages/twenty-website/public/images/og/default.png` werden vom Script nicht angefasst und bleiben manuell gepflegt (Favicon: 32x32 PNG-in-ICO aus `logo.svg`; `og/default.png` = Kopie von `brand/social-card.png`) — bei jeder Logo-/Wortmarken-Änderung von Hand nachziehen.

### Farbe / Theme

**Bewusst nicht geändert** (kein Brand-Farbwert definiert). Mechanismus ist vorhanden und dokumentiert:

- `packages/twenty-ui/design-tokens/accent.ts` — alle Accent-Slots aliasen `COLOR_TOKENS.blueN`. Eine Brand-Farbe = diese ~18 Zeilen auf eine andere Hue-Rampe zeigen (oder eigene Rampe in `design-tokens/color/` ergänzen), dann `npx nx generateTokens twenty-ui`.
- Generierte Dateien (`packages/twenty-ui/src/theme/constants/*`) nie von Hand editieren.
- Duplikat beachten: `index.html` inlined Pre-Hydration-Hintergrundfarben (`#1b1b1b`/`#fcfcfc`).

### E-Mail-Absender

`EMAIL_FROM_NAME` defaultet jetzt auf `PRODUCT_BRANDING.name` (`Novi CRM`) in `config-variables.ts` — eine Instanz ohne `.env`-Eintrag sendet nicht länger "Felix from Twenty". `.env` bleibt optionaler Override:

```text
EMAIL_FROM_NAME="Novi CRM"
EMAIL_FROM_ADDRESS=noreply@yourdomain.com
```

`EMAIL_FROM_ADDRESS` defaultet upstream auf den Platzhalter `noreply@yourdomain.com` — sobald eine Instanz SMTP hat, zwingend eine echte, zustellbare Adresse der eigenen Domain setzen (sonst Absender-Platzhalter in Kunden-Mails, SPF/DMARC-Fehler).

## Austauschbare Werte (Checkliste fürs finale Branding)

| Was | Wo |
|---|---|
| Produktname | ERLEDIGT (Novi CRM) — `ProductBranding.ts` + `index.html` + `manifest.json` |
| Logo | `public/images/brand/logo.svg` + Script laufen lassen |
| Favicon/App-Icons | automatisch aus Logo (Script) |
| Social Card | automatisch aus Logo (Script) |
| E-Mail-Logo (extern gehostete URL) | ERLEDIGT — `PRODUCT_BRANDING.emailLogoUrl` = `assets.melondevsolutions.cloud/novi/brand/email-logo.png` (Quelle: `public/images/brand/icon-dark.png`) |
| Default-Workspace-Logo in E-Mails | ERLEDIGT — `PRODUCT_BRANDING.defaultWorkspaceLogoUrl` = `assets.melondevsolutions.cloud/novi/brand/workspace-logo.png` (gleiche Quelle) |
| Website/Support/Legal-URLs | ERLEDIGT (novicode.de) — `ProductBranding.ts`; `legalTermsUrl`/`legalDpaUrl` bleiben `''` bis die Dokumente existieren (Links dann ausgeblendet) |
| Source-Download-URL | ERLEDIGT — `assets.melondevsolutions.cloud/novi/source/product-v<version>.tar.gz`; pro Release befüllen (siehe Open Item 9) |
| Absendername E-Mails | Default `PRODUCT_BRANDING.name`; `.env` `EMAIL_FROM_NAME` als Override |
| Farben | `twenty-ui/design-tokens/accent.ts` + `generateTokens` |

## Geänderte Twenty-Core-Dateien (Upstream-Kompatibilität)

Konfliktrisiko: LOW = trivial (1–3 Zeilen, stabiler Code), MEDIUM = Datei ändert sich upstream öfter oder Diff ist größer.

### Neu (kein Konfliktrisiko)

- `packages/twenty-shared/src/constants/ProductBranding.ts`
- `packages/twenty-front/public/images/brand/logo.svg`, `social-card.png`
- `packages/twenty-front/scripts/generate-brand-assets.mjs`
- `docs/product/rebranding.md`
- `.github/workflows/build-product-image.yml` (Docker-Image-Build, siehe CI und Release unten)

### Frontend

| Datei | Grund | Art | Risiko |
|---|---|---|---|
| `index.html` | Titel/Meta/OG | Textwerte ersetzt | LOW |
| `public/manifest.json` | PWA-Name | 2 Werte | LOW |
| `src/utils/title-utils.ts` | Tab-Titel-Fallback | 1 Zeile + Import | LOW |
| `src/pages/not-found/NotFound.tsx` | 404-Titel | 1 String | LOW |
| `.../navigation-drawer/constants/DefaultWorkspaceLogo.ts` | Fallback-Logo (Favicon, Workspace-Switcher) | URL → lokaler Pfad | LOW |
| `src/modules/auth/sign-in-up/components/FooterNote.tsx` | Legal-Links + Brandname Login | 5 hrefs + 1 String | MEDIUM |
| `src/pages/auth/SignInUp.tsx` | "Welcome to Twenty" | 1 String | MEDIUM |
| `src/pages/settings/community/SettingsCommunity.tsx` | Marketing-Links → eigene Ziele, Source-Code-Karte | Kartenliste | MEDIUM |
| `src/modules/applications/utils/getStandardApplicationDescription.ts` | Produktname in App-Beschreibung | 4 Stellen | MEDIUM |
| `src/pages/settings/ai/components/SettingsAiModelsTab.tsx` | 2 Beschreibungen | 2 Strings | MEDIUM |
| `.../MatchColumnsStep/components/ColumnGrid.tsx` | "Twenty fields" | 1 String | LOW |
| `.../timeline-activities/utils/getTimelineActivityAuthorFullName.ts` | System-Autor | 1 Zeile | LOW |
| `.../settings/mcp/constants/McpSetup.ts` | Connector-Anzeigename | 1 Wert | LOW |
| `.../settings/mcp/utils/mcpSetup.ts` | Beschreibung | 1 String | LOW |
| `.../settings/mcp/utils/buildMcpSetupCategories.tsx` | 12 Client-Beschreibungen | Strings parametrisiert | MEDIUM |
| `public/images/icons/**`, `public/images/integrations/twenty-logo.svg` | Icon-Assets | binär, per Script regenerierbar | LOW (bei Konflikt: ours + Script) |
| `src/locales/**` | Kataloge | generiert (`lingui extract/compile`) | bei Konflikt neu generieren |

### E-Mails (`packages/twenty-emails`)

| Datei | Grund | Risiko |
|---|---|---|
| `src/components/Logo.tsx` | Logo-URL + alt | LOW |
| `src/components/Footer.tsx` | 4 Links + Legal-Zeile | MEDIUM |
| `src/components/BaseHead.tsx` | E-Mail-Titel | LOW |
| `src/components/WhatIsTwenty.tsx` | Copy parametrisiert | LOW |
| `src/constants/DefaultWorkspaceLogo.ts` | Fallback-Logo | LOW |
| `src/emails/send-invite-link.email.tsx` | Titel-String | LOW |
| `src/emails/send-email-verification-link.email.tsx` | 2 Copy-Strings | LOW |
| `src/emails/password-update-notify.email.tsx` | CTA-Label | LOW |
| `src/emails/clean-suspended-workspace.email.tsx` | Copy + CTA-href | LOW |
| `src/emails/billing-trial-converting.email.tsx` | Produktname parametrisiert (`{productName}`) | LOW |
| `src/locales/**` | Kataloge | generiert, neu generieren |

### Server (`packages/twenty-server`)

| Datei | Grund | Risiko |
|---|---|---|
| `.../workspace-invitation/services/workspace-invitation.service.ts` | Betreff + "(via …)" | MEDIUM |
| `.../twenty-config/config-variables.ts` | `EMAIL_FROM_NAME`-Default = `PRODUCT_BRANDING.name` | MEDIUM |
| `.../ai/ai-chat/constants/chat-system-prompts.constant.ts` | Produktname in AI-System-Prompt (7 Stellen) | MEDIUM |
| `src/modules/workflow/workflow-executor/workflow-actions/ai-agent/constants/workflow-base-system-prompt.constant.ts` | Produktname | LOW |
| `.../ai/ai-agent-execution/constants/agent-run-base-system-prompt.constant.ts` | Produktname | LOW |
| `.../api/mcp/utils/build-mcp-server-instructions.util.ts` | Produktname in MCP-Instructions (3 Stellen) | LOW |
| `.../application/application.exception.ts` | Produktname in Fehlermeldung | LOW |
| `.../application/application-registration/application-registration.exception.ts` | Produktname in Fehlermeldung | LOW |
| `.../index-metadata/services/index-metadata.service.ts` | Produktname in Fehlermeldung | LOW |
| `.../email-verification/services/email-verification.service.ts` | Betreff | MEDIUM |
| `.../approved-access-domain/services/approved-access-domain.service.ts` | "(via …)" | LOW |
| `.../two-factor-authentication/two-factor-authentication.service.ts` | TOTP-Issuer (Authenticator-App) | MEDIUM |
| `.../api/mcp/constants/mcp-server-info.const.ts` | MCP-Servername | LOW |
| `.../well-known/utils/build-mcp-server-card.util.ts` | öffentliche Server-Card | LOW |
| `.../open-api/utils/base-schema.util.ts` | API-Titel, Kontakt, externalDocs (Lizenz-Links unverändert) | MEDIUM |
| `.../caldav/services/caldav-create-event.service.ts` | ICS prodId | LOW |
| `.../i18n/locales/**` | Kataloge | generiert, neu generieren |

Merge-Strategie bei Upstream-Updates: Kataloge und Icon-PNGs immer neu generieren statt mergen; die Code-Dateien sind jeweils 1–5-Zeilen-Diffs, die sich trivial neu anwenden lassen.

## Bewusst NICHT geändert

- **Docs-Links** (`docs.twenty.com`, `DOCUMENTATION_BASE_URL`): technische Doku, bleibt korrekt (Kategorie B).
- **Billing-UI-Toasts** ("contact Twenty team"), Plan-Vergleich (`yourco.twenty.com`): nur mit Twenty-Cloud-Billing sichtbar, Self-Host zeigt sie nie. Dahinterliegende Server-Billing-Engine ist Enterprise.
- **DPA-Feature** (Settings → Legal): generiert rechtliche Dokumente von Twenty.com PBC mit deren Signatar — Rebranding wäre Verfälschung fremder Rechtsdokumente. Unberührt; bei Bedarf später ausblenden.
- **SettingsEnterprise-Copy**, `ENTERPRISE_API_URL`, Enterprise-Key-Validierung: betrifft Twentys Lizenzsystem.
- **`twenty-icons.com`** (Favicon-Service für Firmenlogos): funktionaler Dienst, per `ALLOW_REQUESTS_TO_TWENTY_ICONS=false` abschaltbar; geprüft in `search.service.ts`, `navigation-menu-item-record-identifier.service.ts`, `client-config.service.ts` **und jetzt auch** `SignInUpService.uploadInferredWorkspaceLogo` (`sign-in-up.service.ts`). **Behoben (vormals Datenschutz-Befund, live beobachtet):** Bei Workspace-Erstellung baute dieser Pfad die `TWENTY_ICONS_BASE_URL`-URL (`packages/twenty-shared/src/constants/TwentyIconsBaseUrl.ts`) inline und lud sie ungefragt hoch, ohne das Flag zu konsultieren — z. B. Fetch von `twenty-icons.com/testfirma.de` beobachtet. Der Aufruf prüft das Flag nun vorab; bei `false` bleibt das Workspace-Logo einfach unset (Frontend fällt bereits auf den Initialen-Avatar zurück). (`getLogoUrlFromDomainName` / `getLinkFaviconUrl` sind separate Utils; ihre Front-Aufrufer prüfen das Flag über die Client-Config, siehe Open Item 18.) **Deployment-Hinweis:** Auf Novi-Kundeninstanzen `ALLOW_REQUESTS_TO_TWENTY_ICONS=false` per Config setzen (Upstream-Default des Flags bleibt unverändert `true`).
- **Interne Fehlermeldungen/Logs** ("Twenty server", CORS-Warnung), AI-System-Prompts, `IconTwentyStar` (generisches Stern-Glyph), Dev-Seeder-Daten, Vimeo-Tutorial-Videos, Admin-Panel-Docker-Hub-Link.
- **Theme-Farben** (siehe oben).
- **`EMAIL_FROM_NAME`-Default** in `config-variables.ts` (per env übersteuern, Datei mit hoher Upstream-Churn).
- **`IS_MULTIWORKSPACE_ENABLED`** trägt jetzt fork-eigenes `isEnvOnly: true` in `config-variables.ts` (ebenfalls Datei mit hoher Upstream-Churn) — bei Rebase beachten.

## Enterprise (`@license Enterprise`)

**Keine Enterprise-lizenzierte Datei wurde verändert.** Keine Guards/Checks entfernt, nichts freigeschaltet.

Beim Rebranding gestreift und bewusst vermieden:

- `billing-reminder.service.ts` (Enterprise): enthält 3 Betreffzeilen mit "Twenty" ("Your Twenty trial is ending soon" u. a.). **Nicht geändert.** Nur relevant bei aktiviertem Twenty-Cloud-Billing. Open-Source-Alternative: keine nötig (Self-Host sendet diese Mails nicht). Empfehlung: unangetastet lassen.
- SSO-Login-UI (`SignInUpSsoIdentityProviderSelection.tsx` u. a., Enterprise): enthält kein Branding, unberührt. Die AGPL-Datei `FooterNote.tsx` auf demselben Screen wurde geändert.
- Custom-Domain-, RLS-, Billing-Module: nicht berührt.

## Lizenz / Open Source

- `license`-Datei, alle Copyright-Hinweise, AGPL-/MIT-/Enterprise-Marker: **unverändert**.
- OpenAPI-Schema behält AGPL-Lizenz-Link und Code-of-Conduct-Link auf `github.com/twentyhq/twenty` (Kategorie A).
- Sichtbarer Source-Link (AGPL §13): "Source code"-Karte in Settings → Community sowie "Source code"-Link im Footer jeder Transaktions-E-Mail, beide auf `PRODUCT_BRANDING.sourceCodeUrl` (aktuell `github.com/melon-1999/twenty` — muss öffentlich bleiben bzw. auf ein öffentliches Repo mit dem laufenden Stand zeigen, solange die Instanz von Dritten genutzt wird).
- Es wurden keine Lizenz-/Copyright-Informationen entfernt oder verfälscht.

## Branch-Schutz und Sync-Prozess

`main` spiegelt ausschließlich den offiziellen Twenty-Upstream. Branch-Protection ist auf GitHub aktiv (per API gesetzt, Stand 2026-09-12):

- Force-Pushes verboten, Löschen verboten, lineare History erzwungen, gilt auch für Admins (`enforce_admins`).
- Direkte Feature-Commits auf `main` sind damit technisch nur als Fast-Forward möglich; per Konvention ist der einzige erlaubte Push der Upstream-Sync:

```bash
git fetch upstream
git push origin upstream/main:main
```

Feature-/Produktarbeit ausschließlich auf `product/*`-Branches.

## CI und Release

- **`.github/workflows/ci-product.yaml`** (neu): läuft bei Push/PR auf `product/**`. Baut twenty-shared/-emails/-server/-front, Typecheck front+server, Lint (diff-with-main + shared/emails), Branding-Unit-Tests, ein eigener Job mit Lint, Typecheck und Unit-Tests für das Sales Kit, und verifiziert, dass der Production-Branding-Guard aktiv ist (Build ohne Opt-out-Flag muss fehlschlagen, solange Platzhalter aktiv sind).
- **`.github/workflows/release-product.yaml`** (neu): läuft bei Tags `product/v*`. Prüft Tag == `product/v${PRODUCT_VERSION}`, baut front OHNE `ALLOW_PLACEHOLDER_BRANDING` (Production-Gate: Release schlägt fehl, solange Platzhalter aktiv — bei `product/v0.1.0` gewollt rot), erstellt bei Erfolg ein GitHub-Release.
- **`.github/workflows/build-product-image.yml`** (neu, Vorbild: `build-fork-image.yml` auf `legacy/custom-crm-v1-2026-09`): läuft bei Push auf `product/rebrand` und `product/sales-kit` (Pfade `packages/**` + die Workflow-Datei) und per `workflow_dispatch`. Baut den `twenty`-Target aus `packages/twenty-docker/twenty/Dockerfile` und pusht nach `ghcr.io/${{ github.repository_owner }}/novi-crm` (öffentlich) mit Tags `sha-<kurz>` und dem Branchnamen (`product-rebrand`, `product-sales-kit`); `APP_VERSION` kommt aus `PRODUCT_VERSION` (`ProductVersion.ts`, gleiches `sed` wie `release-product.yaml`). Setzt **nicht** `ALLOW_PLACEHOLDER_BRANDING` — baut also mit dem echten Production-Branding-Gate. Hinweis: `.dockerignore` schließt `packages/twenty-front/build` nicht aus; der Dockerfile-Escape-Hatch (Zeile ~72–74: nutzt einen vorhandenen `packages/twenty-front/build`-Ordner statt neu zu bauen, falls er im Build-Context liegt) greift auf GitHub-hosted Runnern nicht, weil `actions/checkout` frisch klont und kein Schritt vorher `nx build twenty-front` auf dem Host ausführt — auf einem wiederverwendeten/self-hosted Runner mit Altlasten wäre das ein Risiko.

## Production Branding Guard

- Logik: `packages/twenty-shared/src/utils/branding/findPlaceholderBrandingViolations.ts` (+ Tests). Erkennt `YourCRM`, `example.com`, `support@example.com` und `raw.githubusercontent.com`-URLs, die auf bewegliche Refs statt `product/v*`-Tags zeigen.
- Enforcement: Vite-Plugin `packages/twenty-front/src/config/assertProductionBrandingPlugin.ts`, eingehängt in `vite.config.ts` (2-Zeilen-Diff). Blockt `vite build` im Mode `production` und prüft zusätzlich `index.html`, `public/manifest.json` sowie `DOCUMENTATION_BASE_URL`; der Release-Workflow prüft dieselben Werte serverseitig.
- Stand: Mit den echten `novicode.de`/`assets.melondevsolutions.cloud`-Domains liegt kein vom Guard erkannter Platzhalter mehr vor — ein Production-Build (`npx nx build twenty-front`, ohne `ALLOW_PLACEHOLDER_BRANDING`) läuft jetzt durch. Der CI-Negativtest in `ci-product.yaml` erkennt das (`grep`-Check auf `websiteUrl: 'https://example.com'`) und deaktiviert sich selbst, statt fehlzuschlagen. Verbleibender Release-Blocker ist nicht der Guard, sondern fehlende Terms/DPA-Dokumente (`legalTermsUrl`/`legalDpaUrl` bleiben `''`, Links dazu sind ausgeblendet, siehe Open Item 4).
- Dev-Server (`nx start twenty-front`) ist nie betroffen. CI-/Test-Builds setzen `ALLOW_PLACEHOLDER_BRANDING=true`; Deployment-Pipelines dürfen das Flag nicht setzen.

## Versionierung / Source-Link

- `PRODUCT_VERSION` in `ProductBranding.ts` ist die Produktversion; `PRODUCT_RELEASE_TAG` = `product/v${PRODUCT_VERSION}`.
- `PRODUCT_BRANDING.sourceCodeUrl` zeigt auf `…/tree/product/v<version>` (exakt deployter Stand, AGPL §13), `repositoryUrl` auf das Repo-Root (Releases-Link, MCP-Server-Card).
- `emailLogoUrl`/`defaultWorkspaceLogoUrl` sind an denselben Tag gepinnt statt an einen Branch.
- Release-Ablauf: `PRODUCT_VERSION` bumpen → committen → `git tag product/v<version>` auf den Commit → Tag pushen. Der Release-Workflow validiert die Übereinstimmung.
- Aktuell `0.3.1` (`ProductVersion.ts`): Standardsprache je Instanz. Davor `0.3.0`: Twenty 2.75 mit Sales Kit, erster Stand für eine Kundeninstanz. Davor `0.2.1`, Bump von 0.2.0, weil der deployte Commit `0.2.0` meldete, `product/v0.2.0` aber auf einen älteren Commit (`e86b7bc4b6`) zeigt — Version, Tag und Source-Tarball müssen denselben Stand beschreiben.
- **Tag und Tarball = deployter Commit**: `product/v<version>` muss exakt auf den Commit-SHA zeigen, aus dem das deployte Image gebaut wurde (Image-Tag `sha-<kurz>`); nie nachträglich weitere Commits mit derselben Version deployen. Den Source-Tarball aus genau diesem SHA erzeugen (`git archive --format=tar.gz -o product-v<version>.tar.gz <deployter-SHA>`), nicht aus einem Branch-Head.

## SaaS Product Cleanup (v0.2.0)

Kundenoberfläche vollständig von Twenty-/OSS-Projekt-Spuren bereinigt:

- **Community-Seite entfernt**: `/settings/community` leitet auf den neuen Legal-Bereich um; Nav-Item ersetzt. `SettingsCommunity.tsx` (GitHub-Icon, Source-/Changelog-Links) war danach komplett unreferenziert und wurde gelöscht. Labs (`SettingsLabContent`) war nur dort eingebunden und ist damit unerreichbar; `PUBLIC_FEATURE_FLAGS` serverseitig unangetastet.
- **Legal-Bereich** (`/settings/legal`, Nav "Other → Legal"): Datenschutz, Nutzungsbedingungen (Karte ausgeblendet solange `legalTermsUrl` leer ist, siehe Open Item 4), Software-Lizenzen-Hinweis (AGPL-3.0/MIT) + "Quellcode dieser Version herunterladen" über `PRODUCT_BRANDING.sourceDownloadUrl` (eigene Domain, `assets.melondevsolutions.cloud/novi/source/…`). Versionsanzeige ohne GitHub-Branding. DPA-Routen (`/settings/legal/dpa*`, `/dpa`) leiten auf Legal um — die Twenty-PBC-DPA-Dokumente (Servercode unangetastet) sind für Kunden unerreichbar.
- **GitHub für Kunden unsichtbar**: E-Mail-Footer Source-Link → `sourceDownloadUrl`; harte `docs.twenty.com`-Footer-Links entfernt (ersetzt durch Support); MCP-Server-Card ohne `repository`-Block, Name `com.<slug>/<slug>`; MCP-Client-Slug `twenty` → `PRODUCT_BRANDING.slug`; ChatGPT-Karte (Twenty-App auf chatgpt.com) entfernt; Beispieldaten (`tim@twenty.com`, `github.com/twentyhq`) neutralisiert; Dev-Scaffolding-Abschnitte (`create-twenty-app`, twenty.com-Doku-Links) aus App-Beschreibungen entfernt. `sourceCodeUrl` (GitHub-Tag) bleibt als interne Operator-Referenz ohne Kunden-Konsument.
- **Navigation "Documentation"** (docs.twenty.com) entfernt. `DOCUMENTATION_BASE_URL` (twenty-shared) zeigt jetzt auf `https://novicode.de/kontakt#` (kein Doku-Inhalt vorhanden, das `#` macht jeden angehängten Pfad zu einem Fragment, landet also auf der Kontaktseite statt einem 404); alle kontextuellen "Learn more"-Doku-Links (Workflow-Form-Builder, AI-Setup, Billing-Credits, Apps-Developer-Tab, "My first dashboard"-Note, OpenAPI/MCP-Doku-Links) laufen darüber. Eigene Doku-Inhalte sind Open Item (siehe Open Item 10).
- **Enterprise/Billing**: Route-/Komponenten-Gates ergänzt, keine Guards entfernt: `ChooseYourPlan` (`/plan-required`) leitet ohne aktiviertes Billing auf die App um; `SettingsUsage`/`SettingsUsageUserDetail` erhalten denselben `isBillingEnabled`-Redirect wie die übrigen Billing-Seiten. Enterprise-Seite/-Tab war bereits über `canAccessFullAdminPanel`-Routen-Existenz gegated (verifiziert). **0 `@license Enterprise`-Dateien geändert.**
- **Externe Requests**: `TELEMETRY_ENABLED` Default `false` (vorher: PII — Name/E-Mail jedes Signups — an twenty-telemetry.com); `MARKETPLACE_CATALOG_SYNC_CRON_ENABLED` Default `false` (vorher: automatischer Import der `@twentyhq/*`-Apps mit Twenty-Support-/Terms-/GitHub-Links von npmjs.org — Marketplace jetzt kuratiert/opt-in); `search_help_center`-AI-Tool nicht mehr automatisch registriert (sendete Kunden-Suchanfragen an twenty-help-search.com; Toolklasse bleibt, nur Announcement entfernt). Bewusst aktiv gelassen: `twenty-icons.com` (Company-Logo-Auflösung, per `ALLOW_REQUESTS_TO_TWENTY_ICONS=false` abschaltbar), Docker-Hub-Versionscheck (nur Admin-Panel/Operator).
- **Produkt-Polish**: 6 Twenty-Vimeo-Walkthrough-Videos aus Settings-Hero-Karten entfernt (`tabs={[]}`, Muster existierte upstream); "Beta"-Badge im Onboarding-Schritt "Install your first apps" entfernt; SOC2/GDPR-Trust-Badges aus dem Import-Onboarding entfernt (nicht belegte Compliance-Claims).
- **Review-Fixes**: OpenAPI `termsOfService` zeigt auf `PRODUCT_BRANDING.legalTermsUrl`, sofern gesetzt — solange das Dokument fehlt (`''`), wird das Feld weggelassen statt eine leere URL zu publizieren (der AGPL-`license`-Link auf github.com/twentyhq bleibt als einzige bewusste GitHub-Referenz im OpenAPI-Schema); Standard-"Helper"-Agent neutral umformuliert (hing am entfernten `search_help_center`-Tool); Cmd+K-Eintrag "Community" → "Legal"; og:image absolut auf `assets.melondevsolutions.cloud` (Guard-gesichert); Release-Workflow prüft Branding-Platzhalter zusätzlich serverseitig (twenty-shared, unabhängig vom Front-Build).
- **Bewusst tote Dateien** (kein Route-Konsument mehr, für minimalen Upstream-Diff behalten): `SettingsLegalDpa.tsx`, `SettingsLegalDpaNew.tsx`, `OnboardingTrustBadges.tsx`, `SettingsLabContent.tsx` (einziger Konsument war die gelöschte Community-Seite).
- **Standard-Prefill neutralisiert**: `prefill-people.util.ts` lud Beispiel-Avatare von `twentyhq.github.io` (Outbound-Request an Upstream-Domain in jedem echten Kunden-Workspace) — jetzt `avatarUrl: ''` (Initialen-Avatare); `prefill-workflows.util.ts` zeigte `twenty.com` als Beispielwert im Workflow-Variablen-Picker — jetzt `example.com`.
- **Seed-Daten-Leak "Star History"**: Der Dev-/Demo-Seeder legte ein Navigation-Item "Star History" (IconStar) samt Standalone-Page mit IFrame-Widget "Twenty Star History" (`star-history.com/?repos=twentyhq/twenty`) direkt in der Kunden-Navigation an — als DB-Daten unsichtbar für statische Grep-Scans. Seeds jetzt neutral ("Documentation", IconBook2, `DOCUMENTATION_BASE_URL` → `novicode.de/kontakt#…`); bestehende Dev-Datenbanken brauchen ein Re-Seed (`database:reset`) oder ein manuelles Update der Zeilen in `core."navigationMenuItem"`/`core."pageLayoutWidget"` (gilt auch für alte `commandMenuItem`-Zeilen "Go to Community Settings" aus Seeds vor dem Legal-Umbau).
- **Bewusste Ausnahme**: `<!-- BEGIN: Twenty Config -->`-Marker in `index.html` bleibt (Server-Env-Injection matcht auf den String; nur im View-Source sichtbar).
- **Regressionstest**: `packages/twenty-shared/src/utils/branding/__tests__/customerVisibleBrandingLeaks.test.ts` scannt eine feste Liste kundensichtbarer Quelldateien (inkl. Dev-Seeder-Navigation/-Widgets, Standard-App-Dashboard-Widgets, `DocumentationBaseUrl.ts`) auf `twentyhq`, `twenty.com`, `github`, `discord`, `star-history`, ChatGPT-App-Links und "Powered by" — bewusst NICHT global auf "Twenty" (interne Namen und Lizenztexte bleiben legitim). Zusätzlich prüft `seed-customer-visible-branding.util.spec.ts` (twenty-server) die tatsächlichen Seed-Funktionsausgaben.

## Marketing-Website (`packages/twenty-website`)

> **Stand Upstream-Update 2026-12:** `packages/twenty-website` wurde beim Merge komplett auf den Upstream-Stand zurückgesetzt (Upstream hat die Website weitgehend neu gebaut, der alte Rebrand war nicht sinnvoll mergebar). Der folgende Abschnitt beschreibt den Stand vor dem Update (`backup/rebrand-pre-update`) und gilt aktuell nicht. Die Website wird nicht deployt; ein erneuter Rebrand ist ein offener Punkt.

Die Next.js-Marketing-Site wurde als eigene Kunden-Surface bereinigt:

- **Navbar/Footer**: nur noch Product + Pricing (+ Login/Get started auf `SITE_URLS.appWelcome`-Platzhalter); GitHub-Stars-/Discord-Member-Zähler samt `platform/community/`-Modul (GitHub-/Discord-API-Polling) vollständig entfernt; keine Social-Links; Footer-Legal-Links auf `PRODUCT_BRANDING.legal*Url`; Copyright über `legalEntityLine`.
- **Zentrale URLs**: `src/platform/site-urls.ts` enthält nur noch `appWelcome`/`docsApi`/`docsMcp` als eigene Platzhalter-Domains — keine Twenty-Ziele mehr.
- **Retired Routen** (308 → `/`, de-indexed in `static-website-routes.ts`): `why-twenty`, `partners*`, `releases`, `customers*`, `apps*`, `compare-pricing/*`, `enterprise/*`, `terms`, `privacy-policy`, `halftone` sowie die Legacy-`/user-guide|/developers|/twenty-ui`-Doku-Redirects. Damit ist auch Twentys Enterprise-Checkout (`/enterprise/activate`, Stripe-`success_url`) bewusst stillgelegt — unser Produkt verkauft keine Twenty-Enterprise-Keys. Seiten-/Sektionscode bleibt für minimalen Upstream-Diff im Repo.
- **SEO/Meta**: `SITE_NAME`/Titles/Descriptions über `PRODUCT_BRANDING`, Twitter-Handle entfernt, `getSiteUrl`-Default `https://www.example.com` (per `NEXT_PUBLIC_WEBSITE_URL` setzen), Sitemap nur `/`, `/product`, `/pricing`.
- **Assets**: Website-Logo (`src/icons/TwentyLogo.tsx` — Name intern beibehalten), `favicon.ico` und `public/images/og/default.png` tragen jetzt die finale Novi-Marke; Twenty-Wortmarken-SVGs gelöscht; Homepage-Sektionen mit Twenty-Kundenzitaten (TrustedBy/Helped/Testimonials) entfernt; Twenty-Demo-Firma in Mockups durch Figma ersetzt; `twenty-icons.com`-Favicon-Fallback der Mockups entfernt (lokale Logos/Initialen); fremde Domain-Verifikationsdateien (`openai-apps-challenge`, `microsoft-identity-association.json`) gelöscht; `llms.txt`, `security.txt`, MCP-`server-card.json` neutralisiert.
- **Guard**: `next.config.ts` wirft bei Production-Build mit Platzhalter-Branding (gleicher Opt-out `ALLOW_PLACEHOLDER_BRANDING=true` wie die App).
- **Funktionale Twenty-Kopplungen (Open Items)**: Apps-Marketplace-Daten (`TWENTY_MARKETPLACE_API_URL`, Default api.twenty.com) und Partner-API betreffen nur retired Routen; Cal.com-Buchung zentral in `contact-cal-config.ts` mit Platzhalter-Formular-ID; `/api/enterprise/*`-Backend unangetastet (nur unerreichbar aus der UI).
- **Bewusst intern bleibend**: `twenty-sdk`-Demo-Code im Homepage-Terminal-Mockup (reales Paket, Fiction-Code), Paket-/Ordnernamen, Lingui-Kataloge enthalten Strings retirte Routen (nicht gerendert; Pruning = Open Item), "Twenty CLI"-OAuth-App-Name (reales CLI-Paket).

Operator-Hinweise (kein Code-Change):

- **Erster Signup erhält Server-Admin**: Twentys Bootstrap vergibt `canAccessFullAdminPanel`+`canImpersonate` an den ersten registrierten User der Instanz (`sign-in-up.service.ts`). Vor Kundenöffnung zwingend zuerst den Operator-Account anlegen.
- Admin Panel (Server Health, Config, Version, Enterprise) ist bereits sauber operator-gated (`canAccessFullAdminPanel`) — Customer-Settings und Operator-Bereich sind getrennt, keine neue Admin-Architektur nötig.

## Single-Company-Modus (eine Instanz = ein Unternehmen)

Hosting-Modell: eine Instanz pro Kunde (eigene Subdomain), genau ein Workspace, mehrere Benutzer. Technische Basis ist `IS_MULTIWORKSPACE_ENABLED=false` (Code-Default; produktiv explizit setzen).

- **Backend-Guard ist Upstream-Code, kein eigener**: Der einzige produktive Workspace-Erstellungspfad ist `SignInUpService.signUpOnNewWorkspace`; dessen `assertWorkspaceCreationAllowed` → `assertSignUpEnabled` erlaubt Workspace-Erstellung nur bei `IS_MULTIWORKSPACE_ENABLED=true` oder `workspaceCount === 0`. Ergebnis: 0 Workspaces → erster Benutzer richtet das Unternehmen ein; 1 Workspace → jede weitere Erstellung (auch `signUpInNewWorkspace` per GraphQL, auch durch Server-Admins) wirft `SIGNUP_DISABLED`. SSO/OAuth-Provisioning, Einladungen und Admin-Panel erzeugen nie Workspace-Zeilen. Verhalten festgenagelt durch `sign-in-up.service.spec.ts` (neu) — schlägt fehl, wenn ein Upstream-Merge die Guard-Reihenfolge oder -Semantik ändert.
- **Public-Invite-Link jetzt bei Erstellung deaktiviert (Hardening)**: Der Entity-Default `isPublicInviteLinkEnabled=true` war auf Single-Instance-Deployments ein Leck — der `inviteHash` steckt unrotiert in jeder Invite-Mail-URL, wodurch sich beliebige E-Mail-Adressen per `signUpInWorkspace(workspaceInviteHash)` selbst einschreiben konnten, `SIGNUP_DISABLED` umgehend. `SignInUpService.signUpOnNewWorkspace` setzt beim Anlegen jetzt `isPublicInviteLinkEnabled: IS_MULTIWORKSPACE_ENABLED` (Single-Instance → `false` bei Geburt; Twenty-Cloud/Multi-Workspace behält `true`). Bei `IS_MULTIWORKSPACE_ENABLED=false` lehnt `checkAccessForSignIn` (`auth.service.ts`) den Public-Invite-Signup zur Laufzeit unabhängig vom DB-Wert ab — der Toggle existiert im UI ohnehin nur im Multi-Workspace-Betrieb (siehe unten). Das SQL-`UPDATE` auf bestehende Pre-Fix-Workspaces bleibt reine Hygiene, kein Sicherheitserfordernis mehr: `UPDATE core.workspace SET "isPublicInviteLinkEnabled" = false WHERE id = '<workspaceId>'`. Getestet in `sign-in-up.service.spec.ts`.
- **Frontend**: das Gate auf der "Create a workspace"-Kachel in `SignInUpGlobalScopeForm.tsx` ist sichtbar nur bei `isMultiWorkspaceEnabled` ODER wenn kein Workspace verfügbar ist (First-Setup — auf einer frischen Instanz ist dieser Render-Pfad der echte Ersteinrichtungs-Screen, und der Zurück-Button der Erstellungs-Form landet dort). "Create Workspace" im Workspace-Dropdown war upstream bereits geflaggt, Switcher-Liste erscheint nur bei >1 verfügbarem Workspace. Zusätzlich bei `!isMultiWorkspaceEnabled` ausgeblendet, da sie im Single-Company-Modus auf tote Server-Pfade zeigen würden: der "Invite by Link"-Toggle in Settings → Security (`SettingsSecurityAuthProvidersOptionsList.tsx`) sowie in Settings → Mitglieder → Einladen (`SettingsWorkspaceMembersInviteTab.tsx`) die Invite-Link-Section und die Genehmigte-Domänen-Section. Alles durch Jest-Tests gelockt (`SignInUpGlobalScopeForm.test.tsx` inkl. Leer-Zustand, `MultiWorkspaceDropdownDefaultComponents.test.tsx`, sowie neue Tests für die beiden Settings-Komponenten).
- **Wording "Unternehmen" statt "Arbeitsbereich"**: nur in den de-DE-Katalogen (msgstr), englische msgids bleiben upstream-identisch — kein msgid-Bruch, keine Komponenten-Änderung. 14 Front-Einträge (`de-DE.po` + kompiliertes `generated/de-DE.ts`) und 1 Server-Eintrag ("Workspace name is required" → "Unternehmensname ist erforderlich"). Gegen Crowdin-Revert gesichert durch `twenty-front/src/locales/__tests__/germanCompanyWording.test.ts` bzw. `twenty-server/.../i18n/locales/__tests__/german-company-wording.spec.ts` (Server-Eintrag serverseitig getestet, damit nx-affected greift). Englische UI sagt weiterhin "workspace" (bewusst). **Bewusste Kollision**: "Unternehmen" ist zugleich das deutsche Label des Company-Objekts im CRM; die betroffenen Strings erscheinen aber nur in Onboarding/Auth (vor dem CRM) — akzeptiert, bei Verwirrung Alternative "Firmenkonto" erwägen.
- **Weitere Benutzer** treten per Einladung bei (Settings → Members, `signUpInWorkspace`-Flow) oder über Approved Access Domains (letztere nur im Multi-Workspace-Betrieb). **Runbook-Hinweis:** Im Single-Company-Modus (`IS_MULTIWORKSPACE_ENABLED=false`) ist der `approvedAccessDomains`-Early-Return in `checkAccessForSignIn` (`auth.service.ts`) abgeschaltet — eine validierte Domain erlaubt keinen Self-Join mehr, unabhängig von `IS_EMAIL_VERIFICATION_REQUIRED` und `isPublicInviteLinkEnabled`. Beitritt dann ausschließlich per persönlicher Einladung. Domain-CRUD und Workspace-Discovery bleiben serverseitig unverändert; im UI ist die Approved-Domains-Section (Settings → Mitglieder → Einladen) im Single-Company-Modus ausgeblendet (siehe Frontend-Punkt oben).
- **`IS_MULTIWORKSPACE_ENABLED` ist jetzt env-only**: `isEnvOnly: true` in der Config-Metadata verhindert, dass ein Server-Admin das Single-Company-Lockdown-Flag zur Laufzeit übers Admin-Panel umschaltet — das hätte Public-Invite-Link-, Approved-Domain- und Workspace-Creation-Guard gleichzeitig ausgehebelt.
- **Sign-up-Picker blendet Approved-Domain-Workspaces bei Flag=false aus**: `findAvailableWorkspacesByEmail` (`user-workspace.service.ts`) füllt `availableWorkspacesForSignUp` aus Approved Access Domains nur noch bei `IS_MULTIWORKSPACE_ENABLED=true`, da der Server den Self-Join sonst ohnehin ablehnt (siehe Punkt 17) und die Kachel samt `inviteHash` sonst ein Fail-closed-Dead-End wäre.
- **Dev-Umgebung**: Seed-Daten enthalten 2 Workspaces (Apple + YCombinator) — der Switcher ist dort sichtbar, `getDefaultWorkspace` warnt. Dev-Artefakt, kein Produktzustand.
- **REMAINING**: übrige "Arbeitsbereich"-Strings in Settings-/Operator-Flächen bewusst unangetastet. (`SIGNUP_DISABLED` liefert per API bereits eine lokalisierte `userFriendlyMessage` "Registrierung ist deaktiviert." — verifiziert gegen die laufende Instanz.)

## Security-Härtung (v0.2.1)

- **GraphQL-CORS** (`graphql-config.service.ts`, `metadata.module-factory.ts`, `admin-panel.module-factory.ts`: je `cors: false`, 3 Zeilen + Kommentar, LOW). Befund: Yoga-Default-CORS spiegelte jeden `Origin` mit `Access-Control-Allow-Credentials: true` auf `/graphql`, `/metadata`, `/admin-panel` und überschrieb dabei die Header von `applyCredentialedCors` (Nest/Express). Da das Session-Cookie `__Host-twenty-session` (SameSite=Lax) authentifiziert und die CSRF-Middleware GET nicht prüft, hätte eine Seite auf einer Schwester-Subdomain (same-site) Query-Ergebnisse als eingeloggter User lesen können. Fix: Yoga setzt keine CORS-Header mehr, allein die Allowlist in `applyCredentialedCors` entscheidet (`SERVER_URL`, `FRONTEND_URL`, `AUTH_COOKIE_ALLOWED_ORIGINS`; Preflights beantwortet Nest schon vorher). Ergebnis: Same-Origin (Front vom Server ausgeliefert) → Origin gespiegelt + Credentials; erlaubter Dev-Origin (`FRONTEND_URL=http://localhost:3001` → Server `:3000`) → gespiegelt + Credentials, Preflight unverändert; fremder Origin → `Access-Control-Allow-Origin: *` (Browser verweigert damit jeden credentialed Request). Getestet in `src/engine/api/graphql/__tests__/graphql-yoga-cors.spec.ts`. Upstream-tauglich.
- **Relation-Picker** (`RecordTableWidgetRelationPickerDropdownContent.tsx`): hatte `allowRequestsToTwentyIcons: true` hart kodiert, liest jetzt `allowRequestsToTwentyIconsState` (siehe Open Item 18).
- **CI**: Docker-Actions in `build-product-image.yml` per Commit-SHA gepinnt (wie `actions/checkout`).

Deployment-Empfehlungen für Kundeninstanzen:

- `IS_CONFIG_VARIABLES_IN_DB_ENABLED=false` setzen: DB-Werte aus dem Admin-Panel haben sonst Vorrang vor `.env` (`TwentyConfigService.get`) — ein Server-Admin könnte z. B. `ALLOW_REQUESTS_TO_TWENTY_ICONS`, `AUTH_COOKIE_ALLOWED_ORIGINS`/`FRONTEND_URL` (CORS-Allowlist) oder `TELEMETRY_ENABLED` zur Laufzeit übersteuern.
- `ALLOW_REQUESTS_TO_TWENTY_ICONS=false`, `IS_MULTIWORKSPACE_ENABLED=false` (siehe oben).
- `DEFAULT_LOCALE=de-DE` für Kunden in Deutschland: neue Nutzer, Login und Registrierung starten auf Deutsch. Wer schon eine Sprache gewählt hat, behält sie.
- `EMAIL_FROM_ADDRESS` auf eine echte Adresse setzen, sobald SMTP existiert (siehe E-Mail-Absender).
- `LOGIC_FUNCTION_TYPE=LOCAL` setzen. Produktion schaltet Logic Functions ab Werk ab (`DISABLED`), dann läuft keine Funktion des Sales Kit: keine Cron-Jobs, keine Trigger, keine öffentlichen Routen wie Abmeldung, Buchungsseite oder Tracking. `LOCAL` führt den App-Code im Server-Container aus, deshalb nur eigene Apps installieren.

### Neue Kundeninstanz aufsetzen

Vorbild ist `/docker/riedimed` auf dem Hostinger-Server (`ssh hostinger`), erste Kundeninstanz seit 0.3.0 unter `riedimed.novicode.de`.

1. **Image**: Push auf `product/rebrand` baut `ghcr.io/melon-1999/novi-crm:sha-<kurz>` über `build-product-image.yml`. Im Fork sind alle anderen Workflows abgeschaltet, damit Upstream-CI und Crowdin-Jobs nicht laufen. Danach Tag `product/v<version>` auf den gebauten Commit setzen, Tarball per `git archive` erzeugen und nach `/srv/novi-assets/novi/source/` legen (siehe Versionierung).
2. **DNS**: A-Record der Kundendomain auf `187.124.21.50`. Für `*.novicode.de` liegt das DNS bei IONOS.
3. **Compose**: Ordner `/docker/<kunde>` mit `docker-compose.yml` und `backup.sh` aus einer bestehenden Instanz, Projektname, Containernamen, Netzwerk und Traefik-Router auf den Kunden umbenannt. Speicherlimits je Instanz: Server 2,5 GB, Worker 1,5 GB, Postgres 1 GB, Redis 512 MB. Der Server hat 7 GB, mehr als zwei Instanzen passen nicht.
4. **`.env`** (chmod 600): `TAG`, `DOMAIN`, `SERVER_URL`, Datenbank-Zugang, `ENCRYPTION_KEY` und `APP_SECRET` mit `openssl rand -base64 32` neu erzeugen und nie wechseln. Dazu die Werte aus den Empfehlungen oben und `EMAIL_DRIVER=LOGGER`, bis SMTP eingerichtet ist.
5. **Start**: `docker compose pull && docker compose up -d`. Der erste Start legt die Datenbank an und dauert einige Minuten. Traefik holt das Zertifikat, sobald der DNS-Eintrag greift.
6. **Workspace**: Der erste Nutzer registriert sich selbst unter der Domain und legt damit den Workspace an. Danach Twentys Beispieldaten löschen (Firmen, Personen und Deals mit `createdBy.source = SYSTEM`).
7. **Sales Kit**: API-Schlüssel unter Einstellungen → Developers anlegen, dann `app apply --create` und den Installations-Hook wie im README des Sales Kit.
8. **Sprache**: `DEFAULT_LOCALE=de-DE` in der `.env` setzen. Jeder Nutzer kann die Sprache unter Einstellungen → Experience selbst ändern.
9. **Backup**: `backup.sh` läuft nicht automatisch. Sicherungen enthalten die `.env` und sind geheim; eine Kopie außerhalb des Servers ablegen.

## Upstream-Update 2026-12 (twenty v2.40.0 → v2.74.0+54, `TWENTY_CURRENT_VERSION` 2.75.0)

Ein einzelner Merge von `upstream/main` in `product/rebrand-update` (Backup-Tags `backup/main-pre-update`, `backup/rebrand-pre-update`).

- **Konfliktstrategie**: Upstream-Logik übernommen, Produktabsicht neu angewendet. Lingui-Kataloge, Barrels und `yarn.lock` nicht gemergt, sondern neu erzeugt.
- **Workspace-Erstellung**: läuft upstream über `workspaceManagerService.createOrClaimWorkspace`. Der Invite-only-Default wird direkt danach per `queryRunner.manager.update(..., { isPublicInviteLinkEnabled: false })` gesetzt, wenn `IS_MULTIWORKSPACE_ENABLED=false`. Der Single-Workspace-Guard zählt jetzt über `countWorkspacesExcludingPreCreated`; `PRE_CREATED_WORKSPACE_COUNT` deshalb auf Kundeninstanzen nicht setzen (Default 0).
- **Neue kundensichtbare Upstream-Texte** (Onboarding, Getting Started, Benachrichtigungen, Applications, Kommunikations-Domains, AI-Modelle) nutzen `PRODUCT_BRANDING.name`. Ebenso OAuth-Discovery-Client-Metadaten (`client_name`, `client_uri`) und der Default beim Anlegen eines Link-Navigationseintrags.
- **CLI-Tab** unter Settings → Developers ausgeblendet (Twenty-CLI, GitHub-Doku-Link).
- **Connect-Karten** unter Settings → Apps (`marketplace-connect-listings.constant.ts`): nur noch Claude, Texte und Connector-Name über `PRODUCT_BRANDING.name`. ChatGPT (Twentys eigene ChatGPT-App) und Twenty CLI entfernt.
- **PWA-Icons** (`public/images/icons/pwa`, neu upstream, von `manifest.json` und `apple-touch-icon` referenziert) werden jetzt von `generate-brand-assets.mjs` erzeugt.
- **Neuer Upstream-Lint** `lint:unlocalized-strings`: Diagnose- und Markentexte ohne Übersetzung mit `doNotTranslate()` markieren.
- **Kataloge**: Nach `lingui extract` Produktübersetzungen aus dem alten Katalog übernehmen (de-DE-Wording "Unternehmen", Markenstrings); für Strings, bei denen nur der Produktname parametrisiert wurde, die Upstream-Übersetzung mit `Twenty` → `{0}` weiterverwenden. `germanCompanyWording.test.ts` / `german-company-wording.spec.ts` sichern das ab.
- **Bewusst unverändert** (nur Twenty Cloud oder Multi-Workspace sichtbar): `SettingsPrivacySafeguards` ("Twenty Cloud", Trust-Center-Links, nur bei Multi-Workspace + Billing), `SettingsPrivacySharingWithTwenty` (nur Multi-Workspace), DPA-Seite, `billing.exception.ts` und `billing-reminder.service.ts` (Enterprise), npm-Keyword `twenty-app`.
- **Upgrade bestehender Instanzen**: direkter Sprung von 2.40 auf 2.75 wird unterstützt (Cross-Version-Upgrade, Instance- und Workspace-Commands laufen beim Serverstart). Vorher `pg_dumpall`. `.env` prüfen: entfernt wurden u. a. `REFRESH_TOKEN_EXPIRES_IN`, `REFRESH_TOKEN_REUSE_GRACE_PERIOD`, `WORKFLOW_EXEC_*_THROTTLE_*`; Node-Anforderung ist jetzt ^26.5.1 (Docker-Image bringt sie mit).
- **Offen aus dem Update**: Cover-Bilder `settings/developers/assets/cover-{dark,light}.png` zeigen noch `api.twenty.com` und `twentyMCP` (Artwork wie im alten Produktstand, braucht neue Grafik). de-DE-Lücken aus Upstream ("Last name" im Profil-Onboarding, Readme der Standard-App) fallen auf Englisch zurück. `packages/twenty-website` steht auf Upstream-Stand, das Website-Rebranding ist dort nicht mehr angewendet.

## Upstream-Update 2026-12-22 (81 Commits, `67e09a35574` → `c8697a61d92`, weiter Version 2.75.0)

Merge auf `product/upstream-2026-12-22`, Sicherungs-Tag `backup/sales-kit-pre-2026-12-22`.

- **Konflikte**: keine im Code, nur in den Lingui-Katalogen. Kataloge neu erzeugt, fehlende deutsche Texte ergänzt (offen nur die Readme der Standard-App).
- **Diff zum Original**: außerhalb von Katalogen, Doku und Sales Kit Zeile für Zeile derselbe wie vor dem Merge. Keine Datei mit `@license Enterprise` geändert, keine neue Stelle mit der Marke Twenty.
- **Upgrade bestehender Instanzen**: drei neue Befehle unter 2.75, alle mit späterem Zeitstempel als die bisher angewendeten. Lokal auf einer Bestandsdatenbank ohne Fehler gelaufen.
- **Login-Limit (neu)**: 10 Fehlversuche je E-Mail und Client, 50 je Client in 15 Minuten. Zählt nach IP, deshalb muss `TRUST_PROXY` hinter einem Reverse-Proxy gesetzt sein.
- **Kurze Zeitangaben**: Zeitleiste und Datensatzkopf zeigen jetzt `17h` oder `1d`. Die Kürzel sind im Original fest auf Englisch, nicht angepasst.

## Upstream-Update 2026-12-25 (260 Commits, `c8697a61d92` → `99b21350166`, Version 2.76.0)

Merge auf `product/upstream-2026-12-25`, Sicherungs-Tag `backup/sales-kit-pre-2026-12-25`.

- **Konflikte**: keine im Code, nur in den Lingui-Katalogen (neu erzeugt, eigene Übersetzungen in allen Sprachen zurückgeholt).
- **Marke**: Neue Rollenseite nannte sich "Twenty". Titel, Beschreibungen und zwei Servermeldungen nutzen jetzt `PRODUCT_BRANDING.name`.
- **Rechte**: Rollen haben neu einen Zugriff je App. Bestehende Rollen behalten alle Apps, neue Rollen starten ohne.
- **Workflows**: speichern jetzt, in wessen Namen sie laufen. Die Migration schreibt das bisherige Verhalten fest.
- **Weihnachts-Design**: Upstream bietet bis nach den Feiertagen "Merry CRMas" unter Darstellung an. Freiwillig, nicht angepasst.

### Übersprungene Upgrade-Schritte (gilt für Instanzen auf `sha-93a6943`)

Innerhalb einer Version laufen erst Instance-, dann Workspace-Commands. Der Stand vom 2026-12-22 lag mitten in 2.75. Danach hat Upstream noch zwei Instance-Commands in 2.75 ergänzt (`1797932970008`, `1798013416335`). Instanzen, die 2.75 schon durchlaufen haben, überspringen sie, und `upgrade` bricht mit `column ViewSortEntity.overrides does not exist` ab.

Reihenfolge beim Ausrollen, so am 2026-12-25 auf Riedimed gelaufen:

1. Backup, dann Server und Worker stoppen und das neue Image holen.
2. Fehlende Schritte nachholen, ohne den Entrypoint, der sonst zuerst `upgrade` startet: `docker compose run --rm --entrypoint "" server yarn command:prod run-instance-commands`
3. Normal starten. Der Entrypoint führt den Rest von `upgrade` aus.

In einem Skript, das per `ssh ... 'bash -s' < skript.sh` läuft, braucht der Befehl aus Schritt 2 zusätzlich `-T` und `< /dev/null`. Sonst liest der Container den Rest des Skripts als Eingabe, und der Start in Schritt 3 fällt aus.

Vorbeugen: Künftig nur bis zu einem Release-Tag (`twenty/v2.x.0`) mergen. Nach einem Merge mitten in einer Version vor dem nächsten Ausrollen die Commands der laufenden Version mit `core."upgradeMigration"` der Instanz vergleichen. Der jetzige Stand liegt wieder mitten in einer Version (2.76).

## Open Items

1. ~~Finaler Produktname~~ ERLEDIGT: Novi CRM by Novicode (`ProductBranding.ts`, `index.html`, `manifest.json`, `EMAIL_FROM_NAME`-Default = `PRODUCT_BRANDING.name`)
2. ~~Finales Logo~~ ERLEDIGT: finale Novi-Marke gelandet (`public/images/brand/logo.svg` + Script); Assets, Icons und Website nachgezogen
3. ERLEDIGT: Eigene Website-/Support-URLs. `websiteUrl`/`supportUrl` = `novicode.de`/`novicode.de/kontakt`, `supportEmail` = `kontakt@novicode.de` (verifiziert: `/impressum`, `/datenschutz`, `/kontakt` existieren, kein `/terms`, kein DPA-Dokument). Keine eigene Community/Marketing-Seite vorgesehen.
4. Eigene Legal-Dokumente (Terms/Privacy/DPA): `legalPrivacyUrl` ERLEDIGT (`novicode.de/datenschutz`). `legalTermsUrl` und `legalDpaUrl` sind weiterhin `''` — diese Dokumente existieren bei Novicode noch nicht. **Verbleibender Release-Blocker.** Bis sie existieren blenden alle Konsumenten die jeweiligen Links aus, statt auf einen Platzhalter/toten Link zu zeigen: Login-Footer (`FooterNote.tsx`, Sentence wird umformuliert bzw. auf einen generischen Satz reduziert wenn beide fehlen), Settings → Legal (`SettingsLegal.tsx`, Terms-Karte wird nicht gerendert), OpenAPI-Schema (`base-schema.utils.ts`, `termsOfService` wird weggelassen statt `''` zu publizieren). Sobald die Dokumente existieren: URLs setzen, keine weitere Code-Änderung nötig (Links erscheinen automatisch wieder).
5. ERLEDIGT: `emailLogoUrl`/`defaultWorkspaceLogoUrl` auf eigenes Hosting umgezogen. Beide zeigen auf `assets.melondevsolutions.cloud/novi/brand/{email-logo,workspace-logo}.png`. Quelle für beide: `packages/twenty-front/public/images/brand/icon-dark.png` (1024×1024, dunkle Kachel + weißes N) — beide Konsumenten rendern bei 40×40 auf hellem/weißem E-Mail-Hintergrund (`Logo.tsx`, `validate-approved-access-domain.email.tsx`), `icon-dark` hat dort den besten Kontrast (das helle `icon-light`-Pendant hätte auf Weiß kaum sichtbare Kanten). Die PNGs selbst müssen pro Release nach `assets.melondevsolutions.cloud/novi/brand/` hochgeladen werden (siehe Asset-Hosting-Hinweis bei Punkt 9).
6. Brand-Farbe entscheiden → `design-tokens/accent.ts`
7. DPA-Feature ggf. ausblenden (zeigt Twenty-PBC-Dokumente)
8. AGPL §13: öffentliches Repo mit laufendem Stand sicherstellen, sobald die Instanz produktiv extern genutzt wird

9. ERLEDIGT (URL), Prozess offen: `sourceDownloadUrl` = `https://assets.melondevsolutions.cloud/novi/source/product-v${PRODUCT_VERSION}.tar.gz`. Asset-Hosting-Prozess (für Source-Tarball UND die Brand-PNGs aus Punkt 5) ist noch manuell/undokumentiert als CI-Schritt: pro Release `git archive --format=tar.gz -o product-v<version>.tar.gz <tag>` auf den deployten Commit/Tag anwenden und zusammen mit `email-logo.png`/`workspace-logo.png`/`social-card.png` nach `assets.melondevsolutions.cloud/novi/{source,brand}/` hochladen, bevor die Version deployt wird. Kein GitHub Actions Job dafür vorhanden (nur `build-product-image.yml` für das Docker-Image, siehe CI und Release).
10. Eigene Doku-Domain für kontextuelle "Learn more"-Links: **Übergangslösung ERLEDIGT**, keine eigene Doku vorhanden. `DOCUMENTATION_BASE_URL` = `'https://novicode.de/kontakt#'` — das abschließende `#` macht jeden angehängten Pfad zu einem URL-Fragment, sodass `SettingsApplicationsDeveloperTab`, `SettingsClaimApplicationSection`, `AiChatApiKeyNotConfiguredMessage`, `SettingsBillingCreditsSection`, `WorkflowEditActionFormBuilder` sowie die Dashboard-/Seed-IFrame-Links alle auf der Kontaktseite landen statt auf einem 404. Eigene Doku-Inhalte bleiben Open Item.
11. Operator-Runbook: ersten Account (Server-Admin-Bootstrap) immer selbst anlegen
12. Übersetzungen der neuen/umformulierten Branding-Strings in weiteren Sprachen nachziehen (de-DE ist gepflegt, Rest fällt auf Englisch zurück)
13. ERLEDIGT: `og:image`/`twitter:image` in `index.html` zeigen jetzt auf `assets.melondevsolutions.cloud/novi/brand/social-card.png` (Titel/`manifest` waren bereits Novi CRM).
14. MCP-Reverse-DNS-Namespace `com.novi` beim Domain-Finale prüfen (ggf. `com.novicode/novi`) — **bewusst unverändert in diesem Durchgang.** Namespace ist `com.${PRODUCT_BRANDING.slug}/${PRODUCT_BRANDING.slug}` = `com.novi/novi`, gebaut in `buildMcpServerCard` (`packages/twenty-server/src/engine/core-modules/well-known/utils/build-mcp-server-card.util.ts`) und veröffentlicht über den `/.well-known/mcp/server-card.json`-Endpoint (referenziert von `buildApiCatalog`). Änderung wechselt eine veröffentlichte well-known-Identität, daher nur einmal anfassen — nicht beiläufig mit den Domain-Änderungen dieses Durchgangs.
15. ERLEDIGT (Upstream-Bug, minimal im Fork gepatcht): Settings-Sidebar auf Mobile (<768px) war bei Direktaufruf/Reload von `/settings/*` nicht bedienbar (Drawer collapsed, keine Öffnen-Affordance) und nach Auswahl einer Sektion gab es keinen Weg zurück zur Sektionsliste. Fix: `PageCardHeader.tsx` rendert den vorhandenen Expand-Button (`NavigationDrawerCollapseButton`) jetzt auch auf Mobile, sobald der Drawer collapsed ist; der Button unterdrückt sich auf Mobile außerhalb des Settings-Drawers selbst (bestehender Guard in `NavigationDrawerCollapseButton.tsx`). 3-Zeilen-Diff statt Two-Pane-Refactor, upstream-tauglich; Desktop-Verhalten unverändert (Settings-Drawer dort immer expanded).
16. ERLEDIGT: Defense-in-Depth für Public-Invite-Link-Härtung nachgerüstet — `checkAccessForSignIn` (`auth.service.ts`) lehnt den Public-Link-Zweig jetzt zusätzlich ab, wenn `IS_MULTIWORKSPACE_ENABLED=false` ist, unabhängig vom DB-Wert `workspace.isPublicInviteLinkEnabled`; schützt so auch Pre-Fix-Workspaces und einen versehentlich reaktivierten Admin-Flag. Multi-Workspace-Verhalten (Flag=true) bleibt unverändert DB-getrieben, persönliche Einladungs-Tokens sind vom Check unberührt.
17. ERLEDIGT: Zweiter Self-Registration-Pfad geschlossen — der `approvedAccessDomains`-Early-Return in `checkAccessForSignIn` (`auth.service.ts`) greift jetzt nur noch bei `IS_MULTIWORKSPACE_ENABLED=true`. Vorher war er auf Single-Instance-Deployments nur deshalb wirkungslos, weil `IS_EMAIL_VERIFICATION_REQUIRED=false` die Util `is-email-in-approved-access-domains.util.ts` immer `false` liefern lässt — eine Config-Koinzidenz, kein Guard: mit aktivierter E-Mail-Verifizierung hätte jede Adresse einer validierten Domain den Workspace ohne Einladung betreten können. Einziger membership-erzeugender Konsument ist dieser Early-Return (`signInUp` → `signInUpOnExistingWorkspace` läuft ausnahmslos hinter `checkAccessForSignIn`); `hasProvisionedSignUpDestination` und das Domain-CRUD bleiben absichtlich unangetastet; der Listing-Pfad `findAvailableWorkspacesByEmail` / `availableWorkspacesForSignUp` wurde in einem Folge-Fix ebenfalls auf das Flag gegatet (siehe Single-Company-Abschnitt oben). Flag=true verhält sich byte-identisch zu Upstream. Getestet in `auth.service.spec.ts`.

18. ERLEDIGT: Die client-seitigen `twenty-icons`-Callsites respektieren jetzt `allowRequestsToTwentyIconsState` (Client-Config-Spiegel von `ALLOW_REQUESTS_TO_TWENTY_ICONS`): `BackgroundMockTableRow.tsx` (404-Seite), `OnboardingImportPreviewCompanies.tsx` (Onboarding-Import-Vorschau) und `LinkIconWithLinkOverlay.tsx` (Favicons von Link-Einträgen in der Navigation/Side-Panel) sowie `RecordTableWidgetRelationPickerDropdownContent.tsx` (Relation-Picker im Record-Table-Widget, Firmen-Favicons aus echten Kunden-Domains; war hart auf `true`). Bei `false` zeigen sie Initialen-Avatar bzw. Standard-Icon. Flag=true verhält sich identisch zu Upstream.

Punkte 3, 5 und 9 waren vom Production Branding Guard erzwungen und sind jetzt mit echten Domains gelöst — Production-Builds und `product/v*`-Releases blockieren nicht mehr am Guard. Der CI-Negativtest (`ci-product.yaml`, `grep` auf `websiteUrl: 'https://example.com'`) erkennt das und deaktiviert sich selbst. Verbleibender Release-Blocker ist Punkt 4 (fehlende Terms/DPA-Dokumente) nur insofern, als die Links dafür ausgeblendet bleiben — kein Build- oder Guard-Fehler, sondern eine bewusste Produktentscheidung, bis die Dokumente existieren.
