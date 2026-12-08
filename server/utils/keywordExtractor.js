const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "from", "as", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
  "may", "might", "must", "can", "that", "this", "these", "those", "it", "its",
  "you", "your", "we", "our", "they", "their", "them", "who", "which", "what",
  "when", "where", "how", "all", "any", "both", "each", "more", "most", "other",
  "some", "such", "no", "not", "only", "own", "same", "so", "than", "too",
  "very", "just", "into", "over", "after", "about", "also", "well", "using",
  "across", "related", "looking", "join", "strong", "good", "nice", "ability",
  "abilities", "experience", "skills", "team", "work", "working"
]);

export const extractKeywords = (text) => {
  if (typeof text !== "string" || !text.trim()) return [];
  const matches = text.toLowerCase().match(/[a-z0-9][a-z0-9+#.-]*/g) || [];
  return matches
    .map((token) => token.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((token) => (token.length >= 2 || token === "c" || token === "r") && !STOP_WORDS.has(token));
};
