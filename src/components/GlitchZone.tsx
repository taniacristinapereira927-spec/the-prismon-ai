import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Gamepad2, ChevronLeft, Zap, Sparkles, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";

interface GlitchZoneProps {
  title: string;
  onBack: () => void;
}

export const GlitchZone: React.FC<GlitchZoneProps> = ({ title, onBack }) => {
  const [glitchText, setGlitchText] = useState(title);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const chars = "!@#$%^&*()_+{}[]|;:,.<>?";
      const randomChar = chars[Math.floor(Math.random() * chars.length)];
      if (Math.random() > 0.8) {
        setGlitchText(prev => {
          const arr = prev.split("");
          const idx = Math.floor(Math.random() * arr.length);
          arr[idx] = randomChar;
          return arr.join("");
        });
        setTimeout(() => setGlitchText(title), 100);
      }
    }, 200);
    return () => clearInterval(interval);
  }, [title]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] w-full bg-zinc-950 rounded-3xl border-4 border-circus-red/30 relative overflow-hidden p-8">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.2)_0%,transparent_70%)]" />
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [-20, 500],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
            className="absolute text-circus-red font-mono text-[10px]"
            style={{ left: `${Math.random() * 100}%` }}
          >
            {Math.random() > 0.5 ? "0" : "1"}
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        <motion.div
          animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
          className="bg-circus-red p-4 rounded-2xl mb-6 shadow-[0_0_30px_rgba(239,68,68,0.5)]"
        >
          <Gamepad2 className="h-12 w-12 text-white" />
        </motion.div>

        <h2 className="text-4xl font-display font-black text-white mb-2 uppercase tracking-tighter">
          {glitchText}
        </h2>
        <p className="text-circus-yellow font-mono text-sm mb-8 uppercase tracking-[0.2em] animate-pulse">
            Sincronizando Realidade Digital...
        </p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 w-full mb-8 backdrop-blur-md">
            <p className="text-zinc-400 text-sm mb-6">
                Este jogo está sendo materializado pelo Mestre Prismon. 
                Clique nos núcleos de dados para acelerar o processo!
            </p>
            
            <div className="flex justify-center gap-4 mb-4">
                <div className="bg-zinc-900 px-4 py-2 rounded-xl border border-white/10">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold">Data Packets</p>
                    <p className="text-2xl font-mono text-white">{score}</p>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
                {[...Array(9)].map((_, i) => (
                    <motion.button
                        key={i}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setScore(s => s + 1)}
                        className="h-12 bg-zinc-800 rounded-lg hover:bg-circus-red transition-colors flex items-center justify-center"
                    >
                        {Math.random() > 0.7 ? <Zap className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    </motion.button>
                ))}
            </div>
        </div>

        <Button 
          onClick={onBack}
          variant="outline"
          className="border-white/20 text-white hover:bg-white/10 px-8 rounded-full"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Voltar ao Menu
        </Button>
      </div>
      
      <div className="absolute bottom-4 right-4 flex items-center gap-2 opacity-50">
        <Brain className="h-4 w-4 text-circus-red" />
        <span className="text-[10px] text-zinc-500 font-mono">PRISMON ENGINE v4.0</span>
      </div>
    </div>
  );
};
