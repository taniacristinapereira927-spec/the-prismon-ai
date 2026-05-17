import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, RotateCcw } from 'lucide-react';

interface PrismaFusionProps {
  onBack: () => void;
}

export function PrismaFusion({ onBack }: PrismaFusionProps) {
  const [grid, setGrid] = useState<(number | null)[]>(Array(16).fill(null));
  const [score, setScore] = useState(0);

  const spawn = (currentGrid: (number | null)[]) => {
    const emptyIndices = currentGrid.map((v, i) => v === null ? i : null).filter(v => v !== null) as number[];
    if (emptyIndices.length === 0) return currentGrid;
    const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const newGrid = [...currentGrid];
    newGrid[randomIndex] = Math.random() > 0.9 ? 4 : 2;
    return newGrid;
  };

  const init = () => {
    let newGrid = Array(16).fill(null);
    newGrid = spawn(newGrid);
    newGrid = spawn(newGrid);
    setGrid(newGrid);
    setScore(0);
  };

  useEffect(() => { init(); }, []);

  const move = (direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
    let newGrid = [...grid];
    let changed = false;

    const getRow = (i: number) => [newGrid[i * 4], newGrid[i * 4 + 1], newGrid[i * 4 + 2], newGrid[i * 4 + 3]];
    const getCol = (i: number) => [newGrid[i], newGrid[i + 4], newGrid[i + 8], newGrid[i + 12]];

    const slideAndMerge = (line: (number | null)[]) => {
      let filtered = line.filter(v => v !== null) as number[];
      for (let i = 0; i < filtered.length - 1; i++) {
        if (filtered[i] === filtered[i + 1]) {
          filtered[i] *= 2;
          setScore(s => s + filtered[i]);
          filtered.splice(i + 1, 1);
        }
      }
      while (filtered.length < 4) filtered.push(null as any);
      return filtered;
    };

    if (direction === 'LEFT' || direction === 'RIGHT') {
      for (let i = 0; i < 4; i++) {
        let row = getRow(i);
        if (direction === 'RIGHT') row.reverse();
        let processed = slideAndMerge(row);
        if (direction === 'RIGHT') processed.reverse();
        for (let j = 0; j < 4; j++) {
          if (newGrid[i * 4 + j] !== processed[j]) changed = true;
          newGrid[i * 4 + j] = processed[j];
        }
      }
    } else {
      for (let i = 0; i < 4; i++) {
        let col = getCol(i);
        if (direction === 'DOWN') col.reverse();
        let processed = slideAndMerge(col);
        if (direction === 'DOWN') processed.reverse();
        for (let j = 0; j < 4; j++) {
          if (newGrid[i + j * 4] !== processed[j]) changed = true;
          newGrid[i + j * 4] = processed[j];
        }
      }
    }

    if (changed) {
      const finalGrid = spawn(newGrid);
      setGrid(finalGrid);
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') move('UP');
      if (e.key === 'ArrowDown') move('DOWN');
      if (e.key === 'ArrowLeft') move('LEFT');
      if (e.key === 'ArrowRight') move('RIGHT');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [grid]);

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-sm">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400"><ChevronLeft className="h-4 w-4 mr-1" /> Voltar</Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Prisma Fusion</h1>
        <Button variant="ghost" size="icon" onClick={init} className="text-zinc-400"><RotateCcw className="h-4 w-4" /></Button>
      </div>

      <div className="flex justify-between w-full text-[10px] font-mono text-zinc-500 mb-2">
        <span>Use as setas</span>
        <span>Score: {score}</span>
      </div>

      <div className="grid grid-cols-4 gap-2 bg-zinc-900/50 p-2 rounded-xl border border-white/5 w-full aspect-square">
        {grid.map((v, i) => (
          <div key={i} className={`flex items-center justify-center text-xl font-bold rounded-lg aspect-square transition-all duration-100 ${
            v ? 'bg-circus-red text-white shadow-lg' : 'bg-zinc-800/40'
          }`} style={{ opacity: v ? 1 : 0.3 }}>
            {v}
          </div>
        ))}
      </div>
    </div>
  );
}
