import { GoogleGenAI, Type } from "@google/genai";
import type { PricingStrategy } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePricingStrategy = async (
  cost: number,
  competitorPrices: number[],
  seasonality: string,
  productDescription: string
): Promise<PricingStrategy> => {
  const prompt = `
    Você é um especialista em estratégias de precificação para e-commerce e varejo. Sua tarefa é analisar os dados fornecidos e desenvolver uma estratégia de preço dinâmica e otimizada.

    Analise os seguintes dados para um produto:
    - **Descrição do Produto:** "${productDescription}"
    - **Custo Unitário do Produto:** R$ ${cost.toFixed(2)}
    - **Preços dos Concorrentes:** ${competitorPrices.map(p => `R$ ${p.toFixed(2)}`).join(', ')}
    - **Nível de Demanda Sazonal Atual:** ${seasonality}

    Com base nessas informações, gere uma estratégia de preço que maximize a lucratividade e o posicionamento competitivo. Considere os seguintes fatores em sua análise:
    1.  **Margem de Lucro:** O preço deve garantir uma margem saudável sobre o custo.
    2.  **Posicionamento de Mercado:** Como o preço se compara com os concorrentes? Deve ser premium, competitivo ou de entrada?
    3.  **Demanda Sazonal:** Como a sazonalidade (baixa, média, alta) deve influenciar o preço? Preços mais altos em alta demanda? Descontos em baixa demanda?
    4.  **Percepção de Valor:** A descrição do produto sugere um valor agregado que justifique um preço mais alto?

    Responda estritamente no formato JSON solicitado.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            preco_recomendado: {
              type: Type.NUMBER,
              description: "O preço de venda único e ideal recomendado em BRL.",
            },
            faixa_de_preco: {
              type: Type.OBJECT,
              properties: {
                min: {
                  type: Type.NUMBER,
                  description: "O preço mínimo recomendado na faixa para promoções ou baixa demanda.",
                },
                max: {
                  type: Type.NUMBER,
                  description: "O preço máximo recomendado na faixa para alta demanda ou posicionamento premium.",
                },
              },
              required: ["min", "max"],
            },
            justificativa_estrategia: {
              type: Type.STRING,
              description: "Uma análise detalhada (em markdown) para a estratégia sugerida, explicando como o custo, concorrência e sazonalidade foram considerados para chegar à recomendação.",
            },
          },
          required: ["preco_recomendado", "faixa_de_preco", "justificativa_estrategia"],
        },
      },
    });

    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);

    // Basic validation to ensure the parsed object matches the expected structure
    if (
      typeof parsedJson.preco_recomendado !== 'number' ||
      typeof parsedJson.faixa_de_preco?.min !== 'number' ||
      typeof parsedJson.faixa_de_preco?.max !== 'number' ||
      typeof parsedJson.justificativa_estrategia !== 'string'
    ) {
      throw new Error("Resposta da IA com formato inválido.");
    }

    return parsedJson as PricingStrategy;

  } catch (error) {
    console.error("Erro ao chamar a API Gemini:", error);
    throw new Error("Não foi possível gerar a estratégia de preço. Verifique os dados e tente novamente.");
  }
};
