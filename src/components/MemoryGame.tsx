import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChevronLeft, RotateCcw } from 'lucide-react';

interface MemoryGameProps {
  onBack: () => void;
}

const CARDS = ['🎪', '🎭', '♟️', '🎲', '🧠', '🌀', '🤖', '👾'];

export function MemoryGame({ onBack }: MemoryGameProps) {
  const [grid, setGrid] = useState<string[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [solved, setSolved] = useState<number[]>([]);
  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    resetGame();
  }, []);

  const resetGame = () => {
    const shuffled = [...CARDS, ...CARDS]
      .sort(() => Math.random() - 0.5);
    setGrid(shuffled);
    setFlipped([]);
    setSolved([]);
    setDisabled(false);
  };

  const handleCardClick = (index: number) => {
    if (disabled || flipped.includes(index) || solved.includes(index)) return;

    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setDisabled(true);
      const [first, second] = newFlipped;
      if (grid[first] === grid[second]) {
        setSolved([...solved, first, second]);
        setFlipped([]);
        setDisabled(false);
      } else {
        setTimeout(() => {
          setFlipped([]);
          setDisabled(false);
        }, 800);
      }
    }
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-sm">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Digital Memory</h1>
        <Button variant="ghost" size="icon" onClick={resetGame} className="text-zinc-400">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-3 w-full aspect-square">
        {grid.map((emoji, index) => {
          const isFlipped = flipped.includes(index) || solved.includes(index);
          return (
            <button
              key={index}
              onClick={() => handleCardClick(index)}
              className={`aspect-square rounded-lg flex items-center justify-center text-2xl transition-all duration-300 transform ${
                isFlipped 
                  ? 'bg-zinc-800 border-circus-red/50 scale-100 rotate-0' 
                  : 'bg-zinc-900 border-white/10 scale-95 hover:scale-100 -rotate-3'
              } border-2 glass-morphism`}
            >
              {isFlipped ? emoji : '?'}
            </button>
          );
        })}
      </div>

      {solved.length === grid.length && grid.length > 0 && (
        <div className="text-center animate-bounce">
          <p className="text-circus-red font-display uppercase tracking-widest">Você Venceu!</p>
        </div>
      )}
    </div>
  );
}
