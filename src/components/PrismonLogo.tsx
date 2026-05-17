import React from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";

interface PrismonLogoProps {
  size?: "sm" | "md" | "lg";
}

export const PrismonLogo: React.FC<PrismonLogoProps> = ({ size = "lg" }) => {
  const isSmall = size === "sm";
  const isMedium = size === "md";

  return (
    <div className={`relative flex items-center justify-center select-none ${isSmall ? 'py-1' : 'py-4'}`}>
      {/* Background Glow */}
      {!isSmall && (
        <motion.div
          animate={{
            opacity: [0.2, 0.4, 0.2],
            scale: [1, 1.05, 1],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-radial from-red-500/20 via-blue-500/10 to-transparent blur-3xl pointer-events-none"
        />
      )}

      <div className="relative flex flex-col items-center">
        {/* The "The" and Sparkle */}
        <div className={`flex items-center gap-2 ${isSmall ? 'mb-[-4px]' : 'mb-[-8px]'}`}>
          <motion.span
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`${isSmall ? 'text-[6px]' : 'text-[10px]'} font-bold uppercase tracking-[0.3em] text-circus-blue`}
          >
            The
          </motion.span>
          <motion.div
            animate={{ 
              rotate: [0, 90, 180, 270, 360],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          >
            <Sparkles className={`${isSmall ? 'h-1.5 w-1.5' : 'h-3 w-3'} text-circus-yellow`} />
          </motion.div>
        </div>

        {/* PRISMON Main Text */}
        <h1 className={`relative font-display font-black tracking-tighter italic ${
          isSmall ? 'text-xl' : isMedium ? 'text-4xl' : 'text-5xl md:text-6xl'
        }`}>
          <motion.span
            animate={{
              color: ["#FF4D4D", "#FFD700", "#4D94FF", "#FFD700", "#FF4D4D"],
              textShadow: isSmall ? [] : [
                "0 0 10px rgba(255, 77, 77, 0.8)",
                "0 0 25px rgba(255, 215, 0, 0.9)",
                "0 0 10px rgba(77, 148, 255, 0.8)",
                "0 0 20px rgba(255, 215, 0, 0.9)",
                "0 0 10px rgba(255, 77, 77, 0.8)"
              ]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          >
            PRISMON
          </motion.span>

          {/* Neon Flicker Overlay - High energy flicker */}
          <motion.span
            animate={{
              opacity: [1, 0, 1, 1, 0.2, 1, 0, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              times: [0, 0.05, 0.1, 0.15, 0.2, 0.4, 0.45, 1],
            }}
            className="absolute inset-0 text-white pointer-events-none mix-blend-overlay"
          >
            PRISMON
          </motion.span>
        </h1>

        {/* AI and Subtitle */}
        {!isSmall && (
          <div className="mt-[-4px] flex items-center gap-3">
            <div className="h-[1px] w-6 bg-gradient-to-r from-transparent to-circus-red" />
            <motion.span
              animate={{
                y: [0, -2, 0],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className={`${isMedium ? 'text-xs' : 'text-lg'} font-mono font-bold bg-white text-black px-1.5 py-0 transform -skew-x-12 shadow-[2px_2px_0px_#4D94FF]`}
            >
              AI
            </motion.span>
            <div className="h-[1px] w-6 bg-gradient-to-l from-transparent to-circus-blue" />
          </div>
        )}

        {/* Animated Particles */}
        {!isSmall && (
          <div className="absolute -inset-4 pointer-events-none overflow-hidden">
            {[...Array(isMedium ? 3 : 6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: Math.random() * 80 - 40, 
                  y: Math.random() * 40 - 20,
                  opacity: 0 
                }}
                animate={{ 
                  y: [0, -15, -30],
                  x: [0, Math.random() * 14 - 7, Math.random() * 28 - 14],
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0]
                }}
                transition={{ 
                  duration: 2 + Math.random() * 2, 
                  repeat: Infinity, 
                  delay: i * 0.5 
                }}
                className={`absolute h-0.5 w-0.5 rounded-full ${i % 2 === 0 ? 'bg-circus-red' : 'bg-circus-yellow'}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
