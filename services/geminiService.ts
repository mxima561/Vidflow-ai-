import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
// Note: In a real app, handle missing API keys gracefully. 
// Here we might just return mocks if init fails or key is missing, 
// but strictly following instructions we assume key availability for the "expert" parts.
// We will wrap calls in try-catch to provide fallback mock data if the key is invalid/missing in this demo env.

let ai: GoogleGenAI | null = null;
try {
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey });
  }
} catch (e) {
  console.error("Failed to initialize GoogleGenAI", e);
}

export const generateIdeas = async (niche: string, count: number = 5) => {
  if (!ai) return mockIdeas(niche, count);

  try {
    const model = "gemini-3-flash-preview";
    const prompt = `Generate ${count} viral video content ideas for the "${niche}" niche. 
    Return a JSON array of objects with 'title', 'description', and a 'score' (0-100 based on virality potential).`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              score: { type: Type.NUMBER },
            },
            required: ['title', 'description', 'score']
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No text returned");
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini API error, falling back to mocks", error);
    return mockIdeas(niche, count);
  }
};

export const generateScript = async (title: string, platform: string) => {
  if (!ai) return mockScript(title);

  try {
    const model = "gemini-3-flash-preview";
    const prompt = `Write a compelling video script for a ${platform} video titled "${title}".
    Include:
    1. Hook (0-3s)
    2. Main Content (bullet points)
    3. CTA (Call to Action)
    Return as a JSON object with fields: 'hook', 'content', 'cta'.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
         responseSchema: {
          type: Type.OBJECT,
          properties: {
            hook: { type: Type.STRING },
            content: { type: Type.STRING },
            cta: { type: Type.STRING },
          },
          required: ['hook', 'content', 'cta']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No text returned");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API error, falling back to mocks", error);
    return mockScript(title);
  }
};

// Fallbacks
const mockIdeas = (niche: string, count: number) => {
  return Array.from({ length: count }).map((_, i) => ({
    title: `Top ${i + 3} Hacks for ${niche}`,
    description: `A fast-paced video showing unknown secrets about ${niche} that will blow your mind.`,
    score: 85 + Math.floor(Math.random() * 15)
  }));
};

const mockScript = (title: string) => ({
  hook: "Stop scrolling! You need to hear this.",
  content: `Here are three reasons why ${title} is trending right now.\n1. It changes the game.\n2. Everyone is talking about it.\n3. It's easier than you think.`,
  cta: "Follow for more tips like this!"
});
