import { GoogleGenAI, Type } from "@google/genai";
import { MiningReport, AnalysisResult, Region } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// System instruction to act as a world-class media buyer algorithm
const ALGORITHM_SYSTEM_PROMPT = `
Você é o "Algorithm X", uma inteligência artificial avançada desenhada para engenharia reversa do algoritmo de anúncios do Facebook/Meta.
Sua função não é apenas criar textos, mas simular a extração de dados ocultos da Ad Library.
Você identifica padrões de alta conversão e, EXCLUSIVAMENTE, consegue prever a SEGMENTAÇÃO (Interesses/Públicos) usada nos anúncios.
`;

export const mineScaledAds = async (niche: string, region: Region): Promise<MiningReport> => {
  if (!apiKey) throw new Error("API Key not found");

  // Contexto Regional para o Prompt
  let regionContext = "";
  if (region === 'BR') regionContext = "Mercado: BRASIL. Idioma: Português Brasileiro. Use gírias locais, referências a R$ (Reais) e cultura brasileira.";
  else if (region === 'LATAM_ES') regionContext = "Mercado: LATAM (México, Colômbia, Argentina). Idioma: ESPANHOL. Use referências culturais latinas genéricas ou específicas.";
  else if (region === 'US') regionContext = "Mercado: USA (Tier 1). Idioma: Inglês. Foco em alto poder de compra.";
  else regionContext = "Mercado: Global/Genérico. Idioma: Português.";

  const prompt = `
  Execute uma varredura profunda simulada na Biblioteca de Anúncios para a palavra-chave/nicho: "${niche}".
  ${regionContext}
  
  O usuário quer encontrar "Ofertas Escaladas" e ver o "RAIO-X DE SEGMENTAÇÃO" (o segredo por trás do anúncio).
  
  1. Gere 6 exemplos de anúncios altamente persuasivos que teoricamente estariam rodando há mais de 30 dias.
  2. Para cada anúncio, atribua um número de "Conjuntos de Anúncios Ativos" (activeAdSets).
  3. Preencha o objeto 'targeting' prevendo quais interesses o gestor de tráfego selecionou para este anúncio individual.
  4. **CRÍTICO:** Gere uma "Estratégia de Segmentação" (targetingStrategy) consolidada para este nicho, sugerindo os melhores públicos para escalar uma campanha.
  
  Retorne um JSON estrito contendo os anúncios e os insights do nicho.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: ALGORITHM_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nicheInsights: {
              type: Type.OBJECT,
              properties: {
                dominantAngle: { type: Type.STRING, description: "O ângulo de venda mais repetido encontrado" },
                avgDaysRunning: { type: Type.INTEGER, description: "Média de dias que os anúncios vencedores estão no ar" },
                scalingTrigger: { type: Type.STRING, description: "O gatilho psicológico principal" },
                targetingStrategy: {
                   type: Type.OBJECT,
                   properties: {
                      topInterests: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Os 5 melhores interesses/palavras-chave para segmentar no Gerenciador" },
                      behaviors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Comportamentos de compra (ex: Compradores envolvidos, Viajantes internacionais)" },
                      demographics: { type: Type.STRING, description: "Idade e Gênero ideal (ex: Mulheres 25-45 anos)" },
                      bestPlacement: { type: Type.STRING, description: "Melhor posicionamento (ex: Reels + Stories ou Apenas Feed)" }
                   },
                   required: ["topInterests", "behaviors", "demographics", "bestPlacement"]
                }
              }
            },
            ads: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  advertiserName: { type: Type.STRING },
                  copy: { type: Type.STRING, description: "Texto persuasivo de alta conversão no idioma da região solicitada" },
                  headline: { type: Type.STRING },
                  ctaType: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  daysRunning: { type: Type.INTEGER },
                  activeAdSets: { type: Type.INTEGER },
                  saturationScore: { type: Type.INTEGER },
                  platforms: { type: Type.ARRAY, items: { type: Type.STRING } },
                  format: { type: Type.STRING, enum: ["IMAGE", "VIDEO"] },
                  targeting: {
                    type: Type.OBJECT,
                    properties: {
                        interests: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Lista de 3 a 5 interesses prováveis no Facebook Ads" },
                        ageRange: { type: Type.STRING, description: "Ex: 25-45" },
                        gender: { type: Type.STRING, enum: ["All", "Men", "Women"] }
                    },
                    required: ["interests", "ageRange", "gender"]
                  }
                },
                required: ["advertiserName", "copy", "headline", "ctaType", "explanation", "daysRunning", "activeAdSets", "saturationScore", "platforms", "format", "targeting"]
              }
            }
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "{}");
    
    // Fallback if data is missing structure
    const ads = (rawData.ads || []).map((ad: any, index: number) => ({
      ...ad,
      id: `ad-${Date.now()}-${index}`,
      region: region,
      imageUrl: `https://picsum.photos/seed/${niche.replace(/\s/g, '')}${index}${ad.activeAdSets}/600/600`
    }));
    
    // Ensure nicheInsights exists with defaults if AI fails partially
    const nicheInsights = rawData.nicheInsights || {
        dominantAngle: "Vários",
        avgDaysRunning: 45,
        scalingTrigger: "Urgência",
        targetingStrategy: {
            topInterests: ["Interesse Genérico 1", "Interesse Genérico 2"],
            behaviors: ["Compradores Envolvidos"],
            demographics: "25-54 Todos",
            bestPlacement: "Automático"
        }
    };

    return {
      nicheInsights,
      ads
    };

  } catch (error) {
    console.error("Erro ao minerar anúncios:", error);
    return { 
        ads: [], 
        nicheInsights: { 
            dominantAngle: "Erro", avgDaysRunning: 0, scalingTrigger: "Erro", 
            targetingStrategy: { topInterests: [], behaviors: [], demographics: "", bestPlacement: "" }
        } 
    };
  }
};

export const analyzeOffer = async (adText: string): Promise<AnalysisResult> => {
  if (!apiKey) throw new Error("API Key not found");

  const prompt = `
  Analise o seguinte texto de anúncio (copy) como se fosse o algoritmo de relevância do Facebook:
  "${adText}"

  Dê uma nota de 0 a 100 baseada no CTR (Click Through Rate) estimado e Conversão.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: ALGORITHM_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            scalingAdvice: { type: Type.STRING }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Erro na análise:", error);
    throw error;
  }
};