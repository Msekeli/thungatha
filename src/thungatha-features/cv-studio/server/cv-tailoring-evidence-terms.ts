const STOP_WORDS = new Set([
  "about",
  "after",
  "also",
  "and",
  "are",
  "based",
  "been",
  "being",
  "can",
  "candidate",
  "demonstrate",
  "demonstrated",
  "experience",
  "from",
  "have",
  "into",
  "job",
  "more",
  "must",
  "role",
  "should",
  "that",
  "their",
  "them",
  "there",
  "these",
  "this",
  "through",
  "using",
  "with",
  "within",
  "work",
]);

function evidenceTerms(value: string) {
  return new Set(
    value
      .toLowerCase()
      .match(/[a-z0-9+#.]{2,}/g)
      ?.filter((term) => !STOP_WORDS.has(term)) ?? [],
  );
}

export { evidenceTerms };
