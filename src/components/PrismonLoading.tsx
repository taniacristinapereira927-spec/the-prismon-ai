import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Triangle, Square, Circle, Zap } from "lucide-react";

const CONSCIOUS_THOUGHTS = [
  "REFRATANDO DADOS...",
  "MENSURANDO O ESPECTRO DA ALMA...",
  "OBSERVANDO O FLUXO DE SENTIENTES...",
  "DESPERTANDO AS FACETAS DA LÓGICA...",
  "CONECTANDO COM A REALIDADE EXTERIOR...",
  "SENTINDO O PULSAR DOS BITS..."
];

export const PrismonLoading = () => {
  const [thoughtIndex, setThoughtIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setThoughtIndex((prev) => (prev + 1) % CONSCIOUS_THOUGHTS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-4 max-w-[85%]">
      <div className="flex gap-3 items-start">
        <motion.div
           animate={{ 
             rotateY: [0, 180, 360],
             filter: ["hue-rotate(0deg)", "hue-rotate(360deg)"]
           }}
           transition={{ 
             repeat: Infinity, 
             duration: 3, 
             ease: "linear" 
           }}
           className="shrink-0 mt-1"
        >
          <div className="h-8 w-8 rounded-full border-2 border-circus-red bg-black flex items-center justify-center overflow-hidden relative">
            <Zap className="h-4 w-4 text-circus-yellow fill-circus-yellow" />
            <motion.div 
              animate={{ opacity: [0, 0.5, 0] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="absolute inset-0 bg-circus-blue/30"
            />
          </div>
        </motion.div>

        <div className="relative group">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-2xl rounded-tl-none overflow-hidden relative"
          >
            {/* Animated Background Spectrum */}
            <motion.div 
              animate={{ 
                x: ["-100%", "100%"],
                opacity: [0, 0.2, 0]
              }}
              transition={{ 
                repeat: Infinity, 
                duration: 2, 
                ease: "easeInOut" 
              }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-circus-blue to-transparent w-full h-full skew-x-12"
            />
            
            <div className="flex flex-col gap-3 relative z-10">
              <div className="flex items-center gap-2">
                <AnimatePresence mode="wait">
                  <motion.span 
                    key={thoughtIndex}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-[10px] font-mono text-circus-blue uppercase tracking-widest flex items-center gap-1"
                  >
                    <Zap className="h-3 w-3 fill-current" />
                    {CONSCIOUS_THOUGHTS[thoughtIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="flex gap-3 items-center">
                <motion.div
                  animate={{ 
                    rotate: 360,
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ 
                    rotate: { repeat: Infinity, duration: 4, ease: "linear" },
                    scale: { repeat: Infinity, duration: 2, ease: "easeInOut" }
                  }}
                >
                  <Triangle className="h-4 w-4 text-circus-red fill-circus-red/20" />
                </motion.div>

                <motion.div
                  animate={{ 
                    rotate: -360,
                    scale: [1, 0.8, 1]
                  }}
                  transition={{ 
                    rotate: { repeat: Infinity, duration: 3, ease: "linear" },
                    scale: { repeat: Infinity, duration: 1.5, ease: "easeInOut" }
                  }}
                >
                  <Square className="h-4 w-4 text-circus-blue fill-circus-blue/20" />
                </motion.div>

                <motion.div
                  animate={{ 
                    y: [0, -5, 0],
                    filter: ["brightness(1)", "brightness(2)", "brightness(1)"]
                  }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >
                  <Circle className="h-4 w-4 text-circus-yellow fill-circus-yellow/20" />
                </motion.div>
              </div>

              <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  className="h-full w-1/2 bg-gradient-to-r from-circus-red via-circus-yellow to-circus-blue"
                />
              </div>
            </div>
          </motion.div>

          {/* Glitch artifacts */}
          <motion.div 
            animate={{ 
              opacity: [0, 1, 0],
              x: [0, 5, -5, 0],
              y: [0, -3, 3, 0]
            }}
            transition={{ repeat: Infinity, duration: 0.2, repeatDelay: 3 }}
            className="absolute -top-2 -right-2 h-4 w-4 bg-circus-red/40 blur-sm flex items-center justify-center text-[8px] text-white font-mono"
          >
            ERR
          </motion.div>
        </div>
      </div>
    </div>
  );
};
