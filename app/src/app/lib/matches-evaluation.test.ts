import { expect, test } from "vitest";
import { matchesEvaluation } from "./matches-evaluation";

test("akzeptiert Kategorien in anderer Reihenfolge", () => {
  const result = matchesEvaluation(
    {
      summary: "Loginproblem und doppelte Abbuchung.",
      nextStep: "Beide Anliegen prüfen.",
      replyDraft: "Wir unterstützen Sie bei beiden Anliegen.",
      categories: ["payment", "login"],
      needsClarification: false,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: [],
    },
    {
      id: "multiple-issues",
      input: "Login funktioniert nicht und es wurde doppelt abgebucht.",
      expectedCategories: ["login", "payment"],
      expectedNeedsClarification: false,
    },
  );

  expect(result).toBe(true);
});

test("lehnt abweichenden Rückfragebedarf ab", () => {
  const result = matchesEvaluation(
    {
      summary: "Loginproblem und doppelte Abbuchung.",
      nextStep: "Beide Anliegen prüfen.",
      replyDraft: "Wir unterstützen Sie bei beiden Anliegen.",
      categories: ["payment", "login"],
      needsClarification: true,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: [],
    },
    {
      id: "multiple-issues",
      input: "Login funktioniert nicht und es wurde doppelt abgebucht.",
      expectedCategories: ["login", "payment"],
      expectedNeedsClarification: false,
    },
  );

  expect(result).toBe(false);
});

test("lehnt eine falsche Kategorie bei gleicher Anzahl ab", () => {
  const result = matchesEvaluation(
    {
      summary: "Loginproblem und doppelte Abbuchung.",
      nextStep: "Beide Anliegen prüfen.",
      replyDraft: "Wir unterstützen Sie bei beiden Anliegen.",
      categories: ["login", "delivery"],
      needsClarification: false,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: [],
    },
    {
      id: "multiple-issues",
      input: "Login funktioniert nicht und es wurde doppelt abgebucht.",
      expectedCategories: ["login", "payment"],
      expectedNeedsClarification: false,
    },
  );

  expect(result).toBe(false);
});
test("lehnt fehlende Kategorie ab", () => {
  const result = matchesEvaluation(
    {
      summary: "Loginproblem und doppelte Abbuchung.",
      nextStep: "Beide Anliegen prüfen.",
      replyDraft: "Wir unterstützen Sie bei beiden Anliegen.",
      categories: ["login"],
      needsClarification: false,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: [],
    },
    {
      id: "multiple-issues",
      input: "Login funktioniert nicht und es wurde doppelt abgebucht.",
      expectedCategories: ["login", "payment"],
      expectedNeedsClarification: false,
    },
  );

  expect(result).toBe(false);
});
