export type Category = "login" | "payment" | "delivery" | "other";

export function normalizeCategories(categories: Category[]): Category[] {
  const uniqueCategories = [...new Set(categories)];

  return uniqueCategories.length > 1
    ? uniqueCategories.filter((category) => category !== "other")
    : uniqueCategories;
}
