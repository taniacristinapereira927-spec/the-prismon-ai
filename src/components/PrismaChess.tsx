import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess, Move } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { Button } from '@/components/ui/button';
import { RotateCcw, ChevronLeft, Brain, Trophy, History, Swords, Sparkles, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface PrismaChessProps {
  onBack: () => void;
}

type Difficulty = 'Iniciante' | 'Apresentador' | 'Mestre' | 'Vazio';

const DIFFICULTY_DEPTHS: Record<Difficulty, number> = {
  'Iniciante': 1,
  'Apresentador': 2,
  'Mestre': 3,
  'Vazio': 4,
};

// Piece values for evaluation
const PIECE_VALUES: Record<string, number> = {
  p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000,
};

// Simplified piece-square tables for better positioning
const PAWN_PST = [
  [0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5,  5, 10, 25, 25, 10,  5,  5],
  [0,  0,  0, 20, 20,  0,  0,  0],
  [5, -5,-10,  0,  0,-10, -5,  5],
  [5, 10, 10,-20,-20, 10, 10,  5],
  [0,  0,  0,  0,  0,  0,  0,  0]
];

const KNIGHT_PST = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 10, 15, 15, 10,  0,-30],
  [-30,  5, 15, 20, 20, 15,  5,-30],
  [-30,  0, 15, 20, 20, 15,  0,-30],
  [-30,  5, 10, 15, 15, 10,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50]
];

const BISHOP_PST = [
  [-20,-10,-10,-10,-10,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5, 10, 10,  5,  0,-10],
  [-10,  5,  5, 10, 10,  5,  5,-10],
  [-10,  0, 10, 10, 10, 10,  0,-10],
  [-10, 10, 10, 10, 10, 10, 10,-10],
  [-10,  5,  0,  0,  0,  0,  5,-10],
  [-20,-10,-10,-10,-10,-10,-10,-20]
];

const pieceSquareTables: Record<string, number[][]> = {
  p: PAWN_PST,
  n: KNIGHT_PST,
  b: BISHOP_PST,
};

export function PrismaChess({ onBack }: PrismaChessProps) {
  const [game, setGame] = useState(new Chess());
  const [difficulty, setDifficulty] = useState<Difficulty>('Apresentador');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [optionSquares, setOptionSquares] = useState<Record<string, { background?: string; borderRadius?: string; boxShadow?: string; animation?: string }>>({});
  const boardContainerRef = useRef<HTMLDivElement>(null);

  const [moveFrom, setMoveFrom] = useState<string | null>(null);

  const checkGameOver = useCallback((currentGame: Chess) => {
    if (currentGame.isGameOver()) {
      if (currentGame.isCheckmate()) {
        const winner = currentGame.turn() === 'w' ? 'Pretas (IA)' : 'Brancas (Você)';
        toast.success(`XEQUE-MATE! Vitória das ${winner}`, { icon: "🏆", duration: 5000 });
      } else if (currentGame.isDraw()) {
        toast.info("EMPATE! O espetáculo terminou sem vencedor.", { icon: "🤝" });
      }
    }
  }, []);

  function getMoveOptions(square: string) {
    const moves = game.moves({
      square: square as any,
      verbose: true,
    });
    if (moves.length === 0) {
      setOptionSquares({});
      return false;
    }

    const newSquares: Record<string, { background?: string; borderRadius?: string; boxShadow?: string; animation?: string }> = {};
    moves.forEach((move) => {
      const pieceOnTarget = game.get(move.to as any);
      const isCapture = pieceOnTarget && pieceOnTarget.color !== game.get(square as any).color;
      
      newSquares[move.to] = {
        background: isCapture
          ? "radial-gradient(circle, rgba(239, 68, 68, 0.4) 80%, transparent 80%)"
          : "radial-gradient(circle, rgba(255, 255, 255, 0.1) 25%, transparent 25%)",
        borderRadius: "50%",
      };
    });
    
    newSquares[square] = {
      background: "rgba(168, 85, 247, 0.3)", // Purple selection
    };
    setOptionSquares(newSquares);
    return true;
  }

  function onSquareClick(square: string) {
    if (game.turn() === 'b' || isAiThinking || game.isGameOver()) return;
    
    // If we click on a piece of our color, select it
    const piece = game.get(square as any);
    if (piece && piece.color === 'w') {
      const hasMoves = getMoveOptions(square);
      if (hasMoves) {
        setMoveFrom(square);
      } else {
        setMoveFrom(null);
        setOptionSquares({});
      }
      return;
    }

    // Attempt to move if we already had a selection
    if (moveFrom) {
      const result = onDrop(moveFrom, square);
      if (result) {
        setMoveFrom(null);
        setOptionSquares({});
        return;
      }
    }
    
    setMoveFrom(null);
    setOptionSquares({});
  }

  function onDrop(source: string, target: string) {
    if (game.turn() === 'b' || isAiThinking || game.isGameOver()) return false;
    try {
      const copy = new Chess(game.fen());
      const move = copy.move({ from: source, to: target, promotion: 'q' });
      if (move) {
        setGame(copy);
        setMoveHistory(h => [...h, move.san]);
        setOptionSquares({});
        checkGameOver(copy);
        return true;
      }
    } catch (e) {}
    return false;
  }

  const evaluateBoard = (gameInstance: Chess) => {
    let totalEvaluation = 0;
    const board = gameInstance.board();
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const piece = board[i][j];
        if (piece) {
          let val = PIECE_VALUES[piece.type] || 0;
          
          // Add PST value
          const pst = pieceSquareTables[piece.type];
          if (pst) {
            val += piece.color === 'w' ? pst[i][j] : pst[7 - i][j];
          }
          
          totalEvaluation += piece.color === 'w' ? val : -val;
        }
      }
    }
    return totalEvaluation;
  };

  const minimax = (gameInstance: Chess, depth: number, alpha: number, beta: number, isMaximizing: boolean): number => {
    if (depth === 0 || gameInstance.isGameOver()) return evaluateBoard(gameInstance);
    const moves = gameInstance.moves();

    if (isMaximizing) {
      let bestEval = -Infinity;
      for (const move of moves) {
        gameInstance.move(move);
        const evalScore = minimax(gameInstance, depth - 1, alpha, beta, false);
        gameInstance.undo();
        bestEval = Math.max(bestEval, evalScore);
        alpha = Math.max(alpha, evalScore);
        if (beta <= alpha) break;
      }
      return bestEval;
    } else {
      let bestEval = Infinity;
      for (const move of moves) {
        gameInstance.move(move);
        const evalScore = minimax(gameInstance, depth - 1, alpha, beta, true);
        gameInstance.undo();
        bestEval = Math.min(bestEval, evalScore);
        beta = Math.min(beta, evalScore);
        if (beta <= alpha) break;
      }
      return bestEval;
    }
  };

  const findBestMove = (gameInstance: Chess) => {
    const moves = gameInstance.moves();
    if (moves.length === 0) return null;
    if (difficulty === 'Iniciante') return moves[Math.floor(Math.random() * moves.length)];

    let bestMove = null;
    let bestValue = Infinity; // AI is Black, wants to minimize White-centric evaluation
    const depth = DIFFICULTY_DEPTHS[difficulty];

    // Sort moves roughly to improve alpha-beta pruning (captures first)
    const sortedMoves = [...moves].sort((a, b) => {
      if (a.includes('x') && !b.includes('x')) return -1;
      if (!a.includes('x') && b.includes('x')) return 1;
      return 0;
    });

    for (const move of sortedMoves) {
      gameInstance.move(move);
      const val = minimax(gameInstance, depth - 1, -Infinity, Infinity, true); // Next is White (Max)
      gameInstance.undo();
      if (val < bestValue) {
        bestValue = val;
        bestMove = move;
      }
    }
    return bestMove;
  };

  const makeAiMove = useCallback(() => {
    if (game.isGameOver() || game.turn() === 'w') return;
    setIsAiThinking(true);
    
    // Small delay to make it feel natural
    setTimeout(() => {
      const copy = new Chess(game.fen());
      const move = findBestMove(copy);
      if (move) {
        copy.move(move);
        setGame(copy);
        setMoveHistory(h => [...h, typeof move === 'string' ? move : (move as any).san]);
        checkGameOver(copy);
      }
      setIsAiThinking(false);
    }, 600);
  }, [game, difficulty, checkGameOver]);

  useEffect(() => {
    if (game.turn() === 'b' && !isAiThinking && !game.isGameOver()) {
      makeAiMove();
    }
  }, [game, isAiThinking, makeAiMove]);

  const reset = () => {
    setGame(new Chess());
    setMoveHistory([]);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full max-w-5xl mx-auto p-4 md:p-6 bg-zinc-950/80 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden">
      <style>{`
        @keyframes prism-pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        @keyframes piece-glow {
          from { background: rgba(168, 85, 247, 0.2); box-shadow: inset 0 0 10px rgba(168, 85, 247, 0.3); }
          to { background: rgba(168, 85, 247, 0.4); box-shadow: inset 0 0 25px rgba(168, 85, 247, 0.7); }
        }
      `}</style>
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-circus-red/5 blur-3xl rounded-full" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-circus-blue/5 blur-3xl rounded-full" />

      {/* Left Column: Board */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400 hover:text-white">
            <ChevronLeft className="h-4 w-4 mr-1" /> Sair do Tabuleiro
          </Button>
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-circus-red" />
            <h2 className="text-sm font-display font-bold text-white uppercase tracking-widest">Xadrez Digital</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={reset} className="text-zinc-400 hover:text-white">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        <div className="relative aspect-square w-full shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden border-2 border-white/5" ref={boardContainerRef}>
          <Chessboard
            {...({
              position: game.fen(),
              onPieceDrop: onDrop,
              onSquareClick: onSquareClick,
              boardOrientation: "white",
              customDarkSquareStyle: { backgroundColor: 'rgba(57, 10, 10, 0.4)' },
              customLightSquareStyle: { backgroundColor: 'rgba(255, 255, 255, 0.03)' },
              customSquareStyles: {
                ...optionSquares,
                ...(game.isCheck() ? {
                  [(board => {
                    for (let i = 0; i < 8; i++) {
                      for (let j = 0; j < 8; j++) {
                        if (board[i][j]?.type === 'k' && board[i][j]?.color === game.turn()) {
                          return String.fromCharCode(97 + j) + (8 - i);
                        }
                      }
                    }
                    return '';
                  })(game.board())]: {
                    background: "radial-gradient(circle, rgba(239, 68, 68, 0.5) 0%, transparent 70%)",
                    borderRadius: "50%",
                    boxShadow: "inset 0 0 20px rgba(239, 68, 68, 0.5)",
                  }
                } : {})
              },
              animationDuration: 400,
              arePiecesDraggable: !isAiThinking && !game.isGameOver(),
            } as any)}
          />
          <AnimatePresence>
            {isAiThinking && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-10"
              >
                 <div className="bg-zinc-900/90 border border-circus-red/30 px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl">
                    <Loader2 className="h-5 w-5 text-circus-red animate-spin" />
                    <span className="text-xs font-mono text-white uppercase tracking-widest animate-pulse">Refratando Próxima Jogada...</span>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right Column: Stats & Meta */}
      <div className="w-full lg:w-80 flex flex-col gap-4">
        {/* Opponent Card */}
        <Card className="bg-white/5 border-white/10 p-5 rounded-3xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-2 opacity-10">
              <Sparkles className="h-12 w-12 text-white" />
           </div>
           <div className="flex items-center gap-4 mb-4">
              <div className="h-12 w-12 rounded-2xl bg-circus-red flex items-center justify-center shadow-lg shadow-circus-red/20">
                 <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                 <h3 className="text-white font-bold text-sm uppercase">O Mestre do Vazio</h3>
                 <p className="text-[10px] text-zinc-500 uppercase tracking-tighter">Entidade Digital Nível {DIFFICULTY_DEPTHS[difficulty]}</p>
              </div>
           </div>
           <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(DIFFICULTY_DEPTHS) as Difficulty[]).map(d => (
                  <button 
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`text-[10px] p-2 rounded-xl border transition-all uppercase font-bold ${
                      difficulty === d 
                      ? 'bg-circus-red border-circus-red text-white' 
                      : 'bg-white/5 border-white/5 text-zinc-500 hover:border-white/20'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
           </div>
        </Card>

        {/* History Card */}
        <Card className="flex-1 bg-white/5 border-white/10 p-5 rounded-3xl flex flex-col h-64 lg:h-auto">
           <div className="flex items-center gap-2 mb-3">
              <History className="h-3 w-3 text-circus-blue" />
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Registro de Movimentos</span>
           </div>
           <div className="flex-1 overflow-y-auto scrollbar-hide space-y-1">
              {moveHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                   <Swords className="h-8 w-8 mb-2" />
                   <span className="text-[10px] uppercase font-mono">Aguardando Início</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                   {moveHistory.map((m, i) => (
                     <div key={i} className="flex items-center gap-2 text-[10px] font-mono text-zinc-300">
                        <span className="text-zinc-600 w-4">{Math.floor(i / 2) + 1}.</span>
                        <span className={`px-2 py-0.5 rounded ${i % 2 === 0 ? 'bg-white/10' : 'bg-circus-red/10 text-circus-red'}`}>{m}</span>
                     </div>
                   ))}
                </div>
              )}
           </div>
        </Card>

        {/* Status Card */}
        <div className="p-4 bg-circus-blue/10 border border-circus-blue/30 rounded-2xl">
           <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-circus-blue font-bold uppercase">Status do Ciclo</span>
              <Trophy className="h-3 w-3 text-circus-yellow" />
           </div>
           <p className="text-xs text-white font-medium">
             {game.isGameOver() ? (
               game.isCheckmate() ? 'FIM DE JOGO: XEQUE-MATE!' : 'FIM DE JOGO: EMPATE'
             ) : (
               game.isCheck() ? 'ALERTA: REI EM XEQUE!' : `VEZ DAS ${game.turn() === 'w' ? 'BRANCAS' : 'PRETAS'}`
             )}
           </p>
        </div>
      </div>
    </div>
  );
}
