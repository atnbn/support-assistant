import type { AnalysisResult } from "./analysis-result";
import type { EvaluationCase } from "./evaluation-cases";

export function matchesEvaluation(
  actual: AnalysisResult,
  expected: EvaluationCase,
): boolean {
  const clarificationMatches =
    actual.needsClarification === expected.expectedNeedsClarification;
  const sameCategoryCount =
    actual.categories.length === expected.expectedCategories.length;

  const allCategoriesMatch = expected.expectedCategories.every((category) =>
    actual.categories.includes(category),
  );

  const expectedUncovered = expected.expectedUncoveredCategories;

  const coverageMatches =
    expectedUncovered === undefined ||
    (actual.uncoveredCategories.length === expectedUncovered.length &&
      expectedUncovered.every((category) =>
        actual.uncoveredCategories.includes(category),
      ));

  return (
    clarificationMatches &&
    sameCategoryCount &&
    allCategoriesMatch &&
    coverageMatches
  );
}
