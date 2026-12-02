import { expect, test } from "vitest";
import { isAnalysisResult } from "./analysis-result";

test("akzeptiert eine leere Quellenliste", () => {
  const result = {
    summary: "Das Anliegen ist unklar.",
    nextStep: "Nach Details fragen.",
    categories: ["other"],
    needsClarification: true,
    replyDraft: "Bitte beschreiben Sie das Problem genauer.",
    sources: [],
  };

  expect(isAnalysisResult(result)).toBe(true);
});

test("lehnt einen Quellentitel als Zahl ab", () => {
  const result = {
    summary: "Das Anliegen ist unklar.",
    nextStep: "Nach Details fragen.",
    categories: ["other"],
    needsClarification: true,
    replyDraft: "Bitte beschreiben Sie das Problem genauer.",
    sources: [{ id: "demo-login-reset", title: 123 }],
  };

  expect(isAnalysisResult(result)).toBe(false);
});

test("akzeptiert ein gültiges Ergebnis", () => {
  const result = {
    summary: "Das Anliegen ist unklar.",
    nextStep: "Nach Details fragen.",
    categories: ["other"],
    needsClarification: true,
    replyDraft: "Bitte beschreiben Sie das Problem genauer.",
    sources: [
      { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
    ],
  };

  expect(isAnalysisResult(result)).toBe(true);
});
test("lehnt needsClarification als String ab", () => {
  const result = {
    summary: "Das Anliegen ist unklar.",
    nextStep: "Nach Details fragen.",
    categories: ["other"],
    needsClarification: "true",
    replyDraft: "Bitte beschreiben Sie das Problem genauer.",
    sources: [
      { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
    ],
  };

  expect(isAnalysisResult(result)).toBe(false);
});

test("lehnt null ab", () => {
  expect(isAnalysisResult(null)).toBe(false);
});
test("categories sind leer", () => {
  const result = {
    summary: "Das Anliegen ist unklar.",
    nextStep: "Nach Details fragen.",
    categories: [],
    needsClarification: true,
    replyDraft: "Bitte beschreiben Sie das Problem genauer.",
    sources: [
      { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
    ],
  };

  expect(isAnalysisResult(result)).toBe(false);
});
test("unbekannte categorie", () => {
  const result = {
    summary: "Das Anliegen ist unklar.",
    nextStep: "Nach Details fragen.",
    categories: ["bananana"],
    needsClarification: true,
    replyDraft: "Bitte beschreiben Sie das Problem genauer.",
    sources: [
      { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
    ],
  };

  expect(isAnalysisResult(result)).toBe(false);
});
