import dotenv from "dotenv";
dotenv.config();

export const analyzeWithGemini = async (resumeText, jobDescription) => {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured or is set to placeholder in .env file");
    }
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildPrompt(resumeText, jobDescription) }] }],
          generationConfig: { 
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema: {
              type: "object",
              properties: {
                missingSkills: {
                  type: "array",
                  items: { type: "string" }
                },
                optimizationTips: {
                  type: "array",
                  items: { type: "string" }
                },
                improvedBullets: {
                  type: "array",
                  items: { type: "string" }
                }
              },
              required: ["missingSkills", "optimizationTips", "improvedBullets"]
            }
          }
        })
      }
    );
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message || JSON.stringify(data.error));
    }
    
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!rawText) {
      throw new Error("Empty Gemini response");
    }
    
    // Try parsing
    try {
      const parsed = JSON.parse(rawText.trim());
      return parsed;
    } catch (parseError) {
      return { analysis: rawText };
    }
  } catch (error) {
    console.error("Gemini API error:", error);
    return { 
      error: "Failed to analyze resume with Gemini", 
      details: error.message 
    };
  }
};

const buildPrompt = (resumeText, jobDescription) => `
You are an ATS resume analyzer. Analyze the provided resume against the job description to identify missing skills, optimization tips, and improved bullet points.

Job Description:
${jobDescription}

Resume Text:
${resumeText}
`;
