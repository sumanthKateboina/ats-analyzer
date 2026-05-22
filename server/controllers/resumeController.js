import { parseResume } from "../utils/resumeParser.js";
import { extractKeywords } from "../utils/keywordExtractor.js";
import { calculateATSScore } from "../utils/atsScore.js";
import { analyzeWithGemini } from "../utils/aiAnalyzer.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    
    const text = await parseResume(req.file.buffer);
    
    res.json({
      success: true,
      preview: text.substring(0, 500),
      text: text
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const analyzeResume = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Missing resumeText or jobDescription" });
    }
    
    // Keyword extraction
    const jdKeywords = extractKeywords(jobDescription);
    const resumeKeywords = extractKeywords(resumeText);
    
    // ATS Score
    const atsScore = calculateATSScore(jdKeywords, resumeKeywords);
    
    // Gemini Analysis
    const suggestions = await analyzeWithGemini(resumeText, jobDescription);
    
    res.json({
      success: true,
      atsScore,
      suggestions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
