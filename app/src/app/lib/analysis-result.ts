import type { Category } from "./normalize-categories";

export type AnalysisSource = {
  id: string;
  title: string;
};
export type AnalysisResult = {
  summary: string;
  nextStep: string;
  categories: ("login" | "payment" | "delivery" | "other")[];
  needsClarification: boolean;
  replyDraft: string;
  sources: AnalysisSource[];
  uncoveredCategories: Category[];
};

export function isAnalysisResult(value: unknown): value is AnalysisResult {
  return (
    typeof value === "object" &&
    value !== null &&
    "summary" in value &&
    typeof value.summary === "string" &&
    "nextStep" in value &&
    typeof value.nextStep === "string" &&
    "categories" in value &&
    Array.isArray(value.categories) &&
    value.categories.length > 0 &&
    value.categories.every(
      (category) =>
        category === "login" ||
        category === "payment" ||
        category === "delivery" ||
        category === "other",
    ) &&
    "needsClarification" in value &&
    typeof value.needsClarification === "boolean" &&
    "replyDraft" in value &&
    typeof value.replyDraft === "string" &&
    "sources" in value &&
    Array.isArray(value.sources) &&
    value.sources.every(isAnalysisSource) &&
    "uncoveredCategories" in value &&
    Array.isArray(value.uncoveredCategories) &&
    value.uncoveredCategories.every(
      (category) =>
        category === "login" ||
        category === "payment" ||
        category === "delivery" ||
        category === "other",
    )
  );
}

function isAnalysisSource(value: unknown): value is AnalysisSource {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string"
  );
}
