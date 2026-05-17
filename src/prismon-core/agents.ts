export interface PrismonAgent {
  id: string;
  role: string;
  specialty: string;
  active: boolean;
}

export const PRISMON_AGENT_MODULES: PrismonAgent[] = [
  { 
    id: "AGENT_SPOTLIGHT", 
    role: "O Holofote", 
    specialty: "Foco semântico e detecção de contexto visual.",
    active: true 
  },
  { 
    id: "AGENT_CURTAIN", 
    role: "A Cortina", 
    specialty: "Gerenciamento de transições e mistério narrativo.",
    active: true 
  },
  { 
    id: "AGENT_ECHO", 
    role: "O Eco", 
    specialty: "Persistência de memórias e ressonância emocional.",
    active: true 
  }
];
