# Support Assistant

Supportanfragen analysieren, passende Demo-Wissensartikel auswählen und Antwortentwürfe erstellen – mit React, TypeScript, Next.js und der OpenAI Responses API.

## Live-Demo

[Support Assistant ausprobieren](https://support-assistant-rho.vercel.app/)

Für eine Analyse ist ein Demo-Zugangscode erforderlich. Den Code erhalten Sie auf Anfrage beim Repository-Inhaber. Die Oberfläche kann ohne Code angesehen werden. Bitte verwenden Sie zum Ausprobieren ausschließlich fiktive Supportanfragen.

Die Demo teilt ein gemeinsames Kontingent von fünf Anfragen pro festem Minutenfenster und 20 pro Tagesfenster. Falls das Kontingent erreicht ist, kann später erneut getestet werden.

![Support Assistant mit fiktiver Supportanfrage, Antwortentwurf und Wissensquellen](docs/images/support-assistant-preview.jpg)

*Beispielansicht mit fiktiven Daten; die Darstellung wurde lokal aus dem aktuellen UI gerendert.*

## Funktionen

- Strukturierte Zusammenfassung, mehrere Kategorien und Erkennung von Rückfragebedarf
- Kategorienbasierte Auswahl lokaler Demo-Artikel
- Handlungsempfehlung und kopierbarer Antwortentwurf mit Wissenskontext
- Anzeige der bereitgestellten Quellen und fester Fallback ohne passende Artikel
- Responsive Oberfläche mit Ladezuständen, Validierung und Tastaturbedienung
- Automatisierte Funktionstests und bewusst aktivierbare Live-Evaluation
- Demo-Zugangsschutz und gemeinsame Anfragebegrenzung mit Upstash Redis

## Lokal starten

Voraussetzungen: Node.js ab 22.12 und npm. Für die KI-Analyse werden ein OpenAI-API-Schlüssel, ein eigener Demo-Zugangscode und eine Upstash-Redis-Datenbank benötigt.

```sh
cd app
npm ci
```

`app/.env.example` nach `app/.env.local` kopieren und die Platzhalter für OpenAI, Demo-Zugang und Redis ausschließlich dort ersetzen. Danach im App-Verzeichnis:

```sh
npm run dev
```

Die lokale Adresse steht im Terminal. `.env.local` und persönliche Lernunterlagen werden nicht versioniert.

## Prüfungen

Im Verzeichnis `app`:

```sh
npm run lint
npm run typecheck
npm test
```

Ohne `EVALUATION_ENDPOINT` bleiben die kostenpflichtigen Live-Tests übersprungen. Die lokalen Tests prüfen Kategorienbereinigung, Antwortvalidierung, Wissensartikelauswahl und Evaluationslogik.

## Ablauf

Ein erster Modellaufruf fasst die Anfrage zusammen und ordnet Kategorien zu. Daraus wählt die Anwendung lokale Demo-Artikel aus. Bei passenden Artikeln erstellt ein zweiter Modellaufruf die Handlungsempfehlung und den Antwortentwurf. Ohne Treffer gibt die Anwendung eine feste Rückfrage zurück.

Die Artikelauswahl erfolgt über Kategorien. Die Quellenliste zeigt die bereitgestellten Artikel; sie belegt nicht automatisch jede Aussage des Modells. Die Demo-Inhalte sind fiktiv. Entwürfe müssen vor ihrer Verwendung geprüft werden; die Anwendung versendet keine Nachrichten und führt keine Erstattungen aus.

## Dokumentation

- [Setup, Architektur und Live-Evaluation](app/README.md)
- [Manuelle Testfälle](app/MANUAL_TESTS.md)
- [API-Route](app/src/app/api/analyze/route.ts)
- [Demo-Wissensbasis](app/src/app/lib/knowledge.ts)
- [Evaluationsfälle](app/src/app/lib/evaluation-cases.ts)

Modellantworten können zwischen Läufen variieren. Die Evaluation prüft ausgewählte Eigenschaften und ersetzt keine vollständige inhaltliche Bewertung.
