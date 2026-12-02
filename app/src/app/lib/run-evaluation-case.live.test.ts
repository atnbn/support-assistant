import { expect, test } from "vitest";
import { evaluationCases } from "./evaluation-cases";
import { runEvaluationCase } from "./run-evaluation-case";

const endpoint = process.env.EVALUATION_ENDPOINT;

test.skipIf(!endpoint).each(evaluationCases)(
  "KI erfüllt die Erwartungen: $id",
  async (evaluationCase) => {
    if (!endpoint) throw new Error("Evaluationsadresse fehlt.");

    const passed = await runEvaluationCase(evaluationCase, endpoint);

    expect(passed).toBe(true);
  },
  60_000,
);
