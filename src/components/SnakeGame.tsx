import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, RotateCcw } from 'lucide-react';

interface SnakeGameProps {
  onBack: () => void;
}

const GRID_SIZE = 15;
const INITIAL_SNAKE = [{ x: 7, y: 7 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export function SnakeGame({ onBack }: SnakeGameProps) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 3, y: 3 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const moveSnake = useCallback(() => {
    if (gameOver) return;

    const newSnake = [...snake];
    const head = { 
      x: (newSnake[0].x + direction.x + GRID_SIZE) % GRID_SIZE, 
      y: (newSnake[0].y + direction.y + GRID_SIZE) % GRID_SIZE 
    };

    // Check collision with self
    if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
      setGameOver(true);
      return;
    }

    newSnake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      setScore(s => s + 10);
      setFood({
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      });
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [snake, direction, food, gameOver]);

  useEffect(() => {
    gameLoopRef.current = setInterval(moveSnake, 150);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setGameOver(false);
    setScore(0);
  };

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-sm">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Glitch Snake</h1>
        <Button variant="ghost" size="icon" onClick={resetGame} className="text-zinc-400">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex justify-between w-full text-[10px] uppercase font-mono text-zinc-500 px-2">
        <span>Use as setas do teclado</span>
        <span>Score: {score}</span>
      </div>

      <div 
        className="grid bg-black/40 border-2 border-white/5 rounded-lg overflow-hidden relative"
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: '300px',
          height: '300px'
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isSnake = snake.some(s => s.x === x && s.y === y);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isFood = food.x === x && food.y === y;

          return (
            <div 
              key={i} 
              className={`w-full h-full border-[0.5px] border-white/5 ${
                isSnake ? (isHead ? 'bg-circus-red animate-pulse' : 'bg-circus-red/60') : 
                isFood ? 'bg-circus-yellow shadow-[0_0_10px_rgba(251,191,36,0.5)]' : 'bg-transparent'
              }`}
            />
          );
        })}

        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4 text-center p-4">
            <p className="text-circus-red font-display tracking-widest text-xl">FALHA NO SISTEMA</p>
            <p className="text-white text-xs">A cobra encontrou um erro fatal.</p>
            <Button onClick={resetGame} className="bg-circus-red hover:bg-red-700 text-white">Reboot</Button>
          </div>
        )}
      </div>

      {/* Mobile Controls */}
      <div className="grid grid-cols-3 gap-2 md:hidden">
        <div />
        <Button size="icon" variant="outline" onClick={() => direction.y === 0 && setDirection({ x: 0, y: -1 })}>↑</Button>
        <div />
        <Button size="icon" variant="outline" onClick={() => direction.x === 0 && setDirection({ x: -1, y: 0 })}>←</Button>
        <Button size="icon" variant="outline" onClick={() => direction.y === 0 && setDirection({ x: 0, y: 1 })}>↓</Button>
        <Button size="icon" variant="outline" onClick={() => direction.x === 0 && setDirection({ x: 1, y: 0 })}>→</Button>
      </div>
    </div>
  );
}
