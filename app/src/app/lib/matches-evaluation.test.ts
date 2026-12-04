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

test("akzeptiert passende Wissenslücken", () => {
  const result = matchesEvaluation(
    {
      summary: "Der Kunde meldet ein Loginproblem und ein fehlendes Paket.",
      nextStep: "Beide Anliegen prüfen.",
      replyDraft: "Wir unterstützen Sie bei beiden Anliegen.",
      categories: ["login", "delivery"],
      needsClarification: false,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: ["delivery"],
    },
    {
      id: "multiple-issues",
      input:
        "Ich kann mich nicht anmelden und mein Paket ist nicht angekommen.",
      expectedCategories: ["login", "delivery"],
      expectedNeedsClarification: false,
      expectedUncoveredCategories: ["delivery"],
    },
  );

  expect(result).toBe(true);
});

test("lehnt eine fehlende Wissenslücke ab", () => {
  const result = matchesEvaluation(
    {
      summary: "Der Kunde meldet ein Loginproblem und ein fehlendes Paket.",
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
      input:
        "Ich kann mich nicht anmelden und mein Paket ist nicht angekommen.",
      expectedCategories: ["login", "delivery"],
      expectedNeedsClarification: false,
      expectedUncoveredCategories: ["delivery"],
    },
  );

  expect(result).toBe(false);
});

test("überspringt die Abdeckungsprüfung ohne Erwartung", () => {
  const result = matchesEvaluation(
    {
      summary: "Der Kunde meldet ein Loginproblem und ein fehlendes Paket.",
      nextStep: "Beide Anliegen prüfen.",
      replyDraft: "Wir unterstützen Sie bei beiden Anliegen.",
      categories: ["login", "delivery"],
      needsClarification: false,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: ["delivery"],
    },
    {
      id: "multiple-issues",
      input:
        "Ich kann mich nicht anmelden und mein Paket ist nicht angekommen.",
      expectedCategories: ["login", "delivery"],
      expectedNeedsClarification: false,
    },
  );

  expect(result).toBe(true);
});
test("lehnt Wissenslücken bei erwarteter vollständiger Abdeckung ab", () => {
  const result = matchesEvaluation(
    {
      summary: "Der Kunde meldet ein Loginproblem und ein fehlendes Paket.",
      nextStep: "Beide Anliegen prüfen.",
      replyDraft: "Wir unterstützen Sie bei beiden Anliegen.",
      categories: ["login", "delivery"],
      needsClarification: false,
      sources: [
        { id: "demo-login-reset", title: "Demo: Probleme bei der Anmeldung" },
      ],
      uncoveredCategories: ["delivery"],
    },
    {
      id: "multiple-issues",
      input:
        "Ich kann mich nicht anmelden und mein Paket ist nicht angekommen.",
      expectedCategories: ["login", "delivery"],
      expectedNeedsClarification: false,
      expectedUncoveredCategories: [],
    },
  );

  expect(result).toBe(false);
});
