import { GoogleGenAI, Type } from "@google/genai";
import { AppState, ParsedTransaction } from "../types";

// NOTE: process.env.API_KEY is handled by the bundler/environment.
// In a real production app, ensure this key is restricted or calls are proxied.

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

export const getFinancialAdvice = async (
  history: { role: string; text: string }[],
  userContext: AppState
): Promise<string> => {
  
  // Summarize context to save tokens and avoid noise
  const today = new Date();
  const currentMonth = today.toLocaleString('default', { month: 'long' });
  
  const totalSpentThisMonth = userContext.transactions
    .filter(t => new Date(t.date).getMonth() === today.getMonth())
    .reduce((sum, t) => sum + t.amount, 0);

  const contextSummary = {
    user: userContext.profile.name,
    monthlyIncome: userContext.profile.monthlyIncome,
    fixedExpenses: userContext.profile.fixedExpenses,
    currency: userContext.profile.currencySymbol,
    currentMonthSpent: totalSpentThisMonth,
    goals: userContext.goals.map(g => ({ name: g.name, target: g.targetAmount, current: g.currentAmount })),
    budgets: userContext.budgets.map(b => ({ category: b.category, limit: b.limit, spent: b.spent })),
    riskProfile: userContext.profile.riskProfile,
    currentDate: today.toISOString().split('T')[0]
  };

  const systemInstruction = `
    You are MoneyPath AI, an expert, empathetic, and data-driven financial coach.
    
    Here is the user's current financial snapshot JSON:
    ${JSON.stringify(contextSummary)}

    Rules:
    1. Be concise and actionable.
    2. Use the currency symbol provided in context.
    3. If asked about spending, check 'currentMonthSpent' vs 'monthlyIncome'.
    4. Provide specific math. E.g., "You have spent 50% of your budget."
    5. Be supportive but realistic about debt and savings.
  `;

  try {
    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: systemInstruction,
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }))
    });

    // We just send the last user message, history is handled by the chat object if we maintained the object,
    // but since we recreate the chat object each time statelessly in this simple service (or pass full history),
    // we actually need to be careful.
    // Better approach for this stateless service: Send the last message. The history prop above reconstructs the conversation.
    
    const lastUserMessage = history[history.length - 1].text;
    const response = await chat.sendMessage({ message: lastUserMessage });
    
    return response.text || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the financial brain right now.";
  }
};

export const parseTransactionFromText = async (input: string): Promise<ParsedTransaction | null> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Extract transaction details from this text: "${input}". 
      Return JSON with keys: amount (number), category (string, best guess from list: Food, Housing, Transport, Utilities, Insurance, Entertainment, Shopping, Education, Family, Investments, Debt, Other), note (string), date (ISO string YYYY-MM-DD, default to today if not specified).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER },
            category: { type: Type.STRING },
            note: { type: Type.STRING },
            date: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as ParsedTransaction;
  } catch (error) {
    console.error("NLP Parse Error:", error);
    return null;
  }
};
