import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, RotateCcw } from 'lucide-react';

interface WordGuessProps {
  onBack: () => void;
}

const WORDS = ['PRISMA', 'CAINE', 'POMIPOM', 'JAXON', 'CIRCUS', 'DIGITAL', 'GLITCH', 'CIRCO', 'PORTA', 'VOZ'];

export function WordGuess({ onBack }: WordGuessProps) {
  const [word, setWord] = useState(() => WORDS[Math.floor(Math.random() * WORDS.length)]);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const maxMistakes = 6;

  const handleGuess = (l: string) => {
    if (guessed.includes(l) || mistakes >= maxMistakes) return;
    setGuessed([...guessed, l]);
    if (!word.includes(l)) setMistakes(mistakes + 1);
  };

  const reset = () => {
    setWord(WORDS[Math.floor(Math.random() * WORDS.length)]);
    setGuessed([]);
    setMistakes(0);
  };

  const displayWord = word.split('').map(l => guessed.includes(l) ? l : '_').join(' ');
  const isWin = !displayWord.includes('_');
  const isLoss = mistakes >= maxMistakes;

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-sm">
      <div className="flex items-center justify-between w-full border-b border-white/10 pb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
        </Button>
        <h1 className="text-lg font-display uppercase tracking-widest text-white">Fragmentos de Voz</h1>
        <Button variant="ghost" size="icon" onClick={reset} className="text-zinc-400"><RotateCcw className="h-4 w-4" /></Button>
      </div>

      <div className="flex flex-col items-center gap-8 py-4">
        <div className="text-center font-mono text-zinc-500 text-xs mb-2">ERROS: {mistakes} / {maxMistakes}</div>
        <div className="text-4xl font-display tracking-[0.5em] text-white underline underline-offset-8 decoration-circus-red">
          {displayWord}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 w-full">
        {letters.map(l => (
          <Button
            key={l}
            size="sm"
            variant={guessed.includes(l) ? (word.includes(l) ? 'default' : 'destructive') : 'outline'}
            onClick={() => handleGuess(l)}
            disabled={guessed.includes(l) || isWin || isLoss}
            className="text-[10px] h-8 p-0"
          >
            {l}
          </Button>
        ))}
      </div>

      {(isWin || isLoss) && (
        <div className="text-center space-y-4">
          <p className={isWin ? 'text-green-500' : 'text-circus-red'}>
            {isWin ? 'PALAVRA RESTAURADA!' : `SISTEMA MUDO. ERA: ${word}`}
          </p>
          <Button onClick={reset}>Tentar Outra</Button>
        </div>
      )}
    </div>
  );
}
