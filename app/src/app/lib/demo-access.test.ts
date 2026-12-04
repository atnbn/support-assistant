import { expect, test } from "vitest";
import { isDemoAuthorized } from "./demo-access";

test("akzeptiert den passenden Zugangscode", () => {
  expect(isDemoAuthorized("Bearer test-code", "test-code")).toBe(true);
});

test("Lehne falschen String als Zuganscode ab", () => {
  expect(isDemoAuthorized("Bearer falsch", "test-code")).toBe(false);
});

test("Lehne null als Zuganscode ab ab", () => {
  expect(isDemoAuthorized(null, "test-code")).toBe(false);
});

test("lehnt einen fehlenden erwarteten Zugangscode ab", () => {
  expect(isDemoAuthorized("Bearer test-code", undefined)).toBe(false);
});
