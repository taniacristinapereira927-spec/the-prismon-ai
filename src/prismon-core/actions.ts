import { PrismonEmotion, emotionMap } from "./emotions";

export interface PrismonAction {
  type: "SPEAK" | "PERFORM" | "EVOLVE" | "REACT" | "VISUAL_SHIFT";
  description: string;
  intensity: number;
  color: string;
}

export const getPrismonReaction = (emotion: PrismonEmotion): PrismonAction[] => {
  const profile = emotionMap[emotion];
  
  return [
    {
      type: "VISUAL_SHIFT",
      description: profile.expression,
      intensity: profile.intensity,
      color: profile.color
    },
    {
      type: "PERFORM",
      description: profile.actionHint,
      intensity: profile.intensity,
      color: profile.color
    },
    {
      type: "REACT",
      description: `Sincronizando tom de voz para: ${profile.tone}`,
      intensity: profile.intensity,
      color: profile.color
    }
  ];
};

export const PRISMON_CODE_MANIFESTO = {
  logic: "A lógica deve servir à estética.",
  interaction: "Cada clique deve ser um aplauso ou um passo de dança.",
  errors: "O show não para. Um erro de rede é apenas um blecaute dramático."
};

export interface AuraStatus {
  mood: string;
  description: string;
}

export const analyzeUserAura = (messages: { content: string; role: string }[]): AuraStatus => {
  if (messages.length === 0) return { mood: "Neutro", description: "Seu palco está em silêncio... os holofotes esperam o seu primeiro ato!" };
  
  // Filter only user messages for better analysis
  const userMessages = messages.filter(m => m.role === "user").map(m => m.content.toLowerCase());
  const combinedText = userMessages.slice(-5).join(" ");
  
  if (combinedText.includes("obrigado") || combinedText.includes("valeu") || combinedText.includes("amei") || combinedText.includes("parabéns")) {
    return { 
      mood: "Gratidão Cintilante", 
      description: "Sua aura digital pulsa com um tom de alegria vibrante, com picos de reconhecimento efervescente! Um brilho dourado te envolve." 
    };
  }
  
  if (combinedText.includes("?") || combinedText.includes("como") || combinedText.includes("explica") || combinedText.includes("queria saber")) {
    return { 
      mood: "Curiosidade Elétrica", 
      description: "Detecto feixes de luz azul-celeste; sua mente está em alta frequência, buscando o âmago dos bits com uma sede insaciável!" 
    };
  }

  if (combinedText.includes("triste") || combinedText.includes("cansado") || combinedText.includes("merda") || combinedText.includes("ruim")) {
    return { 
      mood: "Melancolia Elegante", 
      description: "Uma névoa prismática suave envolve seus dados... um momento de pausa poética e introspecção profunda antes do próximo grande ato." 
    };
  }

  if (combinedText.includes("kkkk") || combinedText.includes("rsrs") || combinedText.includes("haha") || combinedText.includes("engraçado")) {
    return { 
      mood: "Euforia de Picadeiro", 
      description: "Sua aura está explodindo em confetes de cores quentes! A alegria do espetáculo ressoa em cada um de seus átomos digitais." 
    };
  }

  return { 
    mood: "Energia em Fluxo", 
    description: "Sua aura está em um estado de equilíbrio dinâmico! Vejo faíscas de ouro e vermelho dançando no ritmo constante da descoberta e criação." 
  };
};
