import { expect, test } from "vitest";
import { findArticlesByCategories } from "./knowledge";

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
