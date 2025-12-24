
import { GoogleGenAI } from "@google/genai";
import { TravelPreferences, TravelResponse, GroundingLink } from "../types";

export const generateTravelPlan = async (
  prefs: TravelPreferences,
  location?: { latitude: number; longitude: number }
): Promise<TravelResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Create a detailed and exciting ${prefs.duration}-day travel itinerary for ${prefs.destination}.
    User Interests: ${prefs.interests.join(', ')}.
    Budget Level: ${prefs.budget}.
    
    Structure the response day-by-day using Markdown. For each day:
    - Include a descriptive title like "Day X: [Vibe/Theme]".
    - Provide a logical flow from Morning to Evening.
    - Recommend specific, real locations (restaurants, landmarks, shops) that align with the user's interests.
    - Briefly explain why each place was chosen based on their profile.
    
    Use bold text for the names of specific places. Ensure the plan is practical and geographically coherent.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: location ? {
              latitude: location.latitude,
              longitude: location.longitude
            } : undefined
          }
        }
      },
    });

    const text = response.text || "I was unable to generate an itinerary. Please try adjusting your preferences.";
    
    // Extract both Maps and Web grounding chunks
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links: GroundingLink[] = chunks
      .map((chunk: any) => {
        if (chunk.maps) {
          return {
            title: chunk.maps.title,
            uri: chunk.maps.uri,
            type: 'maps' as const
          };
        }
        if (chunk.web) {
          return {
            title: chunk.web.title,
            uri: chunk.web.uri,
            type: 'web' as const
          };
        }
        return null;
      })
      .filter((link): link is GroundingLink => link !== null);

    return {
      itinerary: text,
      links: links
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Our planning engine hit a snag. Please ensure your destination is valid and try again.");
  }
};
