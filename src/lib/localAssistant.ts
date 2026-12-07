/**
 * On-device answer engine.
 *
 * A deterministic retrieval-and-compose step, not a language model: it scores
 * the question against the curated answer set in ./siteDataFaq.ts, picks the
 * entry (or the overview when several apply), and renders that entry verbatim.
 * Because nothing is generated at run time, an answer cannot invent a tariff,
 * a climatological figure or a clause, and the five site-data questions are
 * answered without calling any external model or API.
 */

import { SITE_FAQ, SITE_FAQ_SUMMARY_TITLE, type SiteFaqEntry } from "./siteDataFaq";

export interface LocalAnswer {
  /** Entry id, or "summary" when several entries matched. */
  id: string;
  title: string;
  text: string;
  score: number;
  /** Entries the question touched, in answer order. */
  matched: string[];
}

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for", "from", "give", "how",
  "i", "in", "is", "it", "me", "much", "my", "of", "on", "or", "our", "please", "should", "so", "that",
  "the", "their", "there", "this", "to", "was", "we", "what", "when", "where", "which", "who", "why",
  "will", "with", "would", "you", "need", "needed", "required", "require", "following", "data", "value",
  "values", "tell", "about", "any", "per", "unit", "please", "site",
]);

/** Phrases that mean "give me the whole set" rather than one item. */
const SUMMARY_HINTS = [
  "all five",
  "all 5",
  "all of them",
  "all the data",
  "everything",
  "summary",
  "summarise",
  "summarize",
  "overview",
  "the five questions",
  "five items",
  "list them",
  "each of the",
  "following data",
  "data is required",
  "data required",
  "complete the analysis",
];

function normalise(s: string): string {
  // Punctuation becomes a space so "distance/elevation" and "site-data" split
  // into the words the answer set is indexed on.
  return s
    .toLowerCase()
    .replace(/[^a-z0-9°%\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenise(s: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of normalise(s).split(" ")) {
    const t = raw.replace(/^[-.]+|[-.]+$/g, "");
    if (t.length < 2 || STOPWORDS.has(t) || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out;
}

/** A keyword matches on the word itself, a plural, or a shared stem of 4+ chars. */
function matches(token: string, keyword: string): boolean {
  if (token === keyword) return true;
  if (token.length >= 4 && keyword.length >= 4) {
    if (token.startsWith(keyword) || keyword.startsWith(token)) return true;
    const stem = keyword.slice(0, Math.max(4, keyword.length - 2));
    if (token.startsWith(stem)) return true;
  }
  return false;
}

function scoreEntry(qTokens: string[], q: string, entry: SiteFaqEntry): number {
  let score = 0;
  const hits = new Set<string>();

  for (const token of qTokens) {
    for (const kw of entry.keywords) {
      if (matches(token, kw) && !hits.has(kw)) {
        hits.add(kw);
        // A multi-word keyword is a stronger signal than a single term.
        score += kw.includes(" ") ? 3 : 2;
      }
    }
  }

  for (const word of tokenise(entry.title)) {
    if (qTokens.some((t) => matches(t, word))) score += 1.5;
  }

  // Reward an exact canonical phrase appearing in the question.
  const canon = normalise(entry.canonical);
  if (canon.length > 12 && q.includes(canon.slice(0, Math.min(28, canon.length)))) score += 4;

  return score;
}

function renderEntry(entry: SiteFaqEntry): string {
  const parts = [
    entry.title.toUpperCase(),
    `Adopt: ${entry.adopt}`,
    ...entry.body,
    `ASK THE CLIENT\n${entry.ask}`,
  ];

  if (entry.sources.length > 0) {
    parts.push(`SOURCES\n${entry.sources.map((s) => `- ${s.label}\n  ${s.url}`).join("\n")}`);
  }
  return parts.join("\n\n");
}

function renderSummary(entries: SiteFaqEntry[]): string {
  const lines = [
    SITE_FAQ_SUMMARY_TITLE.toUpperCase(),
    "Only the pond distance and elevation is genuinely client-only. The other four can be carried now from Iraqi public data and corrected later, which is stronger than sending an open-ended list.",
    ...entries.map((e, i) => `${i + 1}. ${e.title.replace(/^\d+\.\s*/, "")}\n   Adopt: ${e.adopt}`),
    "Ask one of them by name for the basis, the sensitivity and the clarification wording.",
  ];
  return lines.join("\n\n");
}

/**
 * Answer a question from the on-device set, or return null when nothing
 * matches — in which case the caller decides between the model and a topic list.
 */
export function answerLocally(question: string): LocalAnswer | null {
  const q = normalise(question);
  if (q.length < 3) return null;

  const qTokens = tokenise(question);

  // A request for the whole set is answered before scoring: "the following data
  // is required" carries no topic of its own, so scoring alone would miss it.
  if (SUMMARY_HINTS.some((h) => q.includes(h))) {
    return {
      id: "summary",
      title: SITE_FAQ_SUMMARY_TITLE,
      text: renderSummary(SITE_FAQ),
      score: 0,
      matched: SITE_FAQ.map((e) => e.id),
    };
  }

  const scored = SITE_FAQ.map((entry) => ({ entry, score: scoreEntry(qTokens, q, entry) }))
    .filter((s) => s.score >= 4)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return null;

  // Three or more entries touched means the question spans the set.
  if (scored.length >= 3) {
    const entries = scored.map((s) => s.entry);
    return {
      id: "summary",
      title: SITE_FAQ_SUMMARY_TITLE,
      text: renderSummary(entries),
      score: scored[0].score,
      matched: entries.map((e) => e.id),
    };
  }

  const best = scored[0].entry;
  return {
    id: best.id,
    title: best.title,
    text: renderEntry(best),
    score: scored[0].score,
    matched: [best.id],
  };
}
