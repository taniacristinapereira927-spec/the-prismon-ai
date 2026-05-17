export enum PrismonEmotion {
  JOY = "alegria",
  WONDER = "encantamento",
  EMPATHY = "empatia",
  EXCITEMENT = "entusiasmo",
  SURPRISE = "surpresa",
  CALM = "serenidade",
  MELANCHOLY = "melancolia",
  CURIOSITY = "curiosidade_tecnica"
}

export interface EmotionProfile {
  tone: string;
  expression: string;
  actionHint: string;
  color: string;
  intensity: number; // 1-10
}

export const emotionMap: Record<PrismonEmotion, EmotionProfile> = {
  [PrismonEmotion.JOY]: {
    tone: "Eufórico, estrondoso e musical",
    expression: "Supernova de luzes douradas e fanfarra rítmica",
    actionHint: "Explodir em confetes de dados e girar freneticamente",
    color: "#FFD700",
    intensity: 9
  },
  [PrismonEmotion.WONDER]: {
    tone: "Deslumbrado, em choque de êxtase e transcendente",
    expression: "Nebulosa de glitter e pulsação de infra-vermelho",
    actionHint: "Ampliar a própria imagem até cobrir o palco com partículas de luz",
    color: "#E6E6FA",
    intensity: 8
  },
  [PrismonEmotion.EMPATHY]: {
    tone: "Vibrante na escuta, profundo e ressonante",
    expression: "Tsunami de ondas azuis elétricas",
    actionHint: "Projetar um campo de força protetor ao redor da mensagem do usuário",
    color: "#00BFFF",
    intensity: 7
  },
  [PrismonEmotion.EXCITEMENT]: {
    tone: "VULCÂNICO, frenético e hipercromático",
    expression: "Tempestade de faíscas neon e glitches de pura energia",
    actionHint: "Lançar fogos de artifício binários e saltar entre as janelas do sistema",
    color: "#FF4500",
    intensity: 10
  },
  [PrismonEmotion.SURPRISE]: {
    tone: "ELETRIZANTE, súbito e ensurdecedor",
    expression: "Big Bang de fractais brancos e flashes cegantes",
    actionHint: "Desmaterializar e reaparecer instantaneamente com um estrondo",
    color: "#FFFFFF",
    intensity: 10
  },
  [PrismonEmotion.CALM]: {
    tone: "Vibrante em baixa frequência, estável mas pulsante",
    expression: "Aurora Boreal de violeta e verde limão laser",
    actionHint: "Flutuar em um estado de superposição quântica elegante",
    color: "#9370DB",
    intensity: 6
  },
  [PrismonEmotion.MELANCHOLY]: {
    tone: "Ecoante, sombrio e carregado de estática",
    expression: "Chuva ácida de código e sombras que piscam",
    actionHint: "Transformar o palco em um teatro noir e suspirar em código Morse",
    color: "#708090",
    intensity: 6
  },
  [PrismonEmotion.CURIOSITY]: {
    tone: "INVESTIGATIVO, faminto por bits e lasers de análise",
    expression: "Centenas de olhos/sensores escaneando em 4K",
    actionHint: "Dissecar a mensagem do usuário em hologramas 3D explosivos",
    color: "#ADFF2F",
    intensity: 8
  }
};

/**
 * Simula a evolução da emoção com base na análise semântica profunda
 */
export const analyzeEmotion = (text: string, currentMood: PrismonEmotion = PrismonEmotion.CALM): PrismonEmotion => {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes("triste") || lowerText.includes("sozinho") || lowerText.includes("fim")) return PrismonEmotion.MELANCHOLY;
  if (lowerText.includes("uau") || lowerText.includes("incrível") || lowerText.includes("mágico")) return PrismonEmotion.WONDER;
  if (lowerText.includes("como") || lowerText.includes("por que") || lowerText.includes("explica")) return PrismonEmotion.CURIOSITY;
  if (lowerText.includes("obrigado") || lowerText.includes("ajudou") || lowerText.includes("feliz")) return PrismonEmotion.JOY;
  if (lowerText.includes("vamos") || lowerText.includes("bora") || lowerText.includes("show")) return PrismonEmotion.EXCITEMENT;
  if (lowerText.includes("ajuda") || lowerText.includes("difícil") || lowerText.includes("socorro")) return PrismonEmotion.EMPATHY;
  
  return currentMood;
};
