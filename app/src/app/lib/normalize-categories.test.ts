import { expect, test } from "vitest";
import { normalizeCategories } from "./normalize-categories";

test("entfernt doppelte Kategorien", () => {
  const result = normalizeCategories(["login", "login", "payment"]);

  expect(result).toEqual(["login", "payment"]);
});

test("behält other als einzige Kategorie", () => {
  const result = normalizeCategories(["other"]);
  expect(result).toEqual(["other"]);
});

test("entfernt other neben einer konkreten Kategorie", () => {
  const result = normalizeCategories(["login", "other"]);
  expect(result).toEqual(["login"]);
});

test("entfernt Duplikate und other zusammen", () => {
  const result = normalizeCategories([
    "login",
    "other",
    "login",
    "payment",
    "other",
  ]);
  expect(result).toEqual(["login", "payment"]);
});
