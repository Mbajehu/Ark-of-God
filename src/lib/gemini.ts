import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const CACHE_KEY = "daily_devotional_cache";

export async function getDailyDevotional() {
  const today = new Date().toDateString();
  
  // Try to get from cache first
  try {
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      const { date, devotional } = JSON.parse(cachedData);
      if (date === today) {
        return devotional;
      }
    }
  } catch (e) {
    console.warn("Cache read error:", e);
  }

  const fallback = {
    verse: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
    reference: "John 3:16",
    reflection: "God's love is the ultimate foundation of our faith. Through His sacrifice, we find eternal hope and purpose.",
    prayer: "Lord, help us to walk in the light of Your love today."
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate a short, inspiring daily devotional for a Christian church website. Include a Bible verse (KJV), a brief reflection (2-3 sentences), and a short prayer (1 sentence). Return as JSON with keys: verse, reference, reflection, prayer.",
      config: {
        responseMimeType: "application/json",
      },
    });
    
    const devotional = JSON.parse(response.text || "{}");
    
    // Save to cache
    localStorage.setItem(CACHE_KEY, JSON.stringify({ date: today, devotional }));
    
    return devotional;
  } catch (error) {
    // If we hit a quota limit (429) or any other error, we use the fallback
    // We don't log the full error to the console to avoid cluttering if it's a known quota issue
    if (error instanceof Error && error.message.includes("429")) {
      console.warn("Daily devotional quota reached, using inspired fallback.");
    } else {
      console.error("Error fetching devotional:", error);
    }
    return fallback;
  }
}
