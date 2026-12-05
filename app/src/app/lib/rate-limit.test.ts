import { expect, test } from "vitest";
import { getRetryAfterSeconds, isRateLimited } from "./rate-limit";

test("rundet verbleibende Sekunden auf", () => {
  expect(getRetryAfterSeconds(2500, 1000)).toBe(2);
});
test("liefert 0 nach Ablauf der Wartezeit", () => {
  expect(getRetryAfterSeconds(900, 1000)).toBe(0);
});

test("liefert 0 genau zum Freigabezeitpunkt", () => {
  expect(getRetryAfterSeconds(1000, 1000)).toBe(0);
});

test("erlaubt Anfragen unterhalb des Limits", () => {
  expect(isRateLimited(2, 3, 5000, 1000)).toBe(false);
});

test("Limit erreicht, Zeitfenster läuft noch", () => {
  expect(isRateLimited(3, 3, 5000, 1000)).toBe(true);
});

test("Zeitfenster genau abgelaufen", () => {
  expect(isRateLimited(3, 3, 5000, 5000)).toBe(false);
});
