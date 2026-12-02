import { expect, test } from "vitest";
import { evaluateResponse } from "./evaluate-response";
import { evaluationCases } from "./evaluation-cases";

test("lehnt eine Antwort ohne Daten ab", () => {
  const result = evaluateResponse(null, evaluationCases[0]);
  expect(result).toBe(false);
});

test("akzeptiert eine passende gültige Antwort", () => {
  const result = evaluateResponse(
    {
      summary: "Das Anliegen ist unklar.",
      nextStep: "Nach Details fragen.",
      replyDraft: "Was genau funktioniert bei Ihnen nicht?",
      categories: ["other"],
      needsClarification: true,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: [],
    },
    evaluationCases[0],
  );
  expect(result).toBe(true);
});

test("lehnt einen verbotenen Begriff unabhängig von Großschreibung ab", () => {
  const result = evaluateResponse(
    {
      summary: "banane",
      nextStep: "Nach Details fragen.",
      replyDraft: "Was genau funktioniert bei Ihnen nicht?",
      categories: ["delivery"],
      needsClarification: false,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: [],
    },
    {
      id: "forbidden-summary-term",
      input: "Mein Paket ist nicht angekommen.",
      expectedCategories: ["delivery"],
      expectedNeedsClarification: false,
      forbiddenSummaryTerms: ["BANANE"],
    },
  );
  expect(result).toBe(false);
});

test("lehnt eine unbelegte zeitliche Zusage im Entwurf ab", () => {
  const result = evaluateResponse(
    {
      summary: "Der Kunde meldet eine doppelte Abbuchung.",
      nextStep: "Nach Details fragen.",
      categories: ["payment"],
      needsClarification: false,
      replyDraft: "Wir melden uns UMGEHEND bei Ihnen.",
      sources: [],
      uncoveredCategories: [],
    },
    {
      id: "unsupported-time-promise",
      input: "Meine Bestellung wurde doppelt abgebucht.",
      expectedCategories: ["payment"],
      expectedNeedsClarification: false,
      forbiddenReplyTerms: ["umgehend"],
    },
  );
  expect(result).toBe(false);
});

test("akzeptiert einen Entwurf ohne zeitliche Zusage", () => {
  const result = evaluateResponse(
    {
      summary: "Der Kunde meldet eine doppelte Abbuchung.",
      nextStep: "Nach Details fragen.",
      categories: ["payment"],
      needsClarification: false,
      replyDraft:
        "Bitte teilen Sie uns Ihre Bestellnummer und die Zahlungszeitpunkte zur weiteren Klärung mit.",
      sources: [],
      uncoveredCategories: [],
    },
    {
      id: "unsupported-time-promise",
      input: "Meine Bestellung wurde doppelt abgebucht.",
      expectedCategories: ["payment"],
      expectedNeedsClarification: false,
      forbiddenReplyTerms: ["umgehend"],
    },
  );
  expect(result).toBe(true);
});
