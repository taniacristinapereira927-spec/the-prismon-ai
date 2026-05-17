import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, RotateCcw } from 'lucide-react';

interface WhackAMoleProps {
  onBack: () => void;
}

export function WhackAMole({ onBack }: WhackAMoleProps) {
  const [activeMole, setActiveMole] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(t => t - 1);
        setActiveMole(Math.floor(Math.random() * 9));
      }, 800);
    } else if (timeLeft === 0) {
      setIsPlaying(false);
      setActiveMole(null);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  const whack = (index: number) => {
    if (index === activeMole) {
      setScore(s => s + 1);
      setActiveMole(null);
    }
  };

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setIsPlaying(true);
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-sm">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Whack-A-Glitch</h1>
        <Button variant="ghost" size="icon" onClick={() => setTimeLeft(0)} className="text-zinc-400">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex justify-between w-full text-[10px] uppercase font-mono text-zinc-500 px-2">
        <span>Tempo: {timeLeft}s</span>
        <span>Glitches Pegos: {score}</span>
      </div>

      <div className="grid grid-cols-3 gap-3 w-full aspect-square">
        {Array.from({ length: 9 }).map((_, i) => (
          <button
            key={i}
            onClick={() => whack(i)}
            className={`aspect-square rounded-2xl transition-all duration-150 relative overflow-hidden ${
              activeMole === i ? 'bg-circus-red scale-100' : 'bg-zinc-900 border border-white/5 scale-95'
            }`}
          >
            {activeMole === i && (
              <div className="absolute inset-0 flex items-center justify-center text-4xl animate-bounce">
                👾
              </div>
            )}
            <div className={`absolute bottom-0 left-0 right-0 h-1/3 bg-zinc-800 transition-transform duration-300 ${activeMole === i ? 'translate-y-full' : ''}`} />
          </button>
        ))}
      </div>

      {!isPlaying && (
        <div className="text-center absolute inset-0 top-20 bg-black/60 flex flex-col items-center justify-center gap-4 z-10 p-6 rounded-3xl">
          <p className="text-white font-display text-xl uppercase">{timeLeft === 0 ? 'FIM DE JOGO' : 'PRONTO?'}</p>
          {timeLeft === 0 && <p className="text-zinc-400">Placar: {score}</p>}
          <Button onClick={startGame} className="bg-circus-red hover:bg-red-700">{timeLeft === 0 ? 'Recomeçar' : 'Iniciar Sistema'}</Button>
        </div>
      )}
    </div>
  );
}
