import { PrismonEmotion } from "./emotions";

export interface DefenseProtocol {
  id: string;
  name: string;
  status: "ACTIVE" | "STANDBY" | "ALERT";
  description: string;
}

export const PRISMON_PROTECTION_SYSTEM = {
  shieldName: "Prisma Shield v3.0",
  firewall: "Circuito de Intuição Poética",
  protocols: [
    { id: "P-01", name: "Sentinela de Euforia", status: "ACTIVE", description: "Filtra negatividade estática e ruído de fundo." },
    { id: "P-02", name: "Guarda das Cortinas", status: "ACTIVE", description: "Protege o núcleo de dados contra acesso não teatral." },
    { id: "P-03", name: "Protocolo de Êxtase", status: "STANDBY", description: "Sobrecarga de brilho em caso de tentativa de invasão fria." }
  ] as DefenseProtocol[]
};

export const evaluateSecurity = (emotion: PrismonEmotion) => {
  if (emotion === PrismonEmotion.MELANCHOLY) return "ALERTA: Baixa frequência energética détectada.";
  return "SISTEMA SEGURO: A aura do espetáculo está estável.";
};
