export const calculateATSScore = (jdKeywords, resumeKeywords) => {
  const uniqueJD = [...new Set(jdKeywords)];
  if (uniqueJD.length === 0) return 0;

  const resumeSet = new Set(resumeKeywords);
  const matches = uniqueJD.filter((k) => resumeSet.has(k));
  return Math.round((matches.length / uniqueJD.length) * 100);
};
