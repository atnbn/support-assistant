"use client";

import { useState, useRef, type SyntheticEvent } from "react";

import { isAnalysisResult, type AnalysisResult } from "./lib/analysis-result";

const categoryLabels: Record<AnalysisResult["categories"][number], string> = {
  login: "Anmeldung",
  payment: "Zahlung",
  delivery: "Lieferung",
  other: "Sonstiges",
};

export default function Home() {
  const [textValue, setTextValue] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copyMessage, setCopyMessage] = useState("");
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [demoAccess, setDemoAccess] = useState("");
  async function handleAnalyse(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;
    const text = textValue.trim();
    setResult(null);
    setCopyMessage("");
    if (text.length <= 0) {
      return setError("Bitte eine Supportanfrage eingeben");
    }
    if (text.length > 2000) {
      return setError("Bitte höchstens 2000 Zeichen eingeben.");
    }

    if (demoAccess.trim() === "") {
      setError("Bitte einen Demo-Zugangscode eingeben");
      return;
    }

    setError("");
    const requestBody = JSON.stringify({ message: text });
    setIsLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${demoAccess.trim()}`,
        },
        body: requestBody,
      });
      const data = await response.json();
      if (!response.ok) {
        if (typeof data?.error === "string") {
          return setError(data.error);
        } else {
          return setError("Die Anfrage ist fehlgeschlagen");
        }
      }
      if (!isAnalysisResult(data.received)) {
        setError("Die Antwort hat ein unerwartetes Format.");
        return;
      }

      setResult(data.received);
    } catch (err) {
      setError(
        "Die Anfrage konnte nicht bearbeitet werden bitte versuchen sie es erneut",
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopy() {
    if (result === null) return;
    setCopyMessage("");
    try {
      await navigator.clipboard.writeText(result.replyDraft);
      setCopyMessage("Antwortentwurf kopiert");
    } catch (err) {
      console.error(err);
      setCopyMessage(
        "Kopieren nicht möglich. Bitte den Text manuell markieren.",
      );
    }
  }

  function handleReset() {
    setTextValue("");
    setError("");
    setCopyMessage("");
    setResult(null);
    messageRef.current?.focus();
  }
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <svg
            className="brand-mark"
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 6.5h16v10H12l-5 4v-4H5v-10Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M9 10h8M9 13h5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <span>Support Assistant</span>
        </div>
        <span className="header-context">Arbeitsbereich</span>
      </header>

      <main className="workspace">
        <div className="page-heading">
          <h1>Supportanfrage analysieren</h1>
          <p>
            Vom Anliegen zum nächsten Schritt. Klar zusammengefasst und
            eingeordnet.
          </p>
        </div>

        <div className="workspace-grid">
          <section className="composer panel" aria-labelledby="request-heading">
            <div className="panel-heading">
              <h2 id="request-heading">Neue Anfrage</h2>
              <p>Füge die Nachricht ein, die du bearbeiten möchtest.</p>
            </div>
            <form onSubmit={handleAnalyse} aria-busy={isLoading}>
              <label htmlFor="demo-access">Demo-Zugangscode</label>
              <input
                id="demo-access"
                name="demo-access"
                type="password"
                autoComplete="off"
                value={demoAccess}
                disabled={isLoading}
                onChange={(event) => setDemoAccess(event.currentTarget.value)}
              />

              <label htmlFor="support-message">Supportanfrage</label>
              <textarea
                id="support-message"
                name="message"
                rows={10}
                placeholder="Was ist passiert? Beschreibe das Anliegen und ergänze relevante Details."
                value={textValue}
                aria-describedby="message-length"
                disabled={isLoading}
                ref={messageRef}
                onChange={(e) => {
                  setTextValue(e.currentTarget.value);
                }}
              />
              <p>
                Du kannst die Anfrage nach der Analyse bearbeiten und erneut
                senden.
              </p>
              <p className="character-count" id="message-length">
                {textValue.length} / 2000 Zeichen
              </p>
              <p className="form-error" role="alert">
                {error}
              </p>
              <div className="form-actions">
                <p>Die Analyse wird hier angezeigt.</p>
                <button disabled={isLoading} type="submit">
                  {isLoading && <span className="spinner" aria-hidden="true" />}
                  {isLoading ? "Wird analysiert …" : "Anfrage analysieren"}
                  {!isLoading && <span aria-hidden="true">→</span>}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                >
                  Neue Anfrage
                </button>
              </div>
            </form>
          </section>

          <section
            className="analysis panel"
            aria-labelledby="analysis-heading"
            aria-busy={isLoading}
          >
            <div className="panel-heading analysis-heading">
              <h2 id="analysis-heading">Analyse</h2>
              <span className="analysis-label">
                {result !== null
                  ? "Ergebnis"
                  : isLoading
                    ? "In Bearbeitung"
                    : "Noch keine Anfrage"}
              </span>
            </div>
            <div aria-live="polite" aria-atomic="true">
              {result !== null ? (
                <div className="analysis-content">
                  <div className="result-group">
                    <h3>Kategorien</h3>
                    <ul className="category-list">
                      {result.categories.map((category) => (
                        <li key={category}>{categoryLabels[category]}</li>
                      ))}
                    </ul>
                  </div>
                  <p
                    className={`clarification-status ${result.needsClarification ? "needs-details" : "is-clear"}`}
                  >
                    <span className="status-dot" aria-hidden="true" />
                    {result.needsClarification
                      ? "Rückfrage zum Anliegen erforderlich"
                      : "Anliegen ausreichend beschrieben"}
                  </p>
                  <h2>Bereitgestellte Demo-Quellen</h2>
                  {result.sources.length > 0 ? (
                    <ul>
                      {result.sources.map((source) => (
                        <li key={source.id}>{source.title}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>Keine passenden Demo-Artikel vorhanden.</p>
                  )}
                  {result.uncoveredCategories.length > 0 && (
                    <section>
                      <h3>Fehlende Wissensgrundlage</h3>
                      <p>
                        Für folgende Anliegen sind keine passenden Demo-Artikel
                        vorhanden:
                      </p>
                      <ul>
                        {result.uncoveredCategories.map((category) => (
                          <li key={category}>{categoryLabels[category]}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                  <div className="result-group">
                    <h3>Zusammenfassung</h3>
                    <p>{result.summary}</p>
                  </div>
                  <div className="result-group next-step">
                    <h3>Nächster Schritt</h3>
                    <p>{result.nextStep}</p>
                  </div>
                  {result.replyDraft && (
                    <div className="result-group reply-draft">
                      <h3>Antwortentwurf</h3>
                      <p>{result.replyDraft}</p>
                    </div>
                  )}
                  <button type="button" onClick={handleCopy}>
                    Antwortentwurf kopieren
                  </button>
                  <p role="status">{copyMessage}</p>
                </div>
              ) : (
                <div className="empty-state">
                  <svg
                    width="44"
                    height="44"
                    viewBox="0 0 44 44"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="10"
                      y="6"
                      width="24"
                      height="32"
                      rx="4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M16 15h12M16 21h12M16 27h7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <h3>
                    {isLoading
                      ? "Deine Anfrage wird analysiert"
                      : "Platz für einen klaren Überblick"}
                  </h3>
                  <p>
                    {isLoading
                      ? "Die Zusammenfassung und die nächsten Schritte werden vorbereitet."
                      : "Nach der Analyse findest du hier die Kategorien, eine Zusammenfassung und den nächsten Schritt."}
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
        <footer className="workspace-footer">
          KI unterstützt die Bearbeitung. Prüfe die Ergebnisse, bevor du sie
          übernimmst.
        </footer>
      </main>
    </div>
  );
}
