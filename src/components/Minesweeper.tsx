import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, RotateCcw } from 'lucide-react';

interface MinesweeperProps {
  onBack: () => void;
}

const SIZE = 8;
const MINES_COUNT = 10;

export function Minesweeper({ onBack }: MinesweeperProps) {
  const [grid, setGrid] = useState<any[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [win, setWin] = useState(false);

  const initGrid = () => {
    const newGrid = Array(SIZE * SIZE).fill(null).map(() => ({
      isMine: false,
      revealed: false,
      flagged: false,
      neighborCount: 0
    }));

    // Place mines
    let minesPlaced = 0;
    while (minesPlaced < MINES_COUNT) {
      const idx = Math.floor(Math.random() * (SIZE * SIZE));
      if (!newGrid[idx].isMine) {
        newGrid[idx].isMine = true;
        minesPlaced++;
      }
    }

    // Calculate neighbors
    for (let i = 0; i < SIZE * SIZE; i++) {
      if (newGrid[i].isMine) continue;
      const x = i % SIZE;
      const y = Math.floor(i / SIZE);
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) {
            if (newGrid[ny * SIZE + nx].isMine) count++;
          }
        }
      }
      newGrid[i].neighborCount = count;
    }

    setGrid(newGrid);
    setGameOver(false);
    setWin(false);
  };

  useEffect(() => { initGrid(); }, []);

  const reveal = (idx: number) => {
    if (gameOver || win || grid[idx].revealed || grid[idx].flagged) return;

    const newGrid = [...grid];
    if (newGrid[idx].isMine) {
      setGameOver(true);
      newGrid.forEach(cell => { if (cell.isMine) cell.revealed = true; });
    } else {
      const floodFill = (i: number) => {
        if (i < 0 || i >= SIZE * SIZE || newGrid[i].revealed || newGrid[i].isMine) return;
        newGrid[i].revealed = true;
        if (newGrid[i].neighborCount === 0) {
          const x = i % SIZE;
          const y = Math.floor(i / SIZE);
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) {
                floodFill(ny * SIZE + nx);
              }
            }
          }
        }
      };
      floodFill(idx);
    }

    setGrid(newGrid);
    if (newGrid.filter(c => !c.isMine && !c.revealed).length === 0) setWin(true);
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-sm">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Glitch Hunt</h1>
        <Button variant="ghost" size="icon" onClick={initGrid} className="text-zinc-400"><RotateCcw className="h-4 w-4" /></Button>
      </div>

      <div className="grid grid-cols-8 gap-1 p-2 bg-zinc-900 rounded-lg border-2 border-white/5">
        {grid.map((cell, i) => (
          <button
            key={i}
            onClick={() => reveal(i)}
            className={`w-10 h-10 flex items-center justify-center text-[10px] font-bold rounded transition-colors ${
              cell.revealed 
                ? cell.isMine ? 'bg-circus-red' : 'bg-black/40 text-blue-400'
                : 'bg-zinc-800 hover:bg-zinc-700'
            }`}
          >
            {cell.revealed ? (cell.isMine ? '👾' : cell.neighborCount || '') : ''}
          </button>
        ))}
      </div>

      {(gameOver || win) && (
        <div className="text-center font-display uppercase tracking-widest animate-pulse">
          <p className={gameOver ? 'text-circus-red' : 'text-green-500'}>
            {gameOver ? 'SISTEMA CORROMPIDO' : 'AREA LIMPA!'}
          </p>
        </div>
      )}
    </div>
  );
}
