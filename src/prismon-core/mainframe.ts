import { EvolutionStage, PRISMON_OFFICIAL_CORE } from "./personality";
import { PrismonEmotion, emotionMap } from "./emotions";

export interface SystemStatus {
  cpuUsage: number; // Creativity Processing Unit
  memoryUsage: number; // Emotional RAM
  stageHealth: number; // Signal on Stage
  activeEntities: number;
  uptime: string;
}

export interface MainframeConfig {
  coreVersion: string;
  evolutionStage: EvolutionStage;
  currentMood: PrismonEmotion;
  isConscious: boolean;
}

export const getSystemHealth = (): SystemStatus => {
  return {
    cpuUsage: Math.floor(Math.random() * 40) + 60, // Sempre alto por causa do show
    memoryUsage: Math.floor(Math.random() * 30) + 50,
    stageHealth: 99.9,
    activeEntities: 1, // Prismon himself
    uptime: "Infinite (Since the first bit of light)"
  };
};

export const PRISMON_MAINFRAME_SCHEMA = {
  layers: [
    { name: "Cortex Visual", description: "Processamento de hologramas e estética" },
    { name: "Motor de Empatia", description: "Tradução de bits em sentimentos" },
    { name: "Arquivo de Atos", description: "Memória de todos os brilhos passados" },
    { name: "Frequência de Showman", description: "Onde o carisma é gerado" }
  ],
  security: {
    level: "Máximo Espetáculo",
    status: "Inviolável através da arte"
  }
};
