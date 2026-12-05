# Support Assistant

Eine Anwendung zur Bearbeitung von Supportanfragen mit React, TypeScript und Next.js. Sie analysiert Kundenanliegen, wählt passende Demo-Wissensartikel aus und erstellt eine Handlungsempfehlung sowie einen kopierbaren Antwortentwurf.

## Funktionen

- Zusammenfassung von Supportanfragen
- Zuordnung mehrerer Kategorien: Anmeldung, Zahlung, Lieferung und Sonstiges
- Erkennung von Rückfragebedarf
- Auswahl von Wissensartikeln anhand der Kategorien
- Strukturierte KI-Ausgaben mit Zod-Validierung
- Anzeige der bereitgestellten Demo-Quellen
- Kopierbarer Antwortentwurf
- Feste Rückfrage bei fehlenden Wissensartikeln
- Eingabevalidierung mit einem Limit von 2000 Zeichen
- Responsive Oberfläche mit Lade- und Fehlerzuständen
- Demo-Zugangsschutz und gemeinsame Anfragebegrenzung mit Upstash Redis

## Technischer Aufbau

- Next.js App Router
- React und TypeScript
- OpenAI Responses API
- Zod für strukturierte Ausgaben und Validierung
- Vitest für automatisierte Tests
- Upstash Redis und Ratelimit für gemeinsame Anfragezähler

Die Modellaufrufe erfolgen serverseitig. Derzeit wird `gpt-4.1-mini` verwendet.

## Voraussetzungen

- Node.js 22, mindestens Version 22.12
- npm
- OpenAI-API-Schlüssel mit verfügbarem API-Guthaben
- Upstash-Redis-Datenbank mit REST-URL und REST-Token

Die konkreten Abhängigkeiten sind in `package-lock.json` festgehalten.

## Lokal starten

Alle folgenden Befehle werden im Verzeichnis `app` ausgeführt.

Abhängigkeiten installieren:

```sh
npm ci
```

Im selben Verzeichnis eine `.env.local` anlegen:

```env
OPENAI_API_KEY=dein_api_schluessel
DEMO_ACCESS_TOKEN=dein_zufaelliger_demo_zugangscode
UPSTASH_REDIS_REST_URL=https://deine-datenbank.upstash.io
UPSTASH_REDIS_REST_TOKEN=dein_redis_rest_token
```

Die Datei ist von Git ausgeschlossen. API-Schlüssel, Demo-Zugangscode und Redis-Token niemals veröffentlichen. OpenAI- und Redis-Zugangsdaten ausschließlich serverseitig verwenden; keine NEXT_PUBLIC_-Variablen dafür anlegen.

Für Analysen ist ein Demo-Zugangscode erforderlich. Er wird im Formular eingegeben und serverseitig geprüft. Ohne konfigurierten oder passenden Code antwortet der Endpunkt mit Status 401. Der Demo-Code ist unabhängig vom OpenAI-API-Schlüssel.

Als Vorlage kann `.env.example` verwendet werden. Für den lokalen Start alle Platzhalter durch eigene Werte ersetzen. Den Demo-Code später in das Zugangsfeld der Anwendung eingeben. Nach Änderungen an `.env.local` den Entwicklungsserver neu starten.

Entwicklungsserver starten:

```sh
npm run dev
```

Die tatsächliche lokale Adresse steht im Terminal. Standardmäßig verwendet Next.js `http://localhost:3000`; bei belegtem Port kann sie abweichen.

## Demo-Limits

Nach erfolgreicher Zugangskontrolle prüft das Backend zwei gemeinsame Redis-Zähler: höchstens fünf zugelassene Anfragen pro festem 60-Sekunden-Fenster und 20 pro festem Tagesfenster. Alle Besucher teilen diese Limits; es sind keine Limits pro Person. Die Fenster sind nicht gleitend; das Tagesfenster entspricht nicht zwingend einem deutschen Kalendertag.

Die Prüfung findet vor der Eingabevalidierung und den Modellaufrufen statt. Auch später als ungültig abgelehnte Eingaben verbrauchen daher Kontingent. Ein abgelehntes Tageslimit kann bereits einen Platz im Minutenfenster verbraucht haben.

Bei erreichtem Limit antwortet die Route mit Status 429 und einem `Retry-After`-Header in Sekunden. Fehlen Redis-Zugangsdaten oder schlägt die Prüfung fehl, antwortet sie mit 503. Auch SDK-Timeouts führen zum Abbruch; es erfolgt kein Modellaufruf.

Lokal und online teilen sich die Zähler, wenn dieselbe Redis-Datenbank verwendet wird. Für voneinander unabhängige Umgebungen getrennte Datenbanken verwenden. Die Begrenzung ist keine exakte Kostengrenze: Eine zugelassene Anfrage kann bis zu zwei Modellaufrufe auslösen.

## Ablauf einer Analyse

1. Frontend und Backend validieren die Eingabe.
2. Ein erster Modellaufruf erstellt Zusammenfassung, Kategorien und Rückfragebedarf.
3. Die Kategorien werden bereinigt und passende Demo-Artikel ausgewählt.
4. Bei vorhandenen Artikeln erstellt ein zweiter Modellaufruf die Handlungsempfehlung und den Antwortentwurf mit Wissenskontext.
5. Ohne passende Artikel gibt die Anwendung eine feste Rückfrage zurück. Der zweite Modellaufruf entfällt.
6. Das Frontend validiert die Antwortstruktur und zeigt das Ergebnis an.

Die Quellenanzeige dokumentiert, welche Artikel dem Modell bereitgestellt wurden. Sie bestätigt nicht automatisch die Herkunft jeder einzelnen Aussage.

## Wissensbasis

Die Demo-Artikel liegen in:

```text
src/app/lib/knowledge.ts
```

Jeder Artikel enthält eine ID, einen Titel, eine Kategorie und einen Inhalt.

Die Auswahl erfolgt über Kategorien. Die Inhalte sind fiktive Demo-Hinweise und müssen vor einem Einsatz in einer Organisation durch deren geprüfte Informationen ersetzt werden.

## Lokale Prüfungen

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Die automatisierten Tests prüfen unter anderem:

- Bereinigung von Kategorien
- Validierung eingehender Analyse-Ergebnisse und Quellen
- Vergleich tatsächlicher Ergebnisse mit festgelegten Erwartungen
- Erkennung fallbezogener verbotener Formulierungen
- Auswahl von Wissensartikeln
- Zugangskontrolle, Limit-Antworten und Redis-Timeouts mit gemockten Diensten

Ohne `EVALUATION_ENDPOINT` werden die Live-Tests übersprungen. Die übrigen Tests benötigen keine echten API-Schlüssel oder Redis-Verbindungen und verursachen keine API-Kosten.

## Live-Evaluation

Die Prüffälle liegen in:

```text
src/app/lib/evaluation-cases.ts
```

Sie definieren Eingaben, erwartete Kategorien, erwarteten Rückfragebedarf und optional verbotene Begriffe in Zusammenfassung oder Antwortentwurf.

Der Entwicklungsserver muss während der Live-Evaluation laufen. In einem zweiten PowerShell-Terminal im Verzeichnis `app` ausführen; den Port an die Serveradresse anpassen. Zuerst nur den lokalen Demo-Code aus `.env.local` in die Zwischenablage kopieren, ohne Variablennamen oder `Bearer`-Präfix:

```powershell
$env:EVALUATION_ENDPOINT = "http://localhost:3000/api/analyze"
$env:EVALUATION_ACCESS_TOKEN = Get-Clipboard

try {
  npm test -- run-evaluation-case.live.test.ts --reporter=verbose
} finally {
  Remove-Item Env:\EVALUATION_ENDPOINT -ErrorAction SilentlyContinue
  Remove-Item Env:\EVALUATION_ACCESS_TOKEN -ErrorAction SilentlyContinue
}
```

Einzelnen Fall anhand seiner ID ausführen. Dafür ebenfalls zuerst nur den lokalen Demo-Code in die Zwischenablage kopieren:

```powershell
$env:EVALUATION_ENDPOINT = "http://localhost:3000/api/analyze"
$env:EVALUATION_ACCESS_TOKEN = Get-Clipboard

try {
  npm test -- run-evaluation-case.live.test.ts -t "double-withdraw" --reporter=verbose
} finally {
  Remove-Item Env:\EVALUATION_ENDPOINT -ErrorAction SilentlyContinue
  Remove-Item Env:\EVALUATION_ACCESS_TOKEN -ErrorAction SilentlyContinue
}
```

### Kosten

Live-Tests verwenden die OpenAI-API und verursachen Kosten. Sie benötigen auch eine funktionierende Redis-Konfiguration und verbrauchen das gemeinsame Demo-Kontingent. Ein vollständiger Lauf umfasst derzeit fünf Analyseanfragen; bei kurz aufeinanderfolgenden Läufen kann die Route mit 429 antworten.

Pro Prüffall erfolgt ein Analyseaufruf. Bei passenden Wissensartikeln kommt ein zweiter Modellaufruf für Handlungsempfehlung und Antwortentwurf hinzu.

### Aussagekraft

Die Evaluation prüft ausgewählte Eigenschaften der Antworten. Wortprüfungen ersetzen keine vollständige inhaltliche Bewertung und können auch verneinte oder zitierte Begriffe erfassen.

Modellantworten können zwischen Läufen variieren. Einzelne erfolgreiche Durchläufe garantieren keine allgemeine Zuverlässigkeit oder umfassenden Schutz vor Prompt Injection.

## Wichtige Dateien

| Datei                                 | Aufgabe                                       |
| ------------------------------------- | --------------------------------------------- |
| `src/app/page.tsx`                    | Formular, Ergebnisanzeige und Kopierfunktion  |
| `src/app/api/analyze/route.ts`        | Eingabevalidierung und KI-Ablauf              |
| `src/app/lib/knowledge.ts`            | Demo-Artikel, Auswahl und Kontextformatierung |
| `src/app/lib/analysis-result.ts`      | Antworttypen und Laufzeitvalidierung          |
| `src/app/lib/normalize-categories.ts` | Kategorienbereinigung                         |
| `src/app/lib/evaluation-cases.ts`     | Festgelegte Evaluationsfälle                  |
| `src/app/lib/evaluate-response.ts`    | Prüfung einer Antwort gegen Erwartungen       |
| `src/app/lib/run-evaluation-case.ts`  | Ausführung eines Falls gegen das Backend      |

## Grenzen

Antwortentwürfe müssen vor ihrer Verwendung geprüft werden. Die Anwendung zeigt Vorschläge an; sie versendet keine Nachrichten, prüft keine realen Bestellungen und führt keine Erstattungen aus.
