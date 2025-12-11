import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBotResponse = async (
  userMessage: string,
  history: { role: string; content: string }[]
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Convert history to format expected by API if needed, 
    // but for simple chat generation we can just append the latest message
    // or use a chat session. Here we use generateContent for simplicity with system instruction.
    
    // Construct a context-aware prompt
    const conversationContext = history
      .map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`)
      .join('\n');
      
    const prompt = `
      ${conversationContext}
      User: ${userMessage}
      Assistant:
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: "You are a helpful, witty, and concise Facebook Messenger bot assistant. Keep your answers short (under 50 words when possible) as users are on mobile devices. Use emojis occasionally.",
        temperature: 0.7,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response at the moment.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I encountered an error processing your request. Please try again later.";
  }
};