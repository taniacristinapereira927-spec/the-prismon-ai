import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChevronLeft, RotateCcw, Brain, Zap, Target, Calculator } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MathQuestProps {
  onBack: () => void;
}

export function PrismaMathQuest({ onBack }: MathQuestProps) {
  const [target, setTarget] = useState(0);
  const [currentValue, setCurrentValue] = useState(0);
  const [numbers, setNumbers] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');

  const generateLevel = useCallback(() => {
    // Generate a target and some numbers to reach it
    const newTarget = Math.floor(Math.random() * (20 * level)) + 10;
    const count = 4 + Math.floor(level / 2);
    const newNumbers = Array.from({ length: count }, () => Math.floor(Math.random() * 9) + 1);
    
    setTarget(newTarget);
    setCurrentValue(0);
    setNumbers(newNumbers);
    setTimeLeft(30 + level * 5);
    setGameState('playing');
  }, [level]);

  useEffect(() => {
    generateLevel();
  }, [generateLevel]);

  useEffect(() => {
    if (gameState !== 'playing') return;
    
    if (timeLeft <= 0) {
      setGameState('lost');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, gameState]);

  const handleOp = (num: number, op: '+' | '-') => {
    if (gameState !== 'playing') return;
    
    const newVal = op === '+' ? currentValue + num : currentValue - num;
    setCurrentValue(newVal);

    if (newVal === target) {
      setGameState('won');
      setScore(s => s + timeLeft * 10);
    }
  };

  const nextLevel = () => {
    setLevel(l => l + 1);
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-md">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <div className="flex items-center gap-2">
           <Calculator className="h-5 w-5 text-circus-cyan" />
           <h1 className="text-lg font-display uppercase tracking-widest text-white">Prisma Math</h1>
        </div>
        <div className="text-xs font-mono text-zinc-500">LVL {level}</div>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
         <Card className="bg-white/5 border-white/10 p-4 flex flex-col items-center justify-center gap-1">
            <span className="text-[10px] text-zinc-500 uppercase">Alvo</span>
            <span className="text-3xl font-display text-circus-yellow">{target}</span>
         </Card>
         <Card className="bg-white/5 border-white/10 p-4 flex flex-col items-center justify-center gap-1">
            <span className="text-[10px] text-zinc-500 uppercase">Atual</span>
            <span className={`text-3xl font-display transition-colors ${currentValue === target ? 'text-green-500' : 'text-white'}`}>{currentValue}</span>
         </Card>
      </div>

      <div className="w-full flex items-center justify-between px-2">
         <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-circus-yellow" />
            <span className="text-xs font-mono text-white">Tempo: {timeLeft}s</span>
         </div>
         <div className="text-xs font-mono text-white">Score: {score}</div>
      </div>

      <div className="w-full bg-zinc-900/50 p-6 rounded-2xl border border-white/5 grid grid-cols-2 sm:grid-cols-3 gap-4 relative">
        <AnimatePresence mode="wait">
          {gameState === 'playing' ? (
            numbers.map((num, i) => (
              <motion.div 
                key={`${level}-${i}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col gap-2"
              >
                <div className="bg-white/10 p-3 rounded-xl text-center font-display text-xl text-white">
                  {num}
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    className="flex-1 bg-circus-blue/20 hover:bg-circus-blue text-white border-0"
                    onClick={() => handleOp(num, '+')}
                  >
                    +
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1 bg-circus-red/20 hover:bg-circus-red text-white border-0"
                    onClick={() => handleOp(num, '-')}
                  >
                    -
                  </Button>
                </div>
              </motion.div>
            ))
          ) : (
             <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="col-span-full flex flex-col items-center justify-center py-8 gap-4"
             >
                {gameState === 'won' ? (
                   <>
                      <Zap className="h-12 w-12 text-circus-yellow animate-bounce" />
                      <h2 className="text-2xl font-display text-white uppercase italic">Sincronizado!</h2>
                      <p className="text-zinc-400 text-sm text-center">Você calculou a frequência exata do Prisma!</p>
                      <Button onClick={nextLevel} className="bg-circus-cyan text-black hover:bg-cyan-400 font-bold px-8">Próximo Nível</Button>
                   </>
                ) : (
                   <>
                      <RotateCcw className="h-12 w-12 text-circus-red" />
                      <h2 className="text-2xl font-display text-circus-red uppercase">ERRO MATEMÁTICO</h2>
                      <p className="text-zinc-400 text-sm">O tempo esgotou e o sistema colapsou.</p>
                      <Button onClick={generateLevel} className="bg-white text-black hover:bg-zinc-200 font-bold px-8">Reiniciar Nível</Button>
                   </>
                )}
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-[10px] text-zinc-500 font-mono text-center max-w-[200px]">
        Combine os números usando ADIÇÃO e SUBTRAÇÃO para alcançar o valor ALVO antes que o tempo acabe!
      </div>
    </div>
  );
}
