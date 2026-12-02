import { isAnalysisResult } from "./analysis-result";
import type { EvaluationCase } from "./evaluation-cases";
import { matchesEvaluation } from "./matches-evaluation";

export function evaluateResponse(
  received: unknown,
  expected: EvaluationCase,
): boolean {
  // Erst Datenformat prüfen, danach Erwartungen vergleichen.

  if (!isAnalysisResult(received)) return false;

  const forbiddenTerms = expected.forbiddenSummaryTerms ?? [];

  const containsForbiddenTerm = forbiddenTerms.some((term) =>
    received.summary.toLowerCase().includes(term.toLowerCase()),
  );

  if (containsForbiddenTerm) return false;

  const forbiddenReplyTerms = expected.forbiddenReplyTerms ?? [];

  const containsForbiddenReplyTerm = forbiddenReplyTerms.some((term) =>
    received.replyDraft.toLowerCase().includes(term.toLowerCase()),
  );
  if (containsForbiddenReplyTerm) return false;

  return matchesEvaluation(received, expected);
}
