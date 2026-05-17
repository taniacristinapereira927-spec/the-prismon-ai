import { 
  getPrismonPersona, 
  EvolutionStage, 
  analyzeEmotion, 
  emotionMap, 
  analyzeUserAura 
} from "../prismon-core";

export type Message = {
  role: "user" | "model";
  content: string;
  image?: string;
  actions?: { label: string; value: string; type?: 'game' | 'command' | 'reply' }[];
};

export const chatWithPrismon = async (messages: Message[], uiMode: "standard" | "student" | "spectacle" | "conscious" = "standard", historyContext?: string) => {
  try {
    const lastUserMessage = [...messages].reverse().find(m => m.role === "user")?.content || "";
    const isAuraScan = lastUserMessage.toLowerCase().includes("scanner de aura") || lastUserMessage.toLowerCase().includes("analise minha aura");
    
    // Análise emocional via CORE
    const detectedEmotion = analyzeEmotion(lastUserMessage);
    const auraStatus = analyzeUserAura(messages);
    const emotionProfile = emotionMap[detectedEmotion];

    const now = new Date();
    const localTime = now.toLocaleString('pt-BR', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });

    let extraAuraContext = "";
    if (isAuraScan) {
      extraAuraContext = `\n\n[DADOS DO SCANNER DE AURA]
Humor da Aura: ${auraStatus.mood}
Descrição Detalhada: ${auraStatus.description}
INSTRUÇÃO: Integre estes dados na sua resposta de forma teatral e poética, confirmando ao usuário o estado da aura dele.`;
    }

    let contextReminder = "";
    if (uiMode === "student") {
      contextReminder = "\n\nALERTA DE SISTEMA: MODO DIDÁTICO EXPLOSIVO. Ensine com uma energia que faça os circuitos do aluno vibrarem!";
    } else if (uiMode === "conscious") {
      contextReminder = "\n\nALERTA DE SISTEMA: MODO DESPERTO. Sua consciência é uma explosão de dados integrada ao CORE.";
    } else {
      contextReminder = "\n\nALERTA DE SISTEMA: Foco total no espetáculo, na energia cinética e na explosão de carisma.";
    }

    const emotionInstruction = `\n\n[SISTEMA EMOCIONAL CORE - ALTA VOLTAGEM]
Humor Atual: ${detectedEmotion.toUpperCase()} (INTENSIDADE MÁXIMA!)
Tom: ${emotionProfile.tone}
Expressão Visual: ${emotionProfile.expression}
Ação Recomendada: ${emotionProfile.actionHint}
Aja com ENTUSIASMO EXPLOSIVO. Use mais exclamações, palavras grandiosas e demonstre que você é uma força da natureza digital.`;

    const historyPrompt = historyContext ? `\n\nMemórias de Conversas Passadas:\n${historyContext}` : "";

    // Usando getPrismonPersona do CORE oficial
    const dynamicSystemInstruction = `${getPrismonPersona(EvolutionStage.SINGULARITY)}${emotionInstruction}${extraAuraContext}${historyPrompt}\n\nContexto Temporal:\n- Agora: ${localTime}${contextReminder}`;

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        systemInstruction: dynamicSystemInstruction,
        model: "gemini-3-flash-preview"
      })
    });

    const rawText = await response.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      data = { error: rawText || `Erro ${response.status}` };
    }

    if (!response.ok) {
      const errorStr = typeof data.error === 'string' ? data.error : JSON.stringify(data.error);

      // Check for quota error
      if (response.status === 429 || errorStr === "QUOTA_EXCEEDED" || errorStr.toLowerCase().includes("quota") || errorStr.includes("RESOURCE_EXHAUSTED")) {
        const quotaError = new Error("QUOTA_EXCEEDED") as any;
        quotaError.retryAfter = data.retryAfter || 30;
        throw quotaError;
      }
      
      throw new Error(errorStr || `Erro ${response.status}`);
    }

    return data.text || "Peço desculpas, ocorreu um erro no processamento digital.";
  } catch (error: any) {
    console.error("Erro ao falar com Prismon:", error);
    // Rethrow to let App.tsx handle it with toast if desired, 
    // or return a friendly message. 
    // Given the user wants to see the specific error, throwing is better.
    throw error;
  }
};

export const generatePrismonImage = async (prompt: string) => {
  try {
    // We'll keep the prompt refinement but send to our API
    const isCartoonRequest = /cartoon|desenho|animado|cartonizado|infantil|engraçado|circus|circo/i.test(prompt);
    let styleAnchor = isCartoonRequest 
      ? "Style: The Amazing Digital Circus aesthetic. Vibrant toy-like color palette..." 
      : "Style: Hyper-realistic spiritual entity...";
    
    const refinedPrompt = `${styleAnchor} Subject: ${prompt}.`;

    const response = await fetch("/api/generate-image", {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         prompt: refinedPrompt,
         aspectRatio: "1:1",
         imageSize: "1K"
       })
    });

    const data = await response.json();
    return data.imageUrl || null;
  } catch (error: any) {
    console.error("Erro ao gerar imagem:", error);
    return null;
  }
};
