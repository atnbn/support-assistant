import type { EvaluationCase } from "./evaluation-cases";
import { evaluateResponse } from "./evaluate-response";

export async function runEvaluationCase(
  expected: EvaluationCase,
  endpoint: string,
  accessToken: string,
): Promise<boolean> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ message: expected.input }),
  });

  if (!response.ok) {
    throw new Error(`Evaluationsanfrage fehlgeschlagen: ${response.status}`);
  }

  const data = await response.json();

  const passed = evaluateResponse(data?.received, expected);

  if (!passed) {
    console.dir(
      { caseId: expected.id, received: data?.received, expected },
      { depth: null },
    );
  }

  return passed;
}
