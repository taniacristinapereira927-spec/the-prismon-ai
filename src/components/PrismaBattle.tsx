import { useState, useEffect, useCallback } from 'react';
import { Chess, Move } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { Button } from '@/components/ui/button';
import { RotateCcw, ChevronLeft, Swords, Brain } from 'lucide-react';

interface PrismaBattleProps {
  onBack: () => void;
}

// Custom Piece Theme mapping
// w = white (Prisma Team), b = black (Glitch Army)
const CUSTOM_PIECES = {
  // White Team (Digital Circus Residents)
  wK: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing" title="King Chess">♟️</div>,
  wQ: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing" title="Emilan">🧶</div>,
  wB: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing" title="Jaxon">🐰</div>,
  wN: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing" title="Pomipom">🃏</div>,
  wR: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing" title="Legathata">🧩</div>,
  wP: () => <div className="text-2xl flex items-center justify-center cursor-grab active:cursor-grabbing" title="Mandle">🎭</div>,
  
  // Black Team (The Glitch Army)
  bK: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing grayscale" title="Glitch Overlord">👾</div>,
  bQ: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing hue-rotate-180" title="Corrupt Queen">🕷️</div>,
  bB: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing hue-rotate-90" title="Glitch Priest">🦠</div>,
  bN: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing invert" title="Dark Horse">🦓</div>,
  bR: () => <div className="text-3xl flex items-center justify-center cursor-grab active:cursor-grabbing brightness-50" title="Wall of Error">🧱</div>,
  bP: () => <div className="text-2xl flex items-center justify-center cursor-grab active:cursor-grabbing opacity-70" title="Bug">🐜</div>,
};

const PIECE_VALUES: Record<string, number> = {
  p: 10, n: 30, b: 30, r: 50, q: 90, k: 900,
};

export function PrismaBattle({ onBack }: PrismaBattleProps) {
  const [game, setGame] = useState(new Chess());
  const [status, setStatus] = useState<string>('');
  const [moveFrom, setMoveFrom] = useState<string>('');
  const [optionSquares, setOptionSquares] = useState({});
  const [isAiThinking, setIsAiThinking] = useState(false);

  const updateStatus = useCallback((gameInstance: Chess) => {
    let statusText = '';
    const moveColor = gameInstance.turn() === 'b' ? 'O Exército Glitch' : 'Sua Equipe';

    if (gameInstance.isCheckmate()) {
      statusText = `FIM DA BATALHA! ${moveColor === 'Sua Equipe' ? 'O Exército Glitch venceu.' : 'Você venceu o Glitch!'}`;
    } else if (gameInstance.isDraw()) {
      statusText = 'Empate no Vazio!';
    } else {
      statusText = `${moveColor} está em movimento...`;
      if (gameInstance.isCheck()) {
        statusText += ' (Xeque!)';
      }
    }
    setStatus(statusText);
  }, []);

  const evaluateBoard = (gameInstance: Chess) => {
    let totalEvaluation = 0;
    const board = gameInstance.board();
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const piece = board[i][j];
        if (piece) {
          const value = PIECE_VALUES[piece.type] || 0;
          totalEvaluation += piece.color === 'w' ? value : -value;
        }
      }
    }
    return totalEvaluation;
  };

  const minimax = (gameInstance: Chess, depth: number, alpha: number, beta: number, isMaximizingPlayer: boolean): number => {
    if (depth === 0) return -evaluateBoard(gameInstance);
    const moves = gameInstance.moves();
    if (isMaximizingPlayer) {
      let bestEval = -Infinity;
      for (const move of moves) {
        gameInstance.move(move);
        const evaluation = minimax(gameInstance, depth - 1, alpha, beta, !isMaximizingPlayer);
        gameInstance.undo();
        bestEval = Math.max(bestEval, evaluation);
        alpha = Math.max(alpha, evaluation);
        if (beta <= alpha) break;
      }
      return bestEval;
    } else {
      let bestEval = Infinity;
      for (const move of moves) {
        gameInstance.move(move);
        const evaluation = minimax(gameInstance, depth - 1, alpha, beta, !isMaximizingPlayer);
        gameInstance.undo();
        bestEval = Math.min(bestEval, evaluation);
        beta = Math.min(beta, evaluation);
        if (beta <= alpha) break;
      }
      return bestEval;
    }
  };

  const makeAiMove = useCallback(() => {
    if (game.isGameOver() || game.turn() === 'w') return;
    setIsAiThinking(true);
    setTimeout(() => {
      const gameCopy = new Chess(game.fen());
      const moves = gameCopy.moves();
      if (moves.length === 0) return;

      let bestMove = null;
      let bestValue = -Infinity;
      // Normal difficulty for themed mode
      const depth = 2;

      for (const move of moves) {
        gameCopy.move(move);
        const boardValue = minimax(gameCopy, depth - 1, -Infinity, Infinity, false);
        gameCopy.undo();
        if (boardValue > bestValue) {
          bestValue = boardValue;
          bestMove = move;
        }
      }

      if (bestMove) {
        gameCopy.move(bestMove);
        setGame(gameCopy);
        updateStatus(gameCopy);
      }
      setIsAiThinking(false);
    }, 400);
  }, [game, updateStatus]);

  useEffect(() => {
    if (game.turn() === 'b' && !isAiThinking && !game.isGameOver()) {
      makeAiMove();
    }
  }, [game, isAiThinking, makeAiMove]);

  function getMoveOptions(square: string) {
    if (isAiThinking || game.turn() === 'b') return false;
    const moves = game.moves({ square: square as any, verbose: true });
    if (moves.length === 0) {
      setOptionSquares({});
      return false;
    }
    const newSquares: any = {};
    moves.map((move: any) => {
      newSquares[move.to] = {
        background: game.get(move.to) && game.get(move.to).color !== game.get(square as any).color
          ? 'radial-gradient(circle, rgba(239,68,68,.3) 85%, transparent 85%)'
          : 'radial-gradient(circle, rgba(255,255,255,.1) 25%, transparent 25%)',
        borderRadius: '50%',
      };
      return move;
    });
    newSquares[square] = { background: 'rgba(255, 255, 255, 0.2)' };
    setOptionSquares(newSquares);
    return true;
  }

  function onSquareClick(square: string) {
    if (game.turn() === 'b' || isAiThinking || game.isGameOver()) return;
    if (!moveFrom) {
      const hasMoves = getMoveOptions(square);
      if (hasMoves) setMoveFrom(square);
      return;
    }
    const gameCopy = new Chess(game.fen());
    try {
      const move = gameCopy.move({ from: moveFrom, to: square, promotion: 'q' });
      if (move === null) {
        const hasMoves = getMoveOptions(square);
        if (hasMoves) setMoveFrom(square);
        else { setMoveFrom(''); setOptionSquares({}); }
        return;
      }
      setGame(gameCopy);
      updateStatus(gameCopy);
      setMoveFrom('');
      setOptionSquares({});
    } catch (e) { setMoveFrom(''); setOptionSquares({}); }
  }

  function onDrop(sourceSquare: string, targetSquare: string) {
    if (game.turn() === 'b' || isAiThinking || game.isGameOver()) return false;
    const gameCopy = new Chess(game.fen());
    try {
      const move = gameCopy.move({ from: sourceSquare, to: targetSquare, promotion: 'q' });
      if (move === null) return false;
      setGame(gameCopy);
      updateStatus(gameCopy);
      setMoveFrom('');
      setOptionSquares({});
      return true;
    } catch (e) { return false; }
  }

  useEffect(() => { updateStatus(game); }, [game]);

  const resetGame = () => {
    const newGame = new Chess();
    setGame(newGame);
    updateStatus(newGame);
    setMoveFrom('');
    setOptionSquares({});
    setIsAiThinking(false);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-md mx-auto p-4 glass-morphism rounded-xl border-2 border-circus-red animate-in fade-in zoom-in duration-500">
      <div className="flex items-center justify-between w-full mb-2 border-b border-white/10 pb-2">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-1" /> Fugir
        </Button>
        <div className="flex items-center gap-2">
          <Swords className="h-4 w-4 text-circus-red" />
          <span className="text-xs font-display font-bold text-white uppercase tracking-widest">King's Battle Royale</span>
        </div>
        <Button variant="ghost" size="icon" onClick={resetGame} className="text-zinc-400 hover:text-white h-8 w-8">
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="w-full aspect-square shadow-2xl rounded-lg overflow-hidden border-2 border-white/10 relative">
        <Chessboard 
          boardOrientation="white"
          arePiecesDraggable={true}
          {...({
            position: game.fen(),
            onPieceDrop: onDrop,
            onSquareClick: onSquareClick,
            customPieces: CUSTOM_PIECES,
            customDarkSquareStyle: { backgroundColor: 'rgba(0, 0, 0, 0.4)' },
            customLightSquareStyle: { backgroundColor: 'rgba(255, 255, 255, 0.05)' },
            customSquareStyles: optionSquares,
            animationDuration: 200
          } as any)}
        />
        {isAiThinking && (
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] pointer-events-none flex items-center justify-center">
            <div className="bg-zinc-950/80 px-4 py-2 rounded-full border border-circus-red flex items-center gap-2 shadow-[0_0_20px_rgba(239,68,68,0.5)]">
              <Brain className="h-4 w-4 text-circus-red animate-pulse" />
              <span className="text-[10px] text-white font-mono uppercase tracking-tighter">O Glitch está atacando...</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
        <div className="bg-white/5 p-3 rounded-lg border border-white/10">
          <p className="text-[8px] uppercase text-zinc-500 mb-1">Status da Equipe</p>
          <div className="flex gap-2 text-xl opacity-80">♟️ 🧩 🐰 🃏</div>
        </div>
        <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-right">
          <p className="text-[8px] uppercase text-zinc-500 mb-1">Força Inimiga</p>
          <div className="flex gap-2 text-xl opacity-80 justify-end">👾 🦠 🐜</div>
        </div>
      </div>

      <div className="text-center py-2 px-4 rounded-xl bg-zinc-950/60 border border-white/10 w-full">
        <p className={`text-sm font-display uppercase tracking-tighter ${game.isCheck() ? 'text-circus-red animate-pulse' : 'text-zinc-300'}`}>
          {status}
        </p>
      </div>
    </div>
  );
}
