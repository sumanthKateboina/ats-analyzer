import dotenv from "dotenv";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const GEMINI_PLACEHOLDERS = new Set([
  "YOUR_GEMINI_API_KEY",
  "replace_with_your_gemini_api_key"
]);

export const getGeminiApiKey = () => {
  const raw = process.env.GEMINI_API_KEY;
  if (typeof raw !== "string") return null;
  const normalized = raw.trim().replace(/^["']|["']$/g, "").trim();
  if (!normalized || GEMINI_PLACEHOLDERS.has(normalized)) {
    return null;
  }
  return normalized;
};

const redactApiKey = (message, apiKey) => {
  if (typeof message !== "string") return "Unknown Gemini API error";
  return apiKey ? message.replaceAll(apiKey, "[REDACTED]") : message;
};

export const analyzeWithGemini = async (resumeText, jobDescription) => {
  const apiKey = getGeminiApiKey();

  try {
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY is missing or still set to a placeholder in server/.env"
      );
    }

    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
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
    });

    const rawBody = await response.text();
    let data;
    try {
      data = JSON.parse(rawBody);
    } catch {
      throw new Error(`Gemini API returned non-JSON response (HTTP ${response.status})`);
    }

    if (!response.ok || data.error) {
      const apiMessage = redactApiKey(
        data.error?.message || `Gemini API failed with status ${response.status}`,
        apiKey
      );
      const isInvalidKey =
        response.status === 401 ||
        response.status === 403 ||
        (response.status === 400 &&
          (apiMessage.toLowerCase().includes("api key") ||
            data.error?.details?.some((d) => d.reason === "API_KEY_INVALID")));

      if (isInvalidKey) {
        throw new Error(
          `${apiMessage} Check GEMINI_API_KEY in server/.env and ensure the Generative Language API is enabled.`
        );
      }
      throw new Error(apiMessage);
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error("Empty Gemini response");
    }

    const cleanedText = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");

    // Try parsing
    try {
      const parsed = JSON.parse(cleanedText);
      return parsed;
    } catch {
      return { analysis: rawText };
    }
  } catch (error) {
    const safeMessage = redactApiKey(error?.message, apiKey);
    console.error("Gemini API error:", safeMessage);
    return {
      error: "Failed to analyze resume with Gemini",
      details: safeMessage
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
