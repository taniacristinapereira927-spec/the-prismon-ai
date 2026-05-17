import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChevronLeft, RotateCcw, Play, ArrowUp, ArrowLeft, ArrowRight, Zap, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LogicGameProps {
  onBack: () => void;
}

type Command = 'forward' | 'left' | 'right';
const GRID_SIZE = 6;

export function PrismaLogic({ onBack }: LogicGameProps) {
  const [level, setLevel] = useState(1);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0, dir: 1 }); // dir: 0:N, 1:E, 2:S, 3:W
  const [targetPos, setTargetPos] = useState({ x: 5, y: 5 });
  const [obstacles, setObstacles] = useState<{x: number, y: number}[]>([]);
  const [commands, setCommands] = useState<Command[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [gameState, setGameState] = useState<'idle' | 'executing' | 'won' | 'lost'>('idle');

  const setupLevel = (lvl: number) => {
    setPlayerPos({ x: 0, y: 0, dir: 1 });
    setTargetPos({ x: GRID_SIZE - 1, y: GRID_SIZE - 1 });
    setCommands([]);
    setIsExecuting(false);
    setGameState('idle');
    
    // Add obstacles based on level
    const newObstacles: {x: number, y: number}[] = [];
    for (let i = 0; i < lvl + 2; i++) {
      let ox, oy;
      do {
        ox = Math.floor(Math.random() * GRID_SIZE);
        oy = Math.floor(Math.random() * GRID_SIZE);
      } while ((ox === 0 && oy === 0) || (ox === GRID_SIZE - 1 && oy === GRID_SIZE - 1));
      newObstacles.push({ x: ox, y: oy });
    }
    setObstacles(newObstacles);
  };

  useEffect(() => {
    setupLevel(level);
  }, [level]);

  const addCommand = (cmd: Command) => {
    if (commands.length < 10 && !isExecuting) {
      setCommands([...commands, cmd]);
    }
  };

  const removeCommand = (idx: number) => {
    if (!isExecuting) {
      setCommands(commands.filter((_, i) => i !== idx));
    }
  };

  const executeCommands = async () => {
    if (commands.length === 0 || isExecuting) return;
    setIsExecuting(true);
    setGameState('executing');

    let current = { ...playerPos };

    for (const cmd of commands) {
      await new Promise(r => setTimeout(r, 600));
      
      if (cmd === 'left') {
        current.dir = (current.dir + 3) % 4;
      } else if (cmd === 'right') {
        current.dir = (current.dir + 1) % 4;
      } else if (cmd === 'forward') {
        const moves = [
          { x: 0, y: -1 }, // N
          { x: 1, y: 0 },  // E
          { x: 0, y: 1 },  // S
          { x: -1, y: 0 } // W
        ];
        const move = moves[current.dir];
        const nextX = current.x + move.x;
        const nextY = current.y + move.y;

        if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE) {
          if (obstacles.some(o => o.x === nextX && o.y === nextY)) {
             setGameState('lost');
             setIsExecuting(false);
             return;
          }
          current.x = nextX;
          current.y = nextY;
        } else {
           setGameState('lost');
           setIsExecuting(false);
           return;
        }
      }
      setPlayerPos({ ...current });
      
      if (current.x === targetPos.x && current.y === targetPos.y) {
        setGameState('won');
        setIsExecuting(false);
        return;
      }
    }

    setGameState('lost');
    setIsExecuting(false);
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-md">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Prisma Logic</h1>
        <div className="text-xs font-mono text-zinc-500">LVL {level}</div>
      </div>

      <div className="grid grid-cols-6 gap-1 bg-white/5 p-2 rounded-xl border border-white/10 w-full aspect-square">
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isPlayer = playerPos.x === x && playerPos.y === y;
          const isTarget = targetPos.x === x && targetPos.y === y;
          const isObstacle = obstacles.some(o => o.x === x && o.y === y);

          return (
            <div key={i} className="bg-black/40 border border-white/5 rounded relative flex items-center justify-center">
              {isTarget && <Target className="h-4 w-4 text-circus-cyan animate-pulse" />}
              {isObstacle && <div className="h-full w-full bg-circus-red/20 border border-circus-red/40 rounded shadow-[inset_0_0_10px_rgba(239,68,68,0.3)]" />}
              {isPlayer && (
                <motion.div 
                  initial={false}
                  animate={{ rotate: playerPos.dir * 90 }}
                  className="text-circus-yellow"
                >
                  <ArrowUp className="h-6 w-6 fill-current" />
                </motion.div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 w-full">
         <div className="flex gap-2">
            <Button onClick={() => addCommand('forward')} className="flex-1 bg-white/10 hover:bg-white/20 text-white"><ArrowUp className="h-4 w-4 mr-2" /> Frente</Button>
            <Button onClick={() => addCommand('left')} className="flex-1 bg-white/10 hover:bg-white/20 text-white"><ArrowLeft className="h-4 w-4 mr-2" /> Esq.</Button>
            <Button onClick={() => addCommand('right')} className="flex-1 bg-white/10 hover:bg-white/20 text-white"><ArrowRight className="h-4 w-4 mr-2" /> Dir.</Button>
         </div>

         <div className="bg-black/60 p-3 rounded-xl border border-white/5 min-h-[50px] flex flex-wrap gap-2 items-center">
            {commands.map((cmd, i) => (
              <motion.div 
                key={i} 
                initial={{ scale: 0 }} 
                animate={{ scale: 1 }}
                onClick={() => removeCommand(i)}
                className="bg-circus-blue/20 text-circus-blue px-2 py-1 rounded text-[10px] uppercase font-mono cursor-pointer hover:bg-circus-blue/40"
              >
                {cmd}
              </motion.div>
            ))}
            {commands.length === 0 && <span className="text-zinc-600 text-[10px] uppercase italic">Insira comandos...</span>}
         </div>

         <div className="flex gap-2">
            <Button 
               onClick={executeCommands} 
               disabled={isExecuting || commands.length === 0}
               className="flex-1 bg-circus-cyan text-black hover:bg-cyan-400 font-bold"
            >
               <Play className="h-4 w-4 mr-2" /> EXECUTAR
            </Button>
            <Button 
               onClick={() => setupLevel(level)} 
               variant="outline"
               className="border-white/20 text-white hover:bg-white/5"
            >
               <RotateCcw className="h-4 w-4" />
            </Button>
         </div>
      </div>

      <AnimatePresence>
        {gameState === 'won' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-50 p-6 text-center gap-4 rounded-xl"
          >
            <Target className="h-16 w-16 text-circus-cyan animate-pulse" />
            <h2 className="text-2xl font-display text-white italic">DADOS ENTREGUES!</h2>
            <p className="text-zinc-400 text-sm">Seu algoritmo funcionou perfeitamente no Prisma!</p>
            <Button onClick={() => setLevel(l => l + 1)} className="w-full bg-circus-cyan text-black font-bold">Próximo Desafio</Button>
          </motion.div>
        )}
        {gameState === 'lost' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-50 p-6 text-center gap-4 rounded-xl"
          >
            <Zap className="h-16 w-16 text-circus-red" />
            <h2 className="text-2xl font-display text-circus-red">ERRO DE LÓGICA</h2>
            <p className="text-zinc-400 text-sm">O pacote de dados colidiu ou saiu dos limites.</p>
            <Button onClick={() => setupLevel(level)} className="w-full bg-white text-black font-bold">Corrigir Código</Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-[10px] text-zinc-500 font-mono text-center">
        Construa uma lista de comandos para levar o pacote até o alvo sem bater nos obstáculos!
      </div>
    </div>
  );
}
