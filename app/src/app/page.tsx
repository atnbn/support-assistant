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
      <a className="skip-link" href="#support-message">Zur Anfrage</a>
      <header className="app-header">
        <div className="brand">
          <svg className="brand-mark" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path d="M5 6.5h18v12H12l-5 4v-4H5v-12Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M10 11h8M10 15h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          <span>Support Assistant</span>
        </div>
        <span className="header-context">Demo-Arbeitsbereich</span>
      </header>

      <main className="workspace">
        <div className="page-heading">
          <div>
            <h1>Willkommen im Support Assistant.</h1>
            <p>Aus einer Kundenanfrage wird ein klarer nächster Schritt. Erhalte eine Einordnung, passende Demo-Quellen und einen Antwortentwurf zur Prüfung.</p>
          </div>

        </div>

        <ol className="welcome-steps" aria-label="So funktioniert die Demo">
          <li><span>Zugangscode eingeben</span></li>
          <li><span>Fiktive Anfrage einfügen</span></li>
          <li><span>Ergebnis prüfen</span></li>
        </ol>

        <div className="workspace-grid">
          <section className="composer panel" aria-labelledby="request-heading">
            <div className="panel-heading">
              <h2 id="request-heading">Deine Anfrage</h2>
              <p>Füge die Nachricht ein, die du bearbeiten möchtest.</p>
            </div>
            <form onSubmit={handleAnalyse} aria-busy={isLoading}>
              <div className="access-field">
                <div className="access-label-row">
                  <label htmlFor="demo-access">
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="4.5" y="8.5" width="11" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M7 8.5V6a3 3 0 0 1 6 0v2.5" stroke="currentColor" strokeWidth="1.5" /></svg>
                    Demo-Zugangscode
                  </label>
                  <button className="access-help-button" type="button" popoverTarget="demo-access-help" aria-label="Wo bekomme ich einen Demo-Zugangscode?">
                    <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" /><path d="M10 9v5M10 6.2v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  </button>
                </div>
                <div className="access-help-popover" id="demo-access-help" popover="auto">
                  <p className="access-help-title">Kein Zugangscode?</p>
                  <p>Schau bitte in meine Bewerbungsunterlagen. Falls dort kein Code steht, frage mich direkt nach einem Demo-Zugang.</p>
                </div>
                <input id="demo-access" name="demo-access" type="password" autoComplete="off" placeholder="Zugangscode eingeben" value={demoAccess} disabled={isLoading} onChange={(event) => setDemoAccess(event.currentTarget.value)} />
              </div>
              <div className="message-field">
                <label htmlFor="support-message">Supportanfrage</label>
                <textarea id="support-message" name="message" rows={8} placeholder="Zum Beispiel: Ich kann mich trotz zurückgesetztem Passwort nicht anmelden …" value={textValue} aria-describedby="message-help message-length" disabled={isLoading} ref={messageRef} onChange={(e) => { setTextValue(e.currentTarget.value); }} />
                <div className="field-meta">
                  <p id="message-help">Nach der Analyse weiter bearbeitbar.</p>
                  <p className="character-count" id="message-length">{textValue.length} / 2000</p>
                </div>
              </div>
              <p className="form-error" role="alert">{error}</p>
              <div className="form-actions">
                <button className="button-primary" disabled={isLoading} type="submit">
                  {isLoading ? <span className="spinner" aria-hidden="true" /> : <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  {isLoading ? "Wird analysiert …" : "Anfrage analysieren"}
                </button>
                <button className="button-secondary" type="button" onClick={handleReset} disabled={isLoading}>Neue Anfrage</button>
              </div>
              <p className="form-footnote">Der Entwurf wird vorbereitet und nicht automatisch versendet.</p>
            </form>
          </section>

          <section className="analysis panel" aria-labelledby="analysis-heading" aria-busy={isLoading}>
            <div className="panel-heading analysis-heading">
              <h2 id="analysis-heading">Dein Ergebnis</h2>
              <span className="analysis-label">{result !== null ? "Zur Prüfung bereit" : isLoading ? "In Bearbeitung" : "Bereit für deine Anfrage"}</span>
            </div>
            <div aria-live="polite" aria-atomic="true">
              {result !== null ? (
                <div className="analysis-content">
                  <div className="result-overview">
                    <ul className="category-list" aria-label="Kategorien">
                      {result.categories.map((category) => <li key={category}>{categoryLabels[category]}</li>)}
                    </ul>
                    <p className={`clarification-status ${result.needsClarification ? "needs-details" : "is-clear"}`}>
                      <span className="status-dot" aria-hidden="true" />
                      {result.needsClarification ? "Rückfrage erforderlich" : "Anliegen ausreichend beschrieben"}
                    </p>
                  </div>

                  {result.replyDraft && (
                    <section className="reply-draft" aria-labelledby="reply-heading">
                      <div className="reply-heading">
                        <h3 id="reply-heading">Antwortentwurf</h3>
                        <span>Vor dem Senden prüfen</span>
                      </div>
                      <p className="draft-text">{result.replyDraft}</p>
                      <div className="copy-actions">
                        <button className="button-secondary" type="button" onClick={handleCopy}>
                          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M12 4H5a2 2 0 0 0-2 2v7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                          Entwurf kopieren
                        </button>
                        <p className="copy-status" role="status">{copyMessage}</p>
                      </div>
                    </section>
                  )}

                  <div className="analysis-details">
                    <section className="result-group" aria-labelledby="summary-heading">
                      <h3 id="summary-heading">Zusammenfassung</h3>
                      <p>{result.summary}</p>
                    </section>
                    <section className="result-group" aria-labelledby="next-step-heading">
                      <h3 id="next-step-heading">Nächster Schritt</h3>
                      <p>{result.nextStep}</p>
                    </section>
                  </div>

                  {result.uncoveredCategories.length > 0 && (
                    <section className="knowledge-notice" aria-labelledby="knowledge-heading">
                      <h3 id="knowledge-heading">Wissensgrundlage unvollständig</h3>
                      <p>Für folgende Anliegen sind keine passenden Demo-Artikel vorhanden:</p>
                      <ul>{result.uncoveredCategories.map((category) => <li key={category}>{categoryLabels[category]}</li>)}</ul>
                    </section>
                  )}

                  <details className="sources">
                    <summary>Bereitgestellte Demo-Quellen <span>{result.sources.length}</span></summary>
                    {result.sources.length > 0 ? (
                      <ul>{result.sources.map((source) => <li key={source.id}>{source.title}</li>)}</ul>
                    ) : <p>Keine passenden Demo-Artikel vorhanden.</p>}
                  </details>
                </div>
              ) : (
                <div className={`empty-state ${isLoading ? "loading-state" : ""}`}>
                  <svg className="empty-document" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="12" y="7" width="25" height="34" rx="4" stroke="currentColor" strokeWidth="1.5" /><path d="M18 16h13M18 22h13M18 28h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  <h3>{isLoading ? "Die Antwort nimmt Form an." : "Aus einer Anfrage wird ein nächster Schritt."}</h3>
                  <p>{isLoading ? "Das Anliegen wird eingeordnet und ein Antwortentwurf vorbereitet." : "Analysiere links eine Nachricht. Hier findest du anschließend einen Antwortentwurf und die Einordnung des Anliegens."}</p>
                  {isLoading ? <div className="loading-lines" aria-hidden="true"><span /><span /><span /></div> : <div className="empty-features"><span>Kategorien</span><span>Antwortentwurf</span><span>Wissensquellen</span></div>}
                </div>
              )}
            </div>
          </section>
        </div>
        <footer className="workspace-footer"><span>KI unterstützt. Du entscheidest.</span><p>Prüfe Antworten und Wissensgrundlage, bevor du den Entwurf übernimmst.</p></footer>
      </main>
    </div>
  );
}
