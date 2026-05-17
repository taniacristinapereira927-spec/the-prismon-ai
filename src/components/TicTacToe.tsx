import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, ChevronLeft } from 'lucide-react';

interface TicTacToeProps {
  onBack: () => void;
}

export function TicTacToe({ onBack }: TicTacToeProps) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const winnerInfo = calculateWinner(board);
  const winner = winnerInfo?.winner;
  const winningSquares = winnerInfo?.line || [];

  function calculateWinner(squares: (string | null)[]) {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
        const [a, b, c] = lines[i];
        if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
            return { winner: squares[a], line: lines[i] };
        }
    }
    return null;
  }

  function handleClick(i: number) {
    if (winner || board[i] || !isXNext) return;
    
    const nextSquares = [...board];
    nextSquares[i] = 'X';
    setBoard(nextSquares);
    setIsXNext(false);

    // Check if player won
    const result = calculateWinner(nextSquares);
    if (!result && nextSquares.includes(null)) {
      setTimeout(() => makeAIMove(nextSquares), 600);
    }
  }

  function makeAIMove(currentSquares: (string | null)[]) {
    const emptySquares = currentSquares.map((val, idx) => val === null ? idx : null).filter(val => val !== null) as number[];
    if (emptySquares.length === 0) return;
    
    // Simple AI logic: Try to win, then block, then random
    const nextSquares = [...currentSquares];
    const aiMove = getBestMove(currentSquares) ?? emptySquares[Math.floor(Math.random() * emptySquares.length)];
    
    nextSquares[aiMove] = 'O';
    setBoard(nextSquares);
    setIsXNext(true);
  }

  function getBestMove(squares: (string | null)[]) {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];

    // 1. Try to win
    for (const [a, b, c] of lines) {
      if (squares[a] === 'O' && squares[b] === 'O' && !squares[c]) return c;
      if (squares[a] === 'O' && squares[c] === 'O' && !squares[b]) return b;
      if (squares[b] === 'O' && squares[c] === 'O' && !squares[a]) return a;
    }

    // 2. Block player
    for (const [a, b, c] of lines) {
      if (squares[a] === 'X' && squares[b] === 'X' && !squares[c]) return c;
      if (squares[a] === 'X' && squares[c] === 'X' && !squares[b]) return b;
      if (squares[b] === 'X' && squares[c] === 'X' && !squares[a]) return a;
    }

    return null;
  }

  function resetGame() {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
  }

  const isDraw = !winner && board.every(square => square !== null);
  const status = winner ? `Vencedor: ${winner}` : isDraw ? 'Empate!' : `Vez do: ${isXNext ? 'X' : 'O'}`;

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm mx-auto p-6 glass-morphism rounded-2xl circus-border">
      <div className="flex items-center justify-between w-full">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <span className="text-sm font-bold text-circus-purple uppercase tracking-widest">Velha Digital</span>
        <Button variant="ghost" size="icon" onClick={resetGame} className="text-zinc-400 hover:text-white">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2 w-full aspect-square">
        {board.map((square, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            disabled={!!winner || !!board[i] || !isXNext}
            className={`
              h-full w-full rounded-xl flex items-center justify-center text-3xl font-display transition-all
              ${square === null ? 'bg-white/5 hover:bg-white/10' : ''}
              ${square === 'X' ? 'text-circus-blue' : 'text-circus-red'}
              ${winningSquares.includes(i) ? 'bg-white/20 scale-105 shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'border border-white/5'}
            `}
          >
            {square}
          </button>
        ))}
      </div>

      <div className={`py-3 px-6 rounded-full border w-full text-center ${winner ? 'bg-green-500/20 border-green-500/30 text-green-400' : 'bg-white/5 border-white/10 text-white'}`}>
        <p className="font-bold uppercase tracking-widest text-xs">{status}</p>
      </div>
    </div>
  );
}
