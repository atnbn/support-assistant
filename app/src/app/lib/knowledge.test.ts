import { expect, test } from "vitest";
import { findArticlesByCategories, findUncoveredCategories } from "./knowledge";

test("findet den Zahlungsartikel", () => {
  const articles = findArticlesByCategories(["payment"]);

  expect(articles.map((article) => article.id)).toEqual([
    "demo-payment-double-charge",
  ]);
});

test("liefert eine leere Liste ohne passende Artikel", () => {
  const articles = findArticlesByCategories(["other"]);

  expect(articles.map((article) => article.id)).toEqual([]);
});

test("erkennt eine nicht abgedeckte Kategorie", () => {
  const articles = findArticlesByCategories(["login"]);

  const uncovered = findUncoveredCategories(["login", "delivery"], articles);

  expect(uncovered).toEqual(["delivery"]);
});

test("liefert keine Lücken bei vollständiger Abdeckung", () => {
  const articles = findArticlesByCategories(["login"]);

  const uncovered = findUncoveredCategories(["login"], articles);

  expect(uncovered).toEqual([]);
});
test("erkennt alle Kategorien ohne Artikel", () => {
  const uncovered = findUncoveredCategories(["login", "delivery"], []);

  expect(uncovered).toEqual(["login", "delivery"]);
});
