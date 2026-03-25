import { USE_LOCAL_MODEL, LOCAL_AI_URL } from './AiConfig';

// Gemini API (used when USE_LOCAL_MODEL is false)
const initGemini = () => {
  const { GoogleGenerativeAI } = require("@google/generative-ai");
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  return model;
};

const generationConfig = {
  temperature: 0.7,
  topP: 0.95,
  topK: 64,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};

/**
 * Generate itinerary using either local ML model or Gemini API.
 * Returns an object with a sendMessage-like interface for compatibility.
 */
export const createChatSession = async (tripData) => {
  if (USE_LOCAL_MODEL) {
    // Local ML model - returns a mock chat session that calls our server
    return {
      sendMessage: async (finalPrompt) => {
        const response = await fetch(`${LOCAL_AI_URL}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            trip_data: {
              location: tripData?.locationInfo?.name,
              days: tripData?.totalNoOfDays,
              traveler: tripData?.traveler?.title,
              budget: tripData?.budget?.title,
              attractions: tripData?.selectedAttractions?.map(a => a.title) || [],
            },
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Local model error (${response.status}): ${errText}`);
        }

        const data = await response.json();
        const text = data.response || data.text || data.output || JSON.stringify(data);

        return {
          response: {
            text: () => text,
          },
        };
      },
    };
  }

  // Gemini API (original behavior)
  const model = initGemini();
  const chat = await model.startChat({
    generationConfig,
    history: [],
  });
  return chat;
};
