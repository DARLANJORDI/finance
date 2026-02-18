
import { GoogleGenAI } from "@google/genai";
import { Transaction, Category } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialInsights = async (transactions: Transaction[], categories: Category[]) => {
  const summary = transactions.reduce((acc, t) => {
    if (t.type === 'INCOME') acc.income += t.amount;
    if (t.type === 'EXPENSE') acc.expenses += t.amount;
    return acc;
  }, { income: 0, expenses: 0 });

  const spendingByCategory = categories.map(cat => {
    const amount = transactions
      .filter(t => t.categoryId === cat.id && t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);
    return { name: cat.name, spent: amount };
  });

  const prompt = `
    Como um consultor financeiro pessoal especialista, analise estes dados de movimentação financeira:
    Renda Mensal: R$ ${summary.income}
    Despesas Totais: R$ ${summary.expenses}
    Gastos por Categoria: ${JSON.stringify(spendingByCategory)}
    
    Por favor, forneça 3 dicas práticas e curtas em português sobre como economizar ou otimizar as finanças com base nestes padrões.
    Retorne apenas o texto das dicas de forma direta.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Não foi possível gerar dicas no momento.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Conecte sua chave de API para receber dicas financeiras personalizadas.";
  }
};
