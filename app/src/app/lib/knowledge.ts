import type { Category } from "./normalize-categories";

export type KnowledgeArticle = {
  id: string;
  title: string;
  category: Category;
  content: string;
};

export const knowledgeArticles: KnowledgeArticle[] = [
  {
    id: "demo-login-reset",
    title: "Demo: Probleme bei der Anmeldung",
    category: "login",
    content:
      "Bei Anmeldeproblemen zunächst die genaue Fehlermeldung erfragen. Ein Passwort-Reset ist eine mögliche Maßnahme. Niemals nach dem Passwort des Kunden fragen.",
  },
  {
    id: "demo-payment-double-charge",
    title: "Demo: Probleme bei der Zahlung",
    category: "payment",
    content:
      "Bei vermuteter Doppelabbuchung sollen Bestellnummer und Zahlungszeitpunkte erfragt werden. Eine Erstattung darf erst nach Prüfung bestätigt werden",
  },
];

export function findArticlesByCategories(
  categories: Category[],
): KnowledgeArticle[] {
  return knowledgeArticles.filter((article) =>
    categories.includes(article.category),
  );
}

export function formatKnowledgeContext(articles: KnowledgeArticle[]): string {
  return articles
    .map((article) => {
      const text = `Quelle: ${article.id}\nTitel: ${article.title}\nInhalt: ${article.content}`;
      return text;
    })
    .join("\n\n");
}
export function findUncoveredCategories(
  categories: Category[],
  articles: KnowledgeArticle[],
): Category[] {
  return categories.filter(
    (category) => !articles.some((article) => article.category === category),
  );
}
